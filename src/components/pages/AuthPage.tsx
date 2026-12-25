import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRoomAuthBackendConfigured, roomAuthRequest, RoomAuthApiError } from '@/lib/roomAuthApi';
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [roomDeactivated, setRoomDeactivated] = useState(false);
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
          setRoomDeactivated(true);
          setCheckingSession(false);
          return;
        }
        if (room.exists()) {
          if (user.email && !user.email.toLowerCase().endsWith('@roomcost.app')) {
            try {
              await roomAuthRequest('/register', { idToken: await user.getIdToken(), roomId: profile.data().roomId });
            } catch (syncError) {
              console.warn('[Room Cost] Secure Gmail mapping sync will retry on next login', syncError);
            }
          }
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
    setRoomDeactivated(false);
    const cleanName = roomName.trim().replace(/\s+/g, ' ');
    if (mode === 'login' && cleanName.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
      if (!password) { setError('Enter the Master Admin password.'); return; }
      setBusy(true);
      try {
        const credential = await signInWithEmailAndPassword(auth, MASTER_ADMIN_EMAIL, password);
        if (credential.user.uid !== MASTER_ADMIN_UID) {
          await signOut(auth);
          setError('This account is not the Master Admin account.');
          return;
        }
        navigate('/master-admin', { replace: true });
      } catch (err) {
        const code = err && typeof err === 'object' && 'code' in err ? String((err as {code?: string}).code) : '';
        setError(code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password' ? 'The Master Admin email or password is incorrect.' : (err instanceof Error ? err.message : 'Master Admin login failed.'));
      } finally { setBusy(false); }
      return;
    }
    if (!/^[a-zA-Z0-9][a-zA-Z0-9 _-]{1,38}[a-zA-Z0-9]$/.test(cleanName)) {
      setError('Room Name must be 3–40 characters and may contain letters, numbers, spaces, hyphens, and underscores.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (mode === 'create' && !/^[^\s@]+@gmail\.com$/i.test(email.trim())) {
      setError('Please enter a valid Gmail address.');
      return;
    }
    if (mode === 'create' && !isRoomAuthBackendConfigured()) {
      setError('Room Auth Backend is not connected. Deploy the Cloudflare Worker and add the ROOM_AUTH_API variable in GitHub.');
      return;
    }
    if (mode === 'create' && !/^\d{4}$/.test(adminPin)) {
      setError('Admin PIN must contain exactly 4 digits.');
      return;
    }

    setBusy(true);
    let authAccountCreated = false;
    let roomDataSaved = false;
    try {
      if (mode === 'login') {
        let credential;
        try {
          const loginResult = await roomAuthRequest<{ email: string }>('/login', { roomName: cleanName, password });
          credential = await signInWithEmailAndPassword(auth, loginResult.email, password);
        } catch (backendError) {
          // Keep rooms created before this update working with their old synthetic Firebase email.
          if (backendError instanceof RoomAuthApiError && backendError.status !== 401 && backendError.status !== 0) throw backendError;
          credential = await signInWithEmailAndPassword(auth, emailForRoom(cleanName), password);
        }
        const profile = await getDoc(doc(db, 'roomProfiles', credential.user.uid));
        if (!profile.exists()) throw new Error('No profile was found for this Room Name. Please check it and try again.');
        const room = await getDoc(doc(db, 'rooms', profile.data().roomId));
        if (!room.exists() || (room.data().status === 'deleted' || room.data().status === 'deactivated')) {
          await signOut(auth);
          setRoomDeactivated(true);
          return;
        }
        navigate(`/room/${profile.data().roomId}`, { replace: true });
        return;
      }

      const availability = await roomAuthRequest<{ available: boolean }>('/check-room', { roomName: cleanName });
      if (!availability.available) throw new Error('This Room Name is already registered. Please choose another Room Name.');
      const credential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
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

      roomDataSaved = true;
      await roomAuthRequest('/register', { idToken: await credential.user.getIdToken(), roomId });
      navigate(`/room/${roomId}`, { replace: true });
    } catch (err) {
      console.error('[Room Cost] Room creation failed', err);
      const code = err && typeof err === 'object' && 'code' in err ? String((err as {code?: string}).code) : '';
      const message = err instanceof Error ? err.message : '';
      if (code === 'auth/operation-not-allowed') {
        setError('Email/Password sign-in is disabled in Firebase. Enable it under Firebase Console → Authentication → Sign-in method.');
      } else if (code === 'auth/email-already-in-use') {
        setError('This Gmail address is already registered in Firebase Authentication. Please sign in or use another Gmail address.');
      } else if (code === 'functions/unauthenticated') {
        setError('The Master Admin username or password is incorrect.');
      } else if (code === 'functions/unavailable' || code === 'functions/not-found') {
        setError('The Master Admin backend has not been deployed to Firebase yet.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('The Room Name or Password is incorrect.');
      } else if (code === 'auth/weak-password') {
        setError('Use a password with at least 6 characters.');
      } else if (code === 'permission-denied' || message.toLowerCase().includes('insufficient permissions')) {
        setError('Firebase Firestore permission denied. Please check that the Firestore security rules are published.');
      } else if (code === 'auth/configuration-not-found') {
        setError(`Firebase Auth configuration is still unavailable for this request (${code})। Project: ${auth.app.options.projectId || 'unknown'}। Firebase Console में Authentication provider enabled होने के बावजूद यह error आ रहा है। Do not repeatedly create new Rooms. Keep these error details for support.`);
      } else if (code.startsWith('auth/')) {
        setError(`Firebase Authentication Error (${code}): ${message || 'No additional details'}`);
      } else if (authAccountCreated && roomDataSaved) {
        setError(`The Room was created in Firestore, but its secure login mapping could not be saved. ${message || 'Backend/D1 setup जाँचें।'} Do not try to create the Room again yet.`);
      } else if (authAccountCreated) {
        setError(`The Firebase account was created, but the Room data could not be saved to Firestore. ${code ? `(${code}) ` : ''}${message || 'Firestore Rules जाँचें।'} कृपया Do not try to create the Room again yet.`);
      } else {
        setError(`${code ? `(${code}) ` : ''}${message || 'Could not create the Room. Please check Firebase Firestore and security rules.'}`);
      }
    } finally {
      setBusy(false);
    }
  };

  if (checkingSession) return <main className="min-h-screen flex items-center justify-center bg-blue-100 px-4 text-slate-700"><p className="rounded-2xl bg-white px-6 py-4 shadow">Restoring your saved Room…</p></main>;

  if (roomDeactivated) return <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-950 via-red-800 to-slate-950 px-5 py-10 text-white">
    <section role="alertdialog" aria-modal="true" aria-labelledby="deactivated-title" className="w-full max-w-md overflow-hidden rounded-3xl border border-red-200/20 bg-white text-center text-slate-800 shadow-2xl">
      <div className="bg-gradient-to-br from-red-600 to-red-800 px-6 py-8 text-white">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white/15 text-4xl shadow-inner">!</div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-100">Access restricted</p>
        <h1 id="deactivated-title" className="mt-2 text-2xl font-extrabold">Room Deactivated</h1>
      </div>
      <div className="px-6 py-7">
        <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-5">
          <p className="text-lg font-bold leading-relaxed text-red-800">Your room is deactivated for security reason.</p>
          <p className="mt-2 text-sm text-red-700">Please contact developer.</p>
        </div>
        <a href="tel:+917086363614" className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-4 font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 active:scale-[0.98]">
          <span aria-hidden="true">☎</span> Click to contact developer
        </a>
        <p className="mt-4 text-xs text-slate-400">Room access is currently unavailable.</p>
      </div>
    </section>
  </main>;

  return <main className="min-h-screen flex items-center justify-center bg-blue-100 px-4 py-10 text-slate-800">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/80 bg-white/85 p-7 shadow-xl backdrop-blur-xl">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">🏠</div>
        <h1 className="text-2xl font-bold">Room Cost</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to your Room or create a new one</p>
      </div>
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`rounded-lg py-2 text-sm font-semibold ${mode === 'login' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Login</button>
        <button type="button" onClick={() => { setMode('create'); setError(''); }} className={`rounded-lg py-2 text-sm font-semibold ${mode === 'create' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Create Room</button>
      </div>
      {mode === 'create' && <>
        <label className="mb-1 block text-sm font-semibold">Gmail Address</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="yourname@gmail.com" required />
      </>}
      <label className="mb-1 block text-sm font-semibold">Room Name</label>
      <input value={roomName} onChange={e => setRoomName(e.target.value)} autoComplete="username" className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="Enter Room Name" required />
      <label className="mb-1 block text-sm font-semibold">Password</label>
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="Password" required />
      {mode === 'create' && <>
        <label className="mb-1 block text-sm font-semibold">Separate 4-digit Admin PIN</label>
        <input type="password" inputMode="numeric" maxLength={4} value={adminPin} onChange={e => setAdminPin(e.target.value.replace(/\D/g, ''))} className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="••••" required />
      </>}
      {mode === 'login' && <div className="mb-4 text-right"><Link to="/forgot-password" className="text-sm font-semibold text-blue-700 underline">Forgot Password?</Link></div>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg disabled:opacity-60">
        {busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create Room'}
      </button>
    </form>
  </main>;
}
