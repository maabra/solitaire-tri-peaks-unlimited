import {adjacent,helpers,K} from './core.mjs';
// Pip reads the table the way a careful player would: only the faces that are showing, never a
// covered card or the order of the stock. Every line he tries runs through the real rules, so he
// cannot recommend a move the hand would refuse.
const ranks=['Wild','Ace','2','3','4','5','6','7','8','9','10','Jack','Queen','King'],suits=['spades','hearts','diamonds','clubs'];
// Tips count "turns": the menus swap a number of "moves" for the Gem Garden icon.
// How many positions Pip may look at for one answer. This keeps a reply instant on a slow phone.
const LOOKAHEAD=240;
const TORNADO=15,FOG=16;
// Read a card's current face; older hands have no moving faces.
const faceOf=(hand,i)=>hand.face?.(i)??hand.Deal.Cards[i];
const showing=(hand,i)=>hand.isExposed(i)&&(hand.fogVisible?.(i)??true);
const count=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`;
// Say a card's name in full, because suit symbols are hard to tell apart in a sentence.
export const cardName=c=>c.Rank===0?'Wild':`${ranks[c.Rank]} of ${suits[c.Suit]}`;
// Copy the changing part of a hand. The deal is shared because playing a line never alters it.
function branch(hand,change={}){
 const run={};for(const key of ['Removed','Stock','Waste','Score','Streak','BestStreak','FreeUndos','Paid'])run[key]=hand[key];
 return new hand.constructor(hand.Deal,{...run,Mechanics:structuredClone(hand.s),...change});
}
// Count the remaining goal cards underneath each card: the ones that stay stuck until it goes.
function buriedGoals(hand){
 const slots=hand.Deal.Layout,goals=hand.Deal.GoalCards,buried=slots.map(()=>new Set());
 // Covering cards always come later in the layout, so one pass settles every stack.
 slots.forEach((slot,i)=>{if(hand.Removed[i])return;for(const above of slot.BlockedBy??[]){if(!goals||goals[i])buried[above].add(i);for(const below of buried[i])buried[above].add(below);}});
 return buried.map(set=>set.size);
}
// Turns left before a showing bomb goes off.
const fuse=(hand,i)=>faceOf(hand,i).Strength+hand.s.FuseDelay-hand.s.Turns;
const bombs=hand=>hand.Removed.map((_,i)=>i).filter(i=>showing(hand,i)&&faceOf(hand,i).Kind===K.Bomb);
// Value one card on its own: progress first, then what it frees, then the prizes it carries.
function worth(hand,i,buried){
 const c=faceOf(hand,i),goals=hand.Deal.GoalCards;
 let value=(!goals||goals[i]?2:.5)+buried[i]*.35;
 if(c.Kind===K.Bomb)value+=fuse(hand,i)<=4?8:2;
 if(c.Kind===K.Key||c.Kind===K.Gift)value+=2;
 if(c.Pack||c.Arrow||c.Trophy&&c.TrophyTurns>0)value+=.5;
 return value;
}
// Follow a move to the best run that is visible from here.
function follow(hand,i,known,buried,budget){
 budget.left--;
 const value=worth(hand,i,buried),tornado=faceOf(hand,i).Kind===TORNADO;
 // A tornado changes every face, so nothing after it can be planned.
 if(tornado)return {value,cards:1,path:[i]};
 const next=branch(hand);if(!next.play(i))return {value:-Infinity,cards:0,path:[i]};
 const cleared=next.Removed[i],gain=cleared?value+(next.Streak%5===0?1.5:0):.2,cards=cleared?1:0;
 if(next.Failed)return {value:-20,cards:0,path:[i]};
 if(next.Won)return {value:gain+50,cards,path:[i]};
 const best=bestOf(next,known,buried,budget);
 return {value:gain+(best?.value??0)*.95,cards:cards+(best?.cards??0),path:[i,...best?.path??[]]};
}
// Compare the visible moves, sharing the remaining lookahead fairly between them.
function bestOf(hand,known,buried,budget,skip=-1){
 const moves=hand.Moves.filter(i=>known.has(i)&&i!==skip);let best=null;
 for(const [n,i] of moves.entries()){
  if(budget.left<=0)break;
  const share={left:Math.max(1,Math.floor(budget.left/(moves.length-n)))},before=share.left,line=follow(hand,i,known,buried,share);
  budget.left-=before-share.left;
  if(!best||line.value>best.value)best={index:i,...line};
 }
 return best;
}
// Find the strongest move from what is showing, or null when nothing matches.
export function bestMove(hand,skip=-1){
 const known=new Set(hand.Removed.map((_,i)=>i).filter(i=>showing(hand,i)));
 return bestOf(hand,known,buriedGoals(hand),{left:LOOKAHEAD},skip);
}
// Give the one reason that matters most for a move.
function reason(hand,move){
 const i=move.index,c=faceOf(hand,i),next=c.Kind===TORNADO?null:branch(hand);next?.play(i);
 if(next&&!next.Removed[i])return c.Kind===K.Ice?'That thaws the ice. Tap it once more to collect it.':'That chips the armor. Keep tapping to break it.';
 if(next?.Won)return 'That clears the level!';
 if(c.Kind===K.Bomb)return 'That clears the bomb before it goes off.';
 if(c.Kind===TORNADO)return 'It gives every other open card a new number.';
 if(c.Kind===K.Key&&hand.Deal.Cards.some((card,j)=>!hand.Removed[j]&&card.Kind===K.Lock))return 'The key helps open your locked cards.';
 const defused=move.path.slice(1).find(j=>bombs(hand).includes(j)&&fuse(hand,j)<=4);
 if(defused!=null)return `Then you can clear the bomb on the ${cardName(faceOf(hand,defused))}.`;
 const opened=next.Removed.filter((_,j)=>next.isExposed(j)&&!hand.isExposed(j)).length;
 if(move.cards>=3)return `It starts a run of ${move.cards} cards${opened?` and uncovers ${count(opened,'more','more')}`:''}.`;
 if(c.Kind===K.Gift)return 'The gift adds 3 cards to your pile.';
 if(opened)return `It uncovers ${count(opened,'card')}.`;
 if(hand.Deal.Objective&&hand.Deal.GoalCards?.[i])return 'It is one of the cards you need.';
 return hand.Moves.length===1?'It is the only match right now.':'It keeps your streak going.';
}
const cardTip=(hand,move,text)=>({title:`Play the ${cardName(faceOf(hand,move.index))}`,text:text??reason(hand,move),mood:'pointRight',card:move.index,target:`[data-action="card:${move.index}"]`});
const helperTip=(id,text)=>({title:`Use ${id==='wild'?'a Wild':helpers.find(h=>h.Id===id).Name}`,text,mood:'think',target:`[data-action="helper:${id}"]`});
// See how far a Wild would carry the hand from here.
const wildRun=hand=>hand.Waste.Rank===0?null:bestMove(branch(hand,{Waste:{TemporaryStock:false,Kind:0,Strength:0,Rank:0,Suit:0}}));
// Answer "what should I do now?" for the hand on the table. `owned` counts the helpers in the bag.
export function advise(hand,owned=()=>0){
 if(!hand||hand.Won)return null;
 if(hand.Failed)return hand.CanUndo?{title:'Take that back',text:'A fuse ran out. Undo steps back to before it went off.',mood:'reassure',target:'[data-action="undo"]'}:{title:'That fuse got us',text:'Open the Menu and choose Replay for another go at these cards.',mood:'reassure'};
 const ready=!(hand.s.HelperCooldown>0),move=bestMove(hand);
 const danger=bombs(hand).filter(i=>fuse(hand,i)<=2&&i!==move?.index).sort((a,b)=>fuse(hand,a)-fuse(hand,b))[0];
 if(danger!=null&&ready&&!hand.can(danger)){
  const left=count(Math.max(1,fuse(hand,danger)),'turn');
  if(owned('remove'))return helperTip('remove',`The bomb has ${left} left. Remove takes it away safely.`);
  if(owned('shield')&&!(hand.s.ShieldSeconds>0))return helperTip('shield',`The bomb has ${left} left. A Shield pauses the fuse.`);
 }
 if(move)return cardTip(hand,move);
 const wild=ready&&owned('wild')?wildRun(hand):null,stock=hand.Stock.length;
 if(wild&&(wild.cards>=4||stock<=2&&wild.cards>=2))return helperTip('wild',`Nothing matches, but a Wild starts a run of ${wild.cards} cards.`);
 if(stock)return {title:'Draw a card',text:hand.Waste.Rank?`Nothing open matches the ${cardName(hand.Waste)}.${stock===1?' This is your last card.':''}`:'Nothing can be played yet.',mood:'think',target:'[data-action="draw"]'};
 if(ready&&owned('extra'))return helperTip('extra','Your pile is empty. This adds 5 cards.');
 return {title:'We are out of matches',text:'Tap the red button by your cards and I will show you what can still save this hand.',mood:'reassure',target:'[data-action="showRescue"]'};
}
// Warn about the closest showing bomb while there is still time to deal with it.
export function bombWarning(hand,limit=3){
 if(!hand||hand.Won||hand.Failed||hand.s.ShieldSeconds>0)return null;
 const i=bombs(hand).filter(i=>fuse(hand,i)<=limit).sort((a,b)=>fuse(hand,a)-fuse(hand,b))[0];if(i==null)return null;
 return {card:i,title:'Watch the bomb!',text:`The ${cardName(faceOf(hand,i))} goes off in ${count(Math.max(1,fuse(hand,i)),'turn')}. Tap me if you need a way out.`,mood:'surprise',target:`[data-action="card:${i}"]`};
}
// Explain a refused card. `blocked` marks a card whose number does match, where the reason is easy to miss.
export function whyNot(hand,i){
 if(!hand||hand.Won||hand.Failed||!hand.isExposed(i))return null;
 const c=faceOf(hand,i),waste=hand.Waste,target=`[data-action="card:${i}"]`,tip=(title,text,mood='think')=>({title,text,mood,target,blocked:true});
 if(!showing(hand,i))return tip('That card is in fog','Play or draw once and its face shows for one move.');
 if(!adjacent(waste.Rank,c.Rank)){
  const near=[c.Rank===1?13:c.Rank-1,c.Rank===13?1:c.Rank+1].map(r=>ranks[r]);
  return {title:`The ${ranks[c.Rank]} does not match`,text:`It needs a ${near[0]} or ${near[1]} on your pile. You have ${waste.Rank===8||waste.Rank===1?'an':'a'} ${ranks[waste.Rank]}.`,mood:'think',target,blocked:false};
 }
 if(hand.allows(c))return null;
 const keys=Math.max(1,c.Strength)-Math.max(hand.s.Keys,hand.s.HasKey?1:0),run=Math.max(2,c.Strength)-hand.s.Run;
 switch(c.Kind){
  case K.Ice:return tip('Still frozen',`Clear ${count(c.Strength-hand.s.Clears,'more card','more cards')} to thaw it.`);
  case K.Lock:return tip('That card is locked',`Collect ${count(keys,'more key card','more key cards')} first.`);
  case K.Vine:return tip('Vines are holding it',`Clear ${count(run,'more card','more cards')} in a row without drawing.`);
  case K.Gate:return tip('The gate is closed','It opens and closes every move. Play or draw once, then try again.');
  case K.ColorSeal:return tip('Wrong color',`This seal needs a ${c.Strength?'red':'black'} card on your pile. A Wild also works.`);
 }
 return null;
}
// Look back through the free undos for the latest point where another card could have been played.
function betterPast(hand){
 for(let steps=1;steps<=Math.min(hand.FreeUndos,hand.history.length);steps++){
  const past=hand.history.at(-steps),after=steps===1?hand:hand.history.at(-steps+1),mechanics=structuredClone(past.s);
  // Undo never gives time back to an effect that has run out.
  for(const key of Object.keys(mechanics))if(key.endsWith('Seconds'))mechanics[key]=Math.min(mechanics[key],hand.s[key]??0);
  const table=branch(hand,{...past,Mechanics:mechanics}),played=table.Removed.findIndex((gone,i)=>!gone&&after.Removed[i]);
  const move=bestMove(table,played);if(move?.cards)return {steps,move,table};
 }
 return null;
}
// Choose the cheapest way to save a hand with no moves and no stock.
export function rescueAdvice(hand,owned=()=>0,available=()=>true){
 const left=hand.Removed.filter((gone,i)=>!gone&&(hand.Deal.GoalCards?.[i]??true)).length,past=betterPast(hand);
 if(past)return {choice:'rewind',steps:past.steps,text:`Go back ${count(past.steps,'turn')} for free and play the ${cardName(faceOf(past.table,past.move.index))} instead.`,tip:cardTip(past.table,past.move,past.move.cards>=2?`This path has a run of ${past.move.cards} cards.`:'This is the path we have not tried.')};
 const wild=available('wild')?wildRun(hand):null;
 if(wild&&wild.cards>=left)return {choice:'wild',text:'A Wild can finish this level!'};
 if(wild&&wild.cards>=3)return {choice:'wild',text:`A Wild starts a run of ${wild.cards} cards.`};
 if(left>10&&!owned('extra'))return {choice:'replay',text:`${left} cards is a lot. I would save the coins and try again.`};
 if(available('extra'))return {choice:'extra',text:'Five more cards give us the best chance from here.'};
 return {choice:'replay',text:'Let us try these cards again.'};
}
