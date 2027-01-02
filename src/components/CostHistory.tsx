import {motion} from 'framer-motion';
import {ChevronRight,Droplet,Flame,ShoppingBag,Zap} from 'lucide-react';

type Item={id:string;title?:string;amount:number;paidByName?:string;reason?:string;createdAt?:{toDate?:()=>Date}};

// The icon is picked from whole words in the cost reason; anything else shows ₹.
const categories=[
 {Icon:Flame,style:'bg-orange-100 text-orange-700',words:['gas','cylinder','lpg','गैस','सिलेंडर']},
 {Icon:Zap,style:'bg-yellow-100 text-yellow-700',words:['bijli','bijlee','electric','electricity','current','light','बिजली']},
 {Icon:Droplet,style:'bg-sky-100 text-sky-700',words:['pani','paani','water','jar','पानी']},
 {Icon:ShoppingBag,style:'bg-green-100 text-green-700',words:['sabzi','sabji','vegetable','vegetables','ration','grocery','rice','chawal','atta','aata','dal','daal','oil','tel','milk','doodh','dudh','egg','eggs','anda','chicken','fish','machli','masala','aloo','alu','pyaz','onion','tomato','tamatar','सब्जी','सब्ज़ी','राशन','चावल','आटा','दाल','तेल','दूध','अंडा']},
];

const categoryFor=(text:string)=>{const words=text.toLowerCase().split(/[\s,.+&/()\-]+/);return categories.find(c=>c.words.some(w=>words.includes(w)));};
const money=(value:number)=>'₹'+value.toLocaleString('en-IN');

export default function CostHistory<T extends Item>({expenses,totalCost,onSelect}:{expenses:T[];totalCost:number;onSelect:(item:T)=>void}){
 const today=new Date().toDateString();
 const days=new Map<string,{label:string;total:number;items:T[]}>();
 for(const item of expenses){
  // A cost that is still being saved has no server time yet, so it belongs to today.
  const date=item.createdAt?.toDate?.()??new Date();
  const key=date.toDateString();
  const day=days.get(key)??{label:key===today?'Today':date.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}),total:0,items:[]};
  day.total+=Number(item.amount||0);day.items.push(item);days.set(key,day);
 }
 return <motion.section initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.45,delay:.15}}>
  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE6F3] bg-[#F4F7FC] px-4 py-4 shadow-sm"><div><h3 className="text-sm font-semibold tracking-wide text-gray-800">Cost History</h3><p className="mt-1 text-[11px] text-gray-500">Your room expenses</p></div><div className="text-right"><p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Total Cost</p><p className="mt-0.5 text-lg font-bold tabular-nums text-red-600">{money(totalCost)}</p></div></div>
  {Array.from(days.entries()).map(([key,day])=><div key={key}>
   <div className="mb-2 mt-4 flex justify-between px-1 text-[11px] font-bold tabular-nums text-slate-500"><span>{day.label}</span><span>{money(day.total)}</span></div>
   <div className="space-y-2">{day.items.map((item,i)=>{
    const category=categoryFor(`${item.title||''} ${item.reason||''}`);
    const name=item.paidByName||'Room member';
    return <motion.button type="button" key={item.id} onClick={()=>onSelect(item)} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.25,delay:Math.min(i*.025,.2)}} whileTap={{scale:.985}} className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 text-left shadow-[0_3px_10px_rgba(15,23,42,0.07)] transition-colors hover:bg-slate-50">
     <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${category?category.style:'bg-[#E0ECFF] text-lg font-semibold text-[#1D4ED8]'}`} aria-hidden="true">{category?<category.Icon size={22}/>:'₹'}</span>
     <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-gray-800">{item.title||item.reason||'Expense'}</span><span className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-500"><span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[9px] font-bold uppercase text-violet-700" aria-hidden="true">{Array.from(name)[0]}</span><span className="truncate">Paid by {name}</span></span></span>
     <span className="shrink-0 text-[15px] font-bold tabular-nums text-gray-900">{money(Number(item.amount||0))}</span>
     <ChevronRight size={16} className="shrink-0 text-gray-400" aria-hidden="true"/>
    </motion.button>;})}</div>
  </div>)}
  {expenses.length===0&&<div className="px-4 py-10 text-center"><p className="text-sm font-medium text-gray-600">No costs added yet</p></div>}
 </motion.section>;
}
