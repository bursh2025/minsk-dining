import test from 'node:test';
import assert from 'node:assert/strict';
import {cafeReviews,paulReviews,collectRelax} from './relax.mjs';
import {locations,validate} from './parse.mjs';

const cafes={
  'cafe-deparis.relax.by':'Café de Paris\n164 отзыва 3.6\nМинск, ул. К. Маркса, 8 до 00:00 164 отзыва 3.6\nБронировать',
  'michel.relax.by':'MICHEL café\n19 отзывов 3.6\nМинск, ул. Карла Маркса, 9 до 23:00 19 отзывов 3.6\nТелефоны',
  'milanocafe.relax.by':'Кафе Milano\n91 отзыв 3.5\nМинск, ул. Володарского, 19 до 23:00 91 отзыв 3.5\nТелефоны'
};
const paul=[
  ['paul','Интернациональная, 21','176 отзывов'],
  ['paul-1','Петра Мстиславца, 11','7 отзывов'],
  ['paul-2','Победителей, 65','4 отзыва'],
  ['paul-4','Независимости, 48','13 отзывов'],
  ['paul-7','К.Маркса, 17','2 отзыва']
].map(([key,address,label])=>({text:'Paul (Поль)\n'+address+'\n'+label,links:[{host:key+'.relax.by',label}]}));

test('Relax.by matches the profile, title and exact street number',()=>{
  assert.deepEqual(Object.keys(cafes).map(k=>cafeReviews(k,cafes[k])),[164,19,91]);
  const k='michel.relax.by',body=cafes[k];
  assert.equal(cafeReviews(k,body.replace(', 9',', 90')),undefined);
  assert.equal(cafeReviews(k,body.replace('MICHEL','Other')),undefined);
  assert.equal(cafeReviews(k,body.replace('19 отзывов','99 отзывов')),undefined);
  assert.equal(cafeReviews(k,body.replaceAll('19 отзывов','0 отзывов')),0);
  assert.equal(cafeReviews(k,body.replaceAll('19 отзывов','1\u00a0234 отзыва')),1234);
  assert.equal(cafeReviews(k,body.replaceAll('19 отзывов','19 оценок')+' 4 отзыва'),undefined);
});

test('PAUL gets counters per address, never the network count or a different branch',()=>{
  assert.deepEqual(paulReviews(paul),{'106379170969':176,'210637050046':2,'210720313594':13,'192106098226':7,'174417984424':4});
  assert.deepEqual(paulReviews([{...paul[0],links:paul[4].links}]),{});
  assert.deepEqual(paulReviews([{...paul[0],text:'Paul 202 отзыва'}]),{});
  assert.deepEqual(paulReviews([paul[0],paul[0]]),{});
  assert.equal(cafeReviews('paul-7.relax.by','Paul Минск ул. К.Маркса, 17 202 отзыва'),undefined);
});

function fakePage(status){
  return {
    calls:[],
    async goto(url){this.calls.push(url);return {status:()=>status,ok:()=>status===200}},
    url(){return this.calls.at(-1)},
    locator(){return {innerText:async()=>cafes[new URL(this.url()).hostname]||'Контакты',evaluateAll:async()=>paul}},
    async waitForTimeout(){}
  };
}
test('Relax.by fills gaps independently and preserves measurements already present',async()=>{
  const page=fakePage(200);
  const day={'106379170969':{relax:175},'1321672131':{relax:163,google:4.3}};
  await collectRelax(page,day);
  assert.equal(page.calls.length,3);
  assert.deepEqual(day['1321672131'],{relax:163,google:4.3});
  assert.deepEqual(locations.map(p=>day[p.id].relax),[163,19,91,175,2,13,7,4]);
  validate({'2026-12-21':day});
  day['106379170969'].relax=2.5;
  assert.throws(()=>validate({'2026-12-21':day}),/Invalid relax/);
});
test('Relax.by stops on access restrictions without clearing other providers',async()=>{
  for(const status of [403,429]){
    const page=fakePage(status),day={'1393492015':{reviews:570}};
    await collectRelax(page,day);
    assert.equal(page.calls.length,1);
    assert.deepEqual(day,{'1393492015':{reviews:570}});
  }
});
