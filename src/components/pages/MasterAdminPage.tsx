import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { collection, getDocs, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

// Replace this with the UID of the dedicated Master Admin Firebase Authentication user.
const MASTER_ADMIN_UID = 'R7j9ckqQnYNQWFJI4ZvxOLGiQio2';

type Room = { id: string; name: string; status?: string };

export default function MasterAdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyRoom, setBusyRoom] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => onAuthStateChanged(auth, (current) => {
    setUser(current);
    setLoading(false);
  }), []);

  const isMaster = user?.uid === MASTER_ADMIN_UID;

  const loadRooms = async () => {
    if (!isMaster) return;
    setLoading(true); setError('');
    try {
      const snap = await getDocs(collection(db, 'rooms'));
      setRooms(snap.docs.map((item) => ({ id: item.id, name: String(item.data().name || 'Unnamed Room'), status: String(item.data().status || 'active') })));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Rooms की list नहीं खुल पाई। Firestore Rules जाँचें।');
    } finally { setLoading(false); }
  };

  useEffect(() => { if (isMaster) void loadRooms(); }, [isMaster]);

  const login = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (credential.user.uid !== MASTER_ADMIN_UID) {
        await signOut(auth);
        setError('यह अकाउंट Master Admin नहीं है।');
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Login नहीं हो पाया।'); }
  };

  const setRoomStatus = async (room: Room, activate: boolean) => {
    setBusyRoom(room.id); setError(''); setNotice('');
    try {
      await updateDoc(doc(db, 'rooms', room.id), activate
        ? { status: 'active', reactivatedAt: serverTimestamp() }
        : { status: 'deactivated', deactivatedAt: serverTimestamp() });
      setRooms((current) => current.map((item) => item.id === room.id ? { ...item, status: activate ? 'active' : 'deactivated' } : item));
      setNotice(activate ? room.name + ' activated.' : room.name + ' deactivated.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Status बदल नहीं पाया। Firestore Rules जाँचें।'); }
    finally { setBusyRoom(''); }
  };

  if (loading && !user) return <main className="min-h-screen bg-blue-100 p-6 text-center">Loading…</main>;

  return <main className="min-h-screen bg-blue-100 px-4 py-8 text-slate-800"><div className="mx-auto max-w-2xl">
    <header className="mb-5 rounded-2xl bg-white p-5 shadow"><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Room control</p><h1 className="mt-1 text-2xl font-bold">Master Admin</h1><p className="mt-2 text-sm text-slate-600">सभी बनाए गए Rooms की सूची</p></header>
    {!isMaster ? <form onSubmit={login} className="space-y-3 rounded-2xl bg-white p-5 shadow">
      <h2 className="font-bold">Master Admin Login</h2>
      <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Master Admin email" autoComplete="username" required className="w-full rounded-xl border border-slate-200 p-3"/>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" required className="w-full rounded-xl border border-slate-200 p-3"/>
      <button className="w-full rounded-xl bg-blue-600 p-3 font-bold text-white">Login</button>
      <p className="text-xs text-slate-500">यहाँ केवल अलग से बनाया गया Master Admin Firebase अकाउंट इस्तेमाल करें।</p>
    </form> : <section className="rounded-2xl bg-white p-5 shadow">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-bold">Created Rooms ({rooms.length})</h2><button onClick={()=>void loadRooms()} className="rounded-lg border px-3 py-2 text-sm font-semibold">Refresh</button></div>
      {loading ? <p className="py-5 text-center text-slate-500">Rooms लोड हो रहे हैं…</p> : rooms.length === 0 ? <p className="py-5 text-center text-slate-500">अभी कोई Room नहीं मिला।</p> : <div className="space-y-3">{rooms.map(room=><div key={room.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><div className="flex min-w-0 items-center gap-3"><img src="/Room-cost/room-cost-logo.webp" alt="" className="h-11 w-11 shrink-0 rounded-full object-cover shadow-sm" /><div className="min-w-0"><p className="truncate font-semibold">{room.name}</p><p className="text-xs text-slate-500">{room.status === 'deactivated' ? 'Deactivated' : 'Active'}</p></div></div><button disabled={busyRoom===room.id} onClick={()=>void setRoomStatus(room,room.status==='deactivated')} className={`shrink-0 rounded-lg px-3 py-2 text-sm font-bold text-white disabled:opacity-50 ${room.status==='deactivated'?'bg-emerald-600':'bg-rose-600'}`}>{busyRoom===room.id?'Please wait…':room.status==='deactivated'?'Activate':'Deactivate'}</button></div>)}</div>}
      <button onClick={()=>void signOut(auth)} className="mt-5 text-sm font-semibold text-slate-500 underline">Logout</button>
    </section>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
  </div></main>;
}
