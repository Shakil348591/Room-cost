import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {onAuthStateChanged} from 'firebase/auth';
import {motion} from 'framer-motion';
import {ArrowRight,Bell,CalendarDays,Home,IndianRupee,Users} from 'lucide-react';
import {auth} from '@/lib/firebase';
import {useIsApkWebView} from '@/lib/apk-detection';
import AuthPage from '@/components/pages/AuthPage';
import LoadingScreen from '@/components/LoadingScreen';

export const WELCOME_SEEN_KEY='room-cost:welcome-seen';
const welcomeSeen=()=>{try{return sessionStorage.getItem(WELCOME_SEEN_KEY)==='1'}catch{return false}};

const features=[
 {icon:IndianRupee,title:'Roz ka kharcha',text:'Ration, sabzi, gas: har kharcha turant likhein.'},
 {icon:Users,title:'Har member ka hisaab',text:'Kisne kitna paisa diya, saaf dikhta hai.'},
 {icon:CalendarDays,title:'Monthly report',text:'Poore mahine ka total ek jagah.'},
 {icon:Bell,title:'Notifications',text:'Room ki activity Android app mein dekhein.'},
];
const steps=['Google account se apna Room banayein','Members ke naam jodein','Kharcha likhte jayein'];

// The website shows an introduction first. Signed-in users, the Android app and
// anyone who already passed this page go straight to the login page.
export default function WelcomePage(){
 const isApk=useIsApkWebView();
 const [signedIn,setSignedIn]=useState<boolean|null>(null);
 useEffect(()=>onAuthStateChanged(auth,user=>setSignedIn(Boolean(user))),[]);
 if(signedIn===null)return <LoadingScreen/>;
 if(signedIn||isApk||welcomeSeen())return <AuthPage/>;
 return <main className="min-h-screen bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900 px-5 py-8 text-white">
  <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.5}} className="mx-auto w-full max-w-md">
   <div className="flex items-center gap-3 text-sm font-black tracking-widest"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-blue-300"><Home size={20}/></span>ROOM<span className="-ml-3 text-blue-400">COST</span></div>
   <h1 className="mt-8 text-3xl font-extrabold leading-tight">Roommates ke kharche ka aasaan hisaab</h1>
   <p className="mt-3 text-sm leading-6 text-slate-300">Ek saath rehne walon ke liye: paisa jama karein, kharcha likhein aur balance dekhein.</p>
   <div className="mt-6 grid grid-cols-2 gap-3">{features.map(({icon:Icon,title,text})=><div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4"><Icon className="h-6 w-6 text-blue-300"/><h2 className="mt-3 text-sm font-bold">{title}</h2><p className="mt-1 text-xs leading-5 text-slate-400">{text}</p></div>)}</div>
   <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-blue-300">Kaise shuru karein</h2>
   <ol className="mt-3 space-y-3">{steps.map((step,i)=><li key={step} className="flex items-center gap-3 text-sm text-slate-200"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold">{i+1}</span>{step}</li>)}</ol>
   <Link to="/login" className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 font-bold text-white shadow-lg shadow-blue-900/50">Login / Room banayein <ArrowRight size={18}/></Link>
  </motion.div>
 </main>;
}
