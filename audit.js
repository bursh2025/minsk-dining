'use strict';
const sections={audit:'Заведения',reach:'Поиск и ИИ',media:'Площадки',budget:'Бюджет',plan:'План',watch:'История'};
const allRivals={...cafeRivals,...paulRivals};
let market={};
let marketError=false;
async function loadMarket(){
  try{
    const response=await fetch('./market.json',{cache:'no-cache'});
    if(!response.ok)throw Error();
    market=await response.json();
    if(!market[startDate]?.cards)throw Error();
  }catch{marketError=true}
}
const panel=(title,body,lead='')=>`<section class="sheet"><h2>${title}</h2>${lead?'<p class="hint">'+lead+'</p>':''}${body}</section>`;
const fold=(title,body,meta='')=>`<details class="fold"><summary><span>${title}</span>${meta?'<small>'+meta+'</small>':''}</summary><div>${body}</div></details>`;
const item=(title,body)=>`<div class="line"><strong>${title}</strong><div>${body}</div></div>`;
const sources=list=>'<div class="links">'+list.map(([name,url])=>out(url,name)).join('')+'</div>';
const jump=(path,name)=>`<a class="jump" href="#${path}">${name} →</a>`;
const facts=p=>market[startDate]?.cards?.[p.slug]||{};
const brandName=k=>projects.find(b=>b.scene===k)?.name;
const branchName=p=>p.short?'PAUL · '+p.short:p.brand.name;
const prettyDay=d=>d.split('-').reverse().join('.');
const currentDates=()=>Object.keys(market).sort().reverse();
const brandPhoto=(scene)=>'<img class="thumb" src="images/'+icons[scene]+'.webp" alt="">';
function drawAudit(key,slug,all){
  const current=all.find(p=>p.slug===slug);
  const target=current?.brand.scene||(slug==='paul'?slug:'');
  const pages={
    audit:()=>current?locationAudit(current,all):startScreen(all,target),
    media:()=>mediaScreen(target),reach:()=>reachScreen(target),
    budget:()=>budgetScreen(target),plan:()=>planScreen(all,target),
    watch:()=>watchScreen(all)
  };
  const pageTitle={audit:'Обзор заведений',reach:'Поиск и ответы ИИ',media:'Площадки и аудитория',budget:'Рекламный бюджет',plan:'План на год',watch:'История проверок'};
  const heading=current&&key==='audit'?branchName(current):key==='audit'&&target?'Пекарни PAUL':pageTitle[key];
  const nav=Object.entries(sections).map(([k,label])=>`<a href="#${k}" ${key===k?'aria-current="page"':''}>${label}</a>`).join('');
  const back=key==='audit'&&target?jump('audit','Все заведения'):'';
  const date=key==='watch'?prettyDay(currentDates()[0]||startDate):prettyDay(startDate);
  document.title=heading+' · Минск';
  reportRoot.innerHTML=`<nav class="subnav" aria-label="Продвижение">${nav}</nav>
    <div class="intro"><h1 tabindex="-1">${esc(heading)}</h1><div class="dateline">${back}<span>${key==='watch'?'Последний замер':'База до запуска сайтов'} · ${date}</span></div></div>
    ${marketError?'<p role="alert">Архив не загрузился. Перезагрузите страницу для проверки цифр.</p>':''}
    ${pages[key]()}`;
  if(key==='budget')bindCalculator(target);
  if(key==='reach')reportRoot.querySelector('#queryExport').onclick=()=>exportSearch(target);
}
function reportCard(p){
  const a=audits[p.slug],f=facts(p);
  return `<a class="venueCard" href="#audit/${p.slug}">
    ${brandPhoto(p.brand.scene)}<span><b>${esc(branchName(p))}</b><small>${esc(p.place.address)}</small></span><i aria-hidden="true">›</i>
    <strong>${esc(a.title)}</strong><span class="marks">Google <b>${decimal(f.google)}</b> Яндекс <b>${decimal(f.yandex)}</b></span>
    </a>`;
}
function startScreen(all,network){
  const cards=(list)=>'<div class="smallGrid">'+list.map(reportCard).join('')+'</div>';
  const branches=all.filter(p=>p.short);
  const paul=network?'':`<a class="venueCard" href="#audit/paul">${brandPhoto('paul')}<span><b>PAUL</b><small>Пять пекарен</small></span><i aria-hidden="true">›</i>
    <strong>Дать каждой точке своё меню и маршрут</strong><span class="marks">3 меню доставки · 2 устаревших</span></a>`;
  const summary=network?'В Яндексе у всех пяти пекарен одна ссылка на сайт сети. В двух ТЦ меню устарело, у трёх уличных точек показана доставка.':'Сначала обновить меню у Michel и двух PAUL в торговых центрах. У трёх других PAUL проверить цены в зале.';
  return `<div class="focusBox"><div><small>${network?'PAUL · 5 адресов':'Минск · 4 бренда · 8 адресов'}</small><h2>${network?'Одна сеть, пять маршрутов':'Перед запуском рекламы'}</h2><p>${summary}</p></div>${jump(network?'budget/paul':'plan',network?'Бюджет сети':'Открыть план')}</div>`+
    (network?'':'<div class="brands smallGrid">'+all.filter(p=>!p.short).map(reportCard).join('')+paul+'</div>')+
    (network?panel('Пять пекарен',cards(branches)+jump('paul','Рейтинги сети')):fold('PAUL по адресам',cards(branches),'5 пекарен'))+
    (network?brandPanel('paul'):panel('Что показал поиск',
      '<p>По названию нашлись все четыре бренда. Без названий они встретились в 6 из 18 проверок. В запросах о кофе в Dana Mall и «Замке» видны конкуренты.</p>'+jump('reach','Запросы и источники'),'Выборка открытого веб-поиска, по пять результатов на запрос.'))+
    (!network?fold('Что теряем без отдельных сайтов',siteLoss(),'4 из 20 ссылок на UHG'):'')+
    fold('Как читать стартовый отчёт',auditMethod());
}
function siteLoss(){
  return item('Не контролируем часть ответов гостю','В 20 результатах четырёх запросов по названию всего четыре ссылки ведут на страницы группы UHG. Пять ведут на Restaurant Guru, ещё четыре — на Яндекс. В число входят повторы доменов. Это структура выдачи в выборке, не доля кликов.')+
    item('Лишние переходы','В Google у Michel и Milano ссылка ведёт на общую главную группы. У Café de Paris сайт ведёт в Instagram, бронь — в Telegram. Для сети PAUL общая ссылка из пяти карточек Яндекса не сохраняет выбранный адрес.')+
    item('Что измерить после публикации','Дать прямые ссылки на меню, адрес и бронь. Сравнить переходы к выбору времени и фактические визиты за сопоставимые недели. Без показов, конверсий, чеков и контрольного периода число потерянных гостей неизвестно.')+
    (location.hash.startsWith('#reach')?'':jump('reach','Проверить источники'));
}
function auditMethod(){
  return '<p>Срез на 21 декабря 2026 года по Минску. Рейтинги, меню, новости и фото взяты из открытых карточек Google и Яндекса. Цифры относятся к моменту проверки, копии страниц могут запаздывать. Отдельные сайты на GitHub — демоверсии. Уже существуют страницы UHG и каталоги.</p><p>Доходы, звонки, визиты и брони без кабинетов и кассы неизвестны. Риски показывают, где гость может прервать путь. План расходов — гипотеза для проверки.</p>'+jump('watch','Журнал и периодичность');
}
function placeMaps(p){
  const loc=p.slug==='paul-avenue'?'бульвар Мулявина 2':p.place.address;
  const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.brand.name+' '+loc+' Минск');
  return [['Google Карты',p.slug==='paris'?p.place.google:url],['Яндекс Карты',p.place.yandex],['Меню Яндекса',p.place.yandex+'menu/']];
}
function locationAudit(p,all){
  const a=audits[p.slug],b=p.brand.scene,f=facts(p);
  const select='<label class="picker">Адрес <select onchange="location.hash=\'audit/\'+this.value">'+all.map(r=>'<option value="'+r.slug+'" '+(r.slug===p.slug?'selected':'')+'>'+esc(branchName(r))+'</option>').join('')+'</select></label>';
  const rating='<div class="marks big">Google <b>'+decimal(f.google)+'</b>Яндекс <b>'+decimal(f.yandex)+'</b></div>';
  const rivals=allRivals[p.slug].map(([name,type,idea,url])=>item(out(url,name)+' <small>· '+esc(type)+'</small>',esc(idea))).join('');
  const relax=relaxData[p.slug];
  const primary=p.short?'Проверить переход из общей карточки UHG в нужную пекарню. На английской странице отсутствует Карла Маркса, 17.':p.slug==='paris'?'Ссылку на бота проверить до этапа выбора времени. Заявки при проверке не отправлялись.':'Ссылка «Сайт» в Google ведёт на главную UHG. Поставить прямой адрес меню этой точки после проверки на телефоне.';
  const groupLinks=p.short?[['Адреса Relax.by','https://paul-7.relax.by/contacts/minsk/'],['UHG · EN','https://en.uhg.by/restaurants/kafe-pekarnya-paul/']]:[];
  return `<div class="placeHead">${select}${rating}${jump(p.slug,'Отзывы и динамика')}</div>
    <div class="focusBox"><div><small>${esc(p.place.address)}</small><h2>${a.title}</h2><p>${a.fix}</p></div>${jump('budget/'+b,'Бюджет')}</div>`+
    '<div class="pair">'+panel('Что видит гость','<p>'+a.fact+'</p>'+item('Сильная сторона',a.strength)+sources(placeMaps(p)))+
    panel('Где можем потерять гостя','<p>'+a.risk+'</p>'+item('Что проверить',primary)+sources(a.refs))+'</div>'+
    fold('Площадки и меню',item('Яндекс Карты','Меню · '+esc(f.menu||'нет данных')+'. Оценок — '+count(f.votes)+', отзывов — '+count(f.reviews)+', фото — '+count(f.photos)+', новостей — '+count(f.news)+'.')+
      item('Следующая публикация',a.news)+item(out(relax[0],'Relax.by'),decimal(relax[1])+' из 5 · отзывов — '+relax[2]+'. '+(relax[2]<20?'Малая выборка.':'') )+
      item('Проверка сайта','При проверке UHG вернул ошибки доступа и сервера. Это наблюдение из одной сети. Повторить с мобильного интернета до покупки трафика.')+
      sources([['UHG',menuGroup+channels[b].group+'/'],[p.sourceName||'Restaurant Guru',p.source],...groupLinks,...(moreSources[p.slug]||[])])+
      audience(b)+jump('media/'+b,'Все каналы бренда'),'Instagram и Threads')+
    fold('Конкуренты',rivals+'<p class="hint">Цены и оценки по открытым страницам могут меняться. Отдельный отзыв передаёт мнение его автора.</p>','5 мест')+
    fold('Поисковые запросы',a.queries.map(queryRow).join('')+item('Что ещё проверить в Вордстате',a.local.join(' · '))+jump('reach','Поиск и ответы ИИ'))+
    fold('Первый тест рекламы',item('Гипотеза',a.trial)+item('Что измерять',a.kpi)+jump('budget/'+b,'Сценарии расходов'))+
    (p.short?jump('audit/paul','Другие пекарни PAUL'):'');
}
function audience(key){
  const handle=channels[key].handle;
  return '<div class="audience">'+['instagram','threads'].map((k,i)=>{
    const date=currentDates().find(d=>market[d]?.audience?.[key]?.[k]);
    const n=market[date]?.audience[key][k];
    const label=i?'Threads':'Instagram';
    const url=i?'https://www.threads.com/@'+handle:'https://www.instagram.com/'+handle+'/';
    return '<div><small>'+label+'</small>'+(date?'<b>'+out(url,socialCount(n))+'</b><small>'+prettyDay(date)+'</small>':'<b>—</b><small>Не подтверждено</small>')+'</div>';
  }).join('')+'</div><p class="hint">Подписчики @'+handle+(key==='paul'?' · общий профиль пяти пекарен':'')+'</p>';
}
function socialCount(n){
  return /[KM]$/i.test(n)?'≈ '+n.slice(0,-1).replace('.',',')+(/K$/i.test(n)?' тыс.':' млн'):count(Number(n.replaceAll(',','')));
}
function brandPanel(key){
  const brand=channels[key];
  return panel(brandName(key),audience(key)+'<p>'+brand.opportunity+'</p>'+sources(brand.media)+
    fold('Карты и каталоги',entries(reports[baseline]).filter(p=>p.brand.scene===key).map(p=>item(esc(p.short||p.place.address),
      sources([...placeMaps(p),['Relax.by',relaxData[p.slug][0]],[p.sourceName||'Restaurant Guru',p.source],...(moreSources[p.slug]||[])]))).join(''))+jump('audit/'+key,'Открыть отчёт'));
}
function brandFilter(key,target){
  return '<nav class="filters" aria-label="Бренды">'+['',...Object.keys(channels)].map(k=>'<a href="#'+key+(k?'/'+k:'')+'" '+(target===k?'aria-current="page"':'')+'>'+(k?brandName(k):'Все')+'</a>').join('')+'</nav>';
}
function mediaScreen(target){
  const cards=Object.keys(channels).filter(k=>!target||k===target).map(brandPanel).join('');
  return brandFilter('media',target)+'<p class="hint">Последняя открытая цифра каждого профиля. Знак ≈ означает округление самой площадкой. Аудитории могут пересекаться. Прочерк не означает ноль.</p>'+
    '<div class="pair">'+cards+'</div>'+
    panel('Приоритеты каналов',channelPlan().map(([name,reason,priority])=>fold(name,reason,priority)).join(''))+
    fold('Как использовать новости Яндекса',newsTest())+jump('budget'+(target?'/'+target:''),'Рассчитать бюджет');
}
