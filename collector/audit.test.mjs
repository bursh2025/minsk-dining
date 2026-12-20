import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

const read=file=>readFileSync(file,'utf8');
const data=JSON.parse(read('market.json'));
const scope=createContext({
  data,URL,location:{hash:''},window:{addEventListener(){}},
  document:{querySelector(){return {}},querySelectorAll(){return []}},
  fetch:()=>new Promise(()=>{})
});
const run=code=>runInContext(code,scope);
for(const [,file] of read('index.html').matchAll(/<script defer src="([\w-]+\.js)/g)){
  if(file!=='showcase.js')run(read(file));
}
run('market=data');
const {startDate,allRivals,discovery,channels,audits,relaxData,slugs}=run(
  '({startDate,allRivals,discovery,channels,audits,relaxData,slugs:entries(reports[baseline]).map(p=>p.slug)})'
);
test('all addresses have comparable evidence and five local alternatives',()=>{
  assert.equal(slugs.length,8);
  assert.equal(Object.keys(channels).length,4);
  for(const key of slugs){
    const c=data[startDate].cards[key];
    assert.ok(c.google>0&&c.google<=5&&c.yandex>0&&c.yandex<=5);
    assert.ok(c.votes>=c.reviews&&c.photos>0&&c.news>=0);
    assert.equal(allRivals[key].length,5);
    assert.equal(new Set(allRivals[key].map(r=>r[0])).size,5);
    for(const [name,type,text,url] of allRivals[key]){
      assert.ok(name&&text&&['Кухня','Рядом','Поиск'].includes(type));
      assert.equal(new URL(url).protocol,'https:');
    }
    assert.ok(audits[key].queries.every(i=>discovery[i]));
    assert.equal(audits[key].local.length,4);
  }
  assert.equal(slugs.filter(k=>k.startsWith('paul-')).reduce((n,k)=>n+relaxData[k][2],0),202);
});
test('search claims and budget allocation',()=>{
  assert.equal(discovery.length,22);
  for(const [,rows] of discovery){
    assert.equal(rows.length,5);
    for(const [url,key] of rows){
      assert.equal(new URL(url).protocol,'https:');
      if(key)assert.ok(channels[key]);
    }
  }
  assert.equal(discovery.slice(0,18).filter(([,r])=>r.some(([,brand])=>brand)).length,6);
  assert.equal(discovery.slice(18).flatMap(([,r])=>r).filter(([url])=>new URL(url).hostname.endsWith('uhg.by')).length,4);
  assert.ok(run('Object.values(budgets).every(a=>a.reduce((x,y)=>x+y,0)===100)'));
});
test('audit sections render from the static bundle',()=>{
  for(const page of ['startScreen(list,false)','mediaScreen("")','reachScreen("")','budgetScreen("")','planScreen(list,"")','watchScreen(list)','list.map(p=>locationAudit(p,list)).join("")']){
    const html=run('(()=>{const list=entries(reports[baseline]);return '+page+'})()');
    assert.doesNotMatch(html,/undefined|NaN|javascript:/i);
    for(const [,href] of html.matchAll(/href="([^"]+)"/g))assert.match(href,/^(#|https:\/\/)/);
  }
});
test('history only contains dated public measurements and source notes',()=>{
  for(const [d,row] of Object.entries(data)){
    assert.equal(new Date(d).toISOString().slice(0,10),d);
    assert.ok(Object.keys(row).every(k=>['cards','audience','observations','summary'].includes(k)));
    if(row.summary)assert.ok(typeof row.summary==='string'&&row.summary.length<600);
    for(const [key,f] of Object.entries(row.cards||{})){
      assert.ok(slugs.includes(key));
      for(const field of ['news','photos','votes','reviews'])if(f[field]!=null)assert.ok(Number.isInteger(f[field])&&f[field]>=0);
      if(f.menu)assert.ok(typeof f.menu==='string'&&f.menu.length<130);
    }
    for(const entry of row.observations||[]){
      assert.ok(entry.topic&&entry.note&&entry.note.length<600);
      if(entry.url)assert.equal(new URL(entry.url).protocol,'https:');
    }
  }
});
