import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {locations,validate,parse,summarize,since} from './parse.mjs';
test('address matching',()=>{
  const text='PAUL\n3,1\nКафе\n8 029 329-97-75';
  assert.equal(parse(text,locations[4],'google').google,3.1);
  assert.deepEqual(parse(text,locations[3],'google'),{});
  assert.deepEqual(parse('Milano\nРейтинг\n4,7\n1 392 оценки\n+375 44 762-11-11\nОтзывы\n566\n',locations[2],'yandex'),{yandex:4.7,votes:1392,reviews:566});
});
test('anonymous samples',()=>{
  const rows=['20 июня','2026-06-20','19 июня','30 июня 2025','21 декабря','31 ноября',null].map(date=>({date,text:'Ждали кофе'}));
  assert.equal(summarize(rows.slice(2),'2026-12-20'),null);
  assert.deepEqual(summarize(rows,'2026-12-20'),{from:'2026-06-20',size:1,counts:{Ожидание:1,Напитки:1}});
  assert.equal(since('2024-08-31'),'2024-02-29');
  assert.equal(since('2027-01-01'),'2026-07-01');
});
test('archive',()=>{
  const base=runInNewContext(readFileSync('ratings.js','utf8')+';reports')['2026-12-20'];
  assert.deepEqual(Object.keys(base.places).sort(),locations.map(x=>x.id).sort());
  validate(JSON.parse(readFileSync('weekly.json')));
});
