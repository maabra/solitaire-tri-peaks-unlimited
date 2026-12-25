// Card art. One hidden sprite holds the vector suits, so a card only references a symbol and
// stays sharp at every size. The painted court birds come from assets/wood/courts.png.
const suits=[
 '<path d="M50 6C44 26 10 40 10 64c0 15 11 23 22 23 6 0 11-2 14-6-1 7-4 11-9 14h26c-5-3-8-7-9-14 3 4 8 6 14 6 11 0 22-8 22-23C90 40 56 26 50 6z"/>',
 '<path d="M50 93C20 70 7 54 7 34 7 19 18 9 30 9c9 0 16 5 20 13 4-8 11-13 20-13 12 0 23 10 23 25 0 20-13 36-43 59z"/>',
 '<path d="M50 4c9 18 20 32 35 46-15 14-26 28-35 46-9-18-20-32-35-46C30 36 41 22 50 4z"/>',
 '<path d="M50 6a21 21 0 0 1 19 30 21 21 0 1 1-15 37c1 11 4 17 10 22H36c6-5 9-11 10-22a21 21 0 1 1-15-37A21 21 0 0 1 50 6z"/>'
];
const star='<path d="M50 5l13 29 32 4-24 22 7 32-28-16-28 16 7-32L5 38l32-4z" fill="#ffd34d" stroke="#ee9a12" stroke-width="4" stroke-linejoin="round"/>';
// Add the sprite once per document. Rendering a card without it would leave blank faces.
export function installCardArt(root=document){
 if(root.querySelector('#card-art'))return;
 const symbol=(id,art,fill='')=>`<symbol id="${id}" viewBox="0 0 100 100"${fill}>${art}</symbol>`;
 root.body.insertAdjacentHTML('beforeend',`<svg id="card-art" width="0" height="0" style="position:absolute" aria-hidden="true">${suits.map((art,i)=>symbol('suit-'+i,art,' fill="currentColor"')).join('')}${symbol('court-0',star)}</svg>`);
}
const use=id=>`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${id}"/></svg>`;
// Draw one suit symbol in the card's current color.
export const suitArt=suit=>use('suit-'+suit);
// Courts and Wild cards get a portrait. Number cards show their suit instead.
export const portraitArt=(rank,suit)=>rank>10?`<i class="court court-${rank}"></i>`:rank===0?use('court-0'):suitArt(suit);
