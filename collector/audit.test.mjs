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
const {places,scope,route,countersFor,strategyCard,reviewPage,platformOrder,planPage,months,priorities,routes,weeklyDelta,
  playbook,overview,profile,groupAudience,rivals,rivalComparison,visibilityPage,hubData}
  =run('({places,scope,route,countersFor,strategyCard,reviewPage,platformOrder,planPage,months,priorities,routes,weeklyDelta,playbook,overview,profile,groupAudience,rivals,rivalComparison,visibilityPage,hubData})');
const brands=['paris','milano','michel','paul'];
const paulKeys=['paul',...scope('paul').map(p=>p.slug)];

test('all three tabs retain the four brands and the PAUL selector without linking to separate screens',()=>{
  assert.equal(places.length,8);
  assert.equal(scope('paul').length,5);
  assert.deepEqual([...places.map(p=>p.id)].sort(),locations.map(x=>x.id).sort());
  assert.deepEqual(Object.keys(routes),['strategy','reach','rivals']);
  assert.equal(read('index.html').match(/<nav[^>]+>[\s\S]+?<\/nav>/)[0].match(/<a /g).length,3);
  for(const tab of Object.keys(routes)){
    for(const selected of paulKeys){
      const html=overview(tab,selected);
      assert.doesNotMatch(html,/undefined|NaN|Сценарий расходов|История замеров/i);
      const nodes=html.match(/<[^>]+class="node"[^>]*>/g)||[];
      assert.equal(nodes.length,4);
      for(const brand of brands)assert.ok(nodes.some(n=>n.includes('data-brand="'+brand+'"')),tab+' / '+brand);
      assert.doesNotMatch(html,/<a\b[^>]*class="(?:node|node-main|hub)"/);
      const picker=html.match(/<select\b[^>]*id="place"[^>]*>[\s\S]*?<\/select>/g)||[];
      assert.equal(picker.length,1);
      for(const key of paulKeys)assert.ok(picker[0].includes('value="'+key+'"'));
      const current=picker[0].match(/<option\b[^>]*\bselected\b[^>]*>/g)||[];
      assert.equal(current.length,1);
      assert.ok(current[0].includes('value="'+selected+'"'));
    }
  }
});

test('the strategy overview exposes each action, success measure and platform priorities',()=>{
  for(const key of Object.keys(playbook)){
    const html=overview('strategy',key.startsWith('paul')?key:'paul');
    const card=strategyCard(key);
    for(const field of ['test','measure']){
      const value=playbook[key][field];
      assert.ok(value&&card.includes(value)&&html.includes(value),key+' / '+field);
    }
    assert.ok(playbook[key].prompt.length>100);
    const ranking=platformOrder(key);
    assert.equal(ranking.length,4);
    assert.ok(ranking.includes('Сайт')&&ranking.includes('Карты')&&ranking.includes('Relax.by'));
    assert.equal(ranking[0],key.startsWith('paul')?'Reels и Shorts':key==='paris'?'Сайт':'Instagram');
  }
});

test('strategy thumbnails match the brand in both layouts and the baker stays the same at all five locations',()=>{
  const html=overview('strategy');
  for(const key of brands){
    const file='images/concepts/'+key+'.webp';
    const content=readFileSync(file);
    assert.equal(content.toString('ascii',8,12),'WEBP');
    assert.equal(html.split('src="'+file+'"').length-1,2);
    assert.ok(strategyCard(key).includes('src="'+file+'" alt="Эскиз · '));
    assert.ok(html.includes(playbook[key].brief));
  }
  for(const key of paulKeys){
    assert.ok(strategyCard(key).includes('images/concepts/paul.webp'));
    assert.match(playbook[key].prompt,/ИИ-аватар/);
  }
  for(const tab of ['reach','rivals'])assert.ok(!overview(tab).includes('images/concepts/'));
});

