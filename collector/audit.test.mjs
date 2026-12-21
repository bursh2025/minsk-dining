import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {locations} from './parse.mjs';

const read=file=>readFileSync(file,'utf8');
const archive=JSON.parse(read('weekly.json'));
const data=JSON.parse(read('market.json'));
const context=createContext({
  archive,data,location:{hash:''},document:{querySelector(){return {}}}
});
const run=code=>runInContext(code,context);
for(const file of ['projects.js','focus.js','counts.js','dashboard.js']){
  run(read(file).split("root.addEventListener('click'")[0]);
}
run('weekly=archive;market=data');
const {places,scope,route,countersFor,searchPage,reviewPage,platformsPage,planPage,months,priorities,routes,weeklyDelta}
  =run('({places,scope,route,countersFor,searchPage,reviewPage,platformsPage,planPage,months,priorities,routes,weeklyDelta})');

test('four linked screens work for all eight addresses, the PAUL network and the overview',()=>{
  assert.equal(places.length,8);
  assert.equal(scope('paul').length,5);
  assert.deepEqual([...places.map(p=>p.id)].sort(),locations.map(x=>x.id).sort());
  assert.deepEqual(Object.keys(routes),['reach','reviews','media','plan']);
  const html=read('index.html');
  assert.equal(html.match(/<nav[^>]+>[\s\S]+?<\/nav>/)[0].match(/<a /g).length,4);
  for(const key of ['', 'paul',...places.map(p=>p.slug)]){
    const list=scope(key);
    const pages=[searchPage(key,list),reviewPage(key,list),platformsPage(key,list),planPage(key)];
    for(const text of pages)assert.doesNotMatch(text,/undefined|NaN|Бюджет|История|калькулятор|конкуренты/i);
    assert.equal(pages[0].match(/class="advice"/g).length,3);
    assert.equal(pages[2].match(/class="tier level/g).length,4);
    assert.match(pages[2],/Стоит ли вести Relax.by/);
    const first=pages[2].split('data-name="')[1].split('"')[0];
    assert.equal(first,!key||key.startsWith('paul')?'Google и Яндекс Карты':'Instagram');
    assert.equal(pages[3].match(/class="month"/g).length,months.length);
    assert.match(pages[1],/За неделю/);
    for(const p of list)assert.ok(priorities[p.slug].question);
  }
  assert.equal(months.length,13);
  months.forEach(([date,tag],i)=>{
    assert.equal(date,new Date(Date.UTC(2026,11+i)).toISOString().slice(0,7));
    assert.match(tag,/^(?:SEO|AEO|GEO)(?: · (?:AEO|GEO))*$/);
  });
});

test('same-day counts never include votes or the network as a sixth PAUL',()=>{
  const base={'2026-12-21':archive['2026-12-21']};
  const all=countersFor(base,places);
  assert.equal(all.platforms[1].total,4795);
  assert.equal(all.platforms[2].total,476);
  assert.equal(countersFor(base,scope('paul')).platforms[2].total,202);
  assert.equal(all.platforms[0].total,5868);
  assert.equal(all.platforms[0].seen,8);
  assert.equal(countersFor(base,scope('paul')).platforms[0].total,3104);
  assert.equal(all.sum.total,11139);
  assert.equal(all.sum.change,null);
  assert.equal(all.prevDate,'2026-12-14');
});

test('week is seven days, one measure per place and source, missing is not zero',()=>{
  const sample=[{id:'one'},{id:'two'}];
  const baseline={one:{googleCount:5,reviews:10,relax:14,votes:32},two:{reviews:11}};
  const current={one:{googleCount:6,reviews:13,relax:12},two:{reviews:18}};
  const dates={'2027-01-03':baseline,'2027-01-04':current};
  const get=()=>countersFor(dates,sample);
  assert.equal(get().sum.total,49);
  assert.equal(get().sum.change,null);
  dates['2026-12-28']=baseline;
  assert.equal(get().sum.change,9);
  assert.match(weeklyDelta(get().sum),/>\+9</);
  assert.match(weeklyDelta(get().platforms[2]),/>−2</);
  current.two.googleCount=100;
  assert.match(weeklyDelta(get().sum),/>—</);
  delete current.two.googleCount;
  delete current.one.googleCount;
  assert.equal(get().platforms[0].total,null);
  assert.equal(get().sum.change,8);
  current.two.reviews=0;
  assert.equal(get().rows[1].sum.total,0);
  assert.equal(get().rows[1].sum.change,-11);
  dates['2027-01-11']={one:{},two:{}};
  assert.equal(get().stale,true);
  assert.equal(get().day,'2027-01-04');
  assert.equal(countersFor({},sample),null);
});

test('search observations are dated, partial repeats do not replace unobserved values',()=>{
  for(const row of Object.values(data)){
    if(!row.search)continue;
    const search=row.search;
    for(const [key,n] of [['ai',8],['web',18],['relax',18],['maps',18]]){
      if(!search[key])continue;
      const [hits,total]=search[key];
      assert.equal(total,n);
      assert.ok(Number.isInteger(hits)&&hits>=0&&hits<=n);
    }
    if(search.ai||search.aiPlaces){
      assert.ok(search.ai&&search.aiPlaces);
      assert.equal(Object.keys(search.aiPlaces).length,8);
      for(const p of places)assert.equal(typeof search.aiPlaces[p.slug],'boolean');
      assert.ok(Object.values(search.aiPlaces).filter(Boolean).length<=search.ai[0]);
    }
  }
  const old=searchPage('milano',scope('milano'));
  try{
    run("market={...data,'2099-12-01':{search:{web:[12,18]}}}");
    assert.match(searchPage('',places),/<b>12 /);
    assert.equal(searchPage('milano',scope('milano')),old);
  }finally{run('market=data')}
});

test('legacy references and untrusted routes remain usable',()=>{
  for(const [hash,page,k] of [['#overview','reviews',''],['#audit/paul','reach','paul'],['#paul-marx/2026-12-20','reviews','paul-marx'],['#constructor','reach',''],['#media/__proto__','media',''],['#sites','sites','']]){
    context.location.hash=hash;
    assert.deepEqual([...route()],[page,k]);
  }
});

test('search baseline comes from the fixed non-brand query sample',()=>{
  const results=run(read('audit-search.js')+';discovery.slice(0,18).map(([,hits])=>hits)');
  const first=data['2026-12-21'].search;
  const queriesWith=match=>results.filter(rows=>rows.some(([href,brand])=>match(new URL(href),brand))).length;
  assert.ok(results.length===18&&results.every(row=>row.length===5));
  assert.equal(queriesWith((url,brand)=>brand),first.web[0]);
  assert.equal(queriesWith(url=>url.hostname.startsWith('yandex.')&&url.pathname.startsWith('/maps/')),first.maps[0]);
  assert.equal(queriesWith(url=>url.hostname==='relax.by'||url.hostname.endsWith('.relax.by')),first.relax[0]);
});
