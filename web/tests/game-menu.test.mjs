import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {gameMenuMarkup} from '../game-menu.mjs';import {defaults,today} from '../session.mjs';
const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
const actions=html=>[...html.matchAll(/data-action="([^"]+)"/g)].map(m=>m[1]);
const session=(edit={},hand=null)=>({p:{...defaults(),...edit},hand,endless:false,level:7});
test('every menu choice leads somewhere the game handles',()=>{
 for(const [s,screen] of [[session(),'home'],[session({Unlocked:9000,HighestPlayedLevel:9000}),'map'],[session({Unlocked:8},{Won:false}),'play']])
  for(const action of actions(gameMenuMarkup(s,screen)))assert(app.includes(`case'${action.split(':')[0]}'`),action);
});
test('closed places say when they open, and hand choices appear only during a hand',()=>{
 const start=gameMenuMarkup(session(),'home');
 assert.match(start,/lockedFeature:wheel/);assert.match(start,/Opens at level 7/);assert.doesNotMatch(start,/leaveLevel|replay/);
 const during=gameMenuMarkup(session({Unlocked:8},{Won:false}),'play');
 assert.match(during,/leaveLevel/);assert.match(during,/data-action="close"/);
});
test('a collected daily gift cannot be chosen again',()=>{assert.match(gameMenuMarkup(session({Daily:today()}),'home'),/data-action="daily" disabled/);});
