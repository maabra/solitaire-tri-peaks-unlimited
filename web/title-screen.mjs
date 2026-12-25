import {escapeHtml as esc} from './ui-markup.mjs';
import {pipMarkup} from './pip-view.mjs';
import {showPrivacy} from './privacy.mjs';
import {portraitArt,suitArt} from './card-faces.mjs';
// Fetch what the next screen draws while the player is still looking at the title.
const upcomingArt=['map-meadow-v2.png','spring-village.png','road-stone-border.png','game-icons.png','painted-ui-controls.png','wood/plaque-wood.png','wood/board.png','wood/card-back.png','wood/courts.png'];
let current=null;
const card=(rank,label,suit,i)=>`<div class="card title-card" data-suit="${suit}" style="--cw:132px;--i:${i}"><span class="rank">${label}<small>${suitArt(suit)}</small></span><span class="face-suit ${rank>10?'portrait':''}">${portraitArt(rank,suit)}</span></div>`;
// The carved sign and dealt hand, shared by the title and the home screen.
export const titleArt=()=>`<div class="title-cards" aria-hidden="true">${card(11,'J',0,-1.5)}${card(12,'Q',1,-.5)}${card(13,'K',2,.5)}${card(1,'A',3,1.5)}</div><h1 class="title-sign"><span>Meadow Peaks</span><small>A TriPeaks card adventure</small></h1>`;
// Show the title over the game. Resolves when it is left, by Play or by any other game action.
// confirm may return a message to keep the title open, for example when saving is blocked.
// skip adds a second way in, for playing without saving.
export function showTitle({label,note='',confirm=()=>{},skip=null}){
 for(const file of upcomingArt){const art=new Image();art.fetchPriority='low';art.src='assets/'+file;}
 const title=document.createElement('dialog');title.id='title-screen';title.setAttribute('aria-label','Meadow Peaks');
 title.innerHTML=`${titleArt()}<div class="title-pip">${pipMarkup('wave',210)}</div><button class="title-play story-play" autofocus><span>${esc(label)}</span></button><div class="title-foot"><p class="title-note" role="status">${esc(note)}</p>${skip?'<button class="title-skip">Play without saving</button>':''}<button class="title-privacy">Privacy</button></div>`;
 document.body.append(title);title.showModal();
 return new Promise(resolve=>{
  const leave=()=>{if(current!==leave)return;current=null;title.close();title.remove();resolve();};
  const play=()=>{const problem=confirm();if(problem){title.querySelector('.title-note').textContent=problem;return;}leave();};
  current=leave;title.addEventListener('cancel',e=>e.preventDefault());
  title.querySelector('.title-play').addEventListener('click',play);
  title.querySelector('.title-privacy').addEventListener('click',showPrivacy);
  title.querySelector('.title-skip')?.addEventListener('click',()=>{skip();leave();});
 });
}
// Leave the title when something else moves the game on.
export function closeTitle(){current?.();}
