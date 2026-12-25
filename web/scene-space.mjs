// Phones ignore the page's viewport width while an element fills the screen, so the frame shrinks the
// scene with CSS zoom instead. Rectangles and touches then arrive in screen pixels, while positions are
// written in scene pixels. These helpers convert between the two.
export function sceneScale(){const width=document.body.offsetWidth;return width&&document.documentElement.style.zoom?document.body.getBoundingClientRect().width/width:1;}
export function sceneRect(node){
 if(!node)return undefined;
 const r=node.getBoundingClientRect(),s=sceneScale();
 return s===1?r:new DOMRect(r.x/s,r.y/s,r.width/s,r.height/s);
}
export function scenePoint(event){const s=sceneScale();return {x:event.clientX/s,y:event.clientY/s};}
