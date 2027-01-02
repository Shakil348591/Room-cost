import React,{useState} from 'react';
import {doc,getDoc,writeBatch} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {addRoomNotification} from '@/lib/room-notifications';

type Props={roomId:string;heading:string;detail:string;onDelete:()=>Promise<string>;onDone:()=>void;onCancel:()=>void};
const hash=async(value:string)=>{const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('')};

// Asks for the Admin Password, then runs onDelete. onDelete returns the notification text.
export default function ConfirmDeleteDialog({roomId,heading,detail,onDelete,onDone,onCancel}:Props){
 const [pin,setPin]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const submit=async(e:React.FormEvent)=>{e.preventDefault();if(busy||!pin.trim())return;setBusy(true);setError('');try{
  const secret=await getDoc(doc(db,'roomAdminSecrets',roomId));
  const saved=String(secret.data()?.pinHash||secret.data()?.adminPinHash||'').trim().toLowerCase();
  if(!saved||saved!==await hash(pin))throw new Error('Admin Password galat hai.');
  const message=await onDelete();
  try{const batch=writeBatch(db);addRoomNotification(batch,roomId,'Entry deleted',message);await batch.commit()}catch(err){console.warn('[Room Cost] Delete notification could not be saved',err)}
  onDone();
 }catch(err){setError(err instanceof Error?err.message:'Delete nahi hua.');setBusy(false)}};
 return <div className="fixed inset-0 z-[10010] flex items-center justify-center bg-black/60 p-4" onClick={e=>{e.stopPropagation();if(!busy)onCancel()}}>
  <form onSubmit={submit} onClick={e=>e.stopPropagation()} role="alertdialog" aria-modal="true" className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
   <div><h3 className="text-lg font-bold text-red-700">{heading}</h3><p className="mt-2 break-words text-sm text-gray-600">{detail}</p></div>
   <input autoFocus type="password" maxLength={64} value={pin} onChange={e=>setPin(e.target.value)} placeholder="Admin Password" className="w-full rounded-lg border border-gray-300 p-3 text-center" required/>
   {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
   <div className="flex gap-2"><button type="button" onClick={onCancel} disabled={busy} className="flex-1 rounded-lg bg-gray-100 py-3 font-semibold text-gray-700">Cancel</button><button type="submit" disabled={busy||!pin.trim()} className="flex-1 rounded-lg bg-red-600 py-3 font-semibold text-white disabled:opacity-50">{busy?'Deleting…':'Delete'}</button></div>
  </form>
 </div>;
}
