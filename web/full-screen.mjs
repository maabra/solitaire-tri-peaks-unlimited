// Fill the whole screen, and on phones turn the game sideways with it.
const page=()=>document.documentElement;
const current=()=>document.fullscreenElement??document.webkitFullscreenElement??null;
export const fullScreenOn=()=>typeof document!=='undefined'&&!!current();
export const canFillScreen=()=>typeof document!=='undefined'&&!!(page().requestFullscreen??page().webkitRequestFullscreen);
// A game opened from the home screen has no browser bars left to hide.
const openedAsApp=()=>navigator.standalone===true||matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches;
// Call straight from a tap: browsers refuse the request once anything else has been awaited.
// Returns 'on', 'off', 'app' (already without browser bars) or 'unavailable' (iPhone browsers).
export async function toggleFullScreen(){
 if(current()){try{screen.orientation?.unlock?.();}catch{}await (document.exitFullscreen??document.webkitExitFullscreen).call(document);return 'off';}
 if(openedAsApp())return 'app';
 if(!canFillScreen())return 'unavailable';
 try{const root=page();await (root.requestFullscreen??root.webkitRequestFullscreen).call(root,{navigationUI:'hide'});}catch{return 'unavailable';}
 // Android turns the picture sideways by itself. Computers and tablets may refuse, which is fine.
 try{await screen.orientation.lock('landscape');}catch{}
 return 'on';
}
// Steps for browsers that never give a page the whole screen.
export const homeScreenHelp=`<section class="home-screen-help"><h2>Play on the whole screen</h2><p>This browser keeps its bars on the screen. Open Meadow Peaks from your home screen and they go away.</p><ol><li>Tap <strong>Share</strong> in your browser.</li><li>Choose <strong>Add to Home Screen</strong>.</li><li>Open Meadow Peaks from its new icon.</li></ol><p>The new icon can start with its own progress. To bring yours along, use Export and Import in Settings.</p></section>`;
// Phones held upright see a small game. Offer to turn it, or let the player carry on.
export function installTurnSign(onUnavailable){
 const sign=document.createElement('section');sign.id='turn-sign';sign.setAttribute('aria-label','Turn your phone sideways');
 sign.innerHTML=`<div><svg viewBox="0 0 200 150" aria-hidden="true"><g class="turning-phone"><rect x="66" y="13" width="68" height="124" rx="13" fill="#fff8e2" stroke="#4a2812" stroke-width="7"/><rect x="76" y="28" width="48" height="90" rx="4" fill="#65ad35"/><path d="M82 100l18-32 18 32z" fill="#fff3a1"/><circle cx="100" cy="127" r="4" fill="#4a2812"/></g></svg><strong>Turn your phone sideways</strong><p>The cards are much bigger that way.</p><button type="button" class="turn-now">Turn it for me</button><button type="button" class="turn-later">Keep playing like this</button></div>`;
 const turn=sign.querySelector('.turn-now');turn.hidden=!canFillScreen();
 turn.addEventListener('click',async()=>{if(await toggleFullScreen()==='unavailable')onUnavailable();});
 sign.querySelector('.turn-later').addEventListener('click',()=>page().classList.add('upright-chosen'));
 page().append(sign);
}
