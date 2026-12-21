import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {locations,validate,parse,since,mskDay} from './parse.mjs';
import {mergeGoogle} from './google.mjs';

const cafe='PAUL\n3,1\nКафе\n8 029 329-97-75';
const bakery=locations[4];

test('full Maps card readings are checked against the exact branch and the star total',()=>{
  const place={id:bakery.id,name:'Paul',address:'ул. Карла Маркса 17, Минск',phone:'8 029 329-97-75',
    count:74,stars:[30,5,8,6,25]};
  const reading=(...places)=>({date:mskDay(),places});
  const merged=mergeGoogle({},reading(place));
  assert.deepEqual(merged[mskDay()][bakery.id],{googleCount:74});
  assert.equal(Object.keys(merged[mskDay()]).length,8);
  assert.deepEqual(mergeGoogle(merged,reading(place)),merged);
  assert.throws(()=>mergeGoogle(merged,reading({...place,count:75,stars:[31,5,8,6,25]})));
  assert.throws(()=>mergeGoogle({},reading(place,place)));
  assert.throws(()=>mergeGoogle({},{date:'2000-01-01',places:[place]}));
  for(const field of [{name:'Другой'},{address:'Карла Маркса 170, Минск'},{address:'Карла Маркса 17, Брест'},
    {phone:'8 029 177-22-12'},{count:75},{count:'74'},{stars:[74]},{stars:[75,-1,0,0,0]}]){
    assert.throws(()=>mergeGoogle({},reading({...place,...field})));
  }
});

test('Google accepts only explicit, exact counts for the correct branch',()=>{
  const text='PAUL\n3,1\n205 отзывов\n8 029 329-97-75';
  assert.deepEqual(parse(text,bakery,'google',['205 отзывов']),{googleCount:205});
  assert.deepEqual(parse(text,locations[3],'google'),{});
  assert.deepEqual(parse(cafe,bakery,'google',['Отзывов: 1\u202f203']),{googleCount:1203});
  assert.deepEqual(parse(cafe,bakery,'google',['10 reviews']),{googleCount:10});
  assert.deepEqual(parse(cafe,bakery,'google',['4,3 (208 отзывов)']),{googleCount:208});
  assert.deepEqual(parse(cafe,bakery,'google',['0 отзывов']),{googleCount:0});
  assert.deepEqual(parse(text,bakery,'google',['204 отзыва']),{});
  assert.deepEqual(parse(cafe+'\n121 отзыв',bakery,'google'),{});
});

test('ratings, ambiguous numbers, rounded labels and unrelated counts are omitted',()=>{
  for(const s of ['(213)','3,1 (213)','213 оценок','1,1 тыс. отзывов','1.1K reviews','3.5 stars','1 03 отзыва','Оставить отзыв']){
    assert.deepEqual(parse('PAUL\n'+s+'\n8 029 329-97-75',bakery,'google',[s]),{});
  }
  assert.deepEqual(parse('Другой бренд\n15 отзывов\n8 029 329-97-75',bakery,'google'),{});
});

test('Yandex reports only the reviews tab, independently of ratings and votes',()=>{
  const text='Milano\nРейтинг\n4,7\n1 392 оценки\n+375 44 762-11-11';
  assert.deepEqual(parse(text,locations[2],'yandex'),{});
  assert.deepEqual(parse(text+'\nОтзывы\n566\n',locations[2],'yandex'),{reviews:566});
  assert.deepEqual(parse(text+'\nОтзывы 1 314\n',locations[2],'yandex'),{reviews:1314});
  assert.deepEqual(parse(text+'\nОтзывы\n1,1 тыс.\n',locations[2],'yandex'),{});
  assert.deepEqual(parse('Milano\n+375 44 762-11-11\nОтзывы\n0',locations[2],'yandex'),{reviews:0});
});

test('old samples are still validated and counters cannot contain ratings',()=>{
  const day=Object.fromEntries(locations.map(({id})=>[id,{}]));
  const archive={'2026-12-21':day};
  day[bakery.id]={reviews:697,googleCount:200,relax:2,yandex:4.9,votes:1608,google:3.1,
    sample:{from:'2026-06-21',size:3,counts:{Сервис:2}}};
  validate(archive);
  day[bakery.id].sample.counts.Сервис=4;
  assert.throws(()=>validate(archive),/Invalid sample/);
  day[bakery.id]={googleCount:4.3};
  assert.throws(()=>validate(archive),/Invalid googleCount/);
  assert.equal(since('2024-08-31'),'2024-02-29');
  assert.equal(since('2027-01-01'),'2026-07-01');
});

test('archive',()=>{
  validate(JSON.parse(readFileSync('weekly.json')));
});
