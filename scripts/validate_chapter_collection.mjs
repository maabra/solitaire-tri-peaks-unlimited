// Verify that every retained chapter has its original linked art assets before packaging.
// This catches missing files that pure engine tests cannot detect.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {campaign} from '../web/generated-content.mjs';
import {TOTAL} from '../web/core.mjs';
import {chapterTitles} from '../web/art-catalog.mjs';
import {tableThemes} from '../web/table-art.mjs';
import {modeScenes} from '../web/mode-scenes.mjs';
import {CHAPTER_SET_COUNT,collectionIndex} from '../web/chapter-collection.mjs';
assert.equal(CHAPTER_SET_COUNT,100);assert.equal(TOTAL,CHAPTER_SET_COUNT*100);assert.equal(campaign.chapterTitles.length,CHAPTER_SET_COUNT);assert.equal(new Set(chapterTitles).size,100);assert.equal(collectionIndex(101),0);
const assets=['map-meadow-720p.png','road-stone-border.png','level-notice-board.png'];for(let n=0;n<4;n++)assets.push(`chapter-backs-${n}.png`);
for(const name of assets){const data=readFileSync(new URL('../web/assets/'+name,import.meta.url));assert.equal(data.subarray(1,4).toString(),'PNG',name);assert.ok(data.readUInt32BE(16)>=500&&data.readUInt32BE(20)>=500,name);}
const webp=['felt','linen','velvet','silk','leather','wood'].map(name=>'tables/'+name);
for(const {cloth,corner} of tableThemes)webp.push('tables/'+cloth,'tables/corner-'+String(corner).padStart(2,'0'));
for(let n=2;n<=100;n++)webp.push('maps/chapter-'+String(n).padStart(3,'0'),'maps/clearing-'+String(n).padStart(3,'0'),'maps/postcard-'+String(n).padStart(3,'0'));
for(const {image} of Object.values(modeScenes))if(image.endsWith('.webp'))webp.push(image.slice(7,-5));
assert.equal(tableThemes.length,100);
for(const name of new Set(webp)){const data=readFileSync(new URL('../web/assets/'+name+'.webp',import.meta.url));assert.equal(data.subarray(0,4).toString()+data.subarray(8,12),'RIFFWEBP',name);assert.equal(data.readUInt32LE(4)+8,data.length,name+' is incomplete');}
console.log('PASS: 100 uniquely named linked chapter sets and all required original image sheets exist.');
