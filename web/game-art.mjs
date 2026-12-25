import {atlasIcon} from './atlas-icon.mjs';
import {chestArt} from './state-art.mjs';
import {pipMarkup} from './pip-view.mjs';
import {semanticIcon} from './semantic-icons.mjs';
const eventNames=['tnt','joker','tornado','fog','pack','trophyCard','arrow','album','boat','helm','balloon','bingo','chest','postcard','travel','missions','pack1','pack2','pack3','pack4','pack5','token','anchor','giftParcel','ruby','compass','rankUp','rankDown','ticket','crown','flag','medal'];
const names=['wild','extra','remove','lucky','ice','thaw','shield','scout','key','lock','bomb','prune','stone','phase','seal','gift','gems','wheel','journal','endless','coins','up','down','hint','undo','peek','settings','home','play','trophy','flower','bag'];
const extraNames=['sound','muted','fullscreen','export','import','shuffle','restart','close','check','clock','left','right','stars','heart','motion','unlocked'];
const aliases={ratingStar:'stars',gift:'giftClosed',keypass:'key',vine:'prune',lantern:'scout',normal:'extra',draw:'extra',replay:'restart',remix:'extra',guide:'ruleBook',shop:'bag',favorite:'bookmark',continue:'play',next:'play',nextUnlocked:'play',locate:'mapRoute',daily:'gift',gardenGift:'flower',goto:'mapRoute',share:'dealCode',openDeal:'dealCode',gemHint:'hint',newGems:'flower'};
// Keep icon markup behind one helper so generated art, sizes and accessible text can be
// updated consistently instead of letting menus fall back to platform-specific emoji.
export function gameIcon(name,size=32){name=aliases[name]??name;if(name==='gems')return atlasIcon('painted-garden-jewels.png',1,3,2,1536,1024,size,'painted-icon');if(['chest','chestClosed','chestOpen'].includes(name))return chestArt(name==='chestClosed'?0:2,name==='chestOpen',size);if(name==='pipGuide')return pipMarkup('curious',size);const drawn=semanticIcon(name,size);if(drawn)return drawn;const event=eventNames.indexOf(name);if(event>=0)return atlasIcon('event-icons.png',event,8,4,1774,887,size,'event-icon');const extra=extraNames.indexOf(name),i=extra>=0?extra:names.indexOf(name);if(i<0)return semanticIcon('unknown',size);return extra>=0?atlasIcon('interface-icons.png',i,4,4,1254,1254,size,'interface-icon'):atlasIcon('game-icons.png',i,8,4,1774,887,size);}


export const kindIcon=['extra','ice','key','lock','bomb','gift','up','down','stone','prune','scout','lucky','shield','phase','seal','tornado','fog'];
// Replace supported semantic placeholders with the common generated-art presentation.
export function decorateIcons(root=document){for(const b of root.querySelectorAll('button[data-action]')){if(b.matches('.card,.gem,.story-node, .map-icon,.tool,.shell-close,.title-play,.home-privacy,[data-action=close]')||b.querySelector('.game-icon'))continue;const action=b.dataset.action.split(':')[0],name=aliases[action]??(names.includes(action)||extraNames.includes(action)?action:null);if(!name)continue;if(b.firstChild?.nodeType===3)b.firstChild.textContent=b.firstChild.textContent.replace(/^[^\p{L}\p{N}]+/u,'');b.insertAdjacentHTML('afterbegin',gameIcon(b.classList.contains('brand')?'flower':name,b.classList.contains('brand')?30:b.classList.contains('close')?28:23));b.classList.add('icon-button')}}
