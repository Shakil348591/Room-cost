import React,{useEffect,useMemo,useState} from 'react';
import {useNavigate,useParams} from 'react-router-dom';
import {collection,onSnapshot} from 'firebase/firestore';
import {motion} from 'framer-motion';
import {ArrowLeft,ChartNoAxesColumnIncreasing,CalendarDays,ReceiptText} from 'lucide-react';
import {db} from '@/lib/firebase';

type MonthlyReport={id:string;monthKey?:string;monthLabel?:string;totalCost?:number;expenseCount?:number};
type ExpenseRecord={id:string;amount?:number;createdAt?:{toDate?:()=>Date}};
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export default function MonthlyReportPage(){
 const {roomId=''}=useParams();const navigate=useNavigate();
 const [reports,setReports]=useState<MonthlyReport[]>([]);const [expenses,setExpenses]=useState<ExpenseRecord[]>([]);const [year,setYear]=useState(new Date().getFullYear());
 useEffect(()=>{if(!roomId)return;const stopReports=onSnapshot(collection(db,'rooms',roomId,'monthlyReports'),s=>setReports(s.docs.map(d=>({id:d.id,...d.data()} as MonthlyReport))),e=>console.error('Monthly report load failed',e));const stopExpenses=onSnapshot(collection(db,'rooms',roomId,'expenses'),s=>setExpenses(s.docs.map(d=>({id:d.id,...d.data()} as ExpenseRecord))),e=>console.error('Expense history load failed',e));return()=>{stopReports();stopExpenses()}},[roomId]);
 const yearReports=useMemo(()=>reports.filter(r=>r.id.startsWith(String(year)+'-')),[reports,year]);
 const monthData=useMemo(()=>monthNames.map((name,index)=>{const key=String(year)+'-'+String(index+1).padStart(2,'0');const r=yearReports.find(x=>x.id===key);const legacy=expenses.filter(e=>{const d=e.createdAt?.toDate?.();return d&&d.getFullYear()===year&&d.getMonth()===index});return {name,total:r?Number(r.totalCost||0):legacy.reduce((sum,e)=>sum+Number(e.amount||0),0),count:r?Number(r.expenseCount||0):legacy.length,label:r?.monthLabel||name+' '+year}}),[year,yearReports,expenses]);
 const max=Math.max(1,...monthData.map(m=>m.total));const total=monthData.reduce((s,m)=>s+m.total,0);const count=monthData.reduce((s,m)=>s+m.count,0);
 const years=useMemo(()=>{const found=new Set(reports.map(r=>Number(r.id.slice(0,4))).filter(Number.isFinite));found.add(new Date().getFullYear());return [...found].sort((a,b)=>b-a)},[reports]);
 return <main className="min-h-screen bg-blue-100 px-4 py-6 pb-28 text-gray-800 font-paragraph"><div className="mx-auto w-full max-w-md space-y-5">
  <button onClick={()=>navigate('/room/'+roomId)} className="flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="h-4 w-4"/>Back to Room</button>
  <header className="rounded-2xl bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><div className="rounded-xl bg-indigo-100 p-3 text-indigo-700"><ChartNoAxesColumnIncreasing className="h-6 w-6"/></div><div><h1 className="text-xl font-bold">Monthly Expense Report</h1><p className="text-xs text-slate-500">Room ke har mahine ke kharch ka record</p></div></div></header>
  <section className="rounded-2xl bg-[#ad895b] p-5 text-white shadow-[0px_1px_5px_0px_#000000]"><div className="mb-3 flex items-center justify-between"><p className="text-sm font-medium">Total Cost • {year}</p><CalendarDays className="h-5 w-5"/></div><p className="text-3xl font-extrabold">₹{total.toLocaleString('en-IN')}</p><p className="mt-2 text-xs text-white/90">{count} expenses recorded in {year}</p></section>
  <section className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 shadow-sm"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-bold text-yellow-950">Yearly Cost Graph</h2><p className="text-xs text-yellow-800">Month-wise animated expense bars</p></div><select aria-label="Select year" value={year} onChange={e=>setYear(Number(e.target.value))} className="rounded-lg border border-yellow-300 bg-white px-2 py-2 text-sm font-semibold">{years.map(y=><option key={y} value={y}>{y}</option>)}</select></div>
   <div className="flex h-48 items-end gap-2 border-b border-yellow-300 px-1 pt-3">{monthData.map((m,i)=><div key={m.name} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><div className="flex h-full w-full items-end justify-center"><motion.div initial={{height:0}} animate={{height:m.total?Math.max(5,(m.total/max)*100)+'%':0}} transition={{duration:.7,delay:i*.035,ease:'easeOut'}} title={'₹'+m.total.toLocaleString('en-IN')} className="w-full max-w-5 rounded-t-md bg-gradient-to-t from-blue-700 to-sky-400"/></div><span className="text-[10px] font-semibold text-slate-600">{m.name}</span></div>)}</div>
   <div className="mt-4 space-y-2">{monthData.filter(m=>m.total>0).length?monthData.filter(m=>m.total>0).slice().reverse().map(m=><div key={m.name} className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-2 text-sm"><span className="font-medium text-slate-700">{m.label}</span><span className="font-bold text-red-600">₹{m.total.toLocaleString('en-IN')}</span></div>):<p className="py-5 text-center text-sm text-yellow-900">Is saal ka monthly cost record abhi nahi hai. Naya expense add karne par graph automatically update hoga.</p>}</div>
  </section>
  <section className="rounded-2xl bg-white p-4 shadow-sm"><div className="mb-2 flex items-center gap-2"><ReceiptText className="h-5 w-5 text-blue-700"/><h2 className="font-bold">Permanent Monthly History</h2></div><p className="text-xs leading-relaxed text-slate-500">Admin ke Reset All Data se ye monthly records delete nahi honge. Har naya expense apne month ke total mein add hoga.</p></section>
 </div></main>;
}
