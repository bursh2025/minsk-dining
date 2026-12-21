'use strict';
const root=document.querySelector('#report');
const selectPlace=document.querySelector('#place');
const routes={reach:'Поиск и ИИ',reviews:'Отзывы',media:'Площадки',plan:'План по месяцам'};
const places=projects.flatMap(brand=>brand.locations.map(p=>({
  ...p,brand,id:p.yandex.match(/\/(\d+)\/$/)[1],label:p.short?'PAUL · '+p.short:brand.name
})));
const sorted=data=>Object.keys(data).sort().reverse();
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const out=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
const count=n=>knownCount(n)?String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0'):'—';
const signed=n=>n==null?'—':(n>0?'+':n<0?'−':'')+count(Math.abs(n));
const dateText=(d,year=true)=>new Date(d+'T12:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:year?'numeric':undefined,timeZone:'Europe/Minsk'});
const monthText=d=>new Date(d+'-01T12:00Z').toLocaleDateString('ru-RU',{month:'long',timeZone:'Europe/Minsk'});
const fold=(title,body)=>'<details><summary>'+title+'</summary><div class="more">'+body+'</div></details>';
const currentMonth=()=>new Date(Date.now()+10800000).toISOString().slice(0,7);
const href=(page,slug)=>'#'+page+(slug?'/'+slug:'');
const brands=Object.fromEntries(projects.map(b=>[b.scene,b]));
const scope=k=>places.filter(p=>!k||p.slug===k||p.brand.scene===k);
let weekly={},market={};

function fillPicker(){
  for(const b of projects){
    selectPlace.add(new Option(b.name+(b.locations.length>1?' · вся сеть':''),b.scene));
    if(b.locations.length>1){
      const group=document.createElement('optgroup');
      group.label='Адреса '+b.name;
      for(const p of b.locations)group.append(new Option(p.short,p.slug));
      selectPlace.append(group);
    }
  }
}
function route(){
  const [key,sub]=location.hash.slice(1).split('/');
  if(key==='sites')return ['sites',''];
  if(Object.hasOwn(priorities,key)&&key!=='all')return ['reviews',key];
  const page=Object.hasOwn(routes,key)?key:({__proto__:null,overview:'reviews',watch:'reviews',audit:'reach',budget:'media'})[key]||'reach';
  return [page,sub&&sub!=='all'&&Object.hasOwn(priorities,sub)?sub:''];
}
function latest(key){
  const day=sorted(market).find(d=>market[d]?.search?.[key]);
  return day?{day,values:market[day].search[key]}:null;
}
function reportHeading(title,caption=''){
  return '<div class="title"><h1 tabindex="-1">'+esc(title)+'</h1>'+(caption?'<span>'+esc(caption)+'</span>':'')+'</div>';
}
const loadingIssue='<p class="note" role="status">Не удалось загрузить данные. Обновите страницу.</p>';
function aiBox(k,a){
  if(k){
    const test=latest('aiPlaces');
    if(!test)return loadingIssue;
    const label='<div class="result"><span class="overline">Тест ИИ · '+dateText(test.day)+'</span>';
    if(k==='paul'){
      const branches=scope(k);
      const missed=branches.filter(p=>!test.values[p.slug]);
      return label+'<p>ИИ рекомендовал нужную пекарню в '+(branches.length-missed.length)+' из '+branches.length+' ответов.</p>'+
        (missed.length?'<small>Вне тройки — '+missed.map(p=>esc(p.short)).join(', ')+'.</small>':'')+'</div>';
    }
    return label+'<p>'+esc(a.question)+'</p><strong>'+
      (test.values[k]?'Адрес попал в тройку рекомендаций':'В тройке рекомендаций этого адреса нет')+'</strong><small>Один тест без подсказки бренда.</small></div>';
  }
  const items=[['web','Поиск','запросов'],['ai','ИИ','ответов']].map(([key,label,unit])=>{
    const row=latest(key);
    if(!row)return '';
    const [n,t]=row.values;
    return '<div><span class="overline">'+label+'</span><b>'+count(n)+' <small>из '+count(t)+'</small></b><small>'+unit+' с нашим брендом</small><small>'+dateText(row.day)+'</small></div>';
  }).join('');
  return !items?loadingIssue:'<div class="results">'+items+'</div>'+
    fold('Как проверяли','Искали без названий брендов. В веб-поиске смотрели первые пять результатов по каждой фразе. В отдельном тесте ИИ с веб-поиском просили по три рекомендации. Считали вопросы, в которых встретился хотя бы один наш бренд. Это выборка, позиции и ответы могут меняться.');
}
function searchPage(k,list){
  const a=priorities[k||'all'];
  const links=(a.links||[k]).map(slug=>{
    const p=places.find(x=>x.slug===slug);
    return out(p.yandex+'menu/',a.links?(p.short||p.label):'Меню в Яндексе');
  }).join('');
  return reportHeading('Поиск и ИИ','Советы от 21 декабря 2026')+
    '<section class="primary"><span class="overline">Первый шаг</span><h2>'+esc(a.title)+'</h2><p>'+esc(a.task)+'</p><div class="links">'+links+'</div></section>'+
    '<div class="split"><section class="card"><h2>Что улучшить</h2>'+
    [['SEO','Поиск и карты',a.seo],['AEO','Короткие ответы',a.aeo],['GEO','Рекомендации ИИ',a.geo]].map(([code,text,task])=>
      '<div class="advice"><b>'+code+'</b><div><h3>'+text+'</h3><p>'+esc(task)+'</p></div></div>').join('')+
    '</section><aside class="card"><h2>Нас находят?</h2>'+aiBox(k,a)+
    '<div class="check"><small>Проверить в поиске</small><p>«'+esc(a.query)+'»</p><div class="links">'+
    out('https://www.google.com/search?hl=ru&gl=by&q='+encodeURIComponent(a.query),'Google')+
    out('https://yandex.by/search/?lr=157&text='+encodeURIComponent(a.query),'Яндекс')+'</div></div><a class="next" href="'+href('plan',k)+'">План по месяцам →</a></aside></div>';
}

function weeklyDelta(s){
  const comparable=s.compared===s.seen&&s.seen>0;
  return '<span class="delta '+(comparable&&s.change>0?'plus':comparable&&s.change<0?'minus':'')+'">'+
    (comparable?signed(s.change):'—')+'</span>';
}
function reviewPage(k,list){
  const stats=countersFor(weekly,list);
  if(!stats)return reportHeading('Отзывы')+loadingIssue;
  const {day,prevDate,hasWeek,sum,platforms,rows}=stats;
  const partial=sum.seen<sum.capacity;
  const label=platforms.filter(x=>x.seen>0).map(x=>x.name).join(' + ');
  const missing=platforms.filter(x=>!x.seen).map(x=>x.name).join(', ');
  const notAll=platforms.filter(x=>x.seen>0&&x.seen<x.capacity);
  const scopeLabel=sum.seen?label+(notAll.length?' · часть адресов':''):'Нет данных';
  const dateNote=hasWeek?dateText(prevDate,false)+' — '+dateText(day,false):'Нет замера за '+dateText(prevDate,false);
  const table=platforms.map(x=>{
    const info=x.seen>0&&x.seen<x.capacity?' · '+x.seen+' из '+x.capacity+' адресов':'';
    return '<div class="metric"><span>'+x.name+info+'</span><b>'+count(x.total)+'</b>'+weeklyDelta(x)+'</div>';
  }).join('');
  const byPlace=rows.map(({p,sum:r})=>{
    return '<a class="metric placeRow" href="'+href('reviews',p.slug)+'"><span>'+esc(p.label)+'</span><b>'+count(r.total)+'</b>'+weeklyDelta(r)+'</a>';
  }).join('');
  const notes=[missing?missing+' — точного числа отзывов нет. В сумму не входит.':'',
    notAll.length?'По части адресов доступны не все площадки.':'',
    !hasWeek?'Следующее сравнение — '+dateText(offsetDate(day,7),false)+', если будут доступны те же счётчики.':sum.compared!==sum.seen?'Изменение показано только при наличии сопоставимых данных.':'',
    stats.stale?'Показан последний доступный замер для выбранных адресов.':''].filter(Boolean).join(' ');
  return reportHeading('Отзывы',dateText(day))+
    '<div class="primary scoreline"><div><span class="overline">'+(partial?'Учтено отзывов':'Всего отзывов')+'</span><strong>'+count(sum.total)+'</strong><small>'+scopeLabel+'</small></div>'+
    '<div><span class="overline">За неделю</span><strong>'+weeklyDelta(sum)+'</strong><small>'+dateNote+'</small></div></div>'+
    '<div class="split"><section class="card"><div class="metric label"><span>Площадка</span><span>Всего</span><span>7 дней</span></div>'+table+
    (notes?'<p class="note">'+esc(notes)+'</p>':'')+
    fold('Как считаем','В Google берём число рядом со звёздами, включая оценки без текста. В Яндексе и на Relax.by берём счётчики отзывов. Каждый адрес PAUL учитываем один раз. Изменение за 7 дней учитывает и удалённые отзывы. Прочерк означает, что данных нет.')+
    '</section>'+(list.length===1?reviewLinks(list[0]):'<section class="card"><div class="metric label"><span>Адрес</span><span>Всего</span><span>7 дней</span></div>'+byPlace+'</section>')+'</div>';
}
function reviewLinks(p){
  const q=p.brand.name+' '+(p.slug==='paul-avenue'?'бульвар Мулявина 2':p.address)+' Минск';
  const google='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
  return '<aside class="card"><h2>'+esc(p.label)+'</h2><p>'+esc(p.address)+'</p><div class="links">'+
    out(google,'Google')+out(p.yandex+'reviews/','Яндекс')+
    out(p.short?'https://paul-7.relax.by/contacts/minsk/':'https://'+p.relax+'.relax.by/otzyvy/','Relax.by')+
    '</div><a class="next" href="#reviews'+(p.short?'/paul':'')+'">Все адреса →</a></aside>';
}

function social(n){
  if(!n)return '—';
  return /[KM]$/i.test(n)?'≈ '+n.slice(0,-1).replace('.',',')+(/K$/i.test(n)?' тыс.':' млн'):count(Number(n.replaceAll(',','')));
}
function audience(list){
  const show=[...new Set(list.map(p=>p.brand))];
  const dates=sorted(market);
  const rows=show.map(brand=>{
    const cells=['instagram','threads'].map(type=>{
      const d=dates.find(day=>market[day].audience?.[brand.scene]?.[type]);
      if(!d)return '<span>—</span>';
      const n=market[d].audience[brand.scene][type];
      const url=type==='threads'?'https://www.threads.com/@'+brand.social:'https://www.instagram.com/'+brand.social+'/';
      return '<span>'+out(url,social(n))+'<small>'+d.split('-').reverse().join('.')+'</small></span>';
    });
    return '<div class="socialRow"><b>'+esc(brand.name)+(brand.scene==='paul'?'<small>Вся сеть</small>':'')+'</b>'+cells.join('')+'</div>';
  }).join('');
  return '<section class="card"><h2>Подписчики</h2><div class="socialRow label"><span>Бренд</span><span>Instagram</span><span>Threads</span></div>'+rows+
    '<small>Последние публичные цифры. Прочерк — нет подтверждения.</small></section>';
}
function platformsPage(k,list){
  const paul=k.startsWith('paul');
  const instagram=['Instagram','Показать блюда и атмосферу',paul?'Снимайте короткий путь от входа к витрине. В каждом ролике указывайте конкретный адрес.':'Покажите блюдо и зал в одном Reels. Укажите адрес и дайте прямую ссылку на меню или бронь.'];
  const maps=['Google и Яндекс Карты','Помочь выбрать место рядом',paul?'Сверяйте меню и вход для каждой пекарни. Укажите этаж для торговых центров.':'Сверяйте часы, меню с ценами, фото входа и прямую ссылку для брони.'];
  const order=(paul||!k?[maps,instagram]:[instagram,maps]).concat([
    ['Relax.by и каталоги','Помочь сравнить заведения','Проверяйте контакты, часы и цены раз в месяц. Смотрите, приходят ли гости из каталога.'],
    ['Threads и YouTube','Проверять новые темы','Отвечайте на вопросы гостей в Threads. В Shorts используйте готовые видео, прежде чем начинать отдельные съёмки.']
  ]);
  const tiers=order.map(([name,reason,action],i)=>
    '<button type="button" class="tier level'+i+'" aria-pressed="'+(i===0)+'" data-why="'+esc(action)+'" data-name="'+esc(name)+'"><span class="shape">'+(i+1)+'</span><span><b>'+name+'</b><small>'+reason+'</small></span></button>').join('');
  const seen=latest('relax');
  const mapHits=latest('maps');
  const whyMaps=mapHits?'Яндекс Карты попали в первую пятёрку по '+count(mapHits.values[0])+' из '+count(mapHits.values[1])+' запросов без названия бренда ('+dateText(mapHits.day)+'). ':'';
  const whyFirst=paul||!k?'Сначала помогите гостю найти ближайший вход, часы и меню.':'Начните с Instagram, чтобы показать блюдо и атмосферу до того, как гость выберет место. В картах ему нужны меню, часы и вход.';
  return reportHeading('Площадки','Выберите уровень пирамиды')+
    '<div class="split"><section class="card pyramid"><h2>Куда направить усилия</h2><div class="tiers">'+tiers+'</div>'+
    '<div class="adviceBox" aria-live="polite"><b>'+order[0][0]+'</b><p>'+order[0][2]+'</p></div>'+
    '<p class="note">Наверху — первый приоритет. Доли внимания наших гостей пока не измерены.</p>'+
    fold('Почему такой порядок',whyFirst+' '+whyMaps+'По открытым данным у Michel, Milano и PAUL больше подписчиков в Instagram, чем в Threads. Подписки и видимость в поиске не показывают, сколько гостей пришло.')+
    '</section><div class="stack"><section class="card relax"><h2>Стоит ли вести Relax.by?</h2><p><strong>Да, поддерживать карточки.</strong> С платным продвижением пока подождать.</p>'+
    (seen?'<p>Каталог попал в первые пять результатов по '+count(seen.values[0])+' из '+count(seen.values[1])+' запросов без названия бренда. В декабре 2026 года здесь оставляли отзывы о кафе Минска.</p>':'')+
    fold('Есть ли там гости?',out('https://garage4.relax.by/otzyvy/','Свежие отзывы о кафе Минска')+'. По '+out('https://vaneform.com/e/relax-by','оценке Vaneform')+' у всего портала было около 690 тыс. визитов в сентябре. Данных о выборе ресторана нет. Месяц уточняйте у гостей, кто нашёл вас через каталог.'+(seen?' Проверка поиска — '+dateText(seen.day)+'.':''))+'</section>'+
    audience(list)+'</div></div>';
}
function planPage(k){
  const now=currentMonth();
  const active=Math.max(0,months.findLastIndex(([m])=>m<=now));
  const order=months.map((row,i)=>({row,i}));
  const row=({row:[m,kind,title,task],i})=>{
    const label=monthText(m);
    return '<details class="month" name="months" '+(active===i?'open':'')+'><summary><span class="monthName">'+label[0].toUpperCase()+label.slice(1)+' '+m.slice(0,4)+'</span><b>'+esc(title)+'</b><span class="tag">'+kind+'</span></summary>'+
    '<div class="more">'+(i===0?esc(priorities[k||'all'].task)+' ':'')+esc(task)+(i===0?'<br><a class="next" href="'+href('reach',k)+'">К советам →</a>':'')+'</div></details>';
  };
  return reportHeading('План по месяцам','SEO · AEO · GEO')+'<section class="card calendar">'+order.slice(active).map(row).join('')+'</section>'+
    (active?fold('Прошедшие месяцы',order.slice(0,active).map(row).join('')):'');
}

function draw(){
  const [page,k]=route();
  const list=scope(k);
  selectPlace.value=k;
  selectPlace.hidden=page==='sites';
  collection.hidden=page!=='sites';
  document.querySelector('footer').hidden=page==='sites';
  document.querySelectorAll('.tabs a').forEach((a,i)=>{
    const dest=Object.keys(routes)[i];
    a.href=href(dest,k);
    if(dest===page)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const title=page==='sites'?'Витрина сайтов':routes[page];
  document.title=title+' · '+(k?selectPlace.selectedOptions[0].text:'Минск');
  if(page==='sites'){
    root.innerHTML=reportHeading(title,'Демоверсии');
    if(!collection.querySelector('article'))projects.forEach(render);
    return;
  }
  const screen={reach:searchPage,reviews:reviewPage,media:platformsPage,plan:planPage}[page];
  root.innerHTML=screen(k,list);
}
root.addEventListener('click',event=>{
  const btn=event.target.closest('.tier');
  if(!btn)return;
  for(const node of root.querySelectorAll('.tier'))node.setAttribute('aria-pressed',String(node===btn));
  root.querySelector('.adviceBox b').textContent=btn.dataset.name;
  root.querySelector('.adviceBox p').textContent=btn.dataset.why;
});
selectPlace.addEventListener('change',()=>{location.hash=href(route()[0],selectPlace.value)});
window.addEventListener('hashchange',()=>{
  draw();
  window.scrollTo(0,0);
  root.querySelector('h1')?.focus({preventScroll:true});
});
async function fetchReport(url){
  try{
    const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(10000)});
    if(r.ok)return await r.json();
  }catch{}
  return {};
}
fillPicker();
Promise.all([fetchReport('weekly.json'),fetchReport('market.json')]).then(([history,audienceData])=>{
  weekly=history;
  market=audienceData;
  draw();
});
