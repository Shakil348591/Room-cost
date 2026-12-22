import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

// Room name is the account ID. Keep it predictable for both create and login.
const roomKeyFor = (name: string) => name.trim().toLowerCase().replace(/\s+/g, '-');
const emailForRoom = (name: string) => `room-${roomKeyFor(name)}@roomcost.app`;
const MASTER_ADMIN_EMAIL = 'shakilofficial348@gmail.com';
const MASTER_ADMIN_UID = 'R7j9ckqQnYNQWFJI4ZvxOLGiQio2';
const hashPin = async (pin: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pin));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
};

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'create'>('login');
  const [checkingSession, setCheckingSession] = useState(true);
  const [roomName, setRoomName] = useState('');
  const [password, setPassword] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Firebase Web Auth uses browser-local persistence by default. Restore the
  // signed-in Room on page reload/reopen instead of showing the Login screen.
  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user) { setCheckingSession(false); return; }
    try {
      if (user.uid === MASTER_ADMIN_UID) {
        navigate('/master-admin', { replace: true });
        return;
      }
      const profile = await getDoc(doc(db, 'roomProfiles', user.uid));
      if (profile.exists()) {
        const room = await getDoc(doc(db, 'rooms', profile.data().roomId));
        if (room.exists() && (room.data().status === 'deleted' || room.data().status === 'deactivated')) {
          await signOut(auth);
          setError('Your space was deactivated by admin.');
          setCheckingSession(false);
          return;
        }
        if (room.exists()) {
          navigate(`/room/${profile.data().roomId}`, { replace: true });
          return;
        }
      }
    } catch (err) {
      console.error('[Room Cost] Could not restore saved session', err);
    }
    setCheckingSession(false);
  }), [navigate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const cleanName = roomName.trim().replace(/\s+/g, ' ');
    if (mode === 'login' && cleanName.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
      if (!password) { setError('Master Admin password डालें।'); return; }
      setBusy(true);
      try {
        const credential = await signInWithEmailAndPassword(auth, MASTER_ADMIN_EMAIL, password);
        if (credential.user.uid !== MASTER_ADMIN_UID) {
          await signOut(auth);
          setError('यह अकाउंट Master Admin नहीं है।');
          return;
        }
        navigate('/master-admin', { replace: true });
      } catch (err) {
        const code = err && typeof err === 'object' && 'code' in err ? String((err as {code?: string}).code) : '';
        setError(code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password' ? 'Master Admin email या password गलत है।' : (err instanceof Error ? err.message : 'Master Admin Login नहीं हो पाया।'));
      } finally { setBusy(false); }
      return;
    }
    if (!/^[a-zA-Z0-9][a-zA-Z0-9 _-]{1,38}[a-zA-Z0-9]$/.test(cleanName)) {
      setError('Room Name 3–40 characters ka rakhein. Sirf letters, numbers, space, - aur _ use karein.');
      return;
    }
    if (password.length < 6) {
      setError('Password kam se kam 6 characters ka hona chahiye.');
      return;
    }
    if (mode === 'create' && !/^\d{4}$/.test(adminPin)) {
      setError('Admin PIN bilkul 4 digits ka hona chahiye.');
      return;
    }

    setBusy(true);
    let authAccountCreated = false;
    try {
      if (mode === 'login') {
        const credential = await signInWithEmailAndPassword(auth, emailForRoom(cleanName), password);
        const profile = await getDoc(doc(db, 'roomProfiles', credential.user.uid));
        if (!profile.exists()) throw new Error('Is Room Name ka profile nahi mila. Room Name dobara check karein.');
        const room = await getDoc(doc(db, 'rooms', profile.data().roomId));
        if (!room.exists() || (room.data().status === 'deleted' || room.data().status === 'deactivated')) {
          await signOut(auth);
          setError('Your space was deactivated by admin.');
          return;
        }
        navigate(`/room/${profile.data().roomId}`, { replace: true });
        return;
      }

      const credential = await createUserWithEmailAndPassword(auth, emailForRoom(cleanName), password);
      authAccountCreated = true;
      const roomId = doc(collection(db, 'rooms')).id;
      const pinHash = await hashPin(adminPin);

      await runTransaction(db, async (tx) => {
        tx.set(doc(db, 'rooms', roomId), {
          name: cleanName,
          roomKey: roomKeyFor(cleanName),
          ownerUid: credential.user.uid,
          memberUids: [credential.user.uid],
          createdAt: serverTimestamp(),
          status: 'active',
        });
        tx.set(doc(db, 'roomProfiles', credential.user.uid), {
          roomId,
          roomName: cleanName,
          role: 'owner',
          createdAt: serverTimestamp(),
        });
        tx.set(doc(db, 'roomAdminSecrets', roomId), { pinHash });
      });

      navigate(`/room/${roomId}`, { replace: true });
    } catch (err) {
      console.error('[Room Cost] Room creation failed', err);
      const code = err && typeof err === 'object' && 'code' in err ? String((err as {code?: string}).code) : '';
      const message = err instanceof Error ? err.message : '';
      if (code === 'auth/operation-not-allowed') {
        setError('Firebase में Email/Password Login बंद है। Firebase Console → Authentication → Sign-in method में Email/Password चालू करें।');
      } else if (code === 'auth/email-already-in-use') {
        setError('यह Room Name पहले से बना हुआ है। Login विकल्प से इसी Room Name और Password के साथ खोलें।');
      } else if (code === 'functions/unauthenticated') {
        setError('Master Admin username या password गलत है।');
      } else if (code === 'functions/unavailable' || code === 'functions/not-found') {
        setError('Master Admin Backend अभी Firebase पर प्रकाशित नहीं हुआ है।');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Room Name या Password गलत है।');
      } else if (code === 'auth/weak-password') {
        setError('Password कम से कम 6 characters का रखें।');
      } else if (code === 'permission-denied' || message.toLowerCase().includes('insufficient permissions')) {
        setError('Firebase Firestore Permission Denied: Firebase Console में firestore.rules प्रकाशित (Publish) करें।');
      } else if (code === 'auth/configuration-not-found') {
        setError(`Firebase Auth configuration अभी भी request पर उपलब्ध नहीं है (${code})। Project: ${auth.app.options.projectId || 'unknown'}। Firebase Console में Authentication provider enabled होने के बावजूद यह error आ रहा है। अब कोई नया room बार-बार न बनाएँ; यह error details support के लिए सुरक्षित रखें।`);
      } else if (code.startsWith('auth/')) {
        setError(`Firebase Authentication Error (${code}): ${message || 'No additional details'}`);
      } else if (authAccountCreated) {
        setError(`Firebase account बन गया, लेकिन Room का data Firestore में save नहीं हुआ। ${code ? `(${code}) ` : ''}${message || 'Firestore Rules जाँचें।'} कृपया अभी दोबारा Create Room न करें।`);
      } else {
        setError(`${code ? `(${code}) ` : ''}${message || 'Room नहीं बन पाया। Firebase Firestore और Rules की setting जाँचें।'}`);
      }
    } finally {
      setBusy(false);
    }
  };

  if (checkingSession) return <main className="min-h-screen flex items-center justify-center bg-blue-100 px-4 text-slate-700"><p className="rounded-2xl bg-white px-6 py-4 shadow">Restoring your saved Room…</p></main>;

  return <main className="min-h-screen flex items-center justify-center bg-blue-100 px-4 py-10 text-slate-800">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/80 bg-white/85 p-7 shadow-xl backdrop-blur-xl">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">🏠</div>
        <h1 className="text-2xl font-bold">Room Cost</h1>
        <p className="mt-1 text-sm text-slate-500">Room Name se login karein ya Master Admin email se Admin Panel kholein</p>
      </div>
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`rounded-lg py-2 text-sm font-semibold ${mode === 'login' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Login</button>
        <button type="button" onClick={() => { setMode('create'); setError(''); }} className={`rounded-lg py-2 text-sm font-semibold ${mode === 'create' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Create Room</button>
      </div>
      <label className="mb-1 block text-sm font-semibold">{mode === 'login' ? 'Room Name / Master Admin Email' : 'Room Name'}</label>
      <input value={roomName} onChange={e => setRoomName(e.target.value)} autoComplete="username" className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder={mode === 'login' ? 'Room Number 62 या Master Admin email' : 'Room Number 62'} required />
      <label className="mb-1 block text-sm font-semibold">Password</label>
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="Password" required />
      {mode === 'create' && <>
        <label className="mb-1 block text-sm font-semibold">Separate 4-digit Admin PIN</label>
        <input type="password" inputMode="numeric" maxLength={4} value={adminPin} onChange={e => setAdminPin(e.target.value.replace(/\D/g, ''))} className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="••••" required />
      </>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg disabled:opacity-60">
        {busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create Room'}
      </button>
    </form>
  </main>;
}
