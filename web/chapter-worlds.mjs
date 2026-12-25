import {collectionIndex,CHAPTER_SET_COUNT} from './chapter-collection.mjs';
import {chapterTitles} from './art-catalog.mjs';
import {paintTable,tableTheme} from './table-art.mjs';
// One original portrait mural per campaign chapter; map and Travel Hub share it.
import {SeededRandom} from './core.mjs';
// Look up the original illustrated chapter title through the shared collection index.
export function chapterName(chapter){return chapterTitles[collectionIndex(chapter)];}

const images=new Map();
// Reuse image-loading promises and discard failed entries so a later request can retry.
function load(src){if(src.startsWith('data:'))return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src;});if(!images.has(src))images.set(src,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>{images.delete(src);reject(Error('Artwork unavailable'));};i.src=src;}));return images.get(src);}
// Each chapter has one tall mural, stored at the size the map shows it.
export async function chapterPicture(chapter){
 const index=collectionIndex(chapter);return index===0?'assets/map-meadow-720p.png':'assets/maps/chapter-'+String(index+1).padStart(3,'0')+'.webp';
}
// Ground that covers the join between the two parts of a chapter map.
export const chapterClearing=chapter=>'assets/maps/clearing-'+String(collectionIndex(chapter)+1).padStart(3,'0')+'.webp';
// Each chapter postcard is a landscape view of its painting, without the level path.
export function postcardSource(chapter){
 const index=collectionIndex(chapter);return index===0?'assets/story-meadow.png':'assets/maps/postcard-'+String(index+1).padStart(3,'0')+'.webp';
}
export const chapterPostcard=async chapter=>postcardSource(chapter);
// Crop a small destination preview from the same mural used by the full map.
export async function chapterThumbnail(chapter){const url=await chapterPicture(chapter),image=await load(url),canvas=document.createElement('canvas');canvas.width=120;canvas.height=260;canvas.getContext('2d').drawImage(image,0,Math.max(0,image.height-image.width*260/120),image.width,Math.min(image.height,image.width*260/120),0,0,120,260);return canvas.toDataURL('image/jpeg',.85);}

const tables=new Map();
// Paint the table surface at the size and sharpness it is shown, keeping the latest few.
export async function tableSurface(chapter,width,height,density=1){
 const key=`${chapter===0?'classic':collectionIndex(chapter)}:${width}:${height}:${density}`;if(tables.has(key))return tables.get(key);
 const promise=paintTable(chapter,width,height,density).then(canvas=>canvas.toDataURL('image/jpeg',.92));
 tables.set(key,promise);if(tables.size>6)tables.delete(tables.keys().next().value);try{return await promise;}catch(e){tables.delete(key);throw e;}
}
// Fit the tableau to the selected surface without changing the hand's cover relationships.
export function fitCardTable(root,chapter){
 const shell=root.querySelector('.board-shell');if(!shell)return;shell.classList.add('painted-table');
 const w=Math.round(shell.clientWidth),h=Math.round(shell.clientHeight);if(!w||!h)return;
 // The whole scene is scaled to the window, so measure how many screen pixels one scene pixel covers.
 const scale=shell.getBoundingClientRect().width/shell.offsetWidth*(window.devicePixelRatio||1),density=Math.min(2,Math.max(1,Math.ceil(scale*4)/4)),key=`${chapter}:${w}:${h}:${density}`;
 if(shell.dataset.tableKey===key)return;shell.dataset.tableKey=key;shell.style.backgroundColor=tableTheme(chapter).color;
 tableSurface(chapter,w,h,density).then(url=>{if(shell.isConnected&&shell.dataset.tableKey===key)shell.style.backgroundImage=`url('${url}')`;}).catch(()=>{});
}
