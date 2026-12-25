// The privacy notice. Keep it true to storage-consent.mjs, the Windows host and the hosting provider.
const project='https://github.com/maabra/solitaire-tri-peaks-unlimited';
const link=(url,text)=>globalThis.meadowDesktop?`${text} (${url.replace('https://','')})`:`<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const device=()=>globalThis.meadowDesktop
 ?`<p>The game keeps your progress and settings in your Windows user folder, under <b>AppData\\Local\\MeadowPeaks</b>, with one backup copy. If something goes wrong it may also write an error report there or beside the game. These files are never uploaded.</p>`
 :`<p>If you press Play, your browser's local storage keeps three things: your progress and settings, one backup copy, and a note that saving is on. They stay until you delete them. If you choose to play without saving, nothing is stored.</p>`;
const others=()=>globalThis.meadowDesktop
 ?`<p>The game runs offline. It is drawn by Microsoft WebView2, which may send Microsoft diagnostic data. The optional part follows your Windows setting under <b>Privacy &amp; security &gt; Diagnostics &amp; feedback</b>. We turned off its web address checks and crash uploads. See the ${link('https://privacy.microsoft.com/privacystatement','Microsoft Privacy Statement')}.</p>`
 :`<p>The website is hosted by GitHub Pages. Like any web host, GitHub receives your IP address when your browser loads the game, and logs it for security. We never see it. See the ${link('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement','GitHub Privacy Statement')}.</p>`;
// Build the notice for the browser or Windows version.
export function privacyMarkup(){return `<h2 id="privacy-title">Your privacy</h2><div class="privacy-text" tabindex="0"><p class="privacy-lead">Meadow Peaks has no accounts, ads, analytics or cookies. We do not receive or collect anything about you.</p>
<h3>On your device</h3>${device()}<p>Saving is needed so you can carry on where you stopped. It is used for nothing else.</p>
<h3>Other companies</h3>${others()}
<h3>Your choices</h3><p>In <b>Settings</b> you can export a copy of your save or delete it for good${globalThis.meadowDesktop?'':', and turn saving on if you started without it'}. We hold no copy, so we cannot look up, correct or delete it for you.</p>
<h3>Your rights and contact</h3><p>Meadow Peaks is published by <b>maabra</b>. For privacy questions, use the ${link(project+'/issues','project page')}; messages there are public. Under the GDPR you can ask for access, correction, deletion, restriction or a copy of personal data, object to its use, and complain to your data protection authority. In Croatia that is ${link('https://azop.hr','AZOP')}.</p>
<p class="meta">Last updated 25 December 2026</p></div>`;}
// Show the notice above whatever is open, including the title screen.
export function showPrivacy(){
 if(document.querySelector('#privacy-notice'))return;
 const notice=document.createElement('dialog');notice.id='privacy-notice';notice.setAttribute('aria-labelledby','privacy-title');
 notice.innerHTML=privacyMarkup()+'<button class="primary privacy-close" autofocus>Close</button>';
 notice.addEventListener('close',()=>notice.remove());notice.querySelector('.privacy-close').addEventListener('click',()=>notice.close());
 document.body.append(notice);notice.showModal();
}
