import React from 'react';
import {AnimatePresence,motion} from 'framer-motion';

export type AddedCost={amount:number;title:string}|null;

export default function CostAddedPopup({cost}:{cost:AddedCost}){
 return <AnimatePresence>{cost&&<motion.div role="status" initial={{opacity:0,scale:.75,y:18}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.85,y:12}} transition={{type:'spring',stiffness:320,damping:22}} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/25 px-6 pointer-events-none">
  <motion.div initial={{scale:.5,rotate:-12}} animate={{scale:1,rotate:0}} transition={{type:'spring',stiffness:380,damping:14}} className="w-full max-w-xs rounded-3xl border border-green-100 bg-white px-8 py-8 text-center shadow-2xl">
   <motion.div initial={{scale:0}} animate={{scale:1}} transition={{delay:.12,type:'spring',stiffness:350,damping:12}} className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-4xl font-bold text-green-600">✓</motion.div>
   <p className="text-xl font-bold text-gray-800">Cost Added!</p>
   <p className="mt-2 text-3xl font-extrabold text-green-700">₹{cost.amount.toLocaleString('en-IN')}</p>
   <p className="mt-1 break-words text-sm font-medium text-gray-600">{cost.title}</p>
   <motion.div initial={{scaleX:0}} animate={{scaleX:1}} transition={{duration:1.8,ease:'linear'}} className="mt-4 h-1 origin-left rounded-full bg-green-500"/>
  </motion.div>
 </motion.div>}</AnimatePresence>;
}
