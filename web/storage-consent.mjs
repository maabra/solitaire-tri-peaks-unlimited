import {showTitle} from './title-screen.mjs';
// Everything the browser game keeps on the device. Nothing is written before the player chooses.
export const storageKeys=['meadow-storage-consent','meadow-peaks-profile','meadow-peaks-backup'];
const clearOldCookie=()=>{if(document.cookie.includes('meadow_storage='))document.cookie='meadow_storage=; Max-Age=0; Path=/; SameSite=Lax';};
// Read the saved choice. A blocked or empty store counts as not saving.
export function savingAllowed(){try{return localStorage.getItem('meadow-storage-consent')==='yes';}catch{return false;}}
// Record the choice to save. Returns false when the browser blocks storage.
export function allowSaving(){try{localStorage.setItem('meadow-storage-consent','yes');return true;}catch{return false;}}
// Remove every saved item, including the cookie written by versions before 2.6.
export function eraseStorage(){for(const key of storageKeys)localStorage.removeItem(key);clearOldCookie();}
// On a first visit, wait for the title screen. The caller must not touch storage when saving is off.
export async function requireStorageConsent(){
 if(globalThis.meadowDesktop)return {firstVisit:false,saving:true};
 // Earlier versions repeated the permission in a cookie. The game no longer uses any.
 clearOldCookie();
 if(savingAllowed())return {firstVisit:false,saving:true};
 let saving=false;
 await showTitle({label:'Play',note:'Your progress is saved on this device only. No tracking, ads or cookies.',
  confirm:()=>{saving=allowSaving();return saving?'':'Your browser is blocking saves. Allow storage for this site, or play without saving.';},
  skip:()=>{saving=false;}});
 return {firstVisit:true,saving};
}
