import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { arrayUnion, collection, doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

const emailFor = (name: string) => `${name.trim().toLowerCase()}@roomcost.app`;
const makeCode = () => crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
const hashPin = async (pin: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pin));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
};

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register' | 'join'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [roomName, setRoomName] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    const cleanName = username.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,24}$/.test(cleanName)) return setError('Username 3–24 characters ka hona chahiye.');
    if (password.length < 6) return setError('Password kam se kam 6 characters ka rakhein.');
    if (mode === 'register' && (!roomName.trim() || !/^\d{4}$/.test(adminPin))) return setError('Room name aur 4-digit Admin PIN bharein.');
    if (mode === 'join' && !inviteCode.trim()) return setError('Room invite code bharein.');
    setBusy(true);
    try {
      if (mode === 'login') {
        const credential = await signInWithEmailAndPassword(auth, emailFor(cleanName), password);
        const profile = await getDoc(doc(db, 'roomProfiles', credential.user.uid));
        if (!profile.exists()) throw new Error('Is account ke saath Room nahi mila.');
        navigate(`/room/${profile.data().roomId}`, { replace: true });
      } else {
        const inviteSnapshot = mode === 'join' ? await getDoc(doc(db, 'roomInvites', inviteCode.trim().toUpperCase())) : null;
        if (mode === 'join' && !inviteSnapshot?.exists()) throw new Error('Invite code sahi nahi hai.');
        const credential = await createUserWithEmailAndPassword(auth, emailFor(cleanName), password);
        if (mode === 'register') {
          const roomId = doc(collection(db, 'rooms')).id;
          const inviteCode = makeCode();
          const pinHash = await hashPin(adminPin);
          await runTransaction(db, async (tx) => {
            const usernameRef = doc(db, 'usernames', cleanName);
            const usernameSnap = await tx.get(usernameRef);
            if (usernameSnap.exists()) throw new Error('Ye username pehle se use ho raha hai.');
            tx.set(usernameRef, { uid: credential.user.uid, createdAt: serverTimestamp() });
            tx.set(doc(db, 'rooms', roomId), { name: roomName.trim(), ownerUid: credential.user.uid, memberUids: [credential.user.uid], inviteCode, createdAt: serverTimestamp() });
            tx.set(doc(db, 'roomInvites', inviteCode), { roomId, createdAt: serverTimestamp() });
            tx.set(doc(db, 'roomProfiles', credential.user.uid), { roomId, username: cleanName, role: 'owner', createdAt: serverTimestamp() });
            tx.set(doc(db, 'rooms', roomId, 'members', credential.user.uid), { uid: credential.user.uid, username: cleanName, role: 'owner', joinedAt: serverTimestamp() });
            tx.set(doc(db, 'roomAdminSecrets', roomId), { pinHash });
          });
          const profile = await getDoc(doc(db, 'roomProfiles', credential.user.uid));
          navigate(`/room/${profile.data()?.roomId || roomId}`, { replace: true });
        } else {
          const roomId = inviteSnapshot!.data()!.roomId as string;
          await runTransaction(db, async (tx) => {
            const usernameRef = doc(db, 'usernames', cleanName);
            const usernameSnap = await tx.get(usernameRef);
            if (usernameSnap.exists()) throw new Error('Ye username pehle se use ho raha hai.');
            tx.update(doc(db, 'rooms', roomId), { memberUids: arrayUnion(credential.user.uid) });
            tx.set(doc(db, 'roomProfiles', credential.user.uid), { roomId, username: cleanName, role: 'member', createdAt: serverTimestamp() });
            tx.set(doc(db, 'rooms', roomId, 'members', credential.user.uid), { uid: credential.user.uid, username: cleanName, role: 'member', joinedAt: serverTimestamp() });
            tx.set(usernameRef, { uid: credential.user.uid, createdAt: serverTimestamp() });
          });
          navigate(`/room/${roomId}`, { replace: true });
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Kuch galat ho gaya.';
      setError(message.includes('auth/') ? 'Username/password galat hai ya Firebase Email/Password sign-in enable nahi hai.' : message);
    } finally { setBusy(false); }
  };

  return <main className="min-h-screen flex items-center justify-center bg-blue-100 px-4 py-10 text-slate-800">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/80 bg-white/85 p-7 shadow-xl backdrop-blur-xl">
      <div className="mb-6 text-center"><div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">🏠</div><h1 className="text-2xl font-bold">Room Cost</h1><p className="mt-1 text-sm text-slate-500">One room. Shared expenses. Live sync.</p></div>
      <div className="mb-6 grid grid-cols-3 rounded-xl bg-slate-100 p-1">
        {(['login','register','join'] as const).map(v=><button key={v} type="button" onClick={()=>{setMode(v);setError('');}} className={`rounded-lg py-2 text-xs font-semibold capitalize ${mode===v?'bg-white shadow text-blue-700':'text-slate-500'}`}>{v==='register'?'Create Room':v==='join'?'Join Room':'Login'}</button>)}
      </div>
      <label className="mb-1 block text-sm font-semibold">Username</label><input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="yourusername" required />
      <label className="mb-1 block text-sm font-semibold">Login Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='login'?'current-password':'new-password'} className="mb-4 w-full rounded-xl border border-slate-200 p-3" placeholder="At least 6 characters" required />
      {mode==='register'&&<><label className="mb-1 block text-sm font-semibold">Full Room Name / Number</label><input value={roomName} onChange={e=>setRoomName(e.target.value)} className="mb-4 w-full rounded-xl border p-3" placeholder="Room Number 62" required/><label className="mb-1 block text-sm font-semibold">Separate 4-digit Admin PIN</label><input type="password" inputMode="numeric" maxLength={4} value={adminPin} onChange={e=>setAdminPin(e.target.value.replace(/\D/g,''))} className="mb-4 w-full rounded-xl border p-3" placeholder="••••" required/></>}
      {mode==='join'&&<><label className="mb-1 block text-sm font-semibold">Room Invite Code</label><input value={inviteCode} onChange={e=>setInviteCode(e.target.value.toUpperCase())} className="mb-4 w-full rounded-xl border p-3 uppercase tracking-widest" placeholder="8-character code" required/></>}
      {error&&<p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg disabled:opacity-60">{busy?'Please wait…':mode==='login'?'Login to Room':mode==='join'?'Join Existing Room':'Create New Room'}</button>
    </form>
  </main>;
}
