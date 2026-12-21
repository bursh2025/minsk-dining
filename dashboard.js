'use strict';

const root = document.querySelector('#report');
const routes = {strategy:'Стратегия', reach:'SEO и ИИ', rivals:'Конкуренты'};
const otherViews = {plan:'reach', tips:'reach', visibility:'reach', reviews:'strategy', media:'strategy',
  platforms:'strategy', ideas:'strategy', prompt:'strategy', content:'strategy', method:'strategy'};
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
const plural = new Intl.PluralRules('ru');
const reviewLabel = n=>({one:'отзыв',few:'отзыва'})[plural.select(n)]||'отзывов';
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
const strongPoints={
  paris:'Цена банкета и расчёт порций',
  milano:'Из меню сразу к брони',
  michel:'Часы подачи и чек до визита',
  paul:'Сериал с бариста и удобное меню',
  'paul-international':'Сладкое и солёное в меню',
  'paul-marx':'Часы завтрака и чек с кофе',
  'paul-avenue':'Сытные блюда по разделам',
  'paul-dana':'Состав и вес каждого десерта',
  'paul-zamok':'Два варианта чека с кофе'
};
function hubData(page){
  if(page==='rivals')return ['4 бренда','13','сравнений<br>по 8 адресам'];
  const s=countersFor(weekly,places)?.sum;
  if(!s?.seen)return ['Отзывы','—','Нет данных'];
  const delta=reviewDelta(s);
  return [s.seen===s.capacity?'8 адресов':'Неполный срез',count(s.total),reviewLabel(s.total)+'<br>'+
    (delta==null?(s.seen===s.capacity?'на 3 площадках':s.seen+' из '+s.capacity+' чисел'):signed(delta)+' за неделю')];
}
function sampleBar(key){
  const values=latest(key)?.values;
  if(!values)return '';
  const [yes,total]=values;
  return '<div class="samples" aria-hidden="true">'+Array.from({length:total},(_,i)=>'<i'+(i<yes?' class="hit"':'')+'></i>').join('')+'</div>';
}
function hub(tab){
  if(tab==='reach'){
    const measure=(key,name)=>'<div class="measured"><small>'+name+'</small><b>'+(latest(key)?.values.join(' из ')||'—')+'</b>'+sampleBar(key)+'</div>';
    return '<div class="hub mixed" aria-label="Замеры упоминаний брендов">'+measure('web','Запросы')+measure('ai','Ответы ИИ')+'</div>';
  }
  const [label,num,caption]=hubData(tab);
  return '<div class="hub"><small>'+icon('ui-'+(tab==='strategy'?'review':tab))+label+'</small><b>'+num+'</b><span>'+caption+'</span></div>';
}
function picker(k,id='place'){
  const options=[['paul','Вся сеть · 5 точек'],...scope('paul').map(p=>[p.slug,p.short])];
  return '<select id="'+id+'" aria-label="'+(id==='place'?'Пекарня PAUL':'Сюжет по адресу PAUL')+'">'+options.map(([slug,label])=>
    '<option value="'+slug+'"'+(slug===k?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
}
function storyShortcut(tab){
  return tab==='strategy'?'<button type="button" class="story-jump" data-jump="ideas">'+icon('ui-film')+'Сюжеты роликов</button>':'';
}
function mobileBrief(tab,keys){
  const cards=keys.map(k=>{
    const b=selectedBrand(k);
    let summary;
    if(tab==='strategy'){
      const sum=countersFor(weekly,scope(k))?.sum;
      const audience=['instagram','threads'].map(type=>{
        const m=profile(b,type);
        return '<span>'+icon(type)+(m.approx?'≈'+abbreviated(m.n).replace(' тыс.','К'):m.text)+'</span>';
      }).join('');
      const idea=playbook[b.scene];
      summary='<span class="brief-idea"><b>'+esc(idea.brief)+'</b><small>'+esc(k===b.scene?idea.goal:playbook[k].focus)+'</small></span>'+
        '<span class="mini-reviews">'+icon('bubble')+count(sum?.total)+
        (sum?.seen<sum?.capacity?'*':'')+(sum&&reviewDelta(sum)!=null?weeklyDelta(sum):'')+'</span><span class="mini-social">'+audience+'</span>';
    }else if(tab==='reach'){
      summary='<b>'+esc(priorities[k].title)+'</b><small>«'+esc(playbook[k].seo[0])+'»</small>';
    }else{
      summary='<b>'+rivals[k].map(c=>'<span class="rival-line">'+rivalMark(c.name)+esc(c.name.replace(' на Грушевке',''))+'</span>').join('')+'</b><small>'+esc(strongPoints[k])+'</small>';
    }
    return '<button class="brief" type="button" data-jump="card-'+b.scene+'" data-brand="'+b.scene+'">'+
      (tab==='strategy'?conceptArt(b.scene,true):'')+'<strong>'+emblem(b.scene)+esc(b.name)+'</strong>'+summary+'</button>';
  });
  return '<div class="snapshot">'+(tab==='reach'?searchSummary():'')+'<div class="mini-grid">'+
    '<svg class="branches" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true"><path d="M96 112 V185 Q96 207 117 221 L200 280 L283 221 Q304 207 304 185 V112 M96 448 V375 Q96 353 117 339 L200 280 L283 339 Q304 353 304 375 V448"/></svg>'+
    cards.slice(0,2).join('')+hub(tab)+cards.slice(2).join('')+'</div>'+
    '<div class="continue"><button data-jump="card-paris" type="button">По брендам '+icon('chevron')+'</button>'+storyShortcut(tab)+'</div></div>';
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
function platformOrder(k){
  if(k.startsWith('paul'))return ['Reels и Shorts','Сайт','Карты','Relax.by'];
  if(k==='michel')return ['Instagram','Сайт','Карты','Relax.by'];
  if(k==='milano')return ['Instagram','Карты','Сайт','Relax.by'];
  return ['Сайт','Карты','Instagram','Relax.by'];
}
function mapLinks(k){
  if(k==='paul')return mapsButton(k);
  const p=scope(k)[0];
  return '<span class="map-links-inline">'+icon('pin')+out(p.google,'Google')+out(p.yandex,'Яндекс')+'</span>';
}
function strategyCard(k){
  const a=playbook[k], b=selectedBrand(k);
  return '<div class="priority"><h3>'+esc(a.focus)+'</h3>'+mapLinks(k)+'</div>'+
    '<div class="concept">'+conceptArt(b.scene)+'<div><p class="task">'+esc(a.test)+'</p>'+
    '<p class="measure"><b>'+icon('ui-measure')+(k==='michel'?'До запуска':'Как оценить')+'</b> '+esc(a.measure)+'</p></div></div>'+
    '<div class="metrics">'+reviewMetric(k)+socialMetric(b,'instagram')+socialMetric(b,'threads')+'</div>'+
    '<div class="tools"><span class="rank" title="Площадки в порядке приоритета">'+platformOrder(k).map((name,i)=>i?esc(name):'<b>'+esc(name)+'</b>').join(' <i>›</i> ')+'</span>'+
    '<button type="button" class="copy" data-copy="'+k+'">' + icon('ui-copy') + 'Копировать промпт</button></div>';
}
function searchCard(k){
  const a=priorities[k], b=selectedBrand(k);
  return '<div class="priority"><h3>'+esc(a.title)+'</h3>'+out(b.url,'Демо сайта')+'</div>'+
    '<p class="task">'+esc(a.page)+'</p>'+
    '<div class="requests"><b>Что могут искать гости</b><ul>'+playbook[k].seo.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ul></div>'+
    '<p class="measure"><b>'+icon('ui-path')+'Путь гостя</b> '+esc(a.result)+'</p>';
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
    (c.video?out(c.video,'Ролик VARKA'):'')+'</div><p>'+esc(c.edge)+' '+esc(c.why)+'</p>'+
    '<p class="measure"><b>'+icon('ui-idea')+'Что перенять</b> '+esc(c.move)+'</p></div>';
}
function rivalsCard(k){
  return rivals[k].map((c,i)=>rivalComparison(k,i)).join('')+
    (k.startsWith('paul-')?'<div class="source">'+out(scope(k)[0].yandex+'menu/','Меню этой пекарни PAUL')+'</div>':'');
}
function card(tab,k){
  const b=selectedBrand(k), bakery=b.scene==='paul';
  const sub=bakery?picker(k):'<span class="address">'+esc(scope(k)[0].address)+'</span>';
  const content={strategy:strategyCard,reach:searchCard,rivals:rivalsCard}[tab];
  return '<section class="node" data-brand="'+b.scene+'" id="card-'+b.scene+'" tabindex="-1">'+
    '<div class="brand-head"><h2>'+emblem(b.scene)+esc(b.name)+'</h2>'+sub+'</div>'+content(k)+'</section>';
}
function overview(tab,paulKey='paul'){
  const keys=order.map(k=>k==='paul'?paulKey:k);
  const cards=keys.map(k=>card(tab,k));
  const below={strategy:strategyExtras,reach:searchExtras,rivals:rivalExtras}[tab];
  return mobileBrief(tab,keys)+'<section class="orbit" aria-label="'+routes[tab]+' по четырём брендам">'+
    cards.slice(0,2).join('')+'<div class="center">'+
    '<svg class="branches" viewBox="0 0 300 500" preserveAspectRatio="none" aria-hidden="true"><path d="M0 125 H52 Q76 125 86 143 L150 250 L214 143 Q224 125 248 125 H300 M0 375 H52 Q76 375 86 357 L150 250 L214 357 Q224 375 248 375 H300"/></svg>'+
    hub(tab)+(tab==='reach'?searchSummary():storyShortcut(tab))+'</div>'+cards.slice(2).join('')+'</section>'+below(keys)+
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
    return '<tr><th scope="row">'+esc(b.name)+'</th>'+['instagram','threads'].map(type=>{
      const m=profile(b,type);
      return '<td>'+out(socialUrl(b,type),m.text)+' <span class="delta">'+m.delta+'</span><small>'+dateText(m.day)+'</small></td>';
    }).join('')+'</tr>';
  }).join('');
  return '<table class="numbers followers"><thead><tr><th>Бренд</th><th>Instagram</th><th>Threads</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
function strategyExtras(keys){
  const stats=countersFor(weekly,places), catalog=latest('relax');
  const reviewOrder=[...order,...scope('paul').map(p=>p.slug)];
  const matrix=stats?'<table class="numbers reviews"><thead><tr><th>Адрес</th><th>Google</th><th>Яндекс</th><th>Relax.by</th><th>Всего</th></tr></thead>'+
    '<tbody>'+reviewOrder.map(reviewPage).join('')+'</tbody><tfoot>'+reviewPage('all')+'</tfoot></table>':busy;
  const ig=groupAudience('instagram'), th=groupAudience('threads');
  const missing=order.filter(k=>!profile(brands[k],'threads').day).map(k=>brands[k].name);
  const help='Google учитывает оценки без текста. У Яндекса и Relax.by считаем отзывы. Звёздочкой у числа отмечены неполные данные. Прочерк означает, что замера или сравнения нет.';
  return '<section class="support" id="reviews">'+sectionHeading('Отзывы по адресам','Google · Яндекс · Relax.by  /  '+dateText(stats?.day))+
    '<div class="panel-box">'+matrix+note(help)+(stats&&!stats.hasWeek?note('Сравнение за 7 дней возможно с '+dateText(offsetDate(stats.day,7))+'.'):
    note('Изменение за 7 дней учитывает только сопоставимые счётчики.'))+'</div></section>'+
    '<section class="support" id="media">'+sectionHeading('Подписчики и площадки','Аудитория и изменение за 7 дней')+
    '<div class="pair"><div class="panel-box">'+audienceTable()+note('Instagram '+ig.text+' · '+ig.size+' из 4. Threads '+th.text+' · '+th.size+' из 4. У PAUL общий аккаунт. Аудитории могут пересекаться.')+
    (missing.length?note('Профиль Threads не подтверждён у '+missing.join(', ')+'. Ссылка ведёт на поиск.'):'')+'</div>'+
    '<div class="panel-box practices" id="platforms"><h3>Как расставить приоритеты</h3>'+
    '<p>В карточках каналы идут от первого к последнему по приоритету. Это гипотеза, доли внимания гостей пока не измерены.</p>'+
    '<p><b>Сайт и карты.</b> Подтвердить актуальные цены и часы, показать вход. После запуска вести из карт в меню конкретного заведения.</p>'+
    '<p><b>Рейтинг.</b> По каждому адресу найти повторяющуюся жалобу на сервис и проверить, удалось ли устранить причину.</p>'+
    '<p><b>Relax.by.</b> Поддерживать карточки бесплатно.'+(catalog?' В первой пятёрке по '+catalog.values.join(' из ')+' запросов на '+dateText(catalog.day)+'. Посещаемость по этому тесту неизвестна.':'')+'</p></div></div></section>'+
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
      '<div class="search-links">Проверить запрос '+out('https://www.google.com/search?hl=ru&gl=by&q='+encodeURIComponent(query),'Google')+
      out('https://yandex.by/search/?lr=157&text='+encodeURIComponent(query),'Яндекс')+'</div></section>';
  }).join('');
  return '<section class="support" id="tips">'+sectionHeading('Как сайт поможет гостям нас найти','Выше — примеры фраз. Как часто их вводят, пока не проверяли.')+
    '<div class="explain">'+
    '<p><b>SEO · Поиск</b>Сделать так, чтобы по запросу о блюде или услуге гость находил нужную страницу.</p>'+
    '<p><b>AEO · Ответы гостям</b>Сразу ответить на частые вопросы о ценах, часах работы и брони.</p>'+
    '<p><b>GEO · Рекомендации ИИ</b>Уточнить факты на сайте и в картах, чтобы ИИ мог верно описать место и указать адрес.</p></div>'+
    '<div class="pair">'+methods+'</div></section>'+
    '<section class="support" id="visibility">'+sectionHeading('Как часто нас находят','Исходная проверка до запуска сайтов')+
    '<div class="panel-box observations">'+visibilityPage('all')+
    '<div class="ideas">'+keys.map(k=>'<div><h3>'+emblem(selectedBrand(k).scene)+esc(keyName(k))+'</h3>'+visibilityPage(k)+'</div>').join('')+
    '</div></div></section><section class="support" id="plan">'+sectionHeading('План по месяцам','После запуска проверим, находит ли поиск наши страницы и переходят ли на них гости')+planPage()+'</section>';
}
function rivalExtras(){
  return '<section class="support" id="neighbors">'+sectionHeading('Соседи каждой пекарни PAUL','Все 5 адресов · '+dateText(comparisonDate))+
    '<div class="neighbors">'+scope('paul').map(p=>'<section class="panel-box neighbor" id="neighbor-'+p.slug+'">'+
      '<div class="local-name"><h3>'+esc(p.short)+'</h3>'+out(p.yandex+'menu/','Меню PAUL')+'</div>'+rivalComparison(p.slug)+'</section>').join('')+
    '</div>'+note('Сравниваем, как заведения помогают выбрать заказ и рассказывают о себе. Ссылки в названиях ведут на источники. По ним нельзя судить о продажах или качестве кухни.')+'</section>';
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
  const day=tab==='strategy'?countersFor(weekly,places)?.day:tab==='reach'?latest('web')?.day:comparisonDate;
  stamp.textContent=sites?'Демоверсии':day?dateText(day):'';
  stamp.dateTime=day||'';
  document.body.dataset.screen=sites?'gallery':'overview';
  document.body.dataset.page=tab;
  for(const a of document.querySelectorAll('.tabs a')){
    a.href=href(a.dataset.page,paulKey==='paul'?'':paulKey);
    if(a.dataset.page===tab)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title=sites?'Витрина сайтов · Минск':routes[tab]+' · Минск'+(paulKey==='paul'?'':' · '+keyName(paulKey));
  if(sites){
    root.replaceChildren();
    if(!collection.querySelector('article'))projects.forEach(render);
  }else root.innerHTML=overview(tab,paulKey);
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
  const sub=k||'all';
  const targets={reviews:'reviews-'+sub, media:'media',method:'reviews',platforms:'platforms',tips:'tips-'+sub,
    plan:'plan',visibility:'visibility',ideas:sub==='all'?'ideas':'prompt-'+sub,prompt:'prompt-'+sub,content:'prompt-'+sub};
  if(targets[page]){
    const anchor=document.getElementById(targets[page])||document.getElementById(page)||document.getElementById('ideas');
    if(page==='content'||page==='prompt')anchor.querySelector('details').open=true;
    jump(anchor);
  }else if(k&&k!=='all'){
    const node=document.getElementById('card-'+selectedBrand(k).scene);
    jump((page==='rivals'&&location.hash.endsWith('/2')&&node.querySelector('[data-example="1"]'))||node);
  }else window.scrollTo(0,0);
}
root.addEventListener('click',async event=>{
  const frame=event.target.closest('[data-story]');
  if(frame){openStory(frame.dataset.story,Number(frame.dataset.index));return}
  const map=event.target.closest('[data-maps]');
  if(map)showMaps(brands[map.dataset.maps]);
  const counter=event.target.closest('.review-count');
  if(counter){
    event.preventDefault();
    jump(document.getElementById('reviews-'+counter.hash.split('/')[1])||document.getElementById('reviews'));
    return;
  }
  const shortcut=event.target.closest('[data-jump]');
  if(shortcut){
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
  if(id!=='place'&&id!=='story-place')return;
  const tab=activeTab(route()[0]);
  const before=event.target.getBoundingClientRect().top;
  history.replaceState(null,'',href(id==='story-place'?'ideas':tab,event.target.value));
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
  window.scrollTo(0,0);
});
let ready=false;
window.addEventListener('hashchange',event=>{
  if(!ready)return;
  const oldTab=activeTab(new URL(event.oldURL).hash.slice(1).split('/')[0]||'strategy');
  const tab=activeTab(route()[0]);
  const k=route()[1];
  if(tab!==oldTab||!root.querySelector('.orbit')||root.querySelector('#place').value!==(k.startsWith('paul')?k:'paul'))draw();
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
