import React,{useEffect,useState} from 'react';
import {collection,getDocs,orderBy,query} from 'firebase/firestore';
import {jsPDF} from 'jspdf';
import {AnimatePresence,motion} from 'framer-motion';
import {Download,X,FileText,History,Loader2} from 'lucide-react';
import {db} from '@/lib/firebase';

type Props={isOpen:boolean;onClose:()=>void;roomId:string;roomName:string;members:any[];expenses:any[]};
type Archive={id:string;resetAt?:any;resetNumber?:number;status?:string;memberCount?:number;expenseCount?:number;transactionCount?:number};
const dateText=(value:any)=>{try{const d=value?.toDate?value.toDate():value?new Date(value):null;return d&&!Number.isNaN(d.getTime())?d.toLocaleString('en-IN'):'Date unavailable'}catch{return 'Date unavailable'}};
const money=(value:any)=>'₹'+Number(value||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const safe=(value:any)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function downloadReport(title:string,roomName:string,members:any[],expenses:any[],transactions:any[]){
 const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
 const pageW=297, left=14, right=14; let y=16;
 const addPageIfNeeded=(h=8)=>{if(y+h>195){doc.addPage();y=16}};
 const heading=(s:string)=>{addPageIfNeeded(12);doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text(s,left,y);y+=8;doc.setFont('helvetica','normal');doc.setFontSize(8)};
 const line=(s:string)=>{addPageIfNeeded(6);doc.text(s,left,y);y+=5};
 const table=(headers:string[],rows:string[][],widths:number[])=>{
  addPageIfNeeded(10);doc.setFont('helvetica','bold');doc.setFontSize(8);
  let x=left;headers.forEach((h,i)=>{doc.text(h,x+1,y);x+=widths[i]});y+=5;doc.setDrawColor(160);doc.line(left,y,pageW-right,y);y+=3;doc.setFont('helvetica','normal');
  if(!rows.length){line('No records');return}
  rows.forEach(row=>{const cells=row.map((v,i)=>doc.splitTextToSize(String(v||'-'),widths[i]-3));const rh=Math.max(5,...cells.map(c=>c.length*4));addPageIfNeeded(rh+2);let xx=left;cells.forEach((c,i)=>{doc.text(c,xx+1,y);xx+=widths[i]});y+=rh+1;doc.setDrawColor(225);doc.line(left,y,pageW-right,y);y+=2});
 };
 doc.setFont('helvetica','bold');doc.setFontSize(19);doc.text('ROOM COST REPORT',pageW/2,15,{align:'center'});y=23;
 doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(roomName+' | '+title,pageW/2,y,{align:'center'});y+=6;doc.setFontSize(8);doc.text('Generated: '+new Date().toLocaleString('en-IN'),pageW/2,y,{align:'center'});y+=10;
 const totalCost=expenses.reduce((s,e)=>s+Number(e.amount||0),0),totalPaid=members.reduce((s,m)=>s+Number(m.amount||0),0);
 doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text('Total Cost: INR '+totalCost.toLocaleString('en-IN'),left,y);doc.text('Total Paid: INR '+totalPaid.toLocaleString('en-IN'),left+90,y);doc.text('Balance: INR '+(totalPaid-totalCost).toLocaleString('en-IN'),left+180,y);y+=12;
 heading('MEMBERS & CONTRIBUTIONS ('+members.length+')');
 table(['#','Member','Role','Paid Amount','Phone'],members.map((m,i)=>[String(i+1),m.username||m.name||'Member',m.role||'member','INR '+Number(m.amount||0).toLocaleString('en-IN'),m.phone||'']),[12,75,35,45,102]);
 heading('COMPLETE COST HISTORY ('+expenses.length+')');
 table(['#','Date','Expense','Paid By','Amount'],expenses.map((e,i)=>[String(i+1),dateText(e.createdAt||e.transactionDate),e.title||e.reason||'Expense',e.paidByName||'', 'INR '+Number(e.amount||0).toLocaleString('en-IN')]),[12,45,100,75,37]);
 heading('PAYMENT / TRANSACTION HISTORY ('+transactions.length+')');
 table(['#','Date','Member','Details','Amount'],transactions.map((t,i)=>[String(i+1),dateText(t.createdAt||t.transactionDate),t.memberName||t.username||t.memberId||'Member',t.notes||t.transactionType||t.type||'', 'INR '+Number(t.amount||0).toLocaleString('en-IN')]),[12,45,65,110,37]);
 const filename=(title+'-'+roomName).replace(/[^a-z0-9-]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()+'.pdf';
 doc.save(filename||'room-cost-report.pdf');
}
export default function ResetDownloadModal({isOpen,onClose,roomId,roomName,members,expenses}:Props){
 const [archives,setArchives]=useState<Archive[]>([]);const [loading,setLoading]=useState(false);const [downloading,setDownloading]=useState('');const [error,setError]=useState('');
 useEffect(()=>{if(!isOpen||!roomId)return;let active=true;setLoading(true);setError('');getDocs(query(collection(db,'rooms',roomId,'resetArchives'),orderBy('resetAt','desc'))).then(s=>{if(active)setArchives(s.docs.map(d=>({id:d.id,...d.data()} as Archive)).filter(a=>a.status==='complete'))}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Reset history load nahi hui.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[isOpen,roomId]);
 const downloadLive=async()=>{setDownloading('live');setError('');try{const snap=await getDocs(collection(db,'rooms',roomId,'transactions'));downloadReport('Current Live Data',roomName,members,expenses,snap.docs.map(d=>({id:d.id,...d.data()})))}catch(e){setError(e instanceof Error?e.message:'PDF report nahi ban saki.')}finally{setDownloading('')}}
 const downloadArchive=async(a:Archive)=>{setDownloading(a.id);setError('');try{const base='rooms/'+roomId+'/resetArchives/'+a.id;const [m,e,t]=await Promise.all([getDocs(collection(db,base,'members')),getDocs(collection(db,base,'expenses')),getDocs(collection(db,base,'transactions'))]);downloadReport('Before Reset '+dateText(a.resetAt),roomName,m.docs.map(d=>({id:d.id,...d.data()})),e.docs.map(d=>({id:d.id,...d.data()})),t.docs.map(d=>({id:d.id,...d.data()})))}catch(err){setError(err instanceof Error?err.message:'Archive PDF nahi ban saki.')}finally{setDownloading('')}};
 return <AnimatePresence>{isOpen&&<motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}><motion.div initial={{scale:.95,y:12}} animate={{scale:1,y:0}} exit={{scale:.95,y:12}} onClick={e=>e.stopPropagation()} className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-xl font-bold text-slate-800">Download Information</h2><p className="text-xs text-slate-500">Har reset ka alag PDF</p></div><button onClick={onClose} className="rounded-full bg-slate-100 p-2"><X/></button></div><button onClick={downloadLive} disabled={!!downloading} className="mb-5 flex w-full items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-left disabled:opacity-60"><span><b className="block text-green-800">Current Live Data</b><small className="text-green-700">Abhi ke room ka alag PDF</small></span>{downloading==='live'?<Loader2 className="animate-spin"/>:<Download className="text-green-700"/>}</button><div className="mb-3 flex items-center gap-2 font-bold text-slate-800"><History className="h-5 w-5"/>Previous Reset History</div>{loading?<p className="py-6 text-center text-sm text-slate-500">Loading reset history…</p>:archives.length?<div className="space-y-2">{archives.map((a,i)=><button key={a.id} onClick={()=>downloadArchive(a)} disabled={!!downloading} className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50 disabled:opacity-60"><span><b className="block text-sm text-slate-800">Reset #{a.resetNumber||archives.length-i}</b><small className="text-slate-500">{dateText(a.resetAt)}</small><small className="mt-1 block text-xs text-slate-400">{a.memberCount||0} members · {a.expenseCount||0} costs · {a.transactionCount||0} payments</small></span>{downloading===a.id?<Loader2 className="animate-spin"/>:<FileText className="text-blue-600"/>}</button>)}</div>:<p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">Abhi koi Reset Archive nahi hai. Aage hone wale har Reset ka record yahan dikhega.</p>}{error&&<p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button onClick={onClose} className="mt-5 w-full rounded-xl bg-slate-100 py-3 font-semibold text-slate-700">Close</button></motion.div></motion.div>}</AnimatePresence>;
}
