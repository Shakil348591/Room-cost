import {onDocumentWritten} from 'firebase-functions/v2/firestore';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore,FieldValue,Timestamp} from 'firebase-admin/firestore';
import {getAuth} from 'firebase-admin/auth';
initializeApp();const db=getFirestore();const TEN_DAYS=10*24*60*60*1000;
const labels={members:'a room member',expenses:'a cost',transactions:'a payment record',roomTransfers:'room transfer settings',monthlyReports:'a monthly report',resetArchives:'room reset history'};
async function writeNotification(event,collectionName,operation,roomId,sourcePath){
 const actorUid=event.authId||null;let actor='A room member';if(actorUid)try{actor=(await getAuth().getUser(actorUid)).displayName?.trim()||actor}catch{}
 const verb=operation==='create'?'added':operation==='delete'?'deleted':'updated';const subject=labels[collectionName]||'room information';
 await db.collection('rooms').doc(roomId).collection('notifications').add({title:operation==='create'?'New room activity':operation==='delete'?'Room item deleted':'Room updated',message:`${actor} ${verb} ${subject}.`,actorName:actor,actorUid,action:operation,sourceCollection:collectionName,sourcePath,createdAt:FieldValue.serverTimestamp(),expiresAt:Timestamp.fromMillis(Date.now()+TEN_DAYS)});
}
export const logRoomDocumentActivity=onDocumentWritten({document:'rooms/{roomId}/{document=**}',region:'asia-south1'},async event=>{
 const path=String(event.params.document||'');const collectionName=path.split('/')[0]||'room';if(['notifications','notificationReads'].includes(collectionName))return;
 const operation=!event.data?.before?.exists?'create':!event.data?.after?.exists?'delete':'update';await writeNotification(event,collectionName,operation,event.params.roomId,path);
});
export const logRoomSettingsActivity=onDocumentWritten({document:'rooms/{roomId}',region:'asia-south1'},async event=>{
 if(!event.data?.before?.exists||!event.data?.after?.exists)return;await writeNotification(event,'room','update',event.params.roomId,'');
});
