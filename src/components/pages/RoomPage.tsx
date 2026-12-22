import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

type Expense = { id: string; title: string; amount: number; paidBy: string; createdAt?: { toDate?: () => Date } };
export default function RoomPage() {
  const { roomId = '' } = useParams(); const navigate = useNavigate();
  const [room,setRoom]=useState<any>(null); const [expenses,setExpenses]=useState<Expense[]>([]);
  const [user,setUser]=useState<any>(null); const [title,setTitle]=useState(''); const [amount,setAmount]=useState('');
  const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);if(!u)navigate('/',{replace:true});}),[navigate]);
  useEffect(()=>{if(!roomId)return;return onSnapshot(doc(db,'rooms',roomId),s=>setRoom(s.exists()?s.data():null));},[roomId]);
  useEffect(()=>{if(!roomId)return;return onSnapshot(query(collection(db,'rooms',roomId,'expenses'),orderBy('createdAt','desc')),s=>setExpenses(s.docs.map(d=>({id:d.id,...d.data()} as Expense))));},[roomId]);
  const total=useMemo(()=>expenses.reduce((sum,e)=>sum+Number(e.amount||0),0),[expenses]);
  const add=async(e:React.FormEvent)=>{e.preventDefault();if(!user||!title.trim()||Number(amount)<=0)return;setBusy(true);setError('');try{const {addDoc,serverTimestamp}=await import('firebase/firestore');await addDoc(collection(db,'rooms',roomId,'expenses'),{title:title.trim(),amount:Number(amount),paidBy:user.uid,createdAt:serverTimestamp()});setTitle('');setAmount('');}catch(err){setError(err instanceof Error?err.message:'Expense save nahi hua.');}finally{setBusy(false);}};
  if(!room)return <div className="min-h-screen bg-blue-100 p-8 text-center">Room load ho raha hai…</div>;
  return <main className="min-h-screen bg-blue-100 px-4 py-6 pb-28 text-slate-800"><div className="mx-auto max-w-md">
    <header className="mb-5 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Shared Room</p><h1 className="text-2xl font-bold">{room.name}</h1></div><button onClick={()=>signOut(auth)} className="rounded-xl bg-white px-3 py-2 text-sm font-semibold shadow">Logout</button></header>
    <section className="mb-5 rounded-2xl bg-[#ad895b] p-5 text-white shadow"><p className="text-sm opacity-90">Total Room Expenses</p><p className="text-4xl font-bold">₹{total.toLocaleString('en-IN')}</p><p className="mt-2 text-xs opacity-80">{expenses.length} entries · Live synced</p></section>
    <form onSubmit={add} className="mb-5 rounded-2xl border border-white bg-white/90 p-4 shadow-sm"><h2 className="mb-3 font-bold">Add Cost</h2><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Expense name (e.g. Groceries)" className="mb-3 w-full rounded-xl border p-3" required/><input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Amount ₹" className="mb-3 w-full rounded-xl border p-3" required/><button disabled={busy} className="w-full rounded-xl bg-green-600 py-3 font-bold text-white disabled:opacity-60">{busy?'Saving…':'＋ Add Expense'}</button>{error&&<p className="mt-2 text-sm text-red-600">{error}</p>}</form>
    <section className="rounded-2xl bg-white/90 p-4 shadow-sm"><h2 className="mb-3 font-bold">Expense History</h2>{expenses.length===0?<p className="py-8 text-center text-sm text-slate-500">Abhi koi expense nahi hai. Pehla cost add karein.</p>:expenses.map(x=><div key={x.id} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0"><div><p className="font-medium">{x.title}</p><p className="text-xs text-slate-400">{x.createdAt?.toDate?.().toLocaleString('en-IN')||'Just added'}</p></div><strong>₹{Number(x.amount).toLocaleString('en-IN')}</strong></div>)}</section>
    <button onClick={()=>navigate(`/room/${roomId}/admin`)} className="mt-4 w-full rounded-xl border border-green-300 bg-green-50 py-3 font-semibold text-green-800">🛡 Admin Panel</button>
  </div></main>;
}
