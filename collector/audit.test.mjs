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
for(const file of ['projects.js','focus.js','counts.js','playbook.js','rivals.js','dashboard.js']){
  run(read(file).split("root.addEventListener('click'")[0]);
}
run('weekly=archive;market=data');
const {places,scope,route,countersFor,searchPage,reviewPage,platformsPage,planPage,months,priorities,routes,weeklyDelta,
  playbook,overview,sheet,profile,groupAudience,rivals,rivalComparison,visibilityPage,hubData}
  =run('({places,scope,route,countersFor,searchPage,reviewPage,platformsPage,planPage,months,priorities,routes,weeklyDelta,playbook,overview,sheet,profile,groupAudience,rivals,rivalComparison,visibilityPage,hubData})');

test('three linked screens and four brand nodes share one central summary',()=>{
  assert.equal(places.length,8);
  assert.equal(scope('paul').length,5);
  assert.deepEqual([...places.map(p=>p.id)].sort(),locations.map(x=>x.id).sort());
  assert.deepEqual(Object.keys(routes),['strategy','reach','rivals']);
  assert.equal(read('index.html').match(/<nav[^>]+>[\s\S]+?<\/nav>/)[0].match(/<a /g).length,3);
  for(const key of Object.keys(routes)){
    const map=overview(key);
    assert.equal(map.match(/class="node"/g).length,4);
    assert.ok(map.includes('href="#'+key+'/all"'));
    for(const brand of ['paris','michel','milano','paul'])assert.ok(map.includes('href="#'+key+'/'+brand+'"'));
  }
  for(const key of ['all','paul',...places.map(p=>p.slug)]){
    for(const page of [...Object.keys(routes),'reviews','media','visibility','plan','platforms','tips','method','prompt','content']){
      const html=sheet(page,key);
      assert.doesNotMatch(html,/undefined|NaN|Сценарий расходов|История замеров/i);
      assert.equal(html.includes('id="place"'),key.startsWith('paul'));
      if(key.startsWith('paul'))for(const p of scope('paul'))assert.ok(html.includes('value="'+p.slug+'"'));
    }
    const tiers=platformsPage(key);
    assert.equal(tiers.match(/class="tier level/g).length,4);
    assert.match(tiers,/Relax.by/);
    const first=tiers.split('</span>')[1].split('</button>')[0];
    assert.equal(first,key.startsWith('paul')?'Reels, TikTok и Shorts':key==='all'||key==='paris'?'Собственный сайт':'Instagram и короткие видео');
    assert.equal(planPage(key).match(/<option /g).length,months.length);
    if(key!=='all'){
      assert.equal(playbook[key].seo.length,3);
      assert.ok(playbook[key].prompt.length>100&&playbook[key].measure);
      assert.match(visibilityPage(key),/Тест без бренда/);
      assert.match(searchPage(key),/Страница сайта/);
      assert.ok(priorities[key].page&&priorities[key].result);
      assert.ok(tiers.includes('Собственный сайт'));
    }
    if(scope(key).length===1)assert.ok(priorities[key].question);
  }
  assert.equal(months.length,13);
  months.forEach(([date,tag],i)=>{
    assert.equal(date,new Date(Date.UTC(2026,11+i)).toISOString().slice(0,7));
    assert.match(tag,/^(?:SEO|AEO|GEO)(?: · (?:AEO|GEO))*$/);
  });
});

test('audience is by brand, handles rounded numbers, duplicates and gaps',()=>{
  const paul=scope('paul')[0].brand;
  try{
    run("market={'2026-12-21':data['2026-12-21']}");
    assert.equal(groupAudience('instagram').size,4);
    assert.equal(groupAudience('threads').size,3);
    assert.match(groupAudience('instagram').text,/69 тыс/);
    assert.match(groupAudience('threads').text,/6,7 тыс/);
    run("market={'2027-01-11':{audience:{paul:{instagram:'1,090',threads:'1.1K'}}},'2027-01-18':{audience:{paul:{instagram:'1,099',threads:'1.1K'}}}}");
    assert.equal(groupAudience('instagram').size,1);
    assert.equal(profile(paul,'instagram').delta,'+9');
    assert.equal(profile(paul,'threads').delta,'—');
    run('market={}');
    assert.equal(groupAudience('instagram').text,'—');
    assert.doesNotMatch(overview('strategy'),/NaN|undefined/);
  }finally{run('market=data')}
});

test('weekly totals flow into the hub and nodes, older ratings retain their date',()=>{
  try{
    run("weekly={'2026-12-21':archive['2026-12-21'],'2026-12-28':JSON.parse(JSON.stringify(archive['2026-12-21']))};weekly['2026-12-28']['115601659483'].reviews+=9");
    assert.match(hubData('strategy')[2],/\+9 за неделю/);
    assert.match(overview('strategy'),/Michel · [^"]+ · \+9 за неделю/);
    assert.match(reviewPage('michel'),/21.12.2026/);
    run("delete weekly['2026-12-28']['115601659483'].googleCount");
    assert.match(overview('strategy'),/Michel · [^"]+ · часть данных/);
    assert.match(overview('strategy'),/Неполный срез/);
    run("weekly={}");
    assert.doesNotMatch(overview('strategy'),/NaN|undefined/);
  }finally{run('weekly=archive')}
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

test('public star ratings are tied to one address and within the five-star scale',()=>{
  const slugs=places.map(p=>p.slug);
  for(const [date,day] of Object.entries(data)){
    const cards=day.cards||{};
    for(const [key,record] of Object.entries(cards)){
      assert.ok(slugs.includes(key));
      for(const field of ['google','yandex','relax']){
        const n=record[field];
        if(n==null&&date!=='2026-12-21')continue;
        assert.ok(Number.isFinite(n)&&n>=1&&n<=5,key+' / '+field);
      }
    }
    if(date==='2026-12-21')assert.equal(Object.keys(cards).length,8);
  }
  assert.doesNotMatch(reviewPage('paul'),/class="rating"/);
  assert.equal(reviewPage('paul-dana').match(/class="rating"/g).length,3);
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
  const old=visibilityPage('milano');
  try{
    run("market={...data,'2099-12-01':{search:{web:[12,18]}}}");
    assert.match(visibilityPage('all'),/<b>12 /);
    assert.equal(visibilityPage('milano'),old);
  }finally{run('market=data')}
});

test('legacy references and untrusted routes remain usable',()=>{
  for(const [hash,page,k] of [['#overview','reviews',''],['#audit/paul','reach','paul'],['#paul-marx/2026-12-20','reviews','paul-marx'],['#constructor','strategy',''],['#media/__proto__','media',''],['#sites','sites','']]){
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

test('strategy includes linked reviews, profiles and address-specific maps',()=>{
  try{
    run("market={'2026-12-21':data['2026-12-21']}");
    const home=overview('strategy');
    for(const key of ['paris','michel','milano','paul']){
      assert.ok(home.includes('data-maps="'+key+'"')&&home.includes('href="#reviews/'+key+'"'));
      const handle=scope(key)[0].brand.social;
      assert.ok(home.includes('https://www.instagram.com/'+handle+'/'));
      assert.ok(home.includes('https://www.threads.com/'+(key==='paris'?'search?q=':'@')+handle));
    }
    for(const p of places){
      const detail=sheet('strategy',p.slug);
      assert.ok(detail.includes(p.yandex)&&detail.includes(p.google.replaceAll('&','&amp;')));
      assert.ok(detail.includes('#media/'+p.slug)&&detail.includes('#reviews/'+p.slug));
    }
    assert.equal(new Set(places.map(p=>p.google)).size,8);
    assert.match(sheet('media','paris'),/Профиль Threads не подтверждён/);
    run("market={...market,'2026-12-28':{audience:{paris:{threads:'131'}}}}");
    assert.ok(overview('strategy').includes('https://www.threads.com/@cafedeparisminsk'));
  }finally{run('market=data')}
});

test('each brand and each PAUL address has sourced comparisons and a practical next step',()=>{
  assert.equal(Object.keys(rivals).length,9);
  for(const key of Object.keys(playbook)){
    assert.equal(rivals[key].length,key.startsWith('paul-')?1:2);
    for(const [i,c] of rivals[key].entries()){
      const html=rivalComparison(key,i);
      for(const field of ['edge','why','move','url'])assert.ok(c[field]&&html.includes(c[field]));
      assert.equal(new URL(c.url).protocol,'https:');
      assert.ok(sheet('rivals',key).includes(c.name));
    }
    if(key.startsWith('paul'))assert.match(playbook[key].prompt,/бариста/i);
  }
  assert.match(rivalComparison('paul'),/youtube.com/);
  assert.match(read('.github/workflows/ratings.yml'),/cp -r .*rivals.js/);
});
