import {gameIcon} from './game-art.mjs';
import {features,featureUnlocked} from './journey-guide.mjs';
import {today} from './session.mjs';
// Everything the player can do, in one place and in plain words.
export function gameMenuMarkup(session,screen){
 const p=session.p,hand=session.hand&&!session.hand.Won,playing=screen==='play'&&hand;
 // Places that are not open yet say when they will be, and explain themselves when chosen.
 const tile=(icon,label,action,{feature='',note='',off=false}={})=>{
  const locked=feature&&!featureUnlocked(p,feature);
  if(locked){note='Opens at level '+features.find(f=>f.id===feature).level.toLocaleString();action='lockedFeature:'+feature;}
  return `<button class="menu-tile ${locked?'is-locked':''}" data-action="${action}" ${off?'disabled':''}>${gameIcon(icon,44)}<span><strong>${label}</strong>${note?`<small>${note}</small>`:''}</span></button>`;};
 const level='Level '+(hand&&!session.endless?session.level:p.Unlocked).toLocaleString(),claimed=p.Daily===today();
 const groups=[
  ['Play',[
   playing?tile('play','Back to my cards','close'):tile('play',hand?'Continue':'Play','continue',{note:hand&&session.endless?'Endless hand':level}),
   ...(playing?[tile('restart','Start this hand again','replay'),tile('left','Leave this hand','leaveLevel')]:[tile('endless','Endless hands','endless'),tile('home','Home','home')]),
   tile('mapRoute','Level map','map')]],
  ['Prizes',[
   tile('gift','Daily gift','daily',{note:claimed?'Come back tomorrow':'Ready to collect',off:claimed}),
   tile('wheel','Lucky wheel','wheel',{feature:'wheel'}),tile('gems','Gem Garden','gems',{feature:'garden'}),
   tile('compass','All adventures','events',{note:'Picnic, balloon, bingo…'})]],
  ['My things',[
   tile('bag','Helper shop','shop',{note:p.Coins.toLocaleString()+' coins'}),tile('heart','Get hearts','lives',{note:'You have '+p.Hearts}),tile('album','Album','ev:album',{feature:'album'}),
   tile('journal','Journal','journal')]],
  ['Help',[
   tile('ruleBook','How to play','guide'),tile('settings','Settings','settings',{note:'Sound, hints, saving'}),
   tile('fullscreen','Full screen','fullscreen'),tile('lock','Privacy','privacy')]]];
 return `<section class="game-menu"><h2>Menu</h2><div class="menu-groups">${groups.map(([title,tiles])=>`<section><h3>${title}</h3>${tiles.join('')}</section>`).join('')}</div></section>`;
}
