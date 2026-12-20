'use strict';

const reportRoot = document.querySelector('#report');
const days = Object.keys(reports).sort().reverse();
const decimal = x => x==null?'—':x.toFixed(1).replace('.', ',');
const count = n => n==null?'—':n.toLocaleString('ru-RU');
const stamp = d => new Date(d + 'T12:00:00Z').toLocaleDateString('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Minsk'
});
const icons = {paris:'bar', michel:'michel', milano:'milano', paul:'croissant'};
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const out = (url, label) => '<a target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + esc(label) + ' ↗</a>';
const gap = p => p.google==null||p.yandex==null?null:Math.round((p.yandex-p.google)*10)/10;
const titleOf = p => p.brand.name + (p.short ? ' · ' + p.short : '');
const score = (n, type) => '<span class="score '+type+'"><b>'+decimal(n)+'</b><i style="--pct:'+n*20+'%"></i></span>';
const gapText = n => n==null?'—':(n>0?'+':n<0?'−':'')+decimal(Math.abs(n));
const linkTo = (slug, date) => '#'+slug+'/'+date;

function entries(data) {
  return projects.flatMap(brand => (brand.locations || []).flatMap(place => {
    const id = place.yandex?.match(/org\/[^/]+\/(\d+)/)?.[1];
    const record = data.places[id];
    return record ? [{...record, brand, place, id}] : [];
  }));
}

