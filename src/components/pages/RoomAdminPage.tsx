import React,{useEffect,useRef,useState} from 'react';
import {useNavigate,useParams} from 'react-router-dom';
import {addDoc,collection,doc,getDoc,getDocs,onSnapshot,serverTimestamp,writeBatch,updateDoc} from 'firebase/firestore';
import {auth,db} from '@/lib/firebase';

const hashPin=async(pin:string)=>{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pin));return Array.from(new Uint8Array(d)).map(b=>b.toString(16).padStart(2,'0')).join('')};
const palette=['bg-orange-400','bg-amber-400','bg-blue-600','bg-gray-600','bg-gray-700','bg-orange-600','bg-red-500','bg-green-500','bg-purple-500','bg-pink-500'];
type Member={id:string;username?:string;name?:string;avatar?:string;color?:string;profileImage?:string;role?:string};
export default function RoomAdminPage(){
 const {roomId=''}=useParams();const navigate=useNavigate();
 const [room,setRoom]=useState<any>(null),[members,setMembers]=useState<Member[]>([]);
 const [pin,setPin]=useState(''),[verified,setVerified]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [memberForm,setMemberForm]=useState(false),[savingMember,setSavingMember]=useState(false);
 const memberSaveLock=useRef(false);
 const [resetOpen,setResetOpen]=useState(false),[resetText,setResetText]=useState(''),[resetting,setResetting]=useState(false);
 const [memberData,setMemberData]=useState({name:'',color:palette[0],phone:'',instagram:'',profileImage:''});
 const [editingMemberId,setEditingMemberId]=useState(''),[editingMemberName,setEditingMemberName]=useState(''),[savingEdit,setSavingEdit]=useState(false);
 useEffect(()=>{if(!roomId)return;return onSnapshot(doc(db,'rooms',roomId),s=>{if(s.exists())setRoom(s.data());else navigate('/',{replace:true})})},[roomId,navigate]);
 useEffect(()=>{if(!roomId)return;return onSnapshot(collection(db,'rooms',roomId,'members'),s=>setMembers(s.docs.map(d=>({id:d.id,...d.data()} as Member))))},[roomId]);
 const verify=async(e:React.FormEvent)=>{e.preventDefault();setError('');if(pin.length<4){setError('Enter a valid Admin Password.');return}try{const r=await getDoc(doc(db,'rooms',roomId));if(!r.exists()||r.data().ownerUid!==auth.currentUser?.uid)throw new Error("Please sign in with this room's owner account.");const secret=await getDoc(doc(db,'roomAdminSecrets',roomId));if(!secret.exists())throw new Error('Admin Password record was not found.');const data=secret.data();const saved=String(data.pinHash||data.adminPinHash||'').trim().toLowerCase();if(!saved||saved!==await hashPin(pin))throw new Error('The Admin Password is incorrect.');setVerified(true)}catch(err){setError(err instanceof Error?err.message:'Verification failed.')}};

 const resetMemberForm=()=>{setMemberForm(false);setMemberData({name:'',color:palette[0],phone:'',instagram:'',profileImage:''})};
 const chooseProfile=(e:React.ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith('image/')||f.size>700*1024){setError('Please select an image smaller than 700 KB.');return}const reader=new FileReader();reader.onload=()=>setMemberData(v=>({...v,profileImage:String(reader.result||'')}));reader.readAsDataURL(f)};
 const resetAll=async()=>{if(resetText!=='RESET'||resetting)return;setResetting(true);setError('');setNotice('');try{
  const paths=['members','expenses','transactions'];
  const snapshots=await Promise.all(paths.map(p=>getDocs(collection(db,'rooms',roomId,p))));
  const archiveList=await getDocs(collection(db,'rooms',roomId,'resetArchives'));
  const resetNumber=archiveList.docs.reduce((max,d)=>Math.max(max,Number(d.data().resetNumber||0)),0)+1;
  const archiveRef=doc(collection(db,'rooms',roomId,'resetArchives'));
  const createBatch=writeBatch(db);
  createBatch.set(archiveRef,{resetNumber,resetAt:serverTimestamp(),status:'copying',memberCount:snapshots[0].size,expenseCount:snapshots[1].size,transactionCount:snapshots[2].size,createdBy:auth.currentUser?.uid||null});
  await createBatch.commit();
  for(let pIndex=0;pIndex<paths.length;pIndex++){
   const path=paths[pIndex],docs=snapshots[pIndex].docs;
   for(let i=0;i<docs.length;i+=450){
    const batch=writeBatch(db);
    docs.slice(i,i+450).forEach(item=>batch.set(doc(db,'rooms',roomId,'resetArchives',archiveRef.id,path,item.id),item.data()));
    await batch.commit();
   }
  }
  await updateDoc(archiveRef,{status:'complete'});
  for(let pIndex=0;pIndex<paths.length;pIndex++){
   const docs=snapshots[pIndex].docs;
   for(let i=0;i<docs.length;i+=450){
    const batch=writeBatch(db);
    docs.slice(i,i+450).forEach(item=>batch.delete(item.ref));
    await batch.commit();
   }
  }
  setResetOpen(false);setResetText('');setNotice('Reset complete. Your previous data is safely stored in Reset History, where you can download it as a separate PDF.');
 }catch(err){setError('Reset failed. Please check the archived and live data: '+(err instanceof Error?err.message:''))}finally{setResetting(false)}};
 const saveMember=async(e:React.FormEvent)=>{e.preventDefault();if(memberSaveLock.current||savingMember)return;const name=memberData.name.trim();if(!name)return;if(members.some(m=>(m.name||m.username||'').trim().toLowerCase()===name.toLowerCase())){setError('A member with this name already exists in this room.');return}memberSaveLock.current=true;setSavingMember(true);setError('');setNotice('');const data={username:name,name,amount:0,color:memberData.color,avatar:name.charAt(0).toUpperCase(),phone:memberData.phone.trim(),instagram:memberData.instagram.trim(),profileImage:memberData.profileImage,role:'member',createdAt:serverTimestamp(),updatedAt:serverTimestamp()};try{await addDoc(collection(db,'rooms',roomId,'members'),data);setNotice('Member added successfully. The starting balance is ₹0.');resetMemberForm()}catch(err){setError('Could not add member: '+(err instanceof Error?err.message:''))}finally{memberSaveLock.current=false;setSavingMember(false)}};
 const saveMemberName=async(member:Member)=>{const name=editingMemberName.trim();if(!name||savingEdit)return;if(members.some(m=>m.id!==member.id&&(m.name||m.username||'').trim().toLowerCase()===name.toLowerCase())){setError('Another member with this name already exists in this room.');return}setSavingEdit(true);setError('');setNotice('');try{await updateDoc(doc(db,'rooms',roomId,'members',member.id),{name,username:name,avatar:name.charAt(0).toUpperCase(),updatedAt:serverTimestamp()});setEditingMemberId('');setEditingMemberName('');setNotice('Member name updated successfully.')}catch(err){setError('Could not update member name: '+(err instanceof Error?err.message:''))}finally{setSavingEdit(false)}};
 return <main className="min-h-screen w-full bg-blue-100 px-4 py-6 sm:px-6 sm:py-8 pb-24 text-gray-800 font-paragraph"><div className="mx-auto w-full max-w-2xl space-y-6">
 <button onClick={()=>navigate(`/room/${roomId}`)} className="text-sm font-semibold text-blue-700">← Back to Room</button><header className="text-center"><div className="text-3xl">🛡️</div><h1 className="mt-2 text-2xl font-bold">Admin Panel</h1><p className="text-sm text-slate-500">{room?.name||'Room'} • Owner password verification required</p></header>
 {!verified?<form onSubmit={verify} className="rounded-2xl bg-white p-6 shadow-sm"><input type="password" maxLength={64} value={pin} onChange={e=>setPin(e.target.value)} placeholder="Enter Admin Password" className="mb-3 w-full rounded-xl border p-3 text-center text-xl tracking-[.5em]" required/><button className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white">Unlock Admin Panel</button></form>:<>
 <section className="rounded-2xl bg-white p-6 shadow-sm"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Members ({members.length})</h2><p className="text-sm text-slate-500">Edit existing member names or add new members here.</p></div><button onClick={()=>setMemberForm(true)} className="shrink-0 rounded-lg bg-green-500 px-3 py-2 text-sm font-semibold text-white">+ Add Member</button></div>
 {memberForm&&<form onSubmit={saveMember} className="mb-5 space-y-3 rounded-xl bg-blue-50 p-4"><h3 className="font-bold">Add New Member</h3><input required value={memberData.name} onChange={e=>setMemberData(v=>({...v,name:e.target.value}))} placeholder="Member name" className="w-full rounded-lg border p-2"/><select value={memberData.color} onChange={e=>setMemberData(v=>({...v,color:e.target.value}))} className="w-full rounded-lg border p-2">{palette.map(c=><option key={c} value={c}>{c.replace('bg-','').replace('-',' ')}</option>)}</select><input value={memberData.phone} onChange={e=>setMemberData(v=>({...v,phone:e.target.value}))} placeholder="Phone (optional)" className="w-full rounded-lg border p-2"/><input value={memberData.instagram} onChange={e=>setMemberData(v=>({...v,instagram:e.target.value}))} placeholder="Instagram (optional)" className="w-full rounded-lg border p-2"/><div><label className="mb-1 block text-sm">Profile Photo (optional)</label><input type="file" accept="image/*" onChange={chooseProfile} className="w-full text-sm"/>{memberData.profileImage&&<img src={memberData.profileImage} alt="Profile preview" className="mt-2 h-16 w-16 rounded-full object-cover"/>}</div><p className="text-xs text-slate-600">The new member's starting balance will be ₹0. Member balances cannot be changed here.</p><div className="flex gap-2"><button type="button" onClick={resetMemberForm} className="flex-1 rounded-lg bg-gray-200 py-2">Cancel</button><button type="submit" disabled={savingMember} className={`flex-1 rounded-lg py-2 font-semibold text-white transition ${savingMember ? "cursor-not-allowed bg-slate-400 opacity-60" : "bg-blue-600 hover:bg-blue-700"}`}>{savingMember ? "Adding Member…" : "Save Member"}</button></div></form>}
 <div className="space-y-2">{members.map(m=><div key={m.id} className="rounded-xl border border-gray-200 bg-gray-50 p-3"><div className="flex items-center gap-3"><div className={'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white '+(m.color||palette[0])}>{m.profileImage?<img src={m.profileImage} alt="" className="h-full w-full object-cover"/>:(m.avatar||m.username?.[0]||'M')}</div><div className="min-w-0 flex-1"><p className="truncate font-semibold">{m.username||m.name||'Member'}</p><p className="text-xs text-slate-500">{m.role||'member'}</p></div><button type="button" onClick={()=>{setEditingMemberId(m.id);setEditingMemberName(m.username||m.name||'');setError('');setNotice('')}} className="shrink-0 rounded-lg bg-blue-100 px-3 py-2 text-sm font-semibold text-blue-700">Edit Name</button></div>{editingMemberId===m.id&&<form onSubmit={e=>{e.preventDefault();saveMemberName(m)}} className="mt-3 flex flex-col gap-2 sm:flex-row"><input autoFocus required maxLength={60} value={editingMemberName} onChange={e=>setEditingMemberName(e.target.value)} placeholder="New member name" className="min-w-0 flex-1 rounded-lg border bg-white p-2"/><button type="button" onClick={()=>{setEditingMemberId('');setEditingMemberName('')}} className="rounded-lg bg-gray-200 px-3 py-2 text-sm">Cancel</button><button type="submit" disabled={savingEdit||!editingMemberName.trim()} className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{savingEdit?'Saving…':'Save'}</button></form>}</div>)}</div></section>
 <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold text-red-700">Reset All Data</h2><p className="mt-1 text-sm text-slate-600">This will delete the Room's members, costs, and payment records. Room Login and Admin Password will remain unchanged.</p>{!resetOpen?<button onClick={()=>setResetOpen(true)} className="mt-4 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white">Reset All Data</button>:<div className="mt-4 space-y-3"><p className="text-sm font-medium text-red-700">Type RESET to confirm.</p><input value={resetText} onChange={e=>setResetText(e.target.value)} placeholder="Type RESET" className="w-full rounded-lg border p-3"/><div className="flex gap-2"><button onClick={()=>{setResetOpen(false);setResetText('')}} className="flex-1 rounded-lg bg-gray-200 py-2">Cancel</button><button onClick={resetAll} disabled={resetText!=='RESET'||resetting} className="flex-1 rounded-lg bg-red-600 py-2 font-semibold text-white disabled:opacity-40">{resetting?'Saving backup…':'Confirm Reset'}</button></div></div>}</section>
 </>}
 {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
 </div></main>;
}
