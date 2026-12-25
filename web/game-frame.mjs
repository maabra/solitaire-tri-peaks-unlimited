import {sceneRect} from './scene-space.mjs';
// The game has its own viewport. UI pixels stay UI pixels: never scale the app.
// The cabinet defines a fixed-size game surface. Small browser windows scroll around it
// instead of shrinking every card, label and hit target.
// A phone held sideways is wider than the cabinet, so there the surface widens to reach both edges.
export function frameSize(width=1280,height=720,touch=false){return {width:touch&&width>height?Math.max(1280,Math.min(1640,Math.floor(width/height*720))):1280,height:720};}
// Read the current logical game width rather than the outer browser viewport.
export const gameWidth=()=>document.body.clientWidth;
// Read the current logical game height rather than the outer browser viewport.
export const gameHeight=()=>document.body.clientHeight;
if(typeof document!=='undefined'){
 // Fixed HUD children do not reliably inherit their map's native wheel target.
 // Route wheel input to the nearest scroll area and keep it there at its ends.
 document.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.defaultPrevented)return;
  const target=event.target instanceof Element?event.target:null;
  if(!target)return;
  const menu=target.closest('.map-dock');
  let area=menu?.querySelector('.map-dock-scroll');
  if(!area)for(let node=target;node&&node!==document.body;node=node.parentElement){
   const style=getComputedStyle(node);
   if(/auto|scroll/.test(style.overflowY)&&node.scrollHeight>node.clientHeight+1||/auto|scroll/.test(style.overflowX)&&node.scrollWidth>node.clientWidth+1){area=node;break;}
  }
  area??=target.closest('.map-viewport');
  if(!area)return;
  const unit=event.deltaMode===1?32:event.deltaMode===2?area.clientHeight:1;
  let x=event.deltaX*unit,y=event.deltaY*unit;
  if(event.shiftKey&&!x){x=y;y=0;}
  if(area.scrollHeight<=area.clientHeight+1&&area.scrollWidth>area.clientWidth+1){x+=y;y=0;}
  area.scrollLeft+=x;area.scrollTop+=y;
  event.preventDefault();
 },{passive:false});
 // Measure the centered game origin for effects positioned in local game coordinates.
 const offsets=()=>{const r=sceneRect(document.body),style=document.documentElement.style;style.setProperty('--game-offset-x',r.left+'px');style.setProperty('--game-offset-y',r.top+'px');};
 // A page that fills the screen is laid out at the phone's own size, whatever its viewport tag says.
 const fullScreenZoom=()=>{if(!touch.matches||!(document.fullscreenElement??document.webkitFullscreenElement))return 1;return Math.min(1,innerWidth/Math.max(1280,720*innerWidth/innerHeight));};
 // Recalculate the cabinet's position when the browser viewport changes.
 const fit=()=>{
  const style=document.documentElement.style,zoom=fullScreenZoom(),wide=innerWidth/zoom,tall=innerHeight/zoom,size=frameSize(innerWidth,innerHeight,touch.matches);
  style.zoom=zoom===1?'':String(zoom);
  style.setProperty('--game-width',size.width+'px');style.setProperty('--game-height',size.height+'px');
  style.setProperty('--game-left',Math.max(0,(wide-size.width)/2)+'px');style.setProperty('--game-top',Math.max(0,(tall-size.height)/2)+'px');
  const margin=Math.min(Math.max(0,(wide-size.width)/2),Math.max(0,(tall-size.height)/2));
  style.setProperty('--frame-corner-size',Math.min(88,Math.max(20,margin*1.5))+'px');
  const crest=Math.min(48,Math.max(14,margin*1.25));style.setProperty('--frame-crest-height',crest+'px');style.setProperty('--frame-crest-width',crest*3+'px');
  offsets();
 };
 // Phones are smaller than the cabinet. Ask the browser for a layout viewport that holds all of
 // it, so the page is scaled as one picture and every pointer coordinate stays correct.
 const viewportTag=document.querySelector('meta[name=viewport]'),touch=matchMedia('(pointer: coarse)');
 const fitPhone=()=>{const sideways=innerWidth>innerHeight,edge=sideways?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height);
  const content=touch.matches&&edge<1280?`width=${Math.max(1280,Math.ceil(720*innerWidth/innerHeight))}`:'width=device-width,initial-scale=1';
  if(viewportTag&&viewportTag.content!==content)viewportTag.content=content;
  document.documentElement.classList.toggle('hold-sideways',touch.matches&&!sideways&&edge<700);};
 fitPhone();addEventListener('resize',fitPhone);
 const decorations=document.createElement('div');decorations.id='frame-ornaments';decorations.setAttribute('aria-hidden','true');decorations.innerHTML='<i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i><i class="crest top"></i><i class="crest bottom"></i>';document.documentElement.append(decorations);
 fit();addEventListener('resize',fit);document.addEventListener('fullscreenchange',fit);document.addEventListener('webkitfullscreenchange',fit);new ResizeObserver(fit).observe(document.documentElement);
 addEventListener('scroll',offsets,true);
 // Update the scenery used outside the fixed cabinet without resizing the playable surface.
 const backdrop=()=>{const image=document.querySelector('.map-scenery')?.style.backgroundImage||document.querySelector('.landscape')?.style.backgroundImage;if(image)document.documentElement.style.setProperty('--game-backdrop',image);};
 new MutationObserver(backdrop).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
}
