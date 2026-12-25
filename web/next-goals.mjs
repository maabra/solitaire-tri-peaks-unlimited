import {gameIcon} from './game-art.mjs';
import {features,featureUnlocked} from './journey-guide.mjs';
import {today} from './session.mjs';
// Everything here only describes progress that Session already saved. Nothing grants rewards.
const GARDEN_WINS=5;
// Short names for places. The guide's own titles are full sentences and do not fit a button.
export const placeNames={garden:'Gem Garden',wheel:'Lucky wheel',missions:'Picnic',album:'Album',tournament:'Trophies',balloon:'Balloon',bingo:'Bingo',regatta:'Regatta',voyage:'Voyage',chest:'Treasure',customize:'Card studio',travel:'Travel Hub',hunt:'Souvenir hunt',trail:'Treasure trail',memory:'Matching garden',tickets:'Ticket trail',postcard:'Postcards',milestones:'Milestones'};
// Find the closest place that campaign progress has not opened yet.
export function nextUnlock(p){return features.filter(f=>f.id!=='customize'&&!featureUnlocked(p,f.id)).sort((a,b)=>a.level-b.level)[0]??null;}
// Coins for a first win with the given stars, before the bonus for unused stock cards.
export function firstWinCoins(level,stars=1){return 100+stars*10+(level%25===0?125:0);}
const bar=(value,total)=>`<span class="goal-bar"><i style="width:${Math.max(0,Math.min(100,value/total*100))}%"></i><b>${value}/${total}</b></span>`;
// List the closest rewards, with the ones that can be collected now first.
export function upcomingGoals(p,day=today()){
 const goals=[],waiting=Math.floor(p.Garden/GARDEN_WINS)-p.GardenClaimed,unlock=nextUnlock(p);
 if(p.Daily!==day)goals.push({id:'daily',icon:'giftClosed',title:'Daily gift',note:'75 coins + 1 heart',action:'daily',ready:true});
 if(waiting>0)goals.push({id:'garden',icon:'giftClosed',title:'Win gift ready!',note:`${waiting*80} coins + ${waiting} heart${waiting>1?'s':''}`,action:'gardenGift',ready:true});
 if(unlock){
  // Measure from the previous unlock so that a distant level still shows visible movement.
  const from=Math.max(1,...features.filter(f=>f.level<unlock.level).map(f=>f.level)),reached=Math.max(p.Unlocked,p.HighestPlayedLevel??0);
  goals.push({id:'unlock',icon:unlock.icon,title:placeNames[unlock.id]??unlock.title,note:`Opens at level ${unlock.level.toLocaleString()}`,value:Math.max(0,reached-from),total:unlock.level-from});
 }
 if(waiting<=0)goals.push({id:'garden',icon:'giftClosed',title:'Win gift',note:'80 coins + 1 heart',value:p.Garden%GARDEN_WINS,total:GARDEN_WINS});
 return goals;
}
// Render goals as a compact list. Ready rewards are buttons; the rest show a progress bar.
export function goalsMarkup(goals,heading){return `<section class="next-goals" aria-label="${heading}"><h2>${heading}</h2>${goals.map(g=>g.ready?`<button class="goal-row is-ready" data-action="${g.action}">${gameIcon(g.icon,44)}<span><strong>${g.title}</strong><small>${g.note}</small></span><em>Collect</em></button>`:`<div class="goal-row">${gameIcon(g.icon,44)}<span><strong>${g.title}</strong><small>${g.note}</small>${bar(g.value,g.total)}</span></div>`).join('')}</section>`;}
// Pick a short cheer for a growing streak. Small streaks stay quiet so the praise means something.
export function streakCheer(streak){if(streak<3)return null;if(streak%5===0)return {word:['Super!','Amazing!','Unstoppable!'][Math.min(2,streak/5-1)],bonus:'+2 cards'};return {word:streak<5?'Nice!':streak<10?'Great!':'Wow!',bonus:'Streak '+streak};}
// The hand is stuck when nothing matches and the stock is empty. Undo and helpers can still save it.
export function outOfMoves(hand){return !!hand&&!hand.Won&&!hand.Failed&&!hand.Stock.length&&!hand.Moves.length;}
