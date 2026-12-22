import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Plus, CalendarDays, MoreHorizontal } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
type NavItem = 'home'|'add'|'monthly'|'more';
export default function BottomNavigation(){
 const location=useLocation();const navigate=useNavigate();const {roomId=''}=useParams();const isReport=location.pathname.endsWith('/monthly-report');const [active,setActive]=useState<NavItem>(isReport?'monthly':'home');
 if(!location.pathname.startsWith('/room/')||location.pathname.endsWith('/admin'))return null;
 const closeMore=()=>window.dispatchEvent(new Event('room-cost:close-more'));
 const openAdd=()=>{closeMore();setActive('add');if(isReport){navigate('/room/'+roomId);window.setTimeout(()=>window.dispatchEvent(new Event('room-cost:open-add')),180)}else window.dispatchEvent(new Event('room-cost:open-add'))};
 const openMore=()=>{if(isReport)navigate('/room/'+roomId);window.dispatchEvent(new Event('room-cost:close-add'));setActive('more');document.querySelector<HTMLButtonElement>('header button[aria-label="Open contact menu"]')?.click()};
 const openMonthly=()=>{closeMore();window.dispatchEvent(new Event('room-cost:close-add'));setActive('monthly');navigate('/room/'+roomId+'/monthly-report')};
 const goHome=()=>{closeMore();window.dispatchEvent(new Event('room-cost:close-add'));setActive('home');if(isReport)navigate('/room/'+roomId);else window.scrollTo({top:0,behavior:'smooth'})};
 const cls=(v:NavItem)=>'premium-nav-item'+(active===v?' is-active':'');
 return <nav className="premium-bottom-nav" aria-label="Main navigation">
 <motion.button type="button" className={cls('home')} whileTap={{scale:.96}} onClick={goHome} aria-label="Home" aria-pressed={active==='home'}>{active==='home'&&<motion.span className="premium-nav-active-bg" layoutId="premium-nav-active"/>}<Home/><span>Home</span></motion.button>
 <motion.button type="button" className={cls('add')} whileTap={{scale:.96}} onClick={openAdd} aria-label="Add Cost" aria-pressed={active==='add'}>{active==='add'&&<motion.span className="premium-nav-active-bg" layoutId="premium-nav-active"/>}<Plus/><span>Add Cost</span></motion.button>
 <motion.button type="button" className={cls('monthly')} whileTap={{scale:.96}} onClick={openMonthly} aria-label="Monthly Expense Sheet" aria-pressed={active==='monthly'}>{active==='monthly'&&<motion.span className="premium-nav-active-bg" layoutId="premium-nav-active"/>}<CalendarDays/><span>Monthly</span></motion.button>
 <motion.button type="button" className={cls('more')} whileTap={{scale:.96}} onClick={openMore} aria-label="More options" aria-pressed={active==='more'}>{active==='more'&&<motion.span className="premium-nav-active-bg" layoutId="premium-nav-active"/>}<MoreHorizontal/><span>More</span></motion.button>
 </nav>;
}