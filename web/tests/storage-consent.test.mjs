import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
import {storageKeys,savingAllowed,allowSaving,eraseStorage} from '../storage-consent.mjs';
const web=new URL('../',import.meta.url);
const fake=()=>{const items=new Map();return {items,getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,String(v)),removeItem:k=>items.delete(k)};};
test('erasing removes the choice, save, backup and the old cookie',()=>{
 globalThis.localStorage=fake();globalThis.document={cookie:'meadow_storage=yes'};
 assert.equal(savingAllowed(),false);assert.equal(allowSaving(),true);assert.equal(savingAllowed(),true);
 localStorage.setItem('meadow-peaks-profile','{}');localStorage.setItem('meadow-peaks-backup','{}');
 eraseStorage();assert.equal(localStorage.items.size,0);assert.match(document.cookie,/^meadow_storage=; Max-Age=0/);
});
test('blocked storage counts as not saving',()=>{
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('blocked');}});
 assert.equal(savingAllowed(),false);assert.equal(allowSaving(),false);
});
test('the game stores nothing outside the listed keys and contacts no other host',()=>{
 for(const file of readdirSync(web).filter(f=>/\.(mjs|css|html)$/.test(f))){
  const text=readFileSync(new URL(file,web),'utf8');
  for(const [,key] of text.matchAll(/(?:getItem|setItem)\(['"]([^'"]+)/g))assert(storageKeys.includes(key),`${file} uses ${key}`);
  assert.doesNotMatch(text,/\bfetch\(|sendBeacon|XMLHttpRequest|new WebSocket|indexedDB|sessionStorage/,file);
  assert.doesNotMatch(text,/(?:src|href)="https?:|url\(['"]?https?:|import\(?\s*['"]https?:/,file);
 }
});
