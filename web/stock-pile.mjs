import {motion} from './motion.mjs';
// The stock curves away behind its front card. Fewer layers remain as it runs low.
export const STOCK_LAYERS=5;
export const stockLayers=count=>Math.min(STOCK_LAYERS,Math.max(0,count-1));
// Place one layer: each card further back sits further left, smaller and leaning more.
// Depth 0 is the front card itself, so a drawn card leaves room for depth 1 to move up into.
export function stockPose(depth){
 return `translateX(${(depth*depth*.5-depth*12).toFixed(2)}px) rotate(${(-1.5*depth).toFixed(2)}deg) scale(${(1-.024*depth).toFixed(3)})`;
}
const shade=depth=>`brightness(${(1-.06*depth).toFixed(3)})`;
// Render the layers from the back to the front, so that nearer cards cover farther ones.
export function stockFan(count){
 return Array.from({length:stockLayers(count)},(_,i)=>stockLayers(count)-i).map(depth=>`<i data-depth="${depth}" style="transform:${stockPose(depth)};filter:${shade(depth)}"></i>`).join('');
}
// Move one layer between two depths. Decoration only: it never delays the next draw.
function slide(element,from,to,order,fade=false){
 element.getAnimations().forEach(animation=>animation.cancel());
 element.animate([{transform:stockPose(from),filter:shade(from),opacity:fade?0:1},{transform:stockPose(to),filter:shade(to),opacity:1}],{duration:motion.stockAdvance,delay:order*motion.stockRipple,easing:'cubic-bezier(.3,.7,.3,1.15)',fill:'backwards'});
}
// Show a new stock count. After a draw every card steps forward; added cards push the rest back.
export function updateStock(host,before,after,reduced=false){
 const fan=host.querySelector('.stock-fan'),front=host.querySelector('[data-action="draw"]');
 if(!fan||before===after)return;
 fan.innerHTML=stockFan(after);
 if(reduced||!after)return;
 const step=after<before?1:-1,back=stockLayers(after);
 if(front)slide(front,step>0?1:0,0,0);
 for(const layer of fan.children){const depth=Number(layer.dataset.depth);slide(layer,Math.max(0,depth+step),depth,depth,step>0&&depth===back&&after>STOCK_LAYERS);}
}
// Open the curve when a hand is dealt: every card slides out from behind the front one.
export function openStock(host,reduced=false){
 if(reduced)return;
 for(const layer of host.querySelectorAll('.stock-fan i'))slide(layer,0,Number(layer.dataset.depth),Number(layer.dataset.depth));
}