test('Michel prices are identified as a concept on mobile and in the full card',()=>{
  const mini=overview('strategy').split('<section class="orbit"')[0];
  for(const view of [mini,strategyCard('michel')]){
    assert.match(view,/Идея конструктора/);
    assert.match(view,/3 мини-блюда по 10 руб/);
  }
  assert.match(strategyCard('michel'),/До запуска.*вес.*себестоимость.*30 руб/);
  assert.match(playbook.michel.prompt,/Не выноси цену в рекламу/);
});

test('the search overview includes the website plan, three queries per brand and every month',()=>{
  for(const key of Object.keys(playbook)){
    const html=overview('reach',key.startsWith('paul')?key:'paul');
    assert.equal(playbook[key].seo.length,3);
    for(const query of playbook[key].seo)assert.ok(html.includes(query),key+' / '+query);
    for(const field of ['page','result','seo','aeo','geo']){
      const value=priorities[key][field];
      assert.ok(value&&html.includes(value),key+' / '+field);
    }
    if(scope(key).length===1)assert.ok(priorities[key].question);
  }
  const plan=planPage(), overviewHtml=overview('reach');
  assert.equal(months.length,13);
  assert.equal((plan.match(/<li\b/g)||[]).length,months.length);
  assert.doesNotMatch(plan,/<select\b/);
  months.forEach(([date,tag,title,task],i)=>{
    assert.equal(date,new Date(Date.UTC(2026,11+i)).toISOString().slice(0,7));
    assert.match(tag,/^(?:SEO|AEO|GEO)(?: · (?:AEO|GEO))*$/);
    for(const text of [title,task])assert.ok(plan.includes(text)&&overviewHtml.includes(text),date+' / '+text);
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
    run("market={'2026-12-21':data['2026-12-21']}");
    run("weekly={'2026-12-21':archive['2026-12-21'],'2026-12-28':JSON.parse(JSON.stringify(archive['2026-12-21']))};weekly['2026-12-28']['115601659483'].reviews+=9");
    assert.match(hubData('strategy')[2],/\+9 за неделю/);
    assert.match(overview('strategy'),/Michel · [^"]+ · \+9 за неделю/);
    assert.match(reviewPage('michel'),/21.12.2026/);
    run("delete weekly['2026-12-28']['115601659483'].googleCount");
    assert.match(overview('strategy'),/Michel · [^"]+ · часть данных/);
    assert.match(overview('strategy'),/Неполный срез/);
    run("weekly={}");
    assert.doesNotMatch(overview('strategy'),/NaN|undefined/);
  }finally{run('weekly=archive;market=data')}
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

test('strategy includes inline review counts, profiles and address-specific map links',()=>{
  try{
    run("market={'2026-12-21':data['2026-12-21']}");
    const home=overview('strategy');
    assert.ok(home.includes('data-maps="paul"'));
    for(const key of brands){
      const card=strategyCard(key);
      assert.match(card,/\breview-count\b/);
      assert.match(card,/\bsocial-count\b/);
      const handle=scope(key)[0].brand.social;
      const ig='https://www.instagram.com/'+handle+'/';
      const th='https://www.threads.com/'+(key==='paris'?'search?q=':'@')+handle;
      for(const url of [ig,th])assert.ok(card.includes(url)&&home.includes(url),url);
    }
    for(const p of places){
      const card=strategyCard(p.slug);
      for(const url of [p.yandex,p.google.replaceAll('&','&amp;')]){
        assert.ok(card.includes(url)&&home.includes(url),p.slug+' / '+url);
      }
    }
    assert.equal(new Set(places.map(p=>p.google)).size,8);
    assert.match(home,/Профиль Threads не подтверждён/);
    run("market={...market,'2026-12-28':{audience:{paris:{threads:'131'}}}}");
    assert.ok(overview('strategy').includes('https://www.threads.com/@cafedeparisminsk'));
  }finally{run('market=data')}
});

test('each brand and each PAUL address has sourced comparisons and a practical next step',()=>{
  const html=overview('rivals');
  assert.equal(Object.keys(rivals).length,9);
  assert.equal(Object.values(rivals).flat().length,13);
  for(const key of Object.keys(playbook)){
    assert.equal(rivals[key].length,key.startsWith('paul-')?1:2);
    for(const [i,c] of rivals[key].entries()){
      const comparison=rivalComparison(key,i);
      for(const field of ['edge','why','move','url']){
        assert.ok(c[field]&&comparison.includes(c[field])&&html.includes(c[field]),key+' / '+c.name+' / '+field);
      }
      assert.equal(new URL(c.url).protocol,'https:');
      assert.ok(html.includes(c.name));
    }
    if(key.startsWith('paul'))assert.match(playbook[key].prompt,/бариста/i);
  }
  assert.match(rivalComparison('paul'),/youtube.com/);
  assert.match(read('.github/workflows/ratings.yml'),/cp -r .*rivals.js/);
});

test('every comparison uses the matching local brand mark and every tab shows the four illustrated brands',()=>{
  const marks=run('rivalMarks');
  for(const name of new Set(Object.values(rivals).flat().map(c=>c.name))){
    const file=marks[name];
    assert.ok(file,name);
    assert.ok(readFileSync('images/rivals/'+file).length>100,name);
    assert.ok(run('rivalMark('+JSON.stringify(name)+')').includes('images/rivals/'+file));
  }
  for(const key of brands){
    assert.ok(read('index.html').includes('id="art-'+key+'"'));
    for(const tab of Object.keys(routes))assert.ok(overview(tab).includes('#art-'+key));
  }
});

test('all nine storyboards have three labelled frames, a local image and a shareable section',()=>{
  const {shotLists,shotTimes,storyCard}=run('({shotLists,shotTimes,storyCard})');
  assert.equal(shotTimes.length,3);
  for(const key of [...brands,...paulKeys.slice(1)]){
    assert.equal(shotLists[key].length,3);
    assert.ok(shotLists[key].every(caption=>caption.trim().length>0));
    const html=storyCard(key);
    assert.equal(html.match(/class="shot"/g).length,3);
    for(const time of shotTimes)assert.ok(html.includes(time));
    const src='images/stories/'+key+'.webp';
    assert.ok(html.includes(src));
    assert.equal(readFileSync(src).toString('ascii',8,12),'WEBP');
    context.location.hash='#ideas/'+key;
    assert.deepEqual([...route()],['ideas',key]);
  }
  context.location.hash='';
  for(const key of paulKeys){
    const html=overview('strategy',key);
    assert.equal(html.match(/id="story-place"/g).length,1);
    assert.ok(html.includes('id="prompt-'+key+'"'));
  }
});

test('search and AI have separate samples, visible explanations and no invented zero counts',()=>{
  try{
    run("market={'2026-12-01':{search:{web:[5,18],ai:[2,8]}},'2026-12-08':{search:{web:[7,18]}}}");
    const html=overview('reach');
    assert.match(html,/7 из 18 запросов.+первых пяти результатах поиска/);
    assert.match(html,/2 из 8 ответов/);
    assert.equal(run("sampleBar('web')").match(/class="hit"/g).length,7);
    assert.equal(run("sampleBar('ai')").match(/class="hit"/g).length,2);
    assert.match(visibilityPage('all'),/08\.12\.2026.+01\.12\.2026/);
    run("market={'2026-12-08':{search:{web:[0,18]}}}");
    assert.match(run('searchSummary()'),/0 из 18 запросов/);
    assert.doesNotMatch(run('searchSummary()'),/ответов/);
    run('market={}');
    assert.match(run('searchSummary()'),/Пока нет данных/);
    assert.equal(run("sampleBar('web')"),'');
  }finally{run('market=data')}
});
