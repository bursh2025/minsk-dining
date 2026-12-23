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
for(const file of ['projects.js','focus.js','counts.js','playbook.js','rivals.js','prices.js','threads-draft.js','priorities.js','dashboard.js']){
  run(read(file).split("root.addEventListener('click'")[0]);
}
run('weekly=archive;market=data');
const {places,scope,route,countersFor,strategyCard,reviewPage,attention,launchCopy,planPage,months,priorities,routes,weeklyDelta,
  playbook,overview,profile,groupAudience,rivals,rivalComparison,visibilityPage,hub}
  =run('({places,scope,route,countersFor,strategyCard,reviewPage,attention,launchCopy,planPage,months,priorities,routes,weeklyDelta,playbook,overview,profile,groupAudience,rivals,rivalComparison,visibilityPage,hub})');
const brands=['paris','milano','michel','paul'];
const paulKeys=['paul',...scope('paul').map(p=>p.slug)];

test('all four tabs retain the four brands and the PAUL selector without linking to separate screens',()=>{
  assert.equal(places.length,8);
  assert.equal(scope('paul').length,5);
  assert.deepEqual([...places.map(p=>p.id)].sort(),locations.map(x=>x.id).sort());
  assert.deepEqual(Object.keys(routes),['strategy','reach','rivals','prices']);
  assert.equal(read('index.html').match(/<nav[^>]+>[\s\S]+?<\/nav>/)[0].match(/<a /g).length,4);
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

test('monthly goals match each place and the selected bakery on both layouts',()=>{
  const units=new Set();
  for(const key of Object.keys(playbook)){
    const html=overview('strategy',key.startsWith('paul')?key:'paul');
    const card=strategyCard(key);
    for(const field of ['goal','unit','test','measure']){
      const value=playbook[key][field];
      assert.ok(value&&card.includes(value)&&html.includes(value),key+' / '+field);
    }
    const mini=html.split('<section class="orbit"')[0];
    assert.ok(mini.includes(playbook[key].goal)&&mini.includes(playbook[key].unit));
    assert.match(playbook[key].goal,/\d/);
    if(key.startsWith('paul-'))units.add(playbook[key].unit);
    assert.ok(playbook[key].prompt.length>100);
  }
  assert.equal(units.size,5);
  assert.match(overview('strategy'),/22\.12\.2026–21\.01\.2027/);
});

test('one shared attention pyramid shows seven ranked hypotheses adding up to 100%',()=>{
  const html=overview('strategy');
  assert.match(hub('strategy'),/data-jump="platforms"/);
  assert.match(html,/id="platforms"[^]*гипотеза[^]*Реальные доли пока неизвестны/);
  assert.equal(attention.reduce((total,row)=>total+row[1],0),100);
  assert.deepEqual(attention.map(row=>row[0]).join('/'),'Instagram/Карты/Агрегаторы/Threads/TikTok/YouTube/Новостные порталы');
  for(const [i,[name,share]] of attention.entries()){
    assert.ok(share>0&&(!i||share<=attention[i-1][1]));
    assert.ok(html.includes(share+'%</span><b>'+name+'</b>'));
  }
  assert.equal(html.match(/class="tier"/g).length,7);
});

test('strategy thumbnails match the brand in both layouts and the baker stays the same at all five locations',()=>{
  const html=overview('strategy');
  for(const key of brands){
    const file='images/concepts/'+key+'.webp';
    const content=readFileSync(file);
    assert.equal(content.toString('ascii',8,12),'WEBP');
    assert.equal(html.split('src="'+file+'"').length-1,2);
    assert.ok(strategyCard(key).includes('src="'+file+'" alt="Эскиз · '));
    assert.ok(html.includes(playbook[key].focus));
  }
  for(const key of paulKeys){
    assert.ok(strategyCard(key).includes('images/concepts/paul.webp'));
    assert.match(playbook[key].prompt,/ИИ-аватар/);
  }
  for(const tab of ['reach','rivals','prices'])assert.ok(!overview(tab).includes('images/concepts/'));
});

test('Michel prices are confined to the unapproved concept',()=>{
  const mini=overview('strategy').split('<section class="orbit"')[0];
  assert.doesNotMatch(mini,/10 руб|30 руб/);
  assert.match(strategyCard('michel'),/Идея конструктора.*3 мини-блюда по 10 руб/);
  assert.match(strategyCard('michel'),/До запуска.*вес.*себестоимость.*30 руб.*не согласована/);
  assert.match(playbook.michel.prompt,/Не выноси цену в рекламу/);
});

test('search leads with launch copy and keeps measurement, advice and plan folded',()=>{
  for(const key of Object.keys(playbook)){
    const html=overview('reach',key.startsWith('paul')?key:'paul');
    const lead=html.split('<details>')[0];
    assert.equal((html.match(/<details><summary>/g)||[]).length,3);
    assert.doesNotMatch(html,/<details open/);
    assert.match(lead,/Первый месяц · Запуск сайтов.*заголовки и тексты/);
    assert.doesNotMatch(lead,/timeline|Замеры поиска|рекомендации по сайтам|План на год|Что могут искать/);
    for(const value of launchCopy[key])assert.ok(lead.includes(value),key+' / '+value);
    assert.equal(playbook[key].seo.length,3);
    for(const field of ['seo','aeo','geo']){
      const value=priorities[key][field];
      assert.ok(value&&html.includes(value)&&!lead.includes(value),key+' / '+field);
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

test('week-over-week figures stay in the archive with dated ratings',()=>{
  try{
    run("market={'2026-12-21':data['2026-12-21']}");
    run("weekly={'2026-12-21':archive['2026-12-21'],'2026-12-28':JSON.parse(JSON.stringify(archive['2026-12-21']))};weekly['2026-12-28']['115601659483'].reviews+=9");
    assert.match(reviewPage('michel'),/>\+9<\/span>/);
    assert.doesNotMatch(hub('strategy'),/\+9|отзыв/);
    assert.doesNotMatch(strategyCard('michel'),/\+9|отзыв/);
    assert.match(reviewPage('michel'),/21.12.2026/);
    run("delete weekly['2026-12-28']['115601659483'].googleCount");
    assert.match(reviewPage('michel'),/\*<\/b>/);
    assert.doesNotMatch(hub('strategy'),/Неполный срез/);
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

test('strategy hides counts and tables but keeps profile links and all location maps',()=>{
  try{
    run("market={'2026-12-21':data['2026-12-21']}");
    const home=overview('strategy');
    assert.ok(home.includes('data-maps="paul"'));
    for(const key of brands){
      const card=strategyCard(key);
      assert.doesNotMatch(card,/review-count|social-count|подписчиков/);
      assert.match(card,/profile-link/);
      assert.match(home,/id="reviews" hidden/);
      assert.match(home,/id="media" hidden/);
      assert.doesNotMatch(home,/mini-social|mini-reviews/);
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
      assert.ok(comparison.includes('class="hook">'+c.why+'</b>'));
      assert.ok(overview('rivals',key.startsWith('paul')?key:'paul').split('<section class="orbit"')[0].includes(c.why));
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

test('Minsk prices compare like items, each side has a dated public menu',()=>{
  const {priceRows,priceBooks,priceDate,priceExtras}=run('({priceRows,priceBooks,priceDate,priceExtras})');
  const html=priceExtras();
  for(const key of brands){
    const comparisons=priceRows(key,false);
    assert.equal(comparisons.length,4);
    for(const row of comparisons){
      assert.ok(row.a>0&&row.b>0);
      assert.equal(row.delta,row.a-row.b);
      assert.ok(Math.abs(row.percent-100*(row.a-row.b)/row.b)<=0.050001);
      for(const id of [row.book,row.peer]){
        const b=priceBooks[id];
        assert.equal(new URL(b.url).protocol,'https:');
        assert.ok(b.date<=priceDate&&html.includes(b.date)&&html.includes(b.url));
      }
    }
  }
  assert.match(read('.github/workflows/ratings.yml'),/cp -r .*prices\.js/);
  assert.match(read('index.html'),/prices\.js[^]*dashboard\.js/);
});

test('weight comparison handles missing data and different serving sizes without mixing units',()=>{
  const {priceRows,priceHash}=run('({priceRows,priceHash})');
  assert.equal(priceRows('michel',false)[0].delta,-500);
  assert.equal(priceRows('michel',true)[0].delta,477); // 15,38 − 10,61
  assert.equal(priceRows('paris',false)[2].percent,-2.5);
  assert.equal(priceRows('paris',true)[0].delta,8);
  assert.equal(priceRows('paul',false)[0].delta,170);
  for(const row of priceRows('milano',true)){
    assert.equal(row.a,null);
    assert.equal(row.delta,null);
    assert.equal(row.percent,null);
    assert.ok(row.b>0);
  }
  for(const key of paulKeys){
    assert.ok(priceRows(key).every(r=>r.book==='paul'));
    context.location.hash=priceHash(key,true);
    assert.equal(route()[0],'prices');
    assert.equal(route()[1],key==='paul'?'all':key);
    const html=overview('prices',key);
    assert.match(html,/BYN за 100 г/);
    assert.doesNotMatch(html,/NaN|undefined|Infinity|[<>]null[<>]/);
    assert.match(html,/общее меню PAUL/);
  }
  context.location.hash='';
});

test('research covers eight places and keeps branch choices distinct',()=>{
  const {localChoices,monthTests}=run('({localChoices,monthTests})');
  assert.equal(monthTests.length,10);
  assert.equal(Object.keys(localChoices).length,8);
  const local=overview('rivals');
  for(const p of places){
    const {rows,hook}=localChoices[p.slug];
    assert.ok(monthTests.some(t=>t[0]===p.slug));
    assert.ok(rows.length>=3&&local.includes(hook));
    for(const [name,where,why,url] of rows){
      assert.ok(name&&where&&why&&local.includes(url));
      assert.equal(new URL(url).protocol,'https:');
      if(where.startsWith('≈'))assert.ok(parseInt(where.slice(2))<=1000);
    }
    if(p.slug.startsWith('paul-')){
      for(const tab of ['rivals','strategy'])assert.ok(overview(tab,p.slug).includes('data-point="'+p.slug+'" open'));
      assert.match(overview('prices',p.slug),/class="picked"/);
    }
  }
});

test('meal totals use menu portions in both price modes',()=>{
  const {basketSection}=run('({basketSection})');
  const html=basketSection();
  for(const price of ['72,00','88,00','114,00','21,50','33,50','11,40','16,40','16,00']){
    assert.ok(html.includes('<b>'+price+'</b>'),price);
  }
  try{
    context.location.hash='#prices/all/100g';
    assert.equal(basketSection(),html);
    assert.ok(overview('prices').includes(html));
  }finally{context.location.hash=''}
});

test('five film ideas have original posters, timed scripts and ten distinct dated examples',()=>{
  const {reelIdeas,reelDetail,clipCheck,shotTimes}=run('({reelIdeas,reelDetail,clipCheck,shotTimes})');
  assert.deepEqual(Object.keys(reelIdeas).sort(),[...brands,'minsk'].sort());
  const ids=new Set();
  for(const [key,idea] of Object.entries(reelIdeas)){
    const poster=readFileSync('images/reels/'+key+'.webp');
    assert.equal(poster.toString('ascii',8,12),'WEBP');
    assert.ok(idea.alt&&idea.title&&idea.trick&&idea.invitation&&idea.measure);
    assert.equal(idea.beats.length,shotTimes.length);
    assert.equal(idea.watch.length,2);
    const html=reelDetail(key,'paul');
    assert.doesNotMatch(html,/undefined|NaN/);
    for(const [id,author,day,views,topic] of idea.watch){
      assert.match(id,/^[a-zA-Z0-9_-]{11}$/);
      assert.ok(author&&topic&&html.includes('https://www.youtube.com/watch?v='+id));
      assert.ok(day<=clipCheck&&html.includes('datetime="'+day+'"'));
      assert.ok(Number.isInteger(views)&&views>0);
      ids.add(id);
    }
  }
  assert.equal(ids.size,10);
});

test('film links preserve each PAUL clue and its own metric without changing other scripts',()=>{
  const {bakeryClues,reelHash,reelKey,reelText,reelSection}=run('({bakeryClues,reelHash,reelKey,reelText,reelSection})');
  assert.deepEqual(Object.keys(bakeryClues).sort(),paulKeys.slice(1).sort());
  assert.equal(new Set(Object.values(bakeryClues)).size,5);
  const old=context.location.hash;
  try{
    for(const k of paulKeys){
      context.location.hash=reelHash(k,'paul');
      assert.deepEqual([...route()],['reels',k==='paul'?'all':k]);
      const text=reelText('paul',k);
      if(k!=='paul'){
        assert.ok(text.includes(bakeryClues[k]));
        assert.ok(text.includes(playbook[k].measure));
      }
      context.location.hash=reelHash(k,'milano');
      assert.equal(reelKey(),'milano');
      assert.match(reelSection(k),/data-reel="milano"[^>]+aria-pressed="true"/);
      assert.equal(reelText('milano',k),reelText('milano','paul'));
    }
    context.location.hash='#reels/all/constructor';
    assert.equal(reelKey(),'paul');
  }finally{context.location.hash=old}
});

test('guest acquisition cards have local covers, live destinations and the Threads mark',()=>{
  const html=run('growthCards()');
  const css=read('priorities.css');
  for(const [key,dest] of Object.entries({maps:'#reviews/all',search:'#reach',talk:'#threads/paris',baker:'#ads/paul',research:'#research',photos:'#photos'})){
    assert.ok(html.includes('class="growth-card '+key+'" href="'+dest+'"'));
    if(key==='photos') {
      assert.ok(css.includes('url(images/dining/michel.webp)'));
      continue;
    }
    const cover=key==='baker'?'images/concepts/paul.webp':'images/growth/'+key+'.webp';
    assert.ok(css.includes('url('+cover+')'));
    assert.equal(readFileSync(cover).toString('ascii',8,12),'WEBP');
  }
  assert.ok(html.includes('href="#threads"'));
  assert.ok(read('index.html').includes('id="threads"'));
});

test('each venue has a dish, a full image and nearby search choices',()=>{
  const gallery=run("focusPage('photos','')");
  const search=run("focusPage('research','')");
  assert.equal((gallery.match(/data-shot=/g)||[]).length,8);
  assert.equal(run("focusPage('growth','')"),run("focusPage('strategy','')"));
  for(const key of run('places.map(p=>p.slug)')){
    assert.ok(search.includes('value="'+key+'"'));
    assert.ok(run("localChoices['"+key+"'].rows.length")>0);
    assert.ok(gallery.includes('data-shot="'+key+'"'));
    const path='images/dining/'+key;
    assert.ok(gallery.includes(path+'.webp'));
    assert.equal(readFileSync(path+'.webp').toString('ascii',8,12),'WEBP');
    assert.equal(readFileSync(path+'.jpg').readUInt16BE(),0xffd8);
  }
});

test('strategy cards use current profile precision and exact review counters for each brand',()=>{
  const front=run("focusPage('strategy','')");
  assert.equal(front.match(/class="brand-stop"/g).length,4);
  assert.doesNotMatch(front,/<table class="numbers|ad-mock|<textarea|Сценарии|Акцент/);
  assert.ok(front.includes('#platforms'));
  for(const key of brands){
    const summary=run("brandSummary('"+key+"',measurementDay())");
    for(const page of ['strategy','reviews','media'])assert.ok(summary.includes('#'+page+'/'+key));
    const stats=countersFor(archive,scope(key));
    for(const type of ['instagram','threads']){
      assert.ok(summary.includes(profile({scene:key},type).text));
    }
    for(const s of [stats.sum,...stats.platforms]){
      if(s.name)assert.ok(summary.includes(s.name));
      const value=run('count('+s.total+')')+(s.seen&&s.seen<s.capacity?'*':'');
      assert.ok(summary.includes('<b>'+value+'</b>'),key+' '+value);
    }
    assert.ok(summary.includes('от '+({paris:90,milano:45,michel:30,paul:15})[key]+' Br'));
    assert.ok(front.includes(summary));
  }
  assert.equal((front.match(/5 точек/g)||[]).length,1);
});

test('missing data remains unknown, stale counters are dated and partial totals marked',()=>{
  try{
    run('market={};weekly={}');
    assert.doesNotMatch(run('focusIndex()'),/undefined|NaN|<b>0/);
    run("weekly={'2026-12-10':{[scope('paul')[0].id]:{reviews:12, votes:98}},'2026-12-17':{[scope('paris')[0].id]:{googleCount:0}}}");
    const front=run('focusIndex()');
    assert.match(front,/12\*<\/b>/);
    assert.match(front,/10\.12\.2026/);
    assert.match(front,/17\.12\.2026/);
    assert.match(front,/<b>0\*<\/b>/);
    assert.doesNotMatch(front,/>98/);
  }finally{run('weekly=archive;market=data')}
});

test('brand links open credited video previews without a timed script',()=>{
  const clips=[];
  for(const key of brands){
    const film=run("focusPage('reels','"+key+"')");
    assert.equal(run("focusPage('strategy','"+key+"')"),film);
    assert.doesNotMatch(film,/Акцент|<ol|<video|промпт|\d+–\d+ с/);
    assert.doesNotMatch(film,/Наш ролик|data-media|mp4/);
    const links=[...film.matchAll(/(?:instagram\.com\/p\/|youtube\.com\/watch\?v=)([\w-]+)/g)];
    assert.equal(links.length,{paris:1,milano:3,michel:2,paul:2}[key]);
    for(const [,id] of links){
      const cover='images/references/'+id+'.jpg';
      assert.ok(film.includes(cover));
      assert.equal(readFileSync(cover).readUInt16BE(),0xffd8);
      clips.push(id);
    }
    assert.ok(run("focusPage('ads','"+key+"')").includes(key==='paris'?'Яндекс Директ':'Meta Ads'));
  }
  assert.equal(new Set(clips).size,8);
  assert.equal(run("Object.keys(paidSearch).length"),3);
  assert.equal(run("parisThreads.draft('Где поесть в Минске?').photos.length"),2);
  assert.ok(run("parisThreads.draft('Где поесть в Бресте?').skip"));
  context.location.hash='#reels/all/minsk';
  assert.equal(run("isFocusPage('reels')"),false);
  context.location.hash='';
});

test('the Pages build includes every local script and style used by the report',()=>{
  const files=read('.github/workflows/ratings.yml').split('\n').find(line=>line.includes('cp -r index.html')).trim().split(/\s+/);
  const assets=read('index.html').matchAll(/(?:src|href)="([\w.-]+\.(?:css|js))(?:\?[^"]*)?"/g);
  for(const [,name] of assets)assert.ok(files.includes(name),name);
});

test('ad campaigns offer only a downloadable still',()=>{
  const old=context.location.hash;
  try{
    for(const id of ['gift','hall','catering','milano','michel','paul']){
      const isParis=['gift','hall','catering'].includes(id);
      context.location.hash=isParis?'#ads/paris/'+id:'#ads/'+id;
      const markup=run('focusPage(...route())');
      assert.doesNotMatch(markup,/<video/);
      assert.doesNotMatch(markup,/data-kind="film"|mp4|Ролик/);
      assert.match(markup,/data-kind="image"/);
      const file='images/ads/'+id+'.jpg';
      assert.ok(markup.includes(file),file);
      assert.equal(readFileSync(file).readUInt16BE(),0xffd8);
    }
    context.location.hash='#ads/paris/constructor';
    assert.equal(run('parisCampaign()'),'gift');
  }finally{context.location.hash=old}
});

test('Paris compares full November totals with full October totals',()=>{
  const front=run('focusIndex()');
  for(const delta of ['−10,6%','−16,1%','−40,7%','−20,1%'])assert.ok(front.includes(delta));
  assert.equal(run('monthChange(0,5)'),'—');
  assert.equal(run('monthChange(20,21)'),'+5,0%');
});
