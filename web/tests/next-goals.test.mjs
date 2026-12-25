import assert from 'node:assert/strict';
import {defaults,Session,ProfileStore} from '../session.mjs';
import {upcomingGoals,nextUnlock,firstWinCoins,streakCheer,outOfMoves} from '../next-goals.mjs';
// A new player can collect the daily gift and sees two rewards that play will earn.
const fresh=defaults(),day='2026-01-02';
assert.deepEqual(upcomingGoals(fresh,day).map(g=>[g.id,!!g.ready]),[['daily',true],['unlock',false],['garden',false]]);
assert(!upcomingGoals({...fresh,Daily:day},day).some(g=>g.id==='daily'));
// Five unclaimed wins turn the progress bar into one gift, never both at once.
const gift=upcomingGoals({...fresh,Garden:5},day).filter(g=>g.id==='garden');
assert.equal(gift.length,1);assert(gift[0].ready);
assert.equal(upcomingGoals({...fresh,Garden:7,GardenClaimed:1},day).find(g=>g.id==='garden').value,2);
// Progress stays inside its bar at every level, and ends when every place is open.
for(let level=1;level<=10000;level+=7){const p={...fresh,Unlocked:level,HighestPlayedLevel:level},goal=upcomingGoals(p,day).find(g=>g.id==='unlock');if(goal)assert(goal.value>=0&&goal.value<goal.total,'level '+level);}
assert.equal(nextUnlock({...fresh,Unlocked:10000,HighestPlayedLevel:10000}),null);
// The advertised prize must match what Session really pays for a one-star win.
for(const level of [1,25]){
 const s=new Session(new ProfileStore(null));s.p.Unlocked=level;s.start(level);
 Object.assign(s.hand,{Removed:s.hand.Removed.map(()=>true),Stock:[],BestStreak:1});
 assert.equal(s.complete().coins,firstWinCoins(level),'level '+level);
}
// Praise starts at three. Every fifth card reports the engine's two bonus cards.
assert.equal(streakCheer(2),null);assert.equal(streakCheer(5).bonus,'+2 cards');assert.equal(streakCheer(25).word,'Unstoppable!');
// Rescue appears only when nothing can be played or drawn.
const hand={Won:false,Failed:false,Stock:[],Moves:[]};
assert(outOfMoves(hand));for(const change of [{Won:true},{Failed:true},{Stock:[1]},{Moves:[0]}])assert(!outOfMoves({...hand,...change}));
console.log('PASS: next prizes, advertised coins, streak praise and rescue conditions.');
