import {gameIcon} from './game-art.mjs';
import {pipMarkup} from './pip-view.mjs';
import {features,featureUnlocked} from './journey-guide.mjs';
import {chapterName,postcardSource} from './chapter-worlds.mjs';
import {firstWinCoins} from './next-goals.mjs';
import {fullScreenOn} from './full-screen.mjs';
import {today} from './session.mjs';
// Everything the player can do, in one place and in plain words: the next hand on top, prizes
// as pictures in the middle, and belongings and help on wooden buttons below.
export function gameMenuMarkup(session,screen){
 const p=session.p,hand=session.hand&&!session.hand.Won,playing=screen==='play'&&hand;
 // Places that are not open yet say when they will be, and explain themselves when chosen.
 const place=(feature,action,note)=>feature&&!featureUnlocked(p,feature)?{locked:true,action:'lockedFeature:'+feature,note:'Opens at level '+features.find(f=>f.id===feature).level.toLocaleString()}:{locked:false,action,note};
 const prize=(id,icon,label,action,{feature='',note='',ready=false,off=false}={})=>{
  const at=place(feature,action,note);
  return `<button class="menu-prize ${at.locked?'is-locked':''}" data-action="${at.action}" ${off?'disabled':''} style="--picture:url('assets/menu/${id}.webp')"><i class="menu-medal">${gameIcon(at.locked?'lock':icon,54)}</i><span><strong>${label}</strong><small>${at.note}</small></span>${ready&&!at.locked?'<b class="menu-ready">Ready</b>':''}</button>`;};
 const tile=(icon,label,action,{feature='',note=''}={})=>{
  const at=place(feature,action,note);
  return `<button class="menu-tile ${at.locked?'is-locked':''}" data-action="${at.action}"><i class="menu-medal">${gameIcon(icon,38)}</i><span><strong>${label}</strong>${at.note?`<small>${at.note}</small>`:''}</span></button>`;};
 const step=(icon,label,action)=>`<button class="menu-step" data-action="${action}">${gameIcon(icon,30)}<span>${label}</span></button>`;
 const number=hand&&!session.endless?session.level:p.Unlocked,chapter=Math.ceil(number/100),start=(chapter-1)*100;
 const cleared=Array.from({length:100},(_,i)=>p.Stars[start+i+1]??0).filter(Boolean).length,stars=Object.values(p.Stars).reduce((a,b)=>a+b,0);
 const endless=hand&&session.endless,level='Level '+number.toLocaleString(),claimed=p.Daily===today();
 const play=playing?['Back to my cards',endless?'Endless hand':level,'close']:[hand?'Continue':'Play',endless?'Endless hand':level,'continue'];
 return `<section class="game-menu"><h2>Menu</h2>
<div class="menu-hero" style="--picture:url('${postcardSource(chapter)}')"><div class="menu-pip">${pipMarkup('wave',118)}</div><div class="menu-journey"><small>Chapter ${chapter}</small><strong>${chapterName(chapter)}</strong><div class="menu-progress" role="img" aria-label="${cleared} of 100 levels cleared"><i style="width:${cleared}%"></i><span>${cleared} / 100 levels</span></div><p><span>${stars.toLocaleString()} stars</span>${p.Stars[number]||endless?'':`<span>Win ${firstWinCoins(number)}+ coins</span>`}</p></div><div class="menu-start"><button class="menu-play" data-action="${play[2]}">${gameIcon('play',42)}<span><strong>${play[0]}</strong><small>${play[1]}</small></span></button><div class="menu-steps">${playing?step('restart','Start again','replay')+step('left','Leave','leaveLevel'):step('endless','Endless','endless')+step('home','Home','home')}${step('mapRoute','Map','map')}</div></div></div>
<div class="menu-prizes">${prize('gift','gift','Daily gift','daily',{note:claimed?'Come back tomorrow':'75 coins and a heart',ready:!claimed,off:claimed})}${prize('wheel','wheel','Lucky wheel','wheel',{feature:'wheel',note:session.wheelSpins?'Spin for a prize':'No spins right now',ready:!!session.wheelSpins})}${prize('gems','gems','Gem Garden','gems',{feature:'garden',note:'Play for coins'})}${prize('places','compass','Adventures','events',{note:'Picnic and more'})}</div>
<div class="menu-shelf">${tile('bag','Helper shop','shop',{note:p.Coins.toLocaleString()+' coins'})}${tile('heart','Get hearts','lives',{note:'You have '+p.Hearts})}${tile('album','Album','ev:album',{feature:'album',note:'Your cards'})}${tile('journal','Journal','journal',{note:'Goals and records'})}${tile('ruleBook','How to play','guide',{note:'Rules and tips'})}${tile('settings','Settings','settings',{note:'Sound and hints'})}${tile('fullscreen',fullScreenOn()?'Leave full screen':'Full screen','fullscreen',{note:fullScreenOn()?'':'Bigger cards'})}${tile('lock','Privacy','privacy',{note:'Your data'})}</div></section>`;
}
