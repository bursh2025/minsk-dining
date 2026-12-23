'use strict';

const root = document.querySelector('#report');
const routes = {strategy:'Стратегия', reach:'SEO и ИИ', rivals:'Конкуренты', prices:'Цены'};
const otherViews = {photos:'strategy', research:'strategy', growth:'strategy', ads:'strategy', threads:'strategy', plan:'reach', tips:'reach', visibility:'reach', reviews:'strategy', media:'strategy',
  platforms:'strategy', reels:'strategy', ideas:'strategy', prompt:'strategy', content:'strategy', method:'strategy'};
const brands = Object.fromEntries(projects.map(b=>[b.scene,b]));
const places = projects.flatMap(brand=>brand.locations.map(p=>({
  ...p, brand, id:p.yandex.match(/\/(\d+)\/$/)[1], label:p.short?'PAUL · '+p.short:brand.name
})));
const scope = k=>places.filter(p=>!k || k==='all' || p.slug===k || p.brand.scene===k);
const sorted = obj=>Object.keys(obj).sort().reverse();
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const href = (page,k)=>'#'+page+(k?'/'+k:'');
const out = (url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
const number = n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
const count = n=>knownCount(n)?number(n):'—';
const signed = n=>n==null?'—':(n>0?'+':n<0?'−':'')+number(Math.abs(n));
const dateText = d=>d?d.split('-').reverse().join('.'):'—';
const today = ()=>new Date(Date.now()+10800000).toISOString().slice(0,10);
const activeTab = page=>Object.hasOwn(otherViews,page)?otherViews[page]:page;
const selectedBrand = k=>scope(k)[0]?.brand;
const row = (label,html)=>'<div class="line"><dt>'+esc(label)+'</dt><dd>'+html+'</dd></div>';
const info = (...rows)=>'<dl>'+rows.join('')+'</dl>';
const note = text=>'<p class="note">'+esc(text)+'</p>';
const busy = '<p class="note" role="status">Данные недоступны. Обновите страницу.</p>';
let weekly={}, market={};

function route(){
  const [key,sub]=location.hash.slice(1).split('/');
  if(key==='sites')return ['sites',''];
  if(Object.hasOwn(playbook,key))return ['reviews',key];
  const legacy={__proto__:null,overview:'reviews',watch:'reviews',audit:'reach',budget:'platforms'};
  const page=Object.hasOwn(routes,key)||Object.hasOwn(otherViews,key)?key:legacy[key]||'strategy';
  const k=sub==='all'||Object.hasOwn(playbook,sub)?sub:'';
  return [page,k];
}
function latest(key){
  const day=sorted(market).find(d=>market[d]?.search?.[key]);
  return day?{day,values:market[day].search[key]}:null;
}
function reviewDelta(s){
  return s.seen && s.compared===s.seen ? s.change : null;
}
function weeklyDelta(s){
  const change=reviewDelta(s);
  return '<span class="delta '+(change>0?'plus':change<0?'minus':change==null?'unknown':'')+'">'+signed(change)+'</span>';
}

// Public profile counters keep the precision of the original labels.
// A missing account isn't a zero, and PAUL is counted once for the network.
function socialNumber(raw){
  if(typeof raw!=='string'||!raw)return null;
  const scale=/K$/i.test(raw)?1000:/M$/i.test(raw)?1000000:1;
  const n=Number(raw.replace(/[km]$/i,'').replaceAll(',',''))*scale;
  return Number.isFinite(n)&&n>=0?Math.round(n):null;
}
function abbreviated(n){
  if(n<1000)return count(n);
  const div=n>=1000000?1000000:1000;
  return (n/div).toLocaleString('ru-RU',{maximumFractionDigits:1})+(div===1000?' тыс.':' млн');
}
function profile(brand,key){
  const get=day=>market[day]?.audience?.[brand.scene]?.[key];
  const day=sorted(market).find(d=>socialNumber(get(d))!=null);
  if(!day)return {text:'—',day:null,n:null,delta:'—'};
  const raw=get(day), n=socialNumber(raw), approx=/[KM]$/i.test(raw);
  const prev=get(offsetDate(day,-7)), old=socialNumber(prev);
  const rough=approx||/[KM]$/i.test(prev);
  const delta=old==null||rough&&old===n?'—':(rough?'≈ ':'')+signed(n-old);
  return {day,n,text:approx?'≈ '+abbreviated(n):count(n),delta,approx};
}
function groupAudience(key){
  const rows=projects.map(b=>profile(b,key)).filter(p=>p.n!=null);
  const total=rows.reduce((n,r)=>n+r.n,0);
  return {size:rows.length,text:!rows.length?'—':rows.some(r=>r.approx)?'≈ '+abbreviated(total):count(total)};
}
const emblem=k=>'<svg class="emblem" aria-hidden="true"><use href="#art-'+k+'"/></svg>';
const icon = id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const comparisonDate='2026-12-21';
const order=['paris','milano','michel','paul'];
const sectionHeading=(label,help='')=>'<div class="section-title"><h2>'+esc(label)+'</h2>'+ (help?note(help):'')+'</div>';
const conceptAlts={
  paris:'Банкетный стол с белыми цветами и бордовыми бантами на салфетках',
  milano:'Виниловая пластинка и столик на двоих в свете лампы',
  michel:'Три мини-порции на одной доске — тост с авокадо, лосось с яйцом и сырник',
  paul:'Кудрявый французский пекарь PAUL улыбается гостю'
};
function conceptArt(brand,decorative=false){
  return '<span class="concept-art"><img src="images/concepts/'+brand+'.webp" alt="'+
    (decorative?'':esc('Эскиз · '+conceptAlts[brand]))+'"></span>';
}
const launchIntro = '<div class="launch-intro"><h2>Первый месяц · Запуск сайтов</h2>'+
  '<p>Подобрать заголовки и тексты под запросы гостей. После запуска проверить, видны ли страницы в поиске.</p></div>';
const reportDate='2026-12-22';
const goalDate='2026-12-21';
function targetLine(k){
  const a=playbook[k];
  return '<span class="target-line"><b>'+esc(a.goal)+'</b> '+esc(a.unit)+'</span>';
}
function sampleBar(key){
  const values=latest(key)?.values;
  if(!values)return '';
  const [yes,total]=values;
  return '<div class="samples" aria-hidden="true">'+Array.from({length:total},(_,i)=>'<i'+(i<yes?' class="hit"':'')+'></i>').join('')+'</div>';
}
function hub(tab){
  if(tab==='prices')return priceHub();
  if(tab==='strategy'){
    return '<button type="button" class="hub goal-hub" data-jump="platforms" aria-label="Площадки. Перейти к пирамиде внимания гостей. 8 целей на месяц">'+
      '<small>На месяц</small><b>8 целей</b><span>Площадки '+icon('chevron')+'</span></button>';
  }
  if(tab==='reach'){
    return '<div class="hub"><small>'+icon('ui-reach')+'План</small><b>4 сайта</b><span>Запуск<br>и тексты</span></div>';
  }
  return '<button type="button" class="hub goal-hub" data-jump="nearby"><small>'+icon('ui-rivals')+'8 адресов</small><b>1 км</b><span>Кто рядом '+icon('chevron')+'</span></button>';
}
function picker(k,id='place'){
  const options=[['paul','Вся сеть · 5 точек'],...scope('paul').map(p=>[p.slug,p.short])];
  return '<select id="'+id+'" aria-label="'+(id==='place'?'Пекарня PAUL':'Сюжет по адресу PAUL')+'">'+options.map(([slug,label])=>
    '<option value="'+slug+'"'+(slug===k?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
}
function storyShortcut(tab){
  if(tab==='prices')return '<button type="button" class="story-jump" data-jump="baskets">Цена заказа '+icon('chevron')+'</button>';
  return tab==='strategy'?'<button type="button" class="story-jump" data-jump="reels">'+icon('ui-film')+'5 идей для видео</button>':'';
}
function mobileBrief(tab,keys){
  const cards=keys.map(k=>{
    const b=selectedBrand(k);
    let summary;
    if(tab==='prices'){
      summary=priceBrief(k);
    }else if(tab==='strategy'){
      summary=targetLine(k)+'<small>'+esc(playbook[k].focus)+'</small>';
    }else if(tab==='reach'){
      summary='<b>'+esc(launchCopy[k][0])+'</b>';
    }else{
      summary=rivals[k].map(c=>'<span class="rival-line"><b>'+rivalMark(c.name)+esc(c.name.replace(' на Грушевке',''))+'</b><small>'+esc(c.why)+'</small></span>').join('');
    }
    return '<button class="brief" type="button" data-jump="card-'+b.scene+'" data-brand="'+b.scene+'">'+
      (tab==='strategy'?conceptArt(b.scene,true):'')+'<strong>'+emblem(b.scene)+esc(b.name)+'</strong>'+summary+'</button>';
  });
  return '<div class="snapshot">'+(tab==='reach'?launchIntro:'')+'<div class="mini-grid">'+
    '<svg class="branches" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true"><path d="M96 112 V185 Q96 207 117 221 L200 280 L283 221 Q304 207 304 185 V112 M96 448 V375 Q96 353 117 339 L200 280 L283 339 Q304 353 304 375 V448"/></svg>'+
    cards.slice(0,2).join('')+hub(tab)+cards.slice(2).join('')+'</div>'+
    '<div class="continue"><button data-jump="card-paris" type="button">По брендам '+icon('chevron')+'</button>'+storyShortcut(tab)+'</div></div>';
}
function socialUrl(b,type){
  if(type==='instagram')return 'https://www.instagram.com/'+b.social+'/';
  if(!profile(b,type).day)return 'https://www.threads.com/search?q='+encodeURIComponent(b.social);
  return 'https://www.threads.com/@'+b.social;
}
function socialLink(b,type){
  const title=type==='instagram'?'Instagram':'Threads';
  const fallback=type==='threads'&&!profile(b,type).day;
  const label=b.name+' · '+title+(fallback?' · поиск, профиль не подтверждён':'');
  return '<a class="profile-link" target="_blank" rel="noopener noreferrer" href="'+esc(socialUrl(b,type))+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+
    icon(type)+(fallback?'Threads ↗':title)+'</a>';
}
function mapsButton(k){
  const many=k==='paul';
  return '<button class="metric map-button" data-maps="'+k+'" type="button" aria-haspopup="dialog" aria-label="Карты · '+
    esc(many?'PAUL · 5 точек':scope(k)[0].label)+'">'+icon('pin')+'<span>Карты'+(many?' · 5':'')+'</span></button>';
}
function ratingFor(p,key){
  const day=sorted(market).find(d=>Number.isFinite(market[d]?.cards?.[p.slug]?.[key]));
  if(!day)return null;
  return {day,text:market[day].cards[p.slug][key].toFixed(1).replace('.',',')};
}
function reviewSources(p){
  return [
    p.google,
    p.yandex+'reviews/',
    p.short?'https://paul-7.relax.by/contacts/minsk/':'https://'+p.relax+'.relax.by/otzyvy/'
  ];
}
function mapLinks(k){
  if(k==='paul')return mapsButton(k);
  const p=scope(k)[0];
  return '<span class="map-links-inline">'+icon('pin')+out(p.google,'Google')+out(p.yandex,'Яндекс')+'</span>';
}
function strategyCard(k){
  const a=playbook[k], b=selectedBrand(k);
  return '<div class="target"><span>Цель</span>'+targetLine(k)+'</div>'+
    '<div class="concept">'+conceptArt(b.scene)+'<div><h3>'+esc(a.focus)+'</h3>'+
    '<p class="task">'+esc(a.test)+'</p>'+
    '<p class="measure"><b>'+icon('ui-measure')+(k==='michel'?'До запуска':'Как оценить')+'</b> '+esc(a.measure)+'</p></div></div>'+
    '<div class="tools">'+mapLinks(k)+socialLink(b,'instagram')+socialLink(b,'threads')+
    '<button type="button" class="copy" title="Копировать промпт" data-copy="'+k+'">' + icon('ui-copy') + 'Копировать промпт</button></div>';
}
function searchCard(k){
  const [title,copy]=launchCopy[k];
  return '<div class="priority"><span class="note">Вариант заголовка</span>'+out(selectedBrand(k).url,'Демо сайта')+'</div>'+
    '<h3>'+esc(title)+'</h3><p class="task">'+esc(copy)+'</p>';
}
function rivalMark(name){
  const file=rivalMarks[name];
  if(file)return '<span class="rival-mark" aria-hidden="true"><img src="images/rivals/'+esc(file)+'" alt=""></span>';
  const letters=name.split(' ').map(word=>word[0]).join('');
  return '<span class="rival-mark letters" aria-hidden="true"><i>'+esc(letters)+'</i></span>';
}
function rivalComparison(k,i=0){
  const c=rivals[k][i];
  return '<div class="example" data-example="'+i+'"><div class="priority"><h3><a target="_blank" rel="noopener noreferrer" href="'+esc(c.url)+'">'+rivalMark(c.name)+esc(c.name)+' ↗</a></h3>'+
    '<b class="hook">'+esc(c.why)+'</b></div><p>'+esc(c.edge)+(c.video?' '+out(c.video,'Смотреть ролик'):'')+'</p>'+
    '<p class="measure"><b>'+icon('ui-idea')+'Что перенять</b> '+esc(c.move)+'</p></div>';
}
function rivalsCard(k){
  return rivals[k].map((c,i)=>rivalComparison(k,i)).join('')+
    (k.startsWith('paul-')?'<div class="source">'+out(scope(k)[0].yandex+'menu/','Меню этой пекарни PAUL')+'</div>':'');
}
function card(tab,k){
  const b=selectedBrand(k), bakery=b.scene==='paul';
  const sub=bakery?picker(k):'<span class="address">'+esc(scope(k)[0].address)+'</span>';
  const content={strategy:strategyCard,reach:searchCard,rivals:rivalsCard,prices:priceCard}[tab];
  return '<section class="node" data-brand="'+b.scene+'" id="card-'+b.scene+'" tabindex="-1">'+
    '<div class="brand-head"><h2>'+emblem(b.scene)+esc(b.name)+'</h2>'+sub+'</div>'+content(k)+'</section>';
}
function overview(tab,paulKey='paul'){
  const keys=order.map(k=>k==='paul'?paulKey:k);
  const cards=keys.map(k=>card(tab,k));
  const below={strategy:strategyExtras,reach:searchExtras,rivals:rivalExtras,prices:priceExtras}[tab];
  return mobileBrief(tab,keys)+(tab==='reach'?'<div class="desktop-intro">'+launchIntro+'</div>':'')+'<section class="orbit" aria-label="'+routes[tab]+' по четырём брендам">'+
    cards.slice(0,2).join('')+'<div class="center">'+
    '<svg class="branches" viewBox="0 0 300 500" preserveAspectRatio="none" aria-hidden="true"><path d="M0 125 H52 Q76 125 86 143 L150 250 L214 143 Q224 125 248 125 H300 M0 375 H52 Q76 375 86 357 L150 250 L214 357 Q224 375 248 375 H300"/></svg>'+
    hub(tab)+storyShortcut(tab)+'</div>'+cards.slice(2).join('')+'</section>'+below(keys)+
    '<button class="top" data-jump="summary" type="button">↑ К сводке</button>';
}

function reviewPage(k){
  const list=scope(k), stats=countersFor(weekly,list);
  if(!stats)return '';
  const single=list.length===1;
  const urls=single?reviewSources(list[0]):[];
  const cells=stats.platforms.map((s,i)=>{
    const rating=single?ratingFor(list[0],['google','yandex','relax'][i]):null;
    const score=rating?'<span class="rating">'+rating.text+' ★'+(rating.day===stats.day?'':' · '+dateText(rating.day))+'</span>':'';
    const value=count(s.total)+(s.seen&&s.seen<s.capacity?'*':'');
    return '<td>'+(single?out(urls[i],value):value)+' '+weeklyDelta(s)+score+'</td>';
  }).join('');
  const p=list[0], title=single?(p.short||p.label):k==='paul'?'PAUL · 5 точек':'Все адреса';
  const date=stats.stale?'<small>'+dateText(stats.day)+'</small>':'';
  const short={'paul-avenue':'Независим., 48','paul-international':'Интернац., 21','paul-marx':'Маркса, 17'}[k];
  const label=short?'<span class="long-name">'+esc(title)+'</span><span class="short-name">'+short+'</span>':esc(title);
  return '<tr id="reviews-'+k+'" tabindex="-1"><th scope="row">'+label+date+'</th>'+cells+
    '<td><b>'+count(stats.sum.total)+(stats.sum.seen<stats.sum.capacity?'*':'')+'</b> '+weeklyDelta(stats.sum)+'</td></tr>';
}
function audienceTable(){
  const rows=order.map(key=>{
    const b=brands[key];
    return '<tr id="media-'+key+'"><th scope="row">'+esc(b.name)+'</th>'+['instagram','threads'].map(type=>{
      const m=profile(b,type);
      return '<td>'+out(socialUrl(b,type),m.text)+' <span class="delta">'+m.delta+'</span><small>'+dateText(m.day)+'</small></td>';
    }).join('')+'</tr>';
  }).join('');
  return '<table class="numbers followers"><thead><tr><th>Бренд</th><th>Instagram</th><th>Threads</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
function platformPyramid(){
  const levels=attention.map(([name,percent,example])=>
    '<li><span class="tier">'+percent+'%</span><b>'+esc(name)+'</b><span class="use">'+esc(example)+'</span></li>').join('');
  return '<section class="support" id="platforms" tabindex="-1">'+
    sectionHeading('Пирамида внимания гостей','Приоритет площадок · гипотеза на '+dateText(goalDate))+
    '<div class="panel-box channels"><div class="attention-copy"><h3>Откуда гость впервые узнал о нас?</h3>'+
    '<p>Проценты показывают, как мы оцениваем внимание гостей к площадкам. Реальные доли пока неизвестны.</p>'+
    '<p>Чтобы проверить оценку, зададим этот вопрос в каждом заведении. Один гость — один ответ.</p></div>'+
    '<ol class="pyramid" aria-label="Приоритет площадок от большего к меньшему">'+levels+'</ol></div></section>';
}
// The summary links to these tables. Legacy routes reuse them in the long report.
function archivedTables(){
  const stats=countersFor(weekly,places);
  const reviewOrder=[...order,...scope('paul').map(p=>p.slug)];
  const matrix=stats?'<table class="numbers reviews"><thead><tr><th>Адрес</th><th>Google</th><th>Яндекс</th><th>Relax.by</th><th>Всего</th></tr></thead>'+
    '<tbody>'+reviewOrder.map(reviewPage).join('')+'</tbody><tfoot>'+reviewPage('all')+'</tfoot></table>':busy;
  const ig=groupAudience('instagram'), th=groupAudience('threads');
  const missing=order.filter(k=>!profile(brands[k],'threads').day).map(k=>brands[k].name);
  const help='Google учитывает оценки без текста. У Яндекса и Relax.by считаем отзывы. Звёздочкой у числа отмечены неполные данные. Прочерк означает, что замера или сравнения нет.';
  return '<section class="support" id="reviews" hidden tabindex="-1">'+sectionHeading('Отзывы по адресам','Google · Яндекс · Relax.by  /  '+dateText(stats?.day))+
    '<div class="panel-box">'+matrix+note(help)+(stats&&!stats.hasWeek?note('Сравнение за 7 дней возможно с '+dateText(offsetDate(stats.day,7))+'.'):
    note('Изменение за 7 дней учитывает только сопоставимые счётчики.'))+'</div></section>'+
    '<section class="support" id="media" hidden tabindex="-1">'+sectionHeading('Подписчики и площадки','Аудитория и изменение за 7 дней')+
    '<div class="panel-box">'+audienceTable()+note('Instagram '+ig.text+' · '+ig.size+' из 4. Threads '+th.text+' · '+th.size+' из 4. У PAUL общий аккаунт. Аудитории могут пересекаться.')+
    (missing.length?note('Профиль Threads не подтверждён у '+missing.join(', ')+'. Ссылка ведёт на поиск.'):'')+'</div>'+
    '</section>';
}
function addressLabel(key){
  return key.startsWith('paul-')?'PAUL · '+scope(key)[0].short:selectedBrand(key).name;
}
function fieldNotes(type,keys){
  const plan=type==='month-checks', selected=keys.find(k=>k.startsWith('paul-'));
  const items=plan?monthTests.map(([key,title,task,metric],i)=>[key,title,
    '<p>'+esc(task)+'</p><p><b>Что сверить</b> '+esc(metric)+'</p>',i+1]):
    places.map(({slug:key})=>{
      const {hook,rows}=localChoices[key];
      const list=rows.map(([name,dist,reason,url])=>'<li><div>'+out(url,name)+'<strong>'+esc(dist)+'</strong></div><p>'+esc(reason)+'</p></li>').join('');
      return [key,addressLabel(key),'<ul>'+list+'</ul><p><b>Идея для нас</b> '+esc(hook)+'</p>',rows.length];
    });
  const title=plan?'10 проверок на месяц':'Кто рядом в радиусе 1 км';
  const sub=plan?'Предлагаемый порядок · 22.12.2026':'8 адресов · 21–22.12.2026 · выборка';
  const cards=items.map(([key,title,body,num])=>{
    const lead=plan?'<span class="rank">'+num+'</span>':emblem(selectedBrand(key).scene);
    const small=plan?addressLabel(key):scope(key)[0].address+' · '+num+' рядом';
    return '<details data-point="'+key+'"'+(key===selected?' open':'')+'><summary>'+lead+
      '<span><small>'+esc(small)+'</small>'+esc(title)+'</span></summary><div>'+body+'</div></details>';
  }).join('');
  return '<section class="support field-notes" id="'+type+'" tabindex="-1">'+sectionHeading(title,sub)+
    '<div class="field-grid">'+cards+'</div>'+note(plan?'Начните с одной проверки на адрес. Сравните с такими же сменами по кассе, посадкам или оплатам. Результатов пока нет.':
    'По прямой между зданиями на Яндекс Картах, округлено до 10 м. Для ТЦ указан этаж, если он известен. Время пешком зависит от входа. Условия и цены нужно сверить на месте.')+'</section>';
}

// The second hash segment keeps the bakery. The third picks one of the five concepts.
function reelKey(){
  const [page]=route();
  const key=location.hash.split('/')[2];
  return page==='reels'&&Object.hasOwn(reelIdeas,key)?key:'paul';
}
function reelHash(bakery,key){
  return '#reels/'+(bakery==='paul'?'all':bakery)+'/'+key;
}
function reelImage(key,big=false){
  return '<img src="images/reels/'+key+'.webp" width="840" height="1050" decoding="async" '+
    (big?'alt="'+esc(reelIdeas[key].alt)+'"':'alt="" loading="lazy"')+'>';
}
function reelReference([id,author,day,views,topic]){
  return '<a class="reel-example" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+id+'">'+
    '<span class="reel-play" aria-hidden="true">▶</span><span><b>'+esc(topic)+'&nbsp;↗</b><small>'+esc(author)+' · '+
    '<time datetime="'+day+'">'+dateText(day)+'</time> · '+number(views)+' просм.</small></span></a>';
}
function reelBeats(key,bakery){
  const beats=reelIdeas[key].beats.slice();
  if(key==='paul'&&bakeryClues[bakery])beats[1]=bakeryClues[bakery];
  return beats;
}
function reelMeasure(key,bakery){
  return key==='paul'&&bakeryClues[bakery]?playbook[bakery].measure:reelIdeas[key].measure;
}
function reelText(key,bakery){
  const idea=reelIdeas[key];
  const name=key==='paul'&&bakery!=='paul'?addressLabel(bakery):idea.label;
  return [name+' · '+idea.title,idea.hook,...reelBeats(key,bakery).map((text,i)=>shotTimes[i]+' — '+text),
    idea.trick,idea.invitation,reelMeasure(key,bakery),'Примеры на YouTube',...idea.watch.map(([id,author])=>author+' · https://www.youtube.com/watch?v='+id)].join('\n');
}
function reelDetail(key,bakery){
  const idea=reelIdeas[key];
  const steps=reelBeats(key,bakery).map((text,i)=>'<li><b>'+shotTimes[i]+'</b>'+esc(text)+'</li>').join('');
  const branch=key==='paul'?picker(bakery,'reel-place'):'';
  return '<div class="reel-script"><div class="reel-lead">'+
    '<button class="reel-mini" type="button" data-enlarge="'+key+'" aria-haspopup="dialog" aria-label="Увеличить иллюстрацию">'+reelImage(key)+'</button>'+
    '<div><p class="reel-meta">'+esc(idea.label)+' · 15 секунд</p><h3>'+esc(idea.title)+'</h3>'+
    '<p class="reel-hook">'+esc(idea.hook)+'</p></div>'+branch+'</div>'+
    '<ol>'+steps+'</ol>'+
    '<div class="reel-tools"><button type="button" data-enlarge="'+key+'" aria-haspopup="dialog">'+icon('ui-idea')+'Эскиз крупно</button>'+
    '<button type="button" data-script="'+key+'">'+icon('ui-copy')+'Копировать сценарий</button></div></div>'+
    '<div class="reel-watch"><h4>Что посмотреть на YouTube</h4>'+idea.watch.map(reelReference).join('')+
    '<p class="reel-action"><b>Приём</b> · '+esc(idea.trick)+'</p><p class="reel-action">'+esc(idea.invitation)+'</p><p class="reel-metric"><b>Как оценить</b> · '+esc(reelMeasure(key,bakery))+'</p></div>';
}
function reelSection(bakery){
  const key=reelKey();
  const choices=Object.entries(reelIdeas).map(([id,idea],i)=>
    '<button type="button" data-reel="'+id+'" aria-controls="reel-detail" aria-pressed="'+(id===key)+'" aria-label="'+
    esc(idea.label+' · '+idea.title)+'">'+reelImage(id)+'<span class="reel-number">0'+(i+1)+'</span>'+
    '<span class="reel-label"><small>'+esc(idea.label)+'</small><b>'+esc(idea.title)+'</b></span></button>').join('');
  return '<section class="support reel-series" id="reels" aria-labelledby="reel-title" tabindex="-1">'+
    '<div class="section-title"><h2 id="reel-title">5 идей для роликов</h2>'+
    '<button type="button" data-jump="ideas">'+icon('ui-film')+'Ещё сюжеты '+icon('chevron')+'</button></div>'+
    '<div class="reel-picker" role="group" aria-label="Выберите сюжет">'+choices+'</div>'+
    '<div class="reel-detail" id="reel-detail" aria-live="polite">'+reelDetail(key,bakery)+'</div>'+
    note('Идеи для теста · иллюстрации ИИ. Просмотры из поисковой выдачи YouTube на '+dateText(clipCheck)+
      ' могут отставать от счётчиков. Подборка международная, без рейтинга по Минску.')+'</section>';
}
function setReel(key,bakery){
  for(const button of root.querySelectorAll('[data-reel]')){
    button.setAttribute('aria-pressed',String(button.dataset.reel===key));
  }
  document.getElementById('reel-detail').innerHTML=reelDetail(key,bakery);
}
async function copyReel(button){
  const text=reelText(button.dataset.script,document.getElementById('place').value);
  try{
    await navigator.clipboard.writeText(text);
    const original=button.innerHTML;
    button.disabled=true;
    button.textContent='Скопировано';
    setTimeout(()=>{button.innerHTML=original;button.disabled=false},2000);
  }catch{
    heading('Сценарий ролика');
    const field=document.createElement('textarea');
    field.className='reel-plain';
    field.setAttribute('aria-label','Скопируйте сценарий вручную');
    field.readOnly=true;
    field.value=text;
    choices.append(field);
    modal.showModal();
    field.focus();
    field.select();
  }
}

function strategyExtras(keys){
  return '<p class="note goal-note">Цели на 22.12.2026–21.01.2027. Сравниваем среднее за день с предыдущими четырьмя неделями. Берём те же дни недели и часы, исключаем праздники. Утро — до 12:00.</p>'+
    reelSection(keys.find(k=>k.startsWith('paul')))+fieldNotes('month-checks',keys)+platformPyramid()+archivedTables()+
    '<section class="support" id="ideas" tabindex="-1">'+sectionHeading('Сюжеты для публикаций','Эскизы ИИ · 15 секунд. Нажмите на кадр, чтобы рассмотреть его.')+
    '<div class="ideas">'+keys.map(storyCard).join('')+'</div>'+
    note('Люди, блюда и интерьеры на иллюстрациях вымышлены. Для публикации нужны кадры из самих заведений.')+'</section>';
}
function storyImage(k,index,lazy=false){
  return '<img src="images/stories/'+k+'.webp" width="1672" height="941" data-scene="'+index+'" alt="'+
    esc(shotLists[k][index])+'" '+(lazy?'loading="lazy" decoding="async"':'')+'>';
}
function storyCard(k){
  const b=selectedBrand(k);
  const frames=shotLists[k].map((caption,i)=>
    '<button type="button" class="shot" data-story="'+k+'" data-index="'+i+'" aria-haspopup="dialog" aria-label="'+
    esc('Увеличить кадр '+(i+1)+' · '+keyName(k)+' · '+caption)+'">'+storyImage(k,i,true)+
    '<span>'+shotTimes[i]+'</span></button>').join('');
  return '<section class="panel-box storyboard" id="prompt-'+k+'"><div class="story-heading"><h3>'+emblem(b.scene)+esc(b.name)+'</h3>'+
    (b.scene==='paul'?picker(k,'story-place'):'')+'</div><div class="strip">'+frames+'</div>'+
    '<p>'+esc(playbook[k].post)+'</p><details><summary>Текст промпта</summary><p>'+esc(playbook[k].prompt)+'</p></details></section>';
}
function setScene(k,i){
  const box=choices.querySelector('.scene-view');
  box.querySelector('.still').innerHTML=storyImage(k,i);
  box.querySelector('.caption').textContent=shotLists[k][i];
  for(const btn of box.querySelectorAll('button')){
    btn.setAttribute('aria-pressed',String(Number(btn.dataset.index)===i));
  }
}
function openStory(k,i){
  heading(keyName(k));
  choices.innerHTML='<div class="scene-view" data-board="'+k+'"><div class="still"></div>'+
    '<div class="story-notes"><div class="scene-controls" role="group" aria-label="Кадр по времени">'+
    shotTimes.map((time,j)=>'<button type="button" data-index="'+j+'">'+time+'</button>').join('')+
    '</div><p class="caption" aria-live="polite"></p><p>Эскиз ИИ для ролика на 15 секунд</p></div></div>';
  setScene(k,i);
  modal.showModal();
  modal.scrollTop=0;
}
function keyName(k){return k==='paul'?'PAUL':scope(k)[0].label}
function searchSummary(){
  const web=latest('web'), ai=latest('ai');
  if(!web&&!ai)return '<p class="search-summary">Пока нет данных о том, как часто нас находят.</p>';
  const lines=[];
  if(web)lines.push('По <b>'+web.values.join(' из ')+' запросов</b> нас упомянули в первых пяти результатах поиска.');
  if(ai)lines.push('ИИ упомянул нас в <b>'+ai.values.join(' из ')+' ответов</b>.');
  return '<p class="search-summary">'+lines.join(' ')+'</p>';
}
function visibilityPage(k){
  if(k==='all'){
    const result=(key,title,meaning)=>{
      const s=latest(key);
      return row(title,s?'<b>'+s.values.join(' из ')+'</b> '+meaning+' · '+dateText(s.day)+sampleBar(key):'Пока нет данных');
    };
    return info(
      result('web','Поиск','запросов. В первых пяти результатах встретилось хотя бы одно наше заведение. Например, мы искали «французский ресторан Минск»'),
      result('ai','Ответы ИИ','ответов. ИИ назвал хотя бы один наш бренд. Для каждого адреса задали свой вопрос и попросили назвать три места в Минске'),
      row('Что это значит','В обоих случаях мы не подсказывали названия. Если в ответе было два наших бренда, засчитывали один раз. Так видно, в каких случаях нас может найти новый гость.'))+
      note('Результаты зависят от вопроса, места и даты проверки. По этим числам нельзя узнать, сколько человек пришло в заведения.');
  }
  const result=latest('aiPlaces');
  let score='Пока нет замера';
  if(result){
    if(k==='paul'){
      const rows=scope(k);
      score='ИИ назвал нужную пекарню в '+rows.filter(p=>result.values[p.slug]).length+' из '+rows.length+' случаев';
    }else score=result.values[k]?'ИИ включил этот адрес в три рекомендации':'Этот адрес не попал в три рекомендации ИИ';
    score+=' · '+dateText(result.day);
  }
  return info(k==='paul'?row('Вопросы для ИИ','Для каждой пекарни свой вопрос. Выберите адрес в карточке PAUL выше.'):
    row('Вопрос для ИИ',esc(priorities[k].question)),row('Результат',esc(score)));
}
function planPage(){
  const current=today().slice(0,7);
  const channel={SEO:'Поиск', AEO:'Ответы гостям', GEO:'Рекомендации ИИ'};
  return '<ol class="timeline">'+months.map(([m,kind,title,task])=>{
    const d=new Date(m+'-01T12:00Z').toLocaleDateString('ru-RU',{year:'numeric',month:'long',timeZone:'Europe/Minsk'});
    return '<li'+(m===current?' aria-current="date"':'')+'><time datetime="'+m+'">'+esc(d)+'</time><span>'+esc(channel[kind]||'Итоги')+'</span>'+
      '<h3>'+esc(title)+'</h3><p>'+esc(task)+'</p></li>';
  }).join('')+'</ol>';
}
function searchExtras(keys){
  const methods=keys.map(k=>{
    const a=priorities[k], query=playbook[k].seo[0];
    return '<section class="panel-box guide" id="tips-'+k+'"><h3>'+emblem(selectedBrand(k).scene)+esc(keyName(k))+'</h3>'+
      info(row('Поиск',esc(a.seo)),row('Вопросы гостей',esc(a.aeo)),row('Советы ИИ',esc(a.geo)))+
      '<div class="search-links">Проверить «'+esc(query)+'» '+out('https://www.google.com/search?hl=ru&gl=by&q='+encodeURIComponent(query),'Google')+
      out('https://yandex.by/search/?lr=157&text='+encodeURIComponent(query),'Яндекс')+'</div></section>';
  }).join('');
  return '<div class="extra-search">'+
    '<details><summary>Замеры поиска и ответов ИИ</summary>'+
    '<section class="support" id="visibility" tabindex="-1">'+searchSummary()+
    '<div class="panel-box observations">'+visibilityPage('all')+
    '<div class="ideas">'+keys.map(k=>'<div><h3>'+emblem(selectedBrand(k).scene)+esc(keyName(k))+'</h3>'+visibilityPage(k)+'</div>').join('')+
    '</div></div></section></details>'+
    '<details><summary>Подробные рекомендации по сайтам</summary>'+
    '<section class="support" id="tips" tabindex="-1"><div class="pair">'+methods+'</div></section></details>'+
    '<details><summary>План на год</summary><section class="support" id="plan" tabindex="-1">'+planPage()+'</section></details></div>';
}
function rivalExtras(keys){
  return fieldNotes('nearby',keys)+'<section class="support" id="neighbors">'+sectionHeading('Соседи каждой пекарни PAUL','Все 5 адресов · '+dateText(comparisonDate))+
    '<div class="neighbors">'+scope('paul').map(p=>'<section class="panel-box neighbor" id="neighbor-'+p.slug+'">'+
      '<div class="local-name"><h3>'+esc(p.short)+'</h3>'+out(p.yandex+'menu/','Меню PAUL')+'</div>'+rivalComparison(p.slug)+'</section>').join('')+
    '</div>'+note('Примеры в карточках от 21.12.2026. Сравниваем, как заведения помогают выбрать заказ и рассказывают о себе. Ссылки в названиях ведут на источники. По ним нельзя судить о продажах или качестве кухни.')+'</section>';
}

function priceHash(k,weighted){
  const key=k==='paul'||k==='all'?'':k;
  return weighted?href('prices',key||'all')+'/100g':href('prices',key);
}
function draw(){
  const [page,k]=route();
  const tab=activeTab(page), sites=page==='sites';
  const paulKey=k.startsWith('paul')?k:'paul';
  root.hidden=sites;
  collection.hidden=!sites;
  document.querySelector('.tabs').hidden=sites;
  document.querySelector('.gallery-link').hidden=sites;
  const stamp=document.querySelector('#stamp');
  const day=page==='platforms'?goalDate:
    page==='photos'?'2026-12-23':page==='growth'?measurementDay():
    (page==='strategy'&&(!k||k==='all'))||page==='reviews'||page==='media'?measurementDay():reportDate;
  stamp.textContent=sites?'Демоверсии':day?dateText(day):'';
  stamp.dateTime=day||'';
  document.body.dataset.screen=sites?'gallery':'overview';
  document.body.dataset.page=tab;
  for(const a of document.querySelectorAll('.tabs a')){
    a.href=a.dataset.page==='strategy'?'#strategy':a.dataset.page==='prices'&&tab==='prices'&&byWeight()?priceHash(paulKey,true):href(a.dataset.page,paulKey==='paul'?'':paulKey);
    if(a.dataset.page===tab)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title=sites?'Витрина сайтов · Минск':routes[tab]+' · Минск'+(paulKey==='paul'?'':' · '+keyName(paulKey));
  if(sites){
    root.replaceChildren();
    if(!collection.querySelector('article'))projects.forEach(render);
  }else if(isFocusPage(page)){
    root.innerHTML=focusPage(page,k);
    if(Object.hasOwn(figures,page)){
      showArchive(page);
      const rowKey=page==='media'?selectedBrand(k)?.scene:k;
      if(k&&k!=='all')document.getElementById(page+'-'+rowKey)?.setAttribute('aria-current','true');
    }else wireFocus(root.firstElementChild);
  }else{
    root.innerHTML=overview(tab,paulKey);
    showArchive(page);
  }
}
function showArchive(page){
  for(const id of ['reviews','media']){
    const table=document.getElementById(id);
    if(table)table.hidden=id!==(page==='method'?'reviews':page);
  }
}
function jump(target){
  if(!target)return;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
}
// Saved report links point to sections of the same four-brand page.
function followLink(){
  const [page,k]=route();
  if(page==='sites')return;
  if(page==='growth'){jump(document.getElementById('growth'));return}
  if(isFocusPage(page)){
    window.scrollTo(0,0);
    if(page==='reviews'&&k.startsWith('paul-'))jump(document.getElementById('reviews-'+k));
    return;
  }
  showArchive(page);
  const sub=k||'all';
  if(page==='reels')setReel(reelKey(),document.getElementById('place').value);
  const targets={reels:'reels',reviews:'reviews-'+sub, media:'media',method:'reviews',platforms:'platforms',tips:'tips-'+sub,
    plan:'plan',visibility:'visibility',ideas:sub==='all'?'ideas':'prompt-'+sub,prompt:'prompt-'+sub,content:'prompt-'+sub};
  if(targets[page]){
    const anchor=document.getElementById(targets[page])||document.getElementById(page)||document.getElementById('ideas');
    const fold=anchor.closest('details');
    if(fold)fold.open=true;
    if(page==='content'||page==='prompt')anchor.querySelector('details').open=true;
    jump(anchor);
  }else if(k&&k!=='all'){
    const node=document.getElementById('card-'+selectedBrand(k).scene);
    jump((page==='rivals'&&location.hash.endsWith('/2')&&node.querySelector('[data-example="1"]'))||node);
  }else window.scrollTo(0,0);
}
root.addEventListener('click',async event=>{
  const idea=event.target.closest('[data-reel]');
  if(idea){
    const bakery=document.getElementById('place').value;
    const key=idea.dataset.reel;
    showArchive('reels');
    history.replaceState(null,'',reelHash(bakery,key));
    setReel(key,bakery);
    return;
  }
  const enlarge=event.target.closest('[data-enlarge]');
  if(enlarge){
    const key=enlarge.dataset.enlarge;
    heading(reelIdeas[key].title);
    choices.innerHTML='<div class="reel-poster">'+reelImage(key,true)+'</div>';
    modal.showModal();
    modal.scrollTop=0;
    return;
  }
  const script=event.target.closest('[data-script]');
  if(script){await copyReel(script);return}
  const basis=event.target.closest('[data-basis]');
  if(basis){
    const small=!!basis.closest('.snapshot');
    const before=basis.getBoundingClientRect().top;
    history.replaceState(null,'',priceHash(route()[1],basis.dataset.basis==='100g'));
    draw();
    const next=root.querySelector((small?'.snapshot':'.center')+' [aria-pressed="true"]');
    next.focus({preventScroll:true});
    window.scrollBy(0,next.getBoundingClientRect().top-before);
    return;
  }
  const frame=event.target.closest('[data-story]');
  if(frame){openStory(frame.dataset.story,Number(frame.dataset.index));return}
  const map=event.target.closest('[data-maps]');
  if(map)showMaps(brands[map.dataset.maps]);
  const shortcut=event.target.closest('[data-jump]');
  if(shortcut){
    if(shortcut.dataset.jump==='reels'){
      showArchive('reels');
      const key=root.querySelector('[data-reel][aria-pressed="true"]').dataset.reel;
      history.replaceState(null,'',reelHash(document.getElementById('place').value,key));
    }
    if(shortcut.dataset.jump==='ideas'){
      const bakery=document.getElementById('place').value;
      history.replaceState(null,'',href('ideas',bakery==='paul'?'':bakery));
    }
    if(shortcut.dataset.jump==='summary'){
      document.querySelector('.tabs [aria-current]').focus({preventScroll:true});
      window.scrollTo(0,0);
    }else jump(document.getElementById(shortcut.dataset.jump));
  }
  const copy=event.target.closest('[data-copy]');
  if(!copy)return;
  const k=copy.dataset.copy;
  try{
    await navigator.clipboard.writeText(playbook[k].prompt);
    copy.textContent='Скопировано';
    setTimeout(()=>{copy.innerHTML=icon('ui-copy')+'Копировать промпт'},2000);
  }catch{
    const box=document.getElementById('prompt-'+k).querySelector('details');
    box.open=true;
    jump(box);
    const selection=window.getSelection();
    selection.removeAllRanges();
    const range=document.createRange();
    range.selectNodeContents(box.querySelector('p'));
    selection.addRange(range);
    box.querySelector('summary').textContent='Выделено · скопируйте вручную';
  }
});
root.addEventListener('change',event=>{
  const id=event.target.id;
  if(!['place','story-place','reel-place'].includes(id))return;
  const tab=activeTab(route()[0]);
  const before=event.target.getBoundingClientRect().top;
  const hash=id==='reel-place'?reelHash(event.target.value,'paul'):tab==='prices'?priceHash(event.target.value,byWeight()):href(id==='story-place'?'ideas':tab,event.target.value);
  history.replaceState(null,'',hash);
  draw();
  const picker=document.getElementById(id);
  picker.focus({preventScroll:true});
  window.scrollBy(0,picker.getBoundingClientRect().top-before);
});
choices.addEventListener('click',event=>{
  const btn=event.target.closest('[data-index]');
  if(btn)setScene(btn.closest('[data-board]').dataset.board,Number(btn.dataset.index));
});
document.addEventListener('keydown',event=>{
  const viewer=modal.open&&choices.querySelector('[data-board]');
  if(viewer&&['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    const current=Number(viewer.querySelector('[aria-pressed="true"]').dataset.index);
    const next=(current+(event.key==='ArrowRight'?1:2))%shotTimes.length;
    setScene(viewer.dataset.board,next);
    viewer.querySelector('button[aria-pressed="true"]').focus();
    return;
  }
  if(event.key==='Escape'&&!modal.open&&route()[0]==='sites')location.hash='#strategy';
});
document.querySelector('.tabs').addEventListener('click',event=>{
  const active=event.target.closest('a[aria-current]');
  if(!active)return;
  event.preventDefault();
  history.replaceState(null,'',active.hash);
  if(active.dataset.page==='strategy')draw();
  else showArchive(active.dataset.page);
  window.scrollTo(0,0);
});
let ready=false;
window.addEventListener('hashchange',event=>{
  if(!ready)return;
  const oldTab=activeTab(new URL(event.oldURL).hash.slice(1).split('/')[0]||'strategy');
  const tab=activeTab(route()[0]);
  const k=route()[1];
  if(isFocusPage(route()[0])||tab==='prices'||tab!==oldTab||!root.querySelector('.orbit')||root.querySelector('#place').value!==(k.startsWith('paul')?k:'paul'))draw();
  if(tab!==oldTab&&Object.hasOwn(routes,route()[0])&&!location.hash.endsWith('/2'))window.scrollTo(0,0);
  else followLink();
});
async function fetchReport(url){
  try{
    const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(10000)});
    if(r.ok)return await r.json();
  }catch{}
  return {};
}
if(route()[0]==='sites')draw();
else root.innerHTML='<p class="note" role="status">Загружаем сводку…</p>';
Promise.all([fetchReport('weekly.json'),fetchReport('market.json')]).then(([history,audienceData])=>{
  weekly=history;
  market=audienceData;
  ready=true;
  draw();
  if(location.hash)followLink();
});
