// Red-dot "seen" state is kept per device: all roommates share one login,
// so storing it on the account would clear the dot on everyone's phone.
export const NOTIFICATIONS_READ_EVENT='room-cost:notifications-read';
const key=(roomId:string)=>`room-cost:last-read-notification:${roomId}`;

export function getLastReadNotification(roomId:string){
 try{return localStorage.getItem(key(roomId))||''}catch{return ''}
}

export function setLastReadNotification(roomId:string,id:string){
 try{localStorage.setItem(key(roomId),id)}catch{return}
 window.dispatchEvent(new Event(NOTIFICATIONS_READ_EVENT));
}
