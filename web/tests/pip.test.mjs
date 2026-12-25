import assert from 'node:assert/strict';
import {Hand,K} from '../core.mjs';
import {AdventureHand,adventureDeal} from '../adventure-hand.mjs';
import {advise,bestMove,bombWarning,whyNot,rescueAdvice} from '../pip-advice.mjs';
import {pipIdeas,pipThoughts} from '../pip-ideas.mjs';
import {Session,ProfileStore} from '../session.mjs';
import {features} from '../journey-guide.mjs';
const card=(Rank,extra={})=>({Rank,Suit:1,Kind:0,Strength:0,TemporaryStock:false,...extra});
const slot=(X,BlockedBy=[])=>({X,Row:0,BlockedBy});
const deal=(cards,waste,{stock=[],layout,...rest}={})=>({Layout:layout??cards.map((_,i)=>slot(i)),Cards:cards,Stock:stock,Waste:waste,TemporaryRules:true,...rest});
const owned=bag=>id=>bag[id]??0;

// Every suggestion is legal, asking changes nothing, and covered cards and the stock order stay secret.
let played=0;
for(const level of [3,40,155,355,610,1150,1750,3700,5700,7100,8700,9700])for(const seed of [11,502]){
 const hand=new AdventureHand(adventureDeal(seed,level,false,'MP26'));
 for(let turn=0;turn<150&&!hand.Won&&!hand.Failed;turn++){
  const before=JSON.stringify(hand.capture(0,1,false)),tip=advise(hand);
  assert.equal(JSON.stringify(hand.capture(0,1,false)),before,'asking Pip changed the hand');
  if(tip.card!=null){
   assert(hand.can(tip.card),`level ${level}: ${tip.title}`);
   const blind=new AdventureHand(structuredClone(hand.Deal),structuredClone(hand.capture(0,1,false)));
   blind.Stock.reverse();
   blind.Deal.Cards.forEach((c,i)=>{if(!hand.isExposed(i)&&!hand.Removed[i]&&!hand.Deal.GoalCards?.some((goal,j)=>!goal&&j===i)&&c.Kind===0)c.Rank=c.Rank%13+1;});
   assert.equal(bestMove(blind).index,tip.card,'the answer used a hidden card');
   hand.play(tip.card);played++;
  }else if(hand.Stock.length){assert(tip.target.includes('draw'));hand.draw();}
  else break;
 }
}
assert(played>200);

// Prefer the start of a longer run, and the card that frees others.
const run=new Hand(deal([card(6),card(8),card(9),card(10)],card(7)));
assert.equal(advise(run).card,1);assert.match(advise(run).text,/run of 3/);
const cover=new Hand(deal([card(2),card(6),card(8)],card(7),{layout:[slot(0,[2]),slot(1),slot(2)]}));
assert.equal(advise(cover).card,2);assert.match(advise(cover).text,/uncovers 1 card\./);

// With no match he suggests a draw, a Wild from the bag, or the rescue choices.
const stuck=(stock=[])=>new Hand(deal([card(2),card(3),card(4),card(5)],card(9),{stock}));
assert.match(advise(stuck([card(1),card(1)])).title,/Draw/);
assert.match(advise(stuck([card(1)]),owned({wild:1})).title,/Wild/);
assert.match(advise(stuck(),owned({extra:1})).title,/Fresh cards/);
assert.match(advise(stuck()).target,/showRescue/);

// Bombs: warn while there is time, take one that matches, and offer an owned helper for one that does not.
const bomb=(rank,fuse)=>new Hand(deal([card(rank,{Kind:K.Bomb,Strength:fuse}),card(8),card(9),card(10)],card(7),{stock:[card(1)]}));
assert.equal(bombWarning(bomb(3,9)),null);assert.match(bombWarning(bomb(3,3)).text,/3 turns/);
assert.equal(advise(bomb(6,2)).card,0);
const leadIn=new Hand(deal([card(8),card(9,{Kind:K.Bomb,Strength:3}),card(6)],card(7)));
assert.equal(advise(leadIn).card,0);assert.match(advise(leadIn).text,/clear the bomb on the 9/);
assert.match(advise(bomb(3,2),owned({remove:1})).target,/helper:remove/);
const burst=bomb(3,1);burst.draw();assert(burst.Failed);assert.match(advise(burst).target,/undo/);

// A refused card gets its real reason.
const refuse=(extra,waste=card(7))=>whyNot(new Hand(deal([card(8,extra)],waste)),0);
assert.match(refuse({Kind:K.Lock,Strength:2}).text,/2 more key cards/);
assert.match(refuse({Kind:K.Vine,Strength:2}).text,/without drawing/);
assert.match(refuse({Kind:K.ColorSeal,Strength:0}).text,/black/);
const mismatch=whyNot(new Hand(deal([card(13)],card(7))),0);
assert(!mismatch.blocked);assert.match(mismatch.text,/Queen or Ace/);
assert.equal(whyNot(run,1),null);

// A stuck hand goes back to the untried card, and his offer is really playable after those undos.
const past=new Hand(deal([card(6),card(8),card(9),card(2)],card(7)));past.play(0);
const pick=rescueAdvice(past);assert.equal(pick.choice,'rewind');assert.equal(pick.steps,1);
past.undo();assert(past.can(pick.tip.card));
assert.equal(rescueAdvice(stuck(),owned({}),id=>id==='wild').choice,'wild');

// Ideas follow the save: waiting rewards and low hearts appear, then go once they are used.
const session=new Session(new ProfileStore(null)),ids=()=>pipIdeas(session).map(idea=>idea.id);
session.p.Hearts=1;session.p.Unlocked=60;session.p.HighestPlayedLevel=59;session.p.Stars={58:3,59:1};
assert.equal(ids()[0],'hearts');assert(ids().includes('wheel'));assert(ids().includes('album'));
assert.match(pipIdeas(session).find(idea=>idea.id==='stars').text,/Level 59 has 1 of 3/);
session.p.Hearts=3;session.spinWheel(0);session.events.timedSpin();
assert(!ids().includes('hearts'));assert(!ids().includes('wheel'));
session.p.Wilds=0;assert(ids().includes('shop'));
// Nothing locked is ever offered, at any level.
for(let level=1;level<=10000;level+=97){session.p.Unlocked=session.p.HighestPlayedLevel=level;for(const idea of pipIdeas(session)){const place=features.find(f=>f.action===idea.action);assert(!place||place.id==='garden'||place.level<=level,idea.id+' at '+level);assert(idea.text.length<=100,idea.text);}}
assert(pipThoughts(session).length>=8);
console.log('PASS: Pip plays by the rules, keeps secrets, explains refusals, rescues hands and suggests real rewards.');
