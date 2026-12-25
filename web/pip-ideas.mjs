import {features,featureUnlocked,journeyOptions} from './journey-guide.mjs';
import {levelPresentation} from './level-presentation.mjs';
import {mechanicUnlocks} from './progression.mjs';
import {helpers,TOTAL} from './core.mjs';
// Pip's ideas only describe saved progress. Collecting or spending always happens in the place he opens.
const arrivals={5:'Gift cards',1:'Ice cards',2:'Keys and locks',4:'Bombs',6:'Arrow cards',8:'Stone armor',10:'Lanterns',11:'Lucky cards',9:'Vines',12:'Shield cards',15:'Tornadoes',16:'Fog',13:'Sun and moon gates',14:'Color seals'};
// What each waiting reward sounds like. The number comes from the same counts as the map badges.
const waiting={
 album:n=>[`You have ${n} sticker ${n===1?'pack':'packs'} to open.`,'Open','gift'],
 missions:n=>[`${n} picnic ${n===1?'task is':'tasks are'} done. Your coins are waiting!`,'Collect','cheer'],
 hunt:n=>[`You have ${n} ${n===1?'arrow':'arrows'} for the Souvenir Hunt.`,'Hunt','pointRight'],
 bingo:n=>[`You have ${n} Bingo ${n===1?'draw':'draws'} to use.`,'Play','cheer'],
 trail:n=>[`You have ${n} treasure trail ${n===1?'roll':'rolls'}.`,'Roll','surprise'],
 memory:n=>[`You have ${n} ${n===1?'seed':'seeds'} for the Matching garden.`,'Play','curious']
};
// Tips for when nothing needs doing. Each one is true of the rules in every level.
const tips=[
 ['think','Free the cards that cover the most others first.'],
 ['pointRight','Not sure what to play? Tap me during a level and I will pick a card.'],
 ['star','A streak of 5 earns two stars. A streak of 9 earns all three.'],
 ['cheer','Every 5 cards in a row add 2 cards to your pile.'],
 ['curious','Ace goes next to both King and 2.'],
 ['reassure','Your first 3 undos in each level are free.'],
 ['think','Drawing a card ends your streak, so look twice first.'],
 ['wave','Keep a Wild for when your pile is almost empty.']
];
// List what is worth doing now, most useful first. The daily and win gifts already have their own Collect buttons.
export function pipIdeas(session){
 const p=session.p,ideas=[],add=(id,mood,text,action,label)=>ideas.push({id,mood,text,action,label});
 if(p.Hearts===0)add('hearts','sad','We are out of hearts. Match gems to earn one back.','gems','Match gems');
 else if(p.Hearts===1)add('hearts','heart','One heart left. Matching gems earns more.','gems','Match gems');
 if(featureUnlocked(p,'wheel')){
  if(session.wheelSpins>0)add('wheel','surprise',`You have ${session.wheelSpins} lucky ${session.wheelSpins===1?'spin':'spins'} to use.`,'wheel','Spin');
  else if(session.now()>=session.events.a.WheelAt)add('wheel','surprise','Your free daily spin is ready.','wheel','Spin');
 }
 for(const place of journeyOptions(session)){
  if(!(place.badge>0)||!waiting[place.id])continue;
  const [text,label,mood]=waiting[place.id](place.badge);add(place.id,mood,text,place.action,label);
 }
 const hand=session.hand&&!session.hand.Won?session.hand:null;
 if(hand){const left=hand.Removed.filter((gone,i)=>!gone&&(hand.Deal.GoalCards?.[i]??true)).length;add('hand','wave',`${left} ${left===1?'card':'cards'} to go in your ${session.endless?'endless hand':'level '+session.level.toLocaleString()}. Let us finish it!`,'continue','Continue');}
 const wild=helpers.find(h=>h.Id==='wild');
 if(!session.inventory('wild')&&p.Coins>=wild.Price)add('shop','think',`Your bag has no Wilds. One costs ${wild.Price} coins.`,'shop','Shop');
 const level=p.Unlocked,look=levelPresentation(level),soon=Object.entries(mechanicUnlocks).filter(([kind,at])=>arrivals[kind]&&at>=level&&at<=level+5).map(([kind,at])=>[arrivals[kind],at])[0];
 if(!p.Stars[TOTAL]){
  if(soon)add('soon','surprise',`${soon[0]} arrive at ${soon[1]===level?'your next level':'level '+soon[1].toLocaleString()}. I will explain them.`,`preview:${level}`,'Look');
  else if(['gold','diamonds','spades'].includes(look.kind))add('goal','pointRight',`Level ${level.toLocaleString()} only needs its ${({gold:'gold',diamonds:'diamond',spades:'spade'})[look.kind]} cards. Go for those first.`,`preview:${level}`,'Look');
  else if(look.kind==='bonus')add('bonus','gift',`Level ${level.toLocaleString()} is a bonus level: 125 extra coins!`,`preview:${level}`,'Look');
  else if(['hard','expert'].includes(look.kind))add('hard','think',`Level ${level.toLocaleString()} is a tricky one. Bring a helper or two.`,`preview:${level}`,'Look');
 }
 // The newest level that is still short of three stars is the easiest one to remember.
 const short=Object.keys(p.Stars).map(Number).filter(n=>p.Stars[n]<3).sort((a,b)=>b-a)[0];
 if(short)add('stars','star',`Level ${short.toLocaleString()} has ${p.Stars[short]} of 3 stars. A streak of ${p.Stars[short]===1?5:9} earns another.`,`preview:${short}`,'Try again');
 return ideas;
}
// Mix a tip after each idea, so the bubble neither nags nor chats without helping.
export function pipThoughts(session){
 const ideas=pipIdeas(session),thoughts=[];
 for(let i=0;i<Math.max(ideas.length,tips.length);i++){if(ideas[i])thoughts.push(ideas[i]);if(tips[i])thoughts.push({mood:tips[i][0],text:tips[i][1]});}
 return thoughts;
}
