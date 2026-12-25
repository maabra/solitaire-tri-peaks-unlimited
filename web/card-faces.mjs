// Original vector card art. One hidden sprite holds the suits and court portraits, so a card
// only references a symbol and stays sharp at every size. Court clothes take the suit color.
const suits=[
 '<path d="M50 6C44 26 10 40 10 64c0 15 11 23 22 23 6 0 11-2 14-6-1 7-4 11-9 14h26c-5-3-8-7-9-14 3 4 8 6 14 6 11 0 22-8 22-23C90 40 56 26 50 6z"/>',
 '<path d="M50 93C20 70 7 54 7 34 7 19 18 9 30 9c9 0 16 5 20 13 4-8 11-13 20-13 12 0 23 10 23 25 0 20-13 36-43 59z"/>',
 '<path d="M50 4c9 18 20 32 35 46-15 14-26 28-35 46-9-18-20-32-35-46C30 36 41 22 50 4z"/>',
 '<path d="M50 6a21 21 0 0 1 19 30 21 21 0 1 1-15 37c1 11 4 17 10 22H36c6-5 9-11 10-22a21 21 0 1 1-15-37A21 21 0 0 1 50 6z"/>'
];
// Eyes, cheeks and beak are shared; plumage, hats and collars tell the three courts apart.
const face=(beak='#ff9f1c')=>`<circle cx="37" cy="52" r="7.5" fill="#2a2140"/><circle cx="63" cy="52" r="7.5" fill="#2a2140"/><circle cx="39.5" cy="49" r="2.7" fill="#fff"/><circle cx="65.500" cy="49" r="2.700" fill="#fff"/><ellipse cx="28" cy="62" rx="5.500" ry="3.600" fill="#ff7d7d" opacity=".55"/><ellipse cx="72" cy="62" rx="5.500" ry="3.600" fill="#ff7d7d" opacity=".55"/><path d="M42 60q8-6 16 0-2 9-8 10-6-1-8-10z" fill="${beak}"/><path d="M42 60q8 3 16 0" fill="none" stroke="#c96a08" stroke-width="1.600"/>`;
const courts={
 11:`<path d="M12 100q4-23 38-23t38 23z" fill="currentColor"/><path d="M34 80l16 13 16-13-5-4H39z" fill="#fff"/><path d="M50 93l-5 7h10z" fill="#ffd34d"/><circle cx="50" cy="53" r="31" fill="#7fd0f5"/><path d="M50 40c-17-6-27 6-24 21 3 13 13 20 24 20s21-7 24-20c3-15-7-27-24-21z" fill="#eefaff"/><path d="M17 37q5-23 35-24 28 0 32 20-33-10-67 4z" fill="currentColor"/><path d="M16 40q33-15 69-5l-1-6q-34-9-67 5z" fill="#ffd34d"/><path d="M70 20Q76 1 95 3q-1 18-18 23z" fill="#ff6f61"/><path d="M73 23Q82 13 92 6" stroke="#fff" stroke-width="2" fill="none"/>${face()}`,
 12:`<path d="M10 100q3-24 40-24t40 24z" fill="currentColor"/><path d="M25 84q25 20 50 0" fill="none" stroke="#ffe48a" stroke-width="5" stroke-dasharray=".1 7" stroke-linecap="round"/><circle cx="50" cy="54" r="31" fill="#ffb3cf"/><path d="M50 41c-17-6-27 6-24 21 3 13 13 20 24 20s21-7 24-20c3-15-7-27-24-21z" fill="#fff4f8"/><path d="M22 34l2-22 14 11L50 5l12 18 14-11 2 22q-28-11-56 0z" fill="#ffd34d" stroke="#e39a12" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="22" r="4.500" fill="currentColor"/><circle cx="33" cy="26" r="2.800" fill="#fff"/><circle cx="67" cy="26" r="2.800" fill="#fff"/>${face()}<path d="M28 47l-6-4m9 0-4-6m45 10 6-4m-9 0 4-6" stroke="#2a2140" stroke-width="2.400" stroke-linecap="round"/>`,
 13:`<path d="M6 100q4-26 44-26t44 26z" fill="currentColor"/><path d="M20 83q30 26 60 0l6 9q-36 25-72 0z" fill="#fff"/><g fill="#2a2140"><circle cx="30" cy="94" r="2"/><circle cx="50" cy="98" r="2"/><circle cx="70" cy="94" r="2"/></g><circle cx="50" cy="54" r="32" fill="#c98a4b"/><circle cx="36" cy="53" r="16" fill="#fff0d6"/><circle cx="64" cy="53" r="16" fill="#fff0d6"/><path d="M26 66q24 12 48 0-3 21-24 23-21-2-24-23z" fill="#fff"/><path d="M18 35L14 8l19 13L50 2l17 19L86 8l-4 27q-32-13-64 0z" fill="#ffc72e" stroke="#d98a0b" stroke-width="2" stroke-linejoin="round"/><path d="M18 36q32-13 64 0l-1-7q-31-12-62 0z" fill="#ff5a5f"/><circle cx="50" cy="19" r="5" fill="currentColor"/><circle cx="14" cy="8" r="3.500" fill="#fff3b0"/><circle cx="86" cy="8" r="3.500" fill="#fff3b0"/>${face('#ff8a1c')}<path d="M29 42q7-6 14-2m28 2q-7-6-14-2" fill="none" stroke="#7a4a1f" stroke-width="3.500" stroke-linecap="round"/>`
};
const star='<path d="M50 5l13 29 32 4-24 22 7 32-28-16-28 16 7-32L5 38l32-4z" fill="#ffd34d" stroke="#ee9a12" stroke-width="4" stroke-linejoin="round"/>';
// Add the sprite once per document. Rendering a card without it would leave blank faces.
export function installCardArt(root=document){
 if(root.querySelector('#card-art'))return;
 const symbol=(id,art,fill='')=>`<symbol id="${id}" viewBox="0 0 100 100"${fill}>${art}</symbol>`;
 root.body.insertAdjacentHTML('beforeend',`<svg id="card-art" width="0" height="0" style="position:absolute" aria-hidden="true">${suits.map((art,i)=>symbol('suit-'+i,art,' fill="currentColor"')).join('')}${Object.entries(courts).map(([rank,art])=>symbol('court-'+rank,art)).join('')}${symbol('court-0',star)}</svg>`);
}
const use=id=>`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${id}"/></svg>`;
// Draw one suit symbol in the card's current color.
export const suitArt=suit=>use('suit-'+suit);
// Courts and Wild cards get a portrait. Number cards show their suit instead.
export const portraitArt=(rank,suit)=>rank===0||rank>10?use('court-'+rank):suitArt(suit);
