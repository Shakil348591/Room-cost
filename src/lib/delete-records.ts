import {collection,doc,getDocs,query,runTransaction,where} from 'firebase/firestore';
import {db} from '@/lib/firebase';

const money=(value:number)=>Math.round(value*100)/100;

// Removes a cost and undoes everything that adding it changed: the payer's paid
// amount, the linked ledger entry and that month's report totals.
export async function deleteExpense(roomId:string,expenseId:string){
 const ledger=collection(db,'rooms',roomId,'transactions');
 const expenseRef=doc(db,'rooms',roomId,'expenses',expenseId);
 let linked=(await getDocs(query(ledger,where('expenseId','==',expenseId)))).docs.map(d=>d.ref);
 // Older ledger entries have no expenseId, so match those by payer, title and amount.
 const legacy=linked.length?[]:(await getDocs(query(ledger,where('type','==','cost-payment')))).docs.filter(d=>!d.data().expenseId);

 return runTransaction(db,async tx=>{
  const expense=await tx.get(expenseRef);
  if(!expense.exists())throw new Error('Yeh cost pehle hi delete ho chuka hai.');
  const data=expense.data();
  const amount=Number(data.amount||0);
  const title=String(data.title||data.reason||'Expense');
  let refs=linked;
  if(!refs.length){
   const match=legacy.find(d=>Number(d.data().amount||0)===amount&&d.data().memberName===data.paidByName&&(d.data().expenseTitle||d.data().notes)===title);
   if(match)refs=[match.ref];
  }

  // All reads must happen before the first write.
  const entries=[];
  for(const ref of refs){const snap=await tx.get(ref);if(snap.exists())entries.push({ref,data:snap.data()})}
  const refunds=new Map<string,number>();
  entries.forEach(entry=>refunds.set(entry.data.memberId,(refunds.get(entry.data.memberId)||0)+Number(entry.data.amount||0)));
  const members=[];
  for(const [memberId,refund] of refunds){const ref=doc(db,'rooms',roomId,'members',memberId);const snap=await tx.get(ref);if(snap.exists())members.push({ref,amount:money(Number(snap.data().amount||0)-refund)})}
  const createdAt=data.createdAt?.toDate?.();
  const reportRef=createdAt?doc(db,'rooms',roomId,'monthlyReports',createdAt.getFullYear()+'-'+String(createdAt.getMonth()+1).padStart(2,'0')):null;
  const report=reportRef?await tx.get(reportRef):null;

  tx.delete(expenseRef);
  entries.forEach(entry=>tx.delete(entry.ref));
  members.forEach(member=>tx.update(member.ref,{amount:member.amount}));
  if(reportRef&&report?.exists())tx.update(reportRef,{totalCost:Math.max(0,money(Number(report.data().totalCost||0)-amount)),expenseCount:Math.max(0,Number(report.data().expenseCount||0)-1)});
  return {title,amount};
 });
}

// Removes an "Add Money" entry and takes that money back off the member.
export async function deletePayment(roomId:string,transactionId:string){
 const ref=doc(db,'rooms',roomId,'transactions',transactionId);
 return runTransaction(db,async tx=>{
  const entry=await tx.get(ref);
  if(!entry.exists())throw new Error('Yeh entry pehle hi delete ho chuki hai.');
  const data=entry.data();
  if(data.type==='cost-payment')throw new Error('Is entry ko Cost History se delete karein.');
  const amount=Number(data.amount||0);
  const memberRef=doc(db,'rooms',roomId,'members',data.memberId);
  const member=await tx.get(memberRef);
  tx.delete(ref);
  if(member.exists())tx.update(memberRef,{amount:money(Number(member.data().amount||0)-amount)});
  return {memberName:String(data.memberName||'Member'),amount};
 });
}
