import {sceneScale} from './scene-space.mjs';
// Drag the map with the mouse or a pen, anywhere on the painting, the road or a level. A finger
// scrolls it natively. Fixed furniture keeps its own pointer handling.
const furniture='.map-dock,.map-controls,.chapter-ribbon,.map-companion,.next-goals,.bird-guide,a,input,select,textarea,[role="scrollbar"]';
// A press that moves less than this is a click on whatever lies under it.
const CLICK_SLOP=6;
export function installMapDrag(viewport){
 let drag=null,glide=0;
 const still=()=>{cancelAnimationFrame(glide);glide=0;};
 // Keep moving for a moment after a quick throw, unless the player asked for less motion.
 const throwMap=speed=>{
  if(Math.abs(speed)<.15||document.body.classList.contains('reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let last=performance.now(),top=viewport.scrollTop;
  const step=now=>{const time=Math.min(40,now-last);last=now;top+=speed*time;viewport.scrollTop=top;speed*=.995**time;glide=Math.abs(speed)>.03&&viewport.isConnected?requestAnimationFrame(step):0;};
  glide=requestAnimationFrame(step);
 };
 viewport.addEventListener('pointerdown',e=>{
  still();
  if(e.pointerType==='touch'||e.button!==0||!e.isPrimary||e.target.closest(furniture))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop,scale:sceneScale(),moved:false,speed:0,lastY:e.clientY,lastTime:e.timeStamp};
 });
 viewport.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!(e.buttons&1)){stop();return;}
  const x=(drag.x-e.clientX)/drag.scale,y=(drag.y-e.clientY)/drag.scale;
  if(!drag.moved){
   if(Math.hypot(x,y)<CLICK_SLOP)return;
   // Capture only now, so that a plain click still reaches the level under the pointer.
   drag.moved=true;viewport.setPointerCapture(e.pointerId);viewport.classList.add('is-dragging');
  }
  viewport.scrollLeft=drag.left+x;viewport.scrollTop=drag.top+y;
  const time=e.timeStamp-drag.lastTime;
  if(time>0){drag.speed=.6*drag.speed+.4*(drag.lastY-e.clientY)/drag.scale/time;drag.lastY=e.clientY;drag.lastTime=e.timeStamp;}
 });
 function stop(){drag=null;viewport.classList.remove('is-dragging');}
 viewport.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {moved,speed,lastTime}=drag;stop();if(!moved)return;
  // The browser sends a click after the drag. Swallow that one so no level opens by accident.
  const swallow=click=>{click.preventDefault();click.stopPropagation();};
  addEventListener('click',swallow,{capture:true,once:true});setTimeout(()=>removeEventListener('click',swallow,{capture:true}));
  if(e.timeStamp-lastTime<60)throwMap(speed);
 });
 viewport.addEventListener('pointercancel',stop);viewport.addEventListener('lostpointercapture',stop);
 viewport.addEventListener('wheel',still,{passive:true});
 viewport.addEventListener('dragstart',e=>e.preventDefault());
}
