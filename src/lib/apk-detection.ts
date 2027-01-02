import {useEffect,useState} from 'react';

export function useIsApkWebView(){
 const [isApk,setIsApk]=useState(false);
 useEffect(()=>{
  let detected=false;let observer:MutationObserver|undefined;let timer:number|undefined;
  const mark=()=>{if(detected)return;detected=true;setIsApk(true);observer?.disconnect();if(timer)window.clearInterval(timer)};
  const check=()=>{
   const ua=navigator.userAgent||'';
   const webView=ua.includes('; wv)')||ua.includes(';wv)')||(ua.includes('Version/')&&ua.includes('Chrome/')&&ua.includes('Mobile'));
   const standalone=window.matchMedia?.('(display-mode: standalone)').matches||Boolean((navigator as Navigator & {standalone?:boolean}).standalone);
   const androidAppReferrer=document.referrer.startsWith('android-app://');
   const downloadButton=document.querySelector<HTMLElement>('[data-room-cost-download-apk]');
   const explicitApkMarker=document.documentElement.getAttribute('data-room-cost-apk')==='true'||(window as any).__ROOM_COST_APK__===true;
   const hiddenByApp=Boolean(downloadButton&&window.getComputedStyle(downloadButton).display==='none');
   if(explicitApkMarker||webView||standalone||androidAppReferrer||hiddenByApp)mark();
  };
  check();
  if(!detected){observer=new MutationObserver(check);observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});timer=window.setInterval(check,300)}
  return()=>{observer?.disconnect();if(timer)window.clearInterval(timer)};
 },[]);
 return isApk;
}
