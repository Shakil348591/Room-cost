import {collection,doc,serverTimestamp,Timestamp,writeBatch,WriteBatch} from 'firebase/firestore';
import {auth,db} from '@/lib/firebase';

const TEN_DAYS=10*24*60*60*1000;

export function addRoomNotification(batch:WriteBatch,roomId:string,title:string,message:string){
 const user=auth.currentUser;
 const ref=doc(collection(db,'rooms',roomId,'notifications'));
 batch.set(ref,{
  title,
  message,
  actorUid:user?.uid||null,
  actorName:user?.displayName||'Room member',
  createdAt:serverTimestamp(),
  expiresAt:Timestamp.fromMillis(Date.now()+TEN_DAYS)
 });
}
