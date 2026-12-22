import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { auth, functions } from '@/lib/firebase';

type Room = { id: string; name: string; ownerUid: string; createdAt: string | null };

export default function MasterAdminPage() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Room | null>(null);
  const [typedName, setTypedName] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState('');

  const loadRooms = async () => {
    setLoading(true);
    setError('');
    try {
      const listRooms = httpsCallable(functions, 'listRoomsForMasterAdmin');
      const result = await listRooms();
      setRooms((result.data as { rooms: Room[] }).rooms || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rooms load nahi ho paaye.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) { navigate('/', { replace: true }); return; }
      const token = await user.getIdTokenResult(true);
      if (token.claims.masterAdmin !== true) { await signOut(auth); navigate('/', { replace: true }); return; }
      await loadRooms();
    });
    return unsubscribe;
  }, [navigate]);

  const permanentlyDelete = async () => {
    if (!selected || typedName.trim() !== selected.name) return;
    setDeleting(true);
    setError('');
    setMessage('');
    try {
      const removeRoom = httpsCallable(functions, 'deleteRoomPermanently', { timeout: 540000 });
      await removeRoom({ roomId: selected.id, confirmationName: typedName.trim() });
      setMessage(`“${selected.name}” Room और उससे जुड़ा डेटा डिलीट कर दिया गया।`);
      setSelected(null);
      setTypedName('');
      await loadRooms();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Room delete nahi ho paaya.');
    } finally {
      setDeleting(false);
    }
  };

  return <main className="min-h-screen bg-blue-100 px-4 py-8 text-slate-800">
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex items-center justify-between rounded-2xl bg-white p-5 shadow">
        <div><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Secure Control</p><h1 className="text-2xl font-bold">Master Admin</h1><p className="text-sm text-slate-500">All Rooms • {rooms.length}</p></div>
        <button onClick={() => signOut(auth)} className="rounded-xl border px-4 py-2 text-sm font-semibold">Logout</button>
      </header>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      <section className="space-y-3">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Created Rooms</h2><button onClick={loadRooms} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold shadow">Refresh</button></div>
        {loading ? <div className="rounded-xl bg-white p-6 text-center">Loading Rooms…</div> : rooms.length === 0 ? <div className="rounded-xl bg-white p-6 text-center text-slate-500">Abhi koi Room nahi hai.</div> : rooms.map(room => <article key={room.id} className="rounded-2xl border border-white bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h3 className="break-words font-bold">{room.name}</h3><p className="mt-1 text-xs text-slate-500">Created: {room.createdAt ? new Date(room.createdAt).toLocaleString('en-IN') : '—'}</p><p className="mt-1 break-all text-[11px] text-slate-400">Room ID: {room.id}</p></div><button onClick={() => { setSelected(room); setTypedName(''); }} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white">Delete Room</button></div>
        </article>)}
      </section>
      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <section role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
          <div className="mb-3 text-2xl">⚠️</div><h2 className="text-lg font-bold text-red-700">Permanently Delete Room?</h2>
          <p className="mt-2 text-sm text-slate-600">“{selected.name}” के Members, Expenses, Payments, Transactions, Admin PIN, Storage files और इस Room से जुड़े Login Accounts हटेंगे। दूसरे Rooms का डेटा नहीं बदलेगा। यह कार्रवाई वापस नहीं हो सकती।</p>
          <label className="mt-4 block text-sm font-semibold">Confirm करने के लिए Room Name लिखें: <span className="text-red-600">{selected.name}</span></label>
          <input value={typedName} onChange={e => setTypedName(e.target.value)} className="mt-2 w-full rounded-xl border p-3" placeholder="Type exact Room Name" />
          <div className="mt-5 flex gap-2"><button disabled={deleting} onClick={() => { setSelected(null); setTypedName(''); }} className="flex-1 rounded-xl border py-3 font-semibold">Cancel</button><button disabled={deleting || typedName.trim() !== selected.name} onClick={permanentlyDelete} className="flex-1 rounded-xl bg-red-600 py-3 font-bold text-white disabled:opacity-40">{deleting ? 'Deleting…' : 'Confirm Permanent Delete'}</button></div>
        </section>
      </div>}
    </div>
  </main>;
}
