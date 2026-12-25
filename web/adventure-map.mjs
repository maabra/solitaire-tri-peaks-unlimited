import {gameIcon} from './game-art.mjs';
// Shared web/Windows map geometry. Reserve room for the full stop, stars and shadow.
export const MAP_WIDTH=960,MAP_HEIGHT=9400;
import {chapterCorridors} from './generated-content.mjs';
const cache=new Map();
export const MEADOW_TILE_HEIGHT=MAP_WIDTH*1672/940;
// Height of a chapter mural at its natural shape. The map is longer, so the mural fills the top and a mirrored
// copy of its lower part continues from MURAL_JOIN. The painted routes are made to meet exactly at that height.
export const MURAL_HEIGHT=6200,MURAL_JOIN=6000;
// Use the same coordinates as the scenery CSS: a repeating meadow, or a mural and its mirrored lower part.
export function terrainX(chapter,y){
 const index=((chapter-1)%chapterCorridors.length+chapterCorridors.length)%chapterCorridors.length,row=chapterCorridors[index];
 if(index===0)return corridorX(row,((y-MAP_HEIGHT)%MEADOW_TILE_HEIGHT+MEADOW_TILE_HEIGHT)%MEADOW_TILE_HEIGHT/MEADOW_TILE_HEIGHT);
 return y<MURAL_JOIN?muralX(row,y):MAP_WIDTH-muralX(row,y-MAP_HEIGHT+MURAL_HEIGHT);
}
const smooth=f=>f*f*(3-2*f);
// Follow the meadow corridor. Smoothstep stays inside it: no Catmull-Rom overshoot.
function corridorX(row,t){
 const position=t*(row.length-1),i=Math.min(row.length-2,Math.floor(position));return MAP_WIDTH*(row[i]+(row[i+1]-row[i])*smooth(position-i))/100;
}
// Follow the ground painted into a mural. A uniform B-spline is smooth and never leaves the sampled range.
function muralX(row,y){
 const position=Math.max(0,Math.min(1,y/MURAL_HEIGHT))*(row.length-1),i=Math.min(row.length-2,Math.floor(position)),f=position-i,at=k=>row[Math.max(0,Math.min(row.length-1,i+k))];
 return MAP_WIDTH*((1-f)**3*at(-1)+(3*f**3-6*f*f+4)*at(0)+(-3*f**3+3*f*f+3*f+1)*at(1)+f**3*at(2))/600;
}
// Cache the full chapter geometry so drawing, level positions and the gate share identical coordinates.
export function roadFor(chapter=1){
 if(cache.has(chapter))return cache.get(chapter);
 const centers=Array.from({length:100},(_,i)=>{const y=MAP_HEIGHT-260-i*88;return [terrainX(chapter,y),y]});
 const stops=centers.map(p=>[...p]),gate=[terrainX(chapter,355),300];
 const points=Array.from({length:440},(_,i)=>{const y=MAP_HEIGHT-260-i*20;return [terrainX(chapter,y),y]});
 points.push([gate[0],355]);const road={centers,stops,points,gate};cache.set(chapter,road);if(cache.size>12)cache.delete(cache.keys().next().value);return road;
}
// Gate entry is navigation after a saved chapter win, not another reward transaction.
// Unlocked progress keeps gates open for returning players; the final one leads to Endless.
export function chapterGateState(profile,chapter){
 const end=chapter*100,final=chapter===chapterCorridors.length;
 return {end,final,open:!!profile.Stars[end]||profile.Unlocked>end,next:final?null:chapter+1};
}
export const route=roadFor(1).stops;
// Draw the road and landing pads behind level buttons using one shared SVG coordinate space.
export function routeMarkup(chapter=1){const {points,stops}=roadFor(chapter),d=path(points);return `<svg class="map-trail" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="road-stone-${chapter}" width="144" height="144" patternUnits="userSpaceOnUse"><image href="assets/road-stone-border.png" width="144" height="144" preserveAspectRatio="xMidYMid slice"/></pattern></defs><path class="trail-edge-shadow" d="${d}"/><path class="trail-shadow" d="${d}" style="stroke:url(#road-stone-${chapter})"/><g class="stop-landing-shadows">${stops.map(([x,y])=>`<ellipse cx="${x}" cy="${y+11}" rx="47" ry="34"/>`).join('')}</g><path class="trail-sand" d="${d}"/><path class="trail-stitches" d="${d}"/><g class="stop-landings">${stops.map(([x,y],i)=>`<g data-landing="${i}"><ellipse class="stop-landing" cx="${x}" cy="${y+5}" rx="46" ry="35"/><ellipse class="stop-landing-rim" cx="${x}" cy="${y+5}" rx="40" ry="29"/></g>`).join('')}</g></svg>`;}
// Join sampled terrain coordinates without adding curve overshoot between them.
function path(points){return points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)},${y}`).join(' ');}
// Use the common generated-art icon renderer for map furniture.
export function menuIcon(kind){return gameIcon(kind,60)}