function draw() {
  const [route,when] = location.hash.slice(1).split('/');
  const date = days.includes(when) ? when : days[0];
  const data = reports[date];
  const all = entries(data);
  const current = all.find(p => p.slug === route);
  const network = projects.find(p => p.scene === route && p.locations?.length > 1);
  const sites = route === 'sites';
  const active = current?.brand || network;
  const rows = network ? all.filter(p=>p.brand===network) : all;
  const heading = sites ? 'Рестораны и кафе' : current ? titleOf(current) : network ? network.name + ' · Пекарни' : 'Рейтинги и отзывы';
  const go = slug => linkTo(slug,date);
  document.title = heading + (sites?'':' · '+stamp(date)) + ' — Минск';
  const tabs = document.querySelectorAll('.masthead nav a');
  tabs.forEach((a,i)=>{
    a.href=go(i?'sites':'overview');
    if(i===Number(sites)) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  document.querySelector('.brand').href=go('overview');
  collection.hidden=!sites;
  if (sites && !collection.querySelector('article')) projects.forEach(render);
  const picker = days.length>1 ? '<select aria-label="Дата отчёта">'+days.map(d=>'<option value="'+d+'" '+(d===date?'selected':'')+'>'+stamp(d)+'</option>').join('')+'</select>' : '<time datetime="'+date+'">'+stamp(date)+'</time>';
  const dateBlock = '<div class="date"><span>Дата проверки</span>'+picker+'</div>';
  const filter = (slug,label,selected) => '<a href="'+go(slug)+'" '+(selected?'aria-current="page"':'')+'>'+esc(label)+'</a>';
  const filters = '<nav class="filters" aria-label="Заведения">'+filter('overview','Все',!active)+projects.map(b=>{
    const group=all.filter(p=>p.brand===b);
    if (!group.length) return '';
    return filter(group.length>1?b.scene:group[0].slug,b.name,active===b && !(current && group.length>1));
  }).join('')+'</nav>';
  const branchNav = current && active.locations.length>1 ? '<nav class="branches" aria-label="Пекарни PAUL">'+all.filter(p=>p.brand===active).map(p=>filter(p.slug,p.short,p===current)).join('')+'</nav>':'';
  const intro = '<div class="intro"><h1 tabindex="-1">'+esc(heading)+'</h1>'+(sites?'':dateBlock)+'</div>';
  const method = '<details class="method"><summary>Как читать отчёт и откуда данные</summary><p>Дата обозначает день сбора данных. Первый отчёт составлен вручную 20.12.2026 по открытым карточкам и поисковым копиям. Следующие проверки автоматические. Цифры могут обновляться с задержкой. Указаны оценки по пятибалльной шкале. Разница — рейтинг Яндекса минус рейтинг Google в баллах. Это сравнение площадок за одну дату.</p><p>Яндекс отдельно показывает число оценок и число отзывов. Они могут пересекаться, складывать их нельзя. Счётчик Google показываем только при наличии в карточке. Темы видимых отзывов Яндекса определяются по ключевым словам. Это выборка, которая может повторяться, без персональных данных. Ссылки открывают актуальные страницы, поэтому цифры могут отличаться.</p></details>';
  reportRoot.innerHTML = intro + (sites?'': filters + branchNav + timing(current?[current]:rows,date) + (current ? detail(current,date,data) : overview(rows,date,network,data)) + method);
  reportRoot.querySelector('.date select')?.addEventListener('change', e=>{location.hash=linkTo(route||'overview',e.target.value)});
  const sort=reportRoot.querySelector('#order');
  let ordered=rows;
  const download=reportRoot.querySelector('.download');
  if(download) download.onclick=()=>exportTable(ordered,date,route);
  if (sort) sort.onchange=()=>{
    const order = {gap:(a,b)=>(gap(b)??-Infinity)-(gap(a)??-Infinity),google:(a,b)=>(a.google??Infinity)-(b.google??Infinity),reviews:(a,b)=>(b.reviews??-1)-(a.reviews??-1)};
    ordered=sort.value==='default'?rows:[...rows].sort(order[sort.value]);
    reportRoot.querySelector('.ranking').innerHTML=tableRows(ordered,date);
  };
}

function exportTable(rows, date, route) {
  const header=['Дата проверки','Бренд','Адрес','Google','Яндекс','Разница Яндекс − Google','Оценки Яндекса','Отзывы Яндекса','Количество Google','Дата обзора','Что хвалят','На что обращают внимание','Что проверить','Отчёт'];
  const values=rows.map(p=>[date,p.brand.name,p.place.address,decimal(p.google),decimal(p.yandex),decimal(gap(p)),p.votes,p.reviews,p.googleCount,baseline,p.praise,p.attention,p.check,canonical+linkTo(p.slug,date)]);
  const cell=value=>'"'+String(value??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const csv=[header,...values].map(line=>line.map(cell).join(';')).join('\r\n');
  const link=element('a');
  link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  link.download=(route==='paul'?'paul':'minsk')+'-'+date+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

function tableRows(rows,date) {
  return rows.map(p=>{
    const address=p.short||p.place.address;
    const sub=p.place.note?.includes('этаж') ? p.place.address : '';
    return '<a class="data-row" href="'+linkTo(p.slug,date)+'">'+
      '<span class="venue"><img alt="" src="images/'+icons[p.brand.scene]+'.webp"><span><strong>'+esc(p.brand.name)+(sub?' · '+esc(p.short):'')+'</strong><small>'+esc(sub||address)+'</small></span></span>'+
      score(p.google,'g')+score(p.yandex,'y')+
      '<span class="diff '+(gap(p)>=1?'large':'')+'">'+gapText(gap(p))+'</span>'+
      '<span class="votes">'+count(p.votes)+'</span><span class="reviews">'+count(p.reviews)+'</span><span class="next" aria-hidden="true">›</span></a>';
  }).join('');
}
function extraBlock(extra,scope) {
  if(!extra) return '';
  return '<aside class="extra"><strong>'+scope+' · '+out(extra[1],extra[0])+'</strong><p>'+esc(extra[2])+'</p></aside>';
}
function overview(rows,date,network,data) {
  const largest = [...rows].sort((a,b)=>(gap(b)??-Infinity)-(gap(a)??-Infinity))[0];
  const maxReviews = [...rows].sort((a,b)=>(b.reviews??-1)-(a.reviews??-1))[0];
  const maxGoogle = Math.max(...rows.map(p=>p.google));
  const top = rows.filter(p=>p.google===maxGoogle);
  const stat=(p,label,value)=>'<a href="'+linkTo(p.slug,date)+'"><span>'+label+'</span><b>'+value+'</b><small>'+esc(titleOf(p))+' ↗</small></a>';
  return (rows.every(p=>gap(p)!=null&&p.reviews!=null)?'<div class="insights">'+stat(largest,'Максимальный разрыв',decimal(gap(largest))+' балла')+
    stat(top[0],'Лидер Google Карт',decimal(maxGoogle)+' / 5')+
    stat(maxReviews,'Больше всего отзывов в Яндексе',count(maxReviews.reviews))+'</div>':'')+
    '<div class="toolbar"><h2>Сравнение по адресам</h2><select id="order" aria-label="Сортировка"><option value="default">По брендам</option><option value="gap">По разрыву ↓</option><option value="google">По Google ↑</option><option value="reviews">По отзывам ↓</option></select></div>'+
    '<div class="board"><div class="columns"><span>Заведение</span><span>Google</span><span>Яндекс</span><span>Разница</span><span>Оценки <small>Яндекс</small></span><span>Отзывы <small>Яндекс</small></span></div>'+
    '<div class="ranking">'+tableRows(rows,date)+'</div></div>'+
    '<div class="footnote"><p class="caption">Разница = Яндекс − Google. Нажмите на адрес, чтобы увидеть графики, историю, темы отзывов и источники.</p><button class="download" type="button">Скачать CSV ↓</button></div>'+
    (network?extraBlock(data.networks?.[network.scene],'Вся сеть · 20.12.2026'):'');
}

function detail(p,date,data) {
  const q = p.brand.name+' '+(p.slug==='paul-avenue'?'бульвар Мулявина 2':p.place.address)+' Минск';
  const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
  const panel=(name,n,type,caption,link,label)=>'<section><h2>'+name+'</h2>'+score(n,type)+'<p>'+caption+'</p>'+out(link,label)+'</section>';
  const notes=[['Что хвалят',p.praise],['На что обращают внимание',p.attention],['Что проверить',p.check]];

  return '<div class="identity"><span>'+esc(p.place.address)+(p.place.note?' · '+esc(p.place.note):'')+'</span>'+out(p.brand.url,'Открыть сайт')+'</div>'+
    '<div class="platforms">'+panel('Google Карты',p.google,'g',p.googleCount==null?'Число отзывов не подтверждено':'Количество — '+count(p.googleCount),maps,'Карточка в Google')+
    panel('Яндекс Карты',p.yandex,'y','Оценки — '+count(p.votes)+' · Отзывы — '+count(p.reviews),p.place.yandex+'reviews/','Отзывы в Яндексе')+
    '<section><h2>Разница в баллах</h2><b>'+gapText(gap(p))+'</b><p>Яндекс − Google</p><a href="'+linkTo(p.short?p.brand.scene:'overview',date)+'">Сравнить адреса →</a></section></div>'+
    trend(p,date)+'<section class="themes"><h2>Отзывы гостей</h2><p class="caption">Обзор от 20.12.2026 · по выборке отзывов в Яндекс Картах</p>'+notes.map(([h,t])=>'<div><h3>'+h+'</h3><p>'+esc(t)+'</p></div>').join('')+'</section>'+
    extraBlock(p.extra,'Агрегаторы · 20.12.2026')+
    '<div class="references"><span>Другие источники</span>'+out(p.source,p.sourceName||'Restaurant Guru')+(p.short?'<a href="'+linkTo('paul',date)+'">Сводка сети PAUL →</a>':'')+'</div>';
}
window.addEventListener('hashchange',()=>{
  draw();
  window.scrollTo(0,0);
  reportRoot.querySelector('h1').focus({preventScroll:true});
});
loadArchive();
