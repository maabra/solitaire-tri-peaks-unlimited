import {pipMarkup} from './pip-view.mjs';
import {escapeHtml} from './ui-markup.mjs';

// Its timer belongs to the home view, so leaving home cannot keep it running.
class PipHome extends HTMLElement{
 // Build the bubble and start changing thoughts. The home screen supplies them through `source`.
 connectedCallback(){
  this.index=0;
  this.innerHTML='<div class="pip-home-chat"><button class="pip-home-bird bird-help" type="button" aria-label="Another idea from Pip" title="Tap Pip for another idea"></button><div class="pip-home-bubble"><span class="pip-home-thought"></span></div></div>';
  this.querySelector('.pip-home-bird').onclick=()=>this.advance();
  this.timer=setInterval(()=>{
   if(!document.hidden&&!document.querySelector('dialog[open]')&&!this.matches(':hover,:focus-within'))this.advance();
  },9000);
 }
 // Stop the message timer when this element leaves the page.
 disconnectedCallback(){clearInterval(this.timer);}
 // Read thoughts through a function, so a reward collected in a menu is not offered again.
 set source(read){this.read=read;this.paint();}
 // Move to the next home thought and update Pip's expression.
 advance(){this.index++;this.paint();}
 // Show the current thought, with a button when there is somewhere to go.
 paint(){
  const thoughts=this.read?.()??[];if(!thoughts.length)return;
  const {mood,text,action,label}=thoughts[this.index%thoughts.length];
  this.querySelector('.pip-home-bird').innerHTML=pipMarkup(mood,100);
  this.querySelector('.pip-home-bubble').innerHTML=`<span class="pip-home-thought">${escapeHtml(text)}</span>${action?`<button class="pip-home-go primary" data-action="${action}">${label}</button>`:''}`;
 }
}
customElements.define('pip-home',PipHome);
