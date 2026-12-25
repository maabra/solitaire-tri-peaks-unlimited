import {showTitle} from './title-screen.mjs';
// Cookies remember permission only; full saves exceed cookie limits and use localStorage.
// Returns true on a first visit, after the player has pressed Play on the title screen.
export async function requireStorageConsent(){
 if(globalThis.meadowDesktop)return false;
 let agreed=false;try{agreed=localStorage.getItem('meadow-storage-consent')==='yes';}catch{}
 if(agreed)return false;
 await showTitle({label:'Play',note:'Playing saves your progress on this device, with a small cookie to remember that. Nothing is sent to a server.',confirm:()=>{
  try{localStorage.setItem('meadow-storage-consent','yes');}catch{return 'Your browser is blocking saves. Allow storage for this site, then press Play again.';}
  document.cookie='meadow_storage=yes; Max-Age=31536000; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
 }});
 return true;
}
