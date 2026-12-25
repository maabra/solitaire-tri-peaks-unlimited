import {collectionIndex} from './chapter-collection.mjs';
// Card tables are painted at the size they are shown, so nothing is ever stretched: a seamless cloth
// tile, light from above, a woven pattern, a gold line and two painted corner ornaments.
// One row per chapter: cloth color, material, corner ornament, woven motif.
const rows=`#115033 felt 0 flower|#09458a felt 1 snow|#d9654a linen 2 wave|#451a4e velvet 3 star|#c4505a silk 4 flower|#c98634 leather 5 sun|#8b76ab linen 6 leaf|#b5430f felt 7 leaf|#044684 velvet 8 snow|#b3a38f silk 9 flower|#c23f3f silk 10 flower|#13284c felt 11 wave|#d09a2c linen 12 sun|#4f7a43 linen 13 leaf|#b48a5c linen 14 flower|#8c3f20 leather 15 gem|#10502f felt 16 leaf|#4b501c felt 17 star|#660217 velvet 18 leaf|#235564 linen 19 wave|#b09a80 silk 9 wave|#5c346f felt 21 flower|#880211 velvet 22 gem|#5d2f1c leather 23 star|#063779 velvet 24 gem|#c65a14 linen 25 flower|#a87a45 linen 26 sun|#7d8696 felt 27 snow|#323234 leather 28 gem|#b87078 silk 29 flower|#bb8936 linen 30 leaf|#5168b8 silk 31 flower|#0a1a45 velvet 32 star|#7b0312 velvet 33 flower|#284426 felt 34 leaf|#1a8797 silk 35 wave|#8f3012 leather 36 gem|#66835a linen 37 flower|#626d36 felt 38 leaf|#8c1411 felt 39 flower|#192a44 leather 40 star|#9d8c72 linen 14 leaf|#262f67 velvet 42 flower|#96491f leather 43 sun|#4e0e36 velvet 44 flower|#743414 felt 45 snow|#0a5171 felt 46 wave|#b8760a leather 47 gem|#5f7093 silk 8 flower|#b86c0f linen 12 sun|#175a4d velvet 16 wave|#a32f3e linen 33 leaf|#08667a velvet 19 gem|#8c1c1a felt 39 leaf|#b06f14 leather 12 gem|#1b569e felt 8 wave|#076a7e silk 35 wave|#7a4a9c linen 42 flower|#8f1719 velvet 22 star|#56602c leather 17 leaf|#0d4c50 felt 46 flower|#5f3080 silk 21 sun|#b64f60 linen 44 star|#144894 linen 31 gem|#bb5f36 leather 43 leaf|#456141 velvet 16 flower|#a08872 silk 11 wave|#4a78ac felt 1 leaf|#6d5d9c linen 36 flower|#4c78a2 linen 0 star|#b0702c velvet 24 sun|#7b7d44 linen 0 flower|#50558f velvet 3 gem|#a44822 leather 11 gem|#9c4430 linen 43 gem|#a96a78 silk 46 flower|#c18d2c linen 25 leaf|#9a3e18 leather 15 star|#4d92a8 silk 8 gem|#bd8118 felt 12 leaf|#374828 felt 34 star|#222568 velvet 32 sun|#855678 silk 42 leaf|#9c4513 felt 44 wave|#6b5da3 felt 21 snow|#0a6c7c linen 35 star|#7c421f felt 18 gem|#5a739e linen 1 star|#a5906f linen 0 leaf|#43536f leather 1 wave|#8c3022 velvet 28 wave|#696a45 linen 38 flower|#0a4431 silk 16 star|#934f5f velvet 44 leaf|#8a5524 leather 40 sun|#a88468 silk 38 star|#b28844 leather 15 sun|#74507f velvet 46 star|#2c4467 silk 3 flower|#a83f44 silk 22 sun`;
export const tableThemes=Object.freeze(rows.split('|').map(row=>{const [color,cloth,corner,motif]=row.split(' ');return Object.freeze({color,cloth,corner:Number(corner),motif});}));
const classic=Object.freeze({color:'#1c5a34',cloth:'felt',corner:0,motif:'gem'});
export const tableTheme=chapter=>chapter===0?classic:tableThemes[collectionIndex(chapter)];
// Small woven shapes, drawn around the origin in a 24 pixel box.
const motifs={
 flower:'M0 -2C-4 -12 4 -12 0 -2M2 -1C10 -8 13 0 2 0M1 2C9 6 4 13 0 2M-1 2C-9 6 -4 13 0 2M-2 -1C-10 -8 -13 0 -2 0',
 snow:'M0 -11V11M-9.5 -5.5L9.5 5.5M-9.5 5.5L9.5 -5.5M-3 -9L0 -6L3 -9M-3 9L0 6L3 9',
 wave:'M-12 2C-8 -6 -4 -6 0 2S8 10 12 2M-12 -5C-8 -13 -4 -13 0 -5S8 3 12 -5',
 star:'M0 -11L2.6 -2.6L11 0L2.6 2.6L0 11L-2.6 2.6L-11 0L-2.6 -2.6Z',
 sun:'M0 -5A5 5 0 1 1 -.01 -5M0 -8V-12M0 8V12M8 0H12M-8 0H-12M5.7 -5.7L8.5 -8.5M-5.7 5.7L-8.5 8.5M5.7 5.7L8.5 8.5M-5.7 -5.7L-8.5 -8.5',
 leaf:'M0 11C-9 4 -7 -6 0 -11C7 -6 9 4 0 11V-6',
 gem:'M0 -11L8 0L0 11L-8 0ZM0 -5L3.6 0L0 5L-3.6 0Z'
};
const images=new Map();
// Share one load per picture, and allow a retry after a failure.
function load(name){
 const src='assets/tables/'+name+'.webp';
 if(!images.has(src))images.set(src,new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>{images.delete(src);reject(Error('Table artwork unavailable'));};image.src=src;}));
 return images.get(src);
}
// Grain size that suits each material at its 512 pixel tile.
const grain={felt:.75,linen:.75,velvet:1,silk:.9,leather:.5,wood:1};
// Lay a gray tile over the color already on the canvas; middle gray leaves it unchanged.
function weave(c,tile,scale,strength,width,height){
 const pattern=c.createPattern(tile,'repeat');pattern.setTransform(new DOMMatrix().scale(scale));
 c.save();c.globalCompositeOperation='hard-light';c.globalAlpha=strength;c.fillStyle=pattern;c.fillRect(0,0,width,height);c.restore();
}
function motifPattern(c,motif,width,height){
 const path=new Path2D(motifs[motif]),step=84;
 c.save();c.lineWidth=1.6;c.lineCap=c.lineJoin='round';
 for(let row=0,y=step/2;y<height+step;row++,y+=step/2)for(let x=row%2?step/2:0;x<width+step;x+=step){
  c.save();c.translate(x,y);c.strokeStyle='#0000002e';c.translate(0,1.2);c.stroke(path);c.translate(0,-1.2);c.strokeStyle='#ffffff1c';c.stroke(path);c.restore();
 }
 c.restore();
}
// Paint one table. Sizes are in scene pixels; density adds sharpness on high-resolution screens.
export async function paintTable(chapter,width,height,density=1){
 const theme=tableTheme(chapter),[cloth,corner]=await Promise.all([load(theme.cloth),load('corner-'+String(theme.corner).padStart(2,'0'))]);
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(width*density));canvas.height=Math.max(1,Math.round(height*density));
 const c=canvas.getContext('2d');c.scale(density,density);c.imageSmoothingQuality='high';
 c.fillStyle=theme.color;c.fillRect(0,0,width,height);
 weave(c,cloth,grain[theme.cloth],.9,width,height);
 motifPattern(c,theme.motif,width,height);
 const lamp=c.createRadialGradient(width/2,height*.38,0,width/2,height*.38,width*.62);
 lamp.addColorStop(0,'#fff4d02e');lamp.addColorStop(.45,'#fff4d00f');lamp.addColorStop(.7,'#00000010');lamp.addColorStop(1,'#00000073');
 c.fillStyle=lamp;c.fillRect(0,0,width,height);
 // The rail throws a soft shadow onto the cloth.
 c.save();c.shadowColor='#000000b0';c.shadowBlur=22*density;c.shadowOffsetY=5*density;c.lineWidth=20;c.strokeStyle='#2a1508';c.strokeRect(-10,-10,width+20,height+20);c.restore();
 const inset=Math.min(13,height*.05),radius=Math.min(26,height*.1);
 for(const [color,line,shift]of [['#00000066',3.4,1.4],['#c8923a',2.4,0],['#ffe7a0',.9,-.5]]){c.strokeStyle=color;c.lineWidth=line;c.beginPath();c.roundRect(inset,inset+shift,width-inset*2,height-inset*2,radius);c.stroke();}
 const size=Math.min(168,width*.2),tall=size*corner.height/(corner.width/2),half=corner.width/2;
 c.shadowColor='#00000080';c.shadowBlur=7*density;c.shadowOffsetY=3*density;
 c.drawImage(corner,0,0,half,corner.height,3,3,size,tall);c.drawImage(corner,half,0,half,corner.height,width-size-3,3,size,tall);
 return canvas;
}
