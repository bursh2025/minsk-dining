'use strict';

const root = document.querySelector('#report');
const routes = {strategy:'Стратегия', reach:'SEO и ИИ', rivals:'Конкуренты'};
const otherViews = {plan:'reach', tips:'reach', visibility:'reach', reviews:'strategy', media:'strategy',
  platforms:'strategy', prompt:'strategy', content:'strategy', method:'strategy'};
const brands = Object.fromEntries(projects.map(b=>[b.scene,b]));
const places = projects.flatMap(brand=>brand.locations.map(p=>({
  ...p, brand, id:p.yandex.match(/\/(\d+)\/$/)[1], label:p.short?'PAUL · '+p.short:brand.name
})));
const scope = k=>places.filter(p=>!k || k==='all' || p.slug===k || p.brand.scene===k);
const sorted = obj=>Object.keys(obj).sort().reverse();
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const href = (page,k)=>'#'+page+(k?'/'+k:'');
const link = (page,k,label)=>'<a class="action" href="'+href(page,k)+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
const out = (url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
const number = n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
const count = n=>knownCount(n)?number(n):'—';
const signed = n=>n==null?'—':(n>0?'+':n<0?'−':'')+number(Math.abs(n));
const dateText = d=>d?d.split('-').reverse().join('.'):'—';
const today = ()=>new Date(Date.now()+10800000).toISOString().slice(0,10);
const plural = new Intl.PluralRules('ru');
const reviewLabel = n=>({one:'отзыв',few:'отзыва'})[plural.select(n)]||'отзывов';
const activeTab = page=>Object.hasOwn(otherViews,page)?otherViews[page]:page;
const selectedBrand = k=>scope(k)[0]?.brand;
const row = (label,html)=>'<div class="line"><dt>'+esc(label)+'</dt><dd>'+html+'</dd></div>';
const info = (...rows)=>'<dl>'+rows.join('')+'</dl>';
const note = text=>'<p class="note">'+esc(text)+'</p>';
const actions = (...buttons)=>'<div class="actions">'+buttons.join('')+'</div>';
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
  return '<span class="delta '+(change>0?'plus':change<0?'minus':'')+'">'+signed(change)+'</span>';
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
function stampFor(page,k){
  if(page==='rivals')return comparisonDate;
  if(page==='strategy'||page==='reviews'||page==='method')return countersFor(weekly,scope(k))?.day;
  if(page==='media')return sorted(market).find(d=>market[d].audience);
  if(page==='visibility')return latest(k&&k!=='all'?'ai':'web')?.day;
  if(page==='platforms')return latest('relax')?.day;
  return today();
}

const icon = id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const comparisonDate='2026-12-21';
const rivalFocus={
  paris:['Blackberry и YumYarosh','Как спланировать банкет'],
  milano:['Spaghetteria и Сорренто','Как выбрать ужин и зал'],
  michel:['Coffee Embassy и Грюнвальд','Как выбрать завтрак'],
  paul:['VARKA и Тьерри','Сериал за стойкой и меню']
};
function hubData(page){
  if(page==='rivals')return ['4 бренда','В чём они<br>сильнее','13 сравнений<br>с примерами'];
  if(page==='reach')return ['Будущие сайты','SEO · AEO<br>и GEO','Как найти нас<br>и стать гостем'];
  const s=countersFor(weekly,places)?.sum;
  if(!s?.seen)return ['Отзывы','—','Нет данных'];
  const delta=reviewDelta(s);
  return [s.seen===s.capacity?'8 адресов':'Неполный срез',count(s.total),reviewLabel(s.total)+'<br>'+
    (delta==null?(s.seen===s.capacity?'на 3 площадках':s.seen+' из '+s.capacity+' чисел'):signed(delta)+' за неделю')];
}
function socialUrl(b,type){
  if(type==='instagram')return 'https://www.instagram.com/'+b.social+'/';
  if(!profile(b,type).day)return 'https://www.threads.com/search?q='+encodeURIComponent(b.social);
  return 'https://www.threads.com/@'+b.social;
}
function socialMetric(b,type){
  const p=profile(b,type);
  const title=type==='instagram'?'Instagram':'Threads';
  const fallback=type==='threads'&&!p.day;
  const label=b.name+' · '+title+(fallback?' · поиск, профиль не подтверждён':' · '+p.text+' подписчиков · '+dateText(p.day));
  const short=p.text.replace('≈ ','≈').replace(' тыс.','<span class="thousand"> тыс.</span>');
  return '<a class="metric social-count" target="_blank" rel="noopener noreferrer" href="'+esc(socialUrl(b,type))+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+
    icon(type)+'<span>'+title+'</span><em>'+short+'</em></a>';
}
function reviewMetric(k){
  const data=countersFor(weekly,scope(k)), sum=data?.sum;
  const n=sum?.total, delta=sum?reviewDelta(sum):null;
  const partial=sum?.seen<sum?.capacity;
  const label='Отзывы · '+(k==='paul'?'PAUL':scope(k)[0].label)+' · '+count(n)+(partial?' · часть данных':'')+
    (delta==null?'':' · '+signed(delta)+' за неделю')+' · '+dateText(data?.day);
  return '<a class="metric review-count" href="'+href('reviews',k)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+
    icon('bubble')+'<span>Отзывы</span><em>'+count(n)+(partial?'*':'')+'</em>'+
    (delta==null?'':'<small class="trend">'+weeklyDelta(sum)+'<span> за 7 дн.</span></small>')+'</a>';
}
function mapsButton(k){
  const many=k==='paul';
  return '<button class="metric map-button" data-maps="'+k+'" type="button" aria-haspopup="dialog" aria-label="Карты · '+
    esc(many?'PAUL · 5 точек':scope(k)[0].label)+'">'+icon('pin')+'<span>Карты'+(many?' · 5':'')+'</span></button>';
}
function strategyNode(k){
  const b=brands[k];
  return '<div class="node" data-brand="'+k+'">'+
    '<a class="node-main" href="'+href('strategy',k)+'"><strong>'+esc(b.name)+'</strong><b>'+esc(playbook[k].focus)+'</b>'+icon('arrow')+'</a>'+
    '<div class="metrics">'+reviewMetric(k)+mapsButton(k)+socialMetric(b,'instagram')+socialMetric(b,'threads')+'</div></div>';
}
function overview(page){
  const [label,num,caption]=hubData(page);
  const cards=['paris','milano','michel','paul'].map(k=>{
    if(page==='strategy')return strategyNode(k);
    const [main,small]=page==='reach'?[priorities[k].title,'«'+playbook[k].seo[0]+'»']:rivalFocus[k];
    return '<a class="node" data-brand="'+k+'" href="'+href(page,k)+'">'+
      '<strong>'+esc(brands[k].name)+'</strong><b>'+esc(main)+'</b><small>'+esc(small)+'</small>'+icon('arrow')+'</a>';
  });
  return '<section class="orbit" aria-label="'+routes[page]+' по четырём брендам">'+
    '<svg class="wires horizontal" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="M275 96 H339 Q365 96 385 116 L470 200 M725 96 H661 Q635 96 615 116 L530 200 M275 304 H339 Q365 304 385 284 L470 200 M725 304 H661 Q635 304 615 284 L530 200"/></svg>'+
    '<svg class="wires vertical" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true"><path d="M96 112 V185 Q96 207 117 221 L200 280 L283 221 Q304 207 304 185 V112 M96 448 V375 Q96 353 117 339 L200 280 L283 339 Q304 353 304 375 V448"/></svg>'+
    cards.slice(0,2).join('')+'<a class="hub" href="'+href(page,'all')+'"><small>'+label+'</small><b>'+num+'</b><span>'+caption+'</span></a>'+
    cards.slice(2).join('')+'</section>';
}

function strategyPage(k){
  if(k==='all'){
    const ig=groupAudience('instagram'), th=groupAudience('threads');
    return info(
      row('Меню и рейтинг','Сверить цены и часы подачи. Выбрать по одной повторяющейся жалобе на сервис на каждом адресе и проверить, устранена ли причина.'),
      row('Отзывы',count(countersFor(weekly,places)?.sum.total)+' на Google, Яндексе и Relax.by. В Google входят оценки без текста.'),
      row('Подписчики','Instagram '+ig.text+' ('+ig.size+' из 4) · Threads '+th.text+' ('+th.size+' из 4). У PAUL общий профиль сети.')
    )+actions(link('reviews',k,'Отзывы'),link('media',k,'Подписчики'),link('platforms',k,'Площадки'),link('plan',k,'План'));
  }
  const a=playbook[k], b=selectedBrand(k), single=k!=='paul', p=scope(k)[0];
  const maps=single?out(reviewSources(p)[0],'Google')+out(p.yandex,'Яндекс'):mapsButton(k);
  return '<div class="direct">'+maps+socialLink(b,'instagram','Instagram')+socialLink(b,'threads','Threads')+'</div>'+
    info(row(k.startsWith('paul')?'Сюжет':'Приоритет','<strong>'+esc(a.focus)+'.</strong> '+esc(a.test)),row('Как оценить',esc(a.measure)))+
    '<div class="drill">'+reviewMetric(k)+'<a href="#media/'+k+'">Подписчики'+(k.startsWith('paul')?' сети':'')+' →</a></div>'+
    actions(link('prompt',k,'Промпт'),link('platforms',k,'Площадки'),k==='paul'?link('rivals',k,'VARKA'):'');
}
function rivalComparison(k,i=0){
  const c=rivals[k][i];
  return info(row('В чём сильнее',esc(c.edge)),row('Почему важно',esc(c.why)),row('Что сделать',esc(c.move)))+
    actions(out(c.url,c.video?'Рассказ автора':'Источник'),c.video?out(c.video,'Ролик VARKA'):'',
      k.startsWith('paul-')?out(scope(k)[0].yandex+'menu/','Меню PAUL'):'');
}
function rivalsPage(k){
  if(k==='all')return info(
    row('Что сравнили','У четырёх брендов по два примера. Для каждой пекарни PAUL — ещё по одному соседу, который решает похожую задачу гостя.'),
    row('Что проверить','Как быстро выбрать блюдо, понять цену или спланировать праздник. У VARKA изучили, как вовлечь зрителя в сериал.'),
    row('Границы оценки','Сравнение основано на открытых страницах. Оно не показывает, где выше выручка или лучше кухня. Выберите бренд, чтобы открыть источники.')
  )+actions(...projects.map(b=>link('rivals',b.scene,b.name)));
  const list=rivals[k];
  const selected=list.length>1&&location.hash==='#rivals/'+k+'/2'?1:0;
  const title=list.length>1?'<div class="competitors" role="group" aria-label="Конкуренты">'+list.map((c,i)=>
    '<button type="button" data-rival="'+i+'" aria-pressed="'+(i===selected)+'">'+esc(c.name)+'</button>').join('')+'</div>':
    '<h3 class="neighbor">'+esc(list[0].name)+'</h3>';
  return title+'<div id="comparison" aria-live="polite">'+rivalComparison(k,selected)+'</div>';
}
function promptPage(k){
  const a=playbook[k];
  if(!a)return strategyPage('all');
  return '<div class="prompt"><p id="prompt-text">'+esc(a.prompt)+'</p>'+
    '<button type="button" class="action" id="copy-prompt">Скопировать промпт</button></div>';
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
function reviewPage(k,list=scope(k)){
  const stats=countersFor(weekly,list);
  if(!stats)return busy;
  const {sum,day,hasWeek,platforms}=stats;
  const single=list.length===1;
  const urls=single?reviewSources(list[0]):[];
  const table=platforms.map((s,i)=>{
    const rating=single?ratingFor(list[0],['google','yandex','relax'][i]):null;
    const score=rating?rating.text+' ★'+(rating.day===day?'':'<small>'+dateText(rating.day)+'</small>'):'—';
    const name=single?out(urls[i],s.name):s.name;
    return '<tr><th scope="row">'+name+(s.seen&&s.seen<s.capacity?'<small>'+s.seen+' из '+s.capacity+' адресов</small>':'')+'</th>'+
      (single?'<td class="rating">'+score+'</td>':'')+'<td>'+count(s.total)+'</td><td>'+weeklyDelta(s)+'</td></tr>';
  }).join('');
  const notes=[];
  if(sum.seen<sum.capacity)notes.push('Учтено '+sum.seen+' из '+sum.capacity+' счётчиков.');
  if(!hasWeek)notes.push('Сравнение за неделю возможно с '+dateText(offsetDate(day,7))+'.');
  else if(reviewDelta(sum)==null)notes.push('Для общего изменения нужны те же счётчики за обе даты.');
  if(stats.stale)notes.push('Последний доступный замер для выбранных адресов.');
  return '<table class="numbers"><thead><tr><th>Площадка</th>'+(single?'<th>Оценка</th>':'')+'<th>Отзывы</th><th>7 дней</th></tr></thead>'+
    '<tbody>'+table+'</tbody><tfoot><tr><th colspan="'+(single?2:1)+'">Всего</th><td>'+count(sum.total)+'</td><td>'+weeklyDelta(sum)+'</td></tr></tfoot></table>'+
    (notes.length?note(notes.join(' ')):'')+actions(link('method',k,'Как считаем'));
}
function methodPage(){
  return info(row('Google','Число рядом со звёздами включает оценки без текста.'),
    row('Яндекс и Relax.by','Берём только количество отзывов. Рейтинг показываем отдельно для каждого адреса.'),
    row('7 дней','Сравниваем те же счётчики с замером ровно неделю назад. Удалённые отзывы уменьшают прирост. Прочерк означает, что сравнение недоступно.'));
}
function socialLink(b,key,label){
  return out(socialUrl(b,key),key==='threads'&&!profile(b,key).day?'Поиск Threads':label);
}
function mediaPage(k){
  if(k==='all'){
    const rows=projects.map(b=>'<tr><th><a href="'+href('media',b.scene)+'">'+esc(b.name)+' ›</a></th>'+
      ['instagram','threads'].map(type=>{
        const p=profile(b,type);
        return '<td>'+p.text+(p.day?'<small>'+dateText(p.day)+'</small>':'')+'</td>';
      }).join('')+'</tr>').join('');
    return '<table class="numbers"><thead><tr><th>Бренд</th><th>Instagram</th><th>Threads</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      note('Аудитории могут пересекаться. Прочерк — нет подтверждённых данных.')+actions(link('platforms',k,'Приоритеты площадок'));
  }
  const b=selectedBrand(k);
  const rows=['instagram','threads'].map(type=>{
    const p=profile(b,type);
    const label=type==='instagram'?'Instagram':'Threads';
    return '<tr><th>'+socialLink(b,type,label)+(p.day?'<small>'+dateText(p.day)+'</small>':'')+'</th><td>'+p.text+'</td><td>'+p.delta+'</td></tr>';
  }).join('');
  return '<table class="numbers"><thead><tr><th>Профиль</th><th>Подписчики</th><th>7 дней</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    note((b.scene==='paul'?'Аккаунты сети. ':'')+(!profile(b,'threads').day?'Профиль Threads не подтверждён. ':'')+'≈ — округление, прочерк — нет данных.')+
    info(row('Первый сюжет',esc(playbook[k].post)))+actions(link('content',k,'Промпт для ИИ'),link('platforms',k,'Площадки'));
}

function searchPage(k){
  const a=priorities[k];
  const more=actions(link('tips',k,'SEO · AEO · GEO'),link('plan',k,'План'),link('visibility',k,'Замеры'));
  if(k==='all')return info(
    row('До запуска','Подготовить страницы адресов и услуг. Указать меню текстом, цены, часы и понятный способ связаться. Демоверсии в отчёт не включать.'),
    row('После запуска','Проверить индексацию в Google Search Console и Яндекс Вебмастере. Поставить в картах ссылки на нужные страницы.'),
    row('Как оценить','Сравнивать запросы без названия бренда, переходы из поиска и упоминания в ИИ. Состоявшиеся визиты и заказы считать отдельно.')
  )+more;
  return info(row('Страница сайта',esc(a.page)),
    row('Запросы для теста','<ol>'+playbook[k].seo.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ol>'),
    row('Путь гостя',esc(a.result)))+more;
}
function visibilityPage(k){
  if(k==='all'){
    const result=(key,title,unit)=>{
      const s=latest(key);
      return row(title,s?'<b>'+s.values.join(' из ')+'</b> '+unit+' · '+dateText(s.day):'—');
    };
    return info(result('web','Поиск','запросов с нашим брендом'),result('ai','Ответы ИИ','ответов с нашим брендом'),
      row('Методика','Без названий брендов. В поиске проверяем первые пять результатов. В отдельном тесте просим ИИ назвать три места в Минске.'))+
      note('Замер видимости заведений до запуска сайтов. Это не статистика посещений.');
  }
  const result=latest('aiPlaces');
  let score='Пока нет замера';
  if(result){
    if(k==='paul'){
      const rows=scope(k);
      score=rows.filter(p=>result.values[p.slug]).length+' из '+rows.length+' адресов в тройке ИИ';
    }else score=result.values[k]?'В тройке рекомендаций ИИ':'Вне тройки рекомендаций ИИ';
    score+=' · '+dateText(result.day);
  }
  return info(k==='paul'?row('Вопросы для ИИ','Для каждой пекарни свой вопрос. Выберите адрес, чтобы увидеть его.'):
    row('Вопрос для ИИ',esc(priorities[k].question)),row('Тест без бренда',esc(score)))+
    note('Один вопрос на адрес. При повторной проверке ответ может измениться.')+actions(link('visibility','all','Сводка по Минску'));
}
function tipsPage(k){
  const a=priorities[k], query=k==='all'?a.query:playbook[k].seo[0];
  return info(row('SEO · Поиск',esc(a.seo)),row('AEO · Ответы',esc(a.aeo)),row('GEO · ИИ',esc(a.geo)))+
    actions(out('https://www.google.com/search?hl=ru&gl=by&q='+encodeURIComponent(query),'Google'),
      out('https://yandex.by/search/?lr=157&text='+encodeURIComponent(query),'Яндекс'));
}
function planPage(k,index){
  const current=index??Math.max(0,months.findLastIndex(([m])=>m<=today().slice(0,7)));
  const [,kind,title,task]=months[current];
  const options=months.map(([m],i)=>{
    const text=new Date(m+'-01T12:00Z').toLocaleDateString('ru-RU',{year:'numeric',month:'long',timeZone:'Europe/Minsk'});
    return '<option value="'+i+'"'+(i===current?' selected':'')+'>'+text[0].toUpperCase()+text.slice(1)+'</option>';
  }).join('');
  return '<label class="period">План <select id="month">'+options+'</select></label>'+
    '<div id="task">'+info(row(kind,'<b>'+esc(title)+'</b>'),row('Задача',esc(task)),
      row(current===0?'Первый шаг':'Запрос',esc(current===0?priorities[k].task:k==='all'?priorities.all.query:playbook[k].seo[0])))+'</div>';
}
function platformsPage(k){
  const paul=k.startsWith('paul');
  const maps=['Google и Яндекс Карты','Уточнить вход, меню зала и часы. После запуска вести на страницу конкретного адреса.'];
  const social=paul?['Reels, TikTok и Shorts','Снять пять эпизодов с парой героев. В Threads собрать идеи для следующей серии, из профиля вести на страницу пекарни.']:
    ['Instagram и короткие видео',k==='all'?'Показать блюдо, обстановку и адрес. В Threads собрать вопросы для сайта.':playbook[k].post];
  const site=['Собственный сайт',priorities[k].page||'Создать страницы меню, услуг и адресов. Связать их с картами и бронью. Проверить индексацию после запуска.'];
  const catalog=latest('relax');
  const relax='Поддерживать карточки бесплатно.'+(catalog?' В топ-5 по '+catalog.values.join(' из ')+' запросов на '+dateText(catalog.day)+'. Посещаемость по этому тесту неизвестна.':'');
  const ranking=paul||k==='michel'?[social,site,maps]:k==='milano'?[social,maps,site]:[site,maps,social];
  const options=[...ranking,['Relax.by и каталоги',relax]];
  const body=options.map(([label,action],i)=>
    '<button type="button" class="tier level'+i+'" aria-pressed="'+(i===0)+'" data-why="'+esc(action)+'"><span>'+(i+1)+'</span>'+label+'</button>').join('');
  return '<div class="tiers">'+body+'</div><p class="adviceBox" aria-live="polite">'+options[0][1]+'</p>'+
    actions(link('reach',k,'План сайта'),k==='all'?link('sites','','Демо'):out(selectedBrand(k).url,'Демо'))+note('Приоритеты для проверки. Доли внимания гостей пока не измерены.');
}

function picker(k){
  const options=[['paul','Вся сеть · 5 точек'],...scope('paul').map(p=>[p.slug,p.short])];
  return '<label class="picker">Адрес<select id="place" aria-label="Пекарня PAUL">'+options.map(([slug,label])=>
    '<option value="'+slug+'"'+(slug===k?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>';
}
function sheet(page,slug){
  const k=slug||'all';
  const all=k==='all', brand=all?null:selectedBrand(k), more=Object.hasOwn(otherViews,page);
  const title=all?'Общий итог':brand.name;
  const parent={method:'reviews',content:'media'}[page]||activeTab(page);
  const back=more?href(parent,k):href(page,'');
  const renderBody={strategy:strategyPage,reviews:reviewPage,media:mediaPage,reach:searchPage, rivals:rivalsPage, visibility:visibilityPage,
    plan:planPage,tips:tipsPage,platforms:platformsPage,prompt:promptPage,content:promptPage,method:methodPage}[page];
  const subtitle=brand?.locations.length===1?brand.locations[0].address:'';
  return '<section class="sheet" data-screen="'+page+'"><div class="sheet-head"><a class="back" href="'+back+'" aria-label="'+(more?'Назад':'Все бренды')+'">← <span>'+(more?'Назад':'Все бренды')+'</span></a>'+
    '<h2>'+esc(title)+'</h2></div>'+
    (brand?.scene==='paul'?picker(k):subtitle?'<p class="address">'+esc(subtitle)+'</p>':'')+
    '<div class="sheet-content">'+renderBody(k)+'</div></section>';
}
function draw(){
  const [page,k]=route();
  const tab=activeTab(page);
  const sites=page==='sites';
  root.hidden=sites;
  collection.hidden=!sites;
  document.querySelector('.tabs').hidden=sites;
  document.querySelector('.gallery-link').hidden=sites;
  const stamp=document.querySelector('#stamp'), day=stampFor(page,k);
  stamp.textContent=sites?'Демоверсии':day?dateText(day):'';
  stamp.dateTime=day||'';
  const detail=!!k||Object.hasOwn(otherViews,page);
  document.body.dataset.screen=sites?'gallery':detail?'detail':'overview';
  document.body.dataset.page=tab;
  for(const a of document.querySelectorAll('.tabs a')){
    a.href=href(a.dataset.page,k==='all'?'':k);
    if(a.dataset.page===tab)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title=sites?'Витрина сайтов · Минск':routes[tab]+' · '+(k&&k!=='all'?(k==='paul'?'PAUL':scope(k)[0].label):'Минск');
  if(sites){
    root.replaceChildren();
    if(!collection.querySelector('article'))projects.forEach(render);
  }else root.innerHTML=detail?sheet(page,k):overview(page);
}

root.addEventListener('click',async event=>{
  const map=event.target.closest('[data-maps]');
  if(map)showMaps(brands[map.dataset.maps]);
  const rival=event.target.closest('[data-rival]');
  if(rival){
    for(const node of root.querySelectorAll('[data-rival]'))node.setAttribute('aria-pressed',String(node===rival));
    const k=route()[1], index=Number(rival.dataset.rival);
    root.querySelector('#comparison').innerHTML=rivalComparison(k,index);
    history.replaceState(null,'',href('rivals',k)+(index===1?'/2':''));
  }
  const btn=event.target.closest('.tier');
  if(btn){
    for(const node of root.querySelectorAll('.tier'))node.setAttribute('aria-pressed',String(node===btn));
    root.querySelector('.adviceBox').textContent=btn.dataset.why;
  }
  const copy=event.target.closest('#copy-prompt');
  if(!copy)return;
  const source=root.querySelector('#prompt-text');
  try{
    await navigator.clipboard.writeText(source.textContent);
    copy.textContent='Промпт скопирован';
  }catch{
    const selection=window.getSelection();
    selection.removeAllRanges();
    const range=document.createRange();
    range.selectNodeContents(source);
    selection.addRange(range);
    copy.textContent='Текст выделен · скопируйте вручную';
  }
});
root.addEventListener('change',event=>{
  const [page,k]=route();
  if(event.target.id==='place')location.hash=href(page,event.target.value);
  if(event.target.id==='month'){
    const template=document.createElement('template');
    template.innerHTML=planPage(k||'all',Number(event.target.value));
    root.querySelector('#task').replaceWith(template.content.querySelector('#task'));
  }
});
let keyboardNavigation=false;
document.addEventListener('pointerdown',()=>{keyboardNavigation=false});
document.addEventListener('keydown',event=>{
  keyboardNavigation=true;
  if(event.key!=='Escape'||modal.open||event.target.tagName==='SELECT')return;
  const back=root.querySelector('.back');
  if(back)back.click();
  else if(route()[0]==='sites')location.hash='#strategy';
});
window.addEventListener('hashchange',event=>{
  const previous=new URL(event.oldURL).hash.slice(1).split('/')[1];
  const changingPlace=document.activeElement.id==='place';
  draw();
  window.scrollTo(0,0);
  let target=changingPlace?root.querySelector('#place'):null;
  if(!target&&document.activeElement===document.body&&keyboardNavigation){
    target=root.querySelector('.back');
    if(!target&&previous){
      target=previous==='all'?root.querySelector('.hub'):
        [...root.querySelectorAll('.node')].find(a=>a.dataset.brand===selectedBrand(previous)?.scene);
    }
  }
  if(target?.matches('.node:not(a)'))target=target.querySelector('.node-main');
  target?.focus({preventScroll:true});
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
  if(route()[0]!=='sites')draw();
});
