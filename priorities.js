'use strict';

const paidSearch = {
  gift:['Сертификаты','подарочный сертификат в ресторан Минск','Подарочный сертификат в Café de Paris','Подарите ужин в центре Минска. Уточните условия и оформление сертификата.','Сертификат в Café de Paris','Подарите ужин в Минске','Узнайте, как оформить подарок и передать его получателю.','Условия сертификата → Оформить подарок → Оплата сертификата'],
  hall:['Банкеты','ресторан для банкета Минск','Банкет в Café de Paris в центре Минска','Посмотрите зал и меню. Укажите дату и число гостей, чтобы обсудить рассадку.','Банкет в центре Минска','Зал и меню Café de Paris','Планируете праздник? Посмотрите интерьер и уточните свободную дату.','Зал и рассадка → Уточнить дату → Оплаченный банкет'],
  catering:['Кейтеринг','выездной кейтеринг Минск','Выездной кейтеринг Café de Paris в Минске','Обсудим подачу для вашего события. Сообщите место, дату и число гостей.','Кейтеринг в Минске','Café de Paris на выезде','Расскажите о площадке и количестве гостей, чтобы запросить расчёт меню.','Выездное меню → Запросить расчёт → Оплаченный выезд']
};

// Материалы для согласования.
const adMedia = {
  gift:['Вечер в подарок', 'Сертификат в конверте с бордовой лентой', 'Светлый конверт — образ для рекламы. Реальная упаковка отличается.'],
  hall:['Все за одним столом', 'Праздничная сервировка с розами у окон', 'Сервировка для съёмки предложена как пример.'],
  catering:['Праздник у вас', 'Официант несёт поднос с канапе', 'Состав фуршета нужно согласовать с кухней.'],
  milano:['Столик на двоих', 'Ужин у окна с пастой и равиоли'],
  michel:['Завтрак мечты', 'Три тарелки на залитом солнцем столе', 'Идея конструктора на обсуждении. Цены и состав не утверждены.'],
  paul:['Bonjour, Minsk!', 'Кудрявый пекарь протягивает круассан']
};
function parisCampaign(){
  const key=location.hash.split('/')[2];
  return Object.hasOwn(paidSearch,key)?key:'gift';
}
function adImage(id){
  const [title,alt,note]=adMedia[id], src='images/ads/'+id+'.jpg';
  return '<section class="ad-media"><div class="ad-item"><button type="button" class="ad-open" data-media="'+id+'" data-kind="image" aria-haspopup="dialog" aria-label="Увеличить · '+title+'"><img alt="'+alt+'" src="'+src+'" width="1080" height="1350"></button>'+
    '<a download href="'+src+'">Скачать JPG · 4:5 ↓</a></div><p class="plan-note">Макет с ИИ-изображением. '+(note||'')+'</p></section>';
}
function showAdMedia(button){
  const id=button.dataset.media;
  if(!Object.hasOwn(adMedia,id))return;
  const [title,alt]=adMedia[id], src='images/ads/'+id+'.jpg';
  const box=document.createElement('dialog');
  box.className='ad-viewer';
  box.setAttribute('aria-label',title);
  box.innerHTML='<header><b>'+title+'</b><button type="button" aria-label="Закрыть" autofocus>×</button></header>'+
    '<img src="'+src+'" alt="'+alt+'"><a download href="'+src+'">Скачать JPG ↓</a>';
  const close=()=>box.close();
  box.querySelector('button').addEventListener('click',close);
  box.addEventListener('click',event=>{if(event.target===box)close()});
  box.addEventListener('close',()=>{
    window.removeEventListener('hashchange',close);
    box.remove();
    if(button.isConnected)button.focus({preventScroll:true});
  },{once:true});
  window.addEventListener('hashchange',close);
  document.body.append(box);
  box.showModal();
}
function adExamples(key='gift'){
  const [,query,ya,yaText,g1,g2,gText,flow]=paidSearch[key];
  const ad=(platform,title,body)=>'<section class="ad-mock"><small>'+platform+' · Реклама</small><h4>'+title+'</h4><p>'+body+'</p></section>';
  return adImage(key)+'<div class="ad-notes"><p class="search-term">Запрос «'+query+'»</p><div class="ad-pair">'+ad('Яндекс Директ',ya,yaText)+ad('Google Ads',g1+' | '+g2,gText)+'</div><p class="ad-flow">'+flow+'</p></div>';
}
function campaign(brand){
  const selected=parisCampaign();
  if(brand==='paris')return '<h3>Café de Paris</h3>'+
    '<div class="plan-tabs">'+Object.entries(paidSearch).map(([id,[label]])=>'<button type="button" aria-pressed="'+(id===selected)+'" data-campaign="'+id+'">'+label+'</button>').join('')+'</div>'+
    '<div id="ad-preview" class="ad-campaign" aria-live="polite">'+adExamples(selected)+'</div><details class="ad-season"><summary>Когда запускать рекламу</summary><p class="plan-note">Сезонные кампании усиливать за 14 дней до события. Для 31 декабря стартовое окно открылось 17.12.2026. Следующие даты — 31.01.2027 к 14 февраля и 22.02.2027 к 8 марта. Перед запуском сверить наличие мест и условия сертификатов.</p></details>';
  if(brand==='paul')return '<h3>PAUL · Meta Ads</h3><div class="ad-campaign">'+adImage('paul')+
    '<div class="ad-notes"><h4>Один пекарь на весь Минск</h4><p>Поль приглашает гостей на завтрак. Для каждой пекарни подберите фотографию выпечки с её витрины.</p>'+
    '<div class="ad-pair"><section><h4>Кому показать</h4>Для теста — совершеннолетним жителям Минска вблизи пяти пекарен. Адрес для маршрута зависит от точки.</section>'+
    '<section><h4>Что проверить</h4>Показать фото без логотипа. Спросить, какую пекарню узнали. Повторить после кампании.</section></div>'+
    '<p class="ad-flow">Найдите свой PAUL в Минске.</p><p class="plan-note">Перед размещением сверить выпечку с витриной. Чеки сравнивать отдельно по каждому адресу.</p></div></div>';
  const milano=brand==='milano';
  return '<h3>'+brands[brand].name+' · Meta Ads</h3><div class="ad-campaign">'+adImage(brand)+'<div class="ad-notes"><h4>'+adMedia[brand][0]+'</h4><p>Гипотеза для ленты и Stories Instagram. Сравнить две группы с равным бюджетом. Для первого теста использовать одно и то же изображение.</p><div class="ad-pair">'+
    (milano?'<section><h4>Новые гости</h4>Минск, 25–45 лет, все гендеры. В будни после 16 часов показать повара под Radio Milano. Исключить недавние взаимодействия с аккаунтом.</section><section><h4>Уже знакомы с Milano</h4>Минск, 25–45 лет. За последние 30 дней смотрели хотя бы половину ролика или взаимодействовали с Instagram ресторана. На фото — столик на двоих и вечернее меню.</section>':
    '<section><h4>Новые гости</h4>Минск, 20–40 лет, все гендеры. Утром и перед обедом показать сборку завтрака. Исключить недавние взаимодействия с Instagram кафе.</section><section><h4>Уже знакомы с Michel</h4>Минск, 20–40 лет. Взаимодействовали с Instagram кафе за последние 30 дней. В подписи к фото предложить выбрать третий вкус в комментариях.</section>')+
    '</div><p class="ad-flow">'+(milano?'«Паста, Radio Milano и столик на двоих. С кем проведёте вечер?» → Меню → Бронь':'«Тост и чизкейк уже на столе. А что добавите третьим?» → Обсуждение идеи')+
    '</p><p class="plan-note">'+(milano?'Сравнить стоимость состоявшейся брони на двоих по отметкам администратора. Отдельно записать рекомендации друзей.':'До согласования считать ответы с конкретным выбором. После запуска сравнивать оплаченные наборы и утренние чеки.')+' Параметры аудитории и доступность размещения проверить в рекламном кабинете.</p></div></div>';
}

// Обложки ссылок на оригиналы. Ролики площадок не загружаются в витрину.
const reelLinks = {
  paris:[
    ['DgpHCGmglq6','@sandalyeci_belarus','Детали интерьера']
  ],
  milano:[
    ['DfHEkavAW0S','@alfies.kw','Паста под музыку','wide'],
    ['DgaCc36Ixtw','@jamburgers.ru','Блюдо вместо буквы','wide'],
    ['DfDcsAqhiz3','@helioscoffeeroasters','Выпечка сверху']
  ],
  michel:[
    ['Dej3bZRBfCz','@giuliettanyc','До и после'],
    ['Dev1NbUPQUJ','@decadentdepictions','Кухня крупным планом']
  ]
};
function filmPlan(brand){
  const youtube=brand==='paul';
  const previews=youtube?reelIdeas.paul.watch.map(([id,author,,,title])=>[id,author,title]):reelLinks[brand];
  const platform=youtube?'YouTube':'Instagram';
  const play='<i class="ad-play" aria-hidden="true"></i>';
  const links=previews.map(([id,author,title,shape])=>{
    const url=youtube?'https://www.youtube.com/watch?v='+id:'https://www.instagram.com/p/'+id+'/';
    return '<a class="reel-tile '+(shape||'portrait')+'" href="'+url+'" target="_blank" rel="noopener noreferrer">'+
      '<img src="images/references/'+id+'.jpg" alt=""><span class="reel-source">'+platform+icon('arrow')+'</span>'+
      (youtube?play:'')+'<span class="reel-caption"><strong>'+esc(title)+'</strong><small>'+esc(author)+'</small></span></a>';
  }).join('');
  return '<h2>Примеры Reels</h2><div class="reel-gallery gallery-'+brand+'">'+links+'</div>';
}
function draftView(input){
  const draft=parisThreads.draft(input);
  if(draft.skip)return '<p class="plan-note">Пропускаем. '+draft.skip+'</p>';
  return '<div class="thread-photos">'+draft.photos.map(x=>'<a target="_blank" rel="noopener" href="'+x.url+'"><img src="'+x.url+'" alt="'+x.alt+'"></a>').join('')+'</div><label>Ответ от ресторана<textarea id="thread-copy" maxlength="500" rows="5">'+esc(draft.text)+'</textarea></label>'+
    '<button type="button" class="plan-cta" data-plan-copy="thread-copy">Копировать ответ</button>';
}
function threadPlan(){
  return '<h3>Где поесть в Минске?</h3><p>Измените текст ветки. Бот автоматически подберёт ответ и фото или пропустит запрос. Это демонстрация без публикации в Threads.</p>'+
    '<label>Текст поста<textarea id="thread-input" maxlength="1200" rows="2">'+esc(parisThreads.sample)+'</textarea></label>'+
    '<div id="thread-result" aria-live="polite">'+draftView(parisThreads.sample)+'</div><p class="plan-note">Перед ответом сверить запрос, актуальность фотографий и подачу. Фото из материалов ресторана.</p>';
}
const figures={media:'Подписчики',reviews:'Отзывы',platforms:'Площадки'};
function measurementDay(){
  const dates=order.flatMap(k=>['instagram','threads'].map(type=>profile(brands[k],type).day));
  return [...dates,countersFor(weekly,places)?.day].filter(Boolean).sort().at(-1);
}
// Скриншоты Яндекс Карт получены 23.12.2026. Адрес PAUL на снимке не виден.
const yandexCheckFrom={paris:90,milano:45,michel:30,paul:15};
function brandSummary(key,day){
  const brand=brands[key];
  const stats=countersFor(weekly,scope(key));
  const when=d=>d&&d!==day?'<small>'+dateText(d)+'</small>':'';
  const total=s=>count(s?.total)+(s?.seen&&s.seen<s.capacity?'*':'');
  const audience=['instagram','threads'].map((type,i)=>{
    const data=profile(brand,type);
    return '<span class="stat-line">'+icon(type)+(i?'Threads':'Instagram')+'<b>'+data.text+when(data.day)+'</b></span>';
  }).join('');
  const reviews=sources.map(({name},i)=>'<span class="stat-line">'+name+'<b>'+total(stats?.platforms[i])+'</b></span>').join('');
  return '<section class="brand-stop" aria-label="'+esc(brand.name)+'">'+
    '<a class="stop-image" href="#strategy/'+key+'"><img alt="" src="images/concepts/'+key+'.webp">'+
    '<strong>'+esc(brand.name)+'</strong><span>'+icon('ui-film')+'Reels</span></a>'+
    '<a class="stat-block subscribers" href="#media/'+key+'">'+
    '<span class="stat-label">Подписчики '+icon('arrow')+'</span>'+audience+'</a>'+
    '<a class="stat-block feedback" href="#reviews/'+key+'"><span class="stat-label">Отзывы'+
    (key==='paul'?'<span> · 5 точек</span>':'')+when(stats?.day)+'<b>'+total(stats?.sum)+'</b></span>'+reviews+'</a><div class="check-value"><span>Средний чек</span><b>от '+yandexCheckFrom[key]+' Br</b></div></section>';
}
function monthChange(previous,current){
  if(!knownCount(previous)||!previous||!knownCount(current))return '—';
  const delta=(current-previous)*100/previous;
  return (delta<0?'−':delta>0?'+':'')+Math.abs(delta).toFixed(1).replace('.',',')+'%';
}
function parisMonths(){
  const metrics=[
    ['Переходы в профиль',20444,18274],['Построено маршрутов',853,716],
    ['Нажатия «Позвонить»',209,124],['Переходы на сайт',318,254]
  ];
  return '<section class="paris-month" aria-label="Café de Paris за октябрь и ноябрь 2026">'+
    '<header><strong>Café de Paris</strong>Ноябрь к октябрю · 2026</header>'+
    '<table><thead><tr><th>Показатель</th><th>Октябрь</th><th>Ноябрь</th><th>Изм.</th></tr></thead><tbody>'+
    metrics.map(([label,oct,nov])=>'<tr><th scope="row">'+label+'</th><td>'+number(oct)+'</td><td>'+number(nov)+'</td><td class="'+(nov<oct?'down':'')+'">'+monthChange(oct,nov)+'</td></tr>').join('')+
    '</tbody></table><p class="former-site"><strong>Прежняя ссылка в профиле · </strong>'+out('https://uhg.by/','uhg.by')+
    '<br>Гость искал Café de Paris, а попадал на список пекарен PAUL. Меню и бронь приходилось искать заново. Лучше вести сразу на страницу ресторана с меню и кнопкой «Забронировать».</p>'+
    '<small>Источник — снимки статистики профиля компании. Сравниваем итоги за 1–30 ноября с 1–31 октября. Данные могут быть неполными. Маршруты и нажатия не подтверждают визиты.</small></section>';
}
// One image per address. Keys match the venue slugs in projects.js.
const venuePhotos={
  paris:['Лосось в икорном соусе с картофельным пюре','Лосось на белой скатерти у арочного окна и зеркальной стены'],
  milano:['Лингвини в соусе биск с креветками','Лингвини с креветками на фоне бирюзового дивана и зеркал'],
  michel:['Авокадо-тост','Тост с авокадо и фисташками на фоне арки и кирпичной стены'],
  'paul-international':['Сырники с ванильным соусом и ягодами','Сырники с ягодами в зале с изображением старинной тележки пекаря'],
  'paul-marx':['Классический круассан','Круассан и кофе на столике у высоких окон'],
  'paul-avenue':['Эклер «Фисташка и малина»','Эклер с малиной в зале с деревянными лопатами для хлеба'],
  'paul-dana':['Круассан с миндальным кремом','Миндальный круассан на фоне витрины с багетами в Dana Mall'],
  'paul-zamok':['Лимонная тарталетка с меренгой','Тарталетка с подрумяненной меренгой на фоне витрины в «Замке»']
};
function venueLabel(place){
  const mall=place.slug==='paul-dana'||place.slug==='paul-zamok';
  return place.brand.name+(mall?' · '+place.short:'');
}
function resourcePage(title,subtitle,body){
  return '<section class="plan-board resource-page"><a class="resource-back" href="#growth">← Как привлечь гостей</a>'+
    '<h2>'+title+'</h2><p class="resource-sub">'+subtitle+'</p>'+body+'</section>';
}
function venueGallery(){
  const cards=Object.entries(venuePhotos).map(([key,[dish,alt]])=>{
    const place=scope(key)[0];
    return '<button class="venue-shot" data-shot="'+key+'" type="button" aria-haspopup="dialog">'+
      '<img src="images/dining/'+key+'.webp" width="640" height="800" loading="lazy" alt="'+esc(alt)+'">'+
      '<span class="shot-info"><strong>'+esc(venueLabel(place))+'</strong><span>'+esc(place.address)+'</span></span>'+
      '<span class="shot-dish">'+esc(dish)+'</span></button>';
  }).join('');
  return resourcePage('Блюда в интерьере','Восемь кадров, созданных ИИ по фотографиям залов и блюд. Перед публикацией в рекламе сверьте подачу и наличие блюда в этой точке.',
    '<div class="venue-grid">'+cards+'</div>');
}
function showVenuePhoto(trigger){
  const keys=Object.keys(venuePhotos);
  let index=keys.indexOf(trigger.dataset.shot);
  if(index<0)return;
  const dialog=document.createElement('dialog');
  dialog.className='shot-dialog';
  dialog.setAttribute('aria-labelledby','shot-title');
  dialog.innerHTML='<header><div aria-live="polite"><strong id="shot-title"></strong><small></small></div>'+
    '<button type="button" aria-label="Закрыть" autofocus>×</button></header>'+
    '<img alt=""><p></p><footer><button type="button" aria-label="Предыдущий кадр">←</button>'+
    '<span></span><button type="button" aria-label="Следующий кадр">→</button><a download>Скачать JPG ↓</a></footer>';
  const picture=dialog.querySelector('img');
  function turn(step){
    index=(index+step+keys.length)%keys.length;
    const key=keys[index],place=scope(key)[0], [dish,alt]=venuePhotos[key];
    const path='images/dining/'+key;
    dialog.querySelector('strong').textContent=venueLabel(place);
    dialog.querySelector('small').textContent=place.address;
    dialog.querySelector('p').textContent=dish;
    dialog.querySelector('footer span').textContent=(index+1)+' / '+keys.length;
    picture.alt=alt;
    picture.style.backgroundImage='url("'+path+'.webp")';
    picture.src=path+'.jpg';
    dialog.querySelector('a').href=picture.src;
  }
  const [close,previous,next]=dialog.querySelectorAll('button');
  close.onclick=()=>dialog.close();
  previous.onclick=()=>turn(-1);
  next.onclick=()=>turn(1);
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      turn(e.key==='ArrowRight'?1:-1);
    }
  };
  let start;
  picture.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
  // Consume horizontal swipes so a fling cannot swallow the next button tap.
  picture.addEventListener('touchmove',e=>{
    if(!start||e.touches.length!==1||!e.cancelable)return;
    const dx=Math.abs(e.touches[0].clientX-start.clientX);
    if(dx>6&&dx>Math.abs(e.touches[0].clientY-start.clientY))e.preventDefault();
  },{passive:false});
  picture.ontouchcancel=()=>{start=null};
  picture.ontouchend=e=>{
    if(!start)return;
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-start.clientY))turn(dx<0?1:-1);
    start=null;
  };
  const dismiss=()=>dialog.close();
  window.addEventListener('hashchange',dismiss);
  dialog.onclose=()=>{
    window.removeEventListener('hashchange',dismiss);
    dialog.remove();
    if(trigger.isConnected)trigger.focus({preventScroll:true});
  };
  document.body.append(dialog);
  turn(0);
  dialog.showModal();
}

function quickSearch(){
  const options=places.map(p=>'<option value="'+p.slug+'">'+esc(venueLabel(p)+' · '+p.address)+'</option>').join('');
  return resourcePage('Быстрый поиск','Выберите заведение рядом или введите свой запрос. Сравните цены на похожие блюда и проверьте, что гости чаще всего отмечают в отзывах.',
    '<div class="research-box"><section><label>Наш адрес<select id="research-place">'+options+'</select></label>'+
    '<h3>Конкуренты рядом</h3><div id="nearby-options"></div><small>Подборка от 22.12.2026 · <a href="#rivals">Сравнение конкурентов →</a></small></section>'+
    '<section><label>Заведение или запрос<input type="search" id="research-name" maxlength="120" placeholder="Например, завтраки у Комаровки"></label>'+
    '<label>Что проверить<select id="research-topic"><option>Меню и цены</option><option>Отзывы гостей</option><option>Акции и скидки</option><option>Фото интерьера</option><option value="">Свой запрос</option></select></label>'+
    '<div class="query-box"><small>Запрос для поиска</small><p id="search-preview"></p><div id="web-links"></div></div>'+
    '<div id="source-note" aria-live="polite"></div></section></div>');
}
function wireResearch(board){
  const place=board.querySelector('#research-place'),name=board.querySelector('#research-name'),topic=board.querySelector('#research-topic');
  const choices=board.querySelector('#nearby-options');
  const rows=()=>localChoices[place.value].rows;
  function refresh(){
    const term=name.value.trim();
    const current=rows().findIndex(r=>r[0]===term);
    Array.from(choices.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===current)));
    const source=board.querySelector('#source-note');
    const row=rows()[current];
    source.innerHTML=row?'<p>'+esc(row[2])+'</p>'+out(row[3],'Источник · 22.12.2026'):'';
    const query=topic.value?[term,'Минск',topic.value].join(' '):term;
    board.querySelector('#search-preview').textContent=term?query:'Введите название или выберите заведение рядом.';
    const encoded=encodeURIComponent(query);
    board.querySelector('#web-links').innerHTML=term?out('https://www.google.com/search?q='+encoded,'Google')+
      out('https://yandex.by/search/?text='+encoded,'Яндекс'):'';
  }
  function changePlace(){
    choices.innerHTML=rows().map(([title,distance])=>'<button type="button"><b>'+esc(title)+'</b><small>'+esc(distance)+'</small></button>').join('');
    name.value=rows()[0][0];
    refresh();
  }
  choices.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    name.value=button.querySelector('b').textContent;
    refresh();
  };
  name.oninput=refresh;
  topic.onchange=refresh;
  place.onchange=changePlace;
  changePlace();
}

function growthCards(){
  const cards=[
    ['maps','Карты','Из карточки к визиту','Яркие фото зала и блюд, хорошие отзывы гостей и удобный сайт помогут увеличить долю просмотров карточки, которые приводят к маршруту, звонку или переходу на сайт.','Отзывы по адресам','#reviews/all'],
    ['search','SEO · AEO · GEO','Поиск и реклама','Опубликуем меню, цены и ответы на вопросы, чтобы нас находили в поиске и ответах ИИ. Реклама приведёт тех, кто уже выбирает ресторан.','План SEO и ИИ','#reach'],
    ['talk','Threads','Войти в разговор','Проверим, как обсуждения влияют на узнаваемость и заявки. Бот сможет сам отвечать от имени ресторана в ветках «Где поесть в Минске?» и показывать фото зала и блюд.','Пример автоответа','#threads/paris'],
    ['baker','PAUL','Знакомьтесь, Поль','Один ИИ-пекарь для пяти пекарен. Кудри, юмор и лёгкий французский акцент помогут узнать PAUL с первых секунд ролика.','Реклама PAUL','#ads/paul'],
    ['research','Конкуренты','Быстрый поиск','Соберите в интернете меню, цены и отзывы о заведениях рядом. Узнайте, за что гости хвалят конкурентов и какие акции стоит попробовать у нас.','Найти конкурента','#research'],
    ['photos','Фото с ИИ','Создание фото блюд и интерьера','Из снимков зала и блюда делаем один кадр без выезда фотографа. Можно быстро проверить идею для поста или рекламы.','Посмотреть 8 фото','#photos']
  ];
  return '<section class="growth" id="growth" tabindex="-1"><h2>Как привлечь гостей</h2><div class="growth-grid">'+cards.map(([id,label,title,text,cta,url])=>
    '<a class="growth-card '+id+'" href="'+url+'"><span class="growth-art"><span>'+(id==='talk'?icon('threads'):'')+label+'</span></span><strong>'+title+'</strong><span class="growth-text">'+text+'</span><span class="growth-action">'+cta+icon('arrow')+'</span></a>'
  ).join('')+'</div></section>';
}
function focusIndex(){
  const day=measurementDay();
  const partial=countersFor(weekly,places)?.sum;
  return '<section class="plan-board overview-plan"><h2>Подписчики и отзывы</h2>'+
    '<div class="brand-path">'+order.map(key=>brandSummary(key,day)).join('')+'</div>'+parisMonths()+
    '<p class="stat-note">'+(day?'Замер '+dateText(day)+'. ':'')+'Google включает оценки без текста.'+
    (partial?.seen&&partial.seen<partial.capacity?' * Неполные данные.':'')+' Чек · Яндекс Карты, 23.12.2026. У PAUL общие соцсети и чек одной точки.</p>'+
    '<nav class="plan-foot" aria-label="Разделы стратегии"><a href="#platforms">Площадки</a><a href="#reels">'+icon('ui-film')+'Reels</a><a href="#ads/paris">Реклама</a><a href="#threads/paris">Threads</a></nav>'+growthCards()+'</section>';
}
function focusPage(page,k){
  if(page==='growth'||(page==='strategy'&&(!k||k==='all')))return focusIndex();
  if(page==='photos')return venueGallery();
  if(page==='research')return quickSearch();
  const back='<a href="#strategy" aria-label="Все бренды">← <span>Все бренды</span></a>';
  if(Object.hasOwn(figures,page)){
    const navigation=Object.entries(figures).map(([id,label])=>'<a href="'+href(id,k)+'"'+(page===id?' aria-current="page"':'')+'>'+label+'</a>').join('');
    return '<section class="plan-board figure-view"><nav class="brand-switch" aria-label="Показатели">'+back+navigation+'</nav>'+
      (page==='platforms'?platformPyramid():archivedTables())+'</section>';
  }
  if(page==='threads'||!k||k==='all')k='paris';
  if(page==='strategy')page='reels';
  const brand=selectedBrand(k).scene;
  const tabs={reels:'Reels',ads:brand==='paris'?'Реклама':'Meta Ads'};
  if(brand==='paris')tabs.threads='Threads';
  const content=page==='reels'?filmPlan(brand):page==='ads'?campaign(brand):threadPlan();
  return '<section class="plan-board plan-focus"><nav class="brand-switch" aria-label="Бренды">'+back+
    order.map(item=>'<a href="'+href(page==='threads'&&item!=='paris'?'reels':page,item)+'"'+(brand===item?' aria-current="true"':'')+'>'+brands[item].name+'</a>').join('')+
    '</nav><div class="plan-layout'+(page==='ads'?' studio':page==='reels'?' reel-view':'')+'">'+
    (page==='threads'?'<aside><img src="images/concepts/paris.webp" alt=""><div><h2>Café de Paris</h2></div></aside>':'')+
    '<div class="plan-detail"><nav class="plan-tabs" aria-label="Материалы бренда">'+Object.entries(tabs).map(([id,label])=>'<a href="'+href(id,k)+'"'+(page===id?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav><div class="plan-content">'+content+
    '</div></div></div></section>';
}
function isFocusPage(page){
  return Object.hasOwn(figures,page)||['strategy','ads','threads','growth','photos','research'].includes(page)||(page==='reels'&&!Object.hasOwn(reelIdeas,location.hash.split('/')[2]));
}
function wireFocus(board){
  if(board.querySelector('#research-place'))return wireResearch(board);
  if(board.querySelector('.venue-grid')){
    board.onclick=e=>{
      const shot=e.target.closest('[data-shot]');
      if(shot)showVenuePhoto(shot);
    };
    return;
  }
  board.addEventListener('input',event=>{
    if(event.target.id==='thread-input')board.querySelector('#thread-result').innerHTML=draftView(event.target.value);
  });
  board.addEventListener('click',async event=>{
    const mediaButton=event.target.closest('[data-media]');
    if(mediaButton){showAdMedia(mediaButton);return}
    const campaignButton=event.target.closest('[data-campaign]');
    if(campaignButton){
      for(const b of board.querySelectorAll('[data-campaign]'))b.setAttribute('aria-pressed',String(b===campaignButton));
      const key=campaignButton.dataset.campaign;
      history.replaceState(null,'','#ads/paris/'+key);
      board.querySelector('#ad-preview').innerHTML=adExamples(key);
    }
    const copy=event.target.closest('[data-plan-copy]');
    if(!copy)return;
    const source=board.querySelector('#'+copy.dataset.planCopy);
    const original=copy.textContent;
    try{
      await navigator.clipboard.writeText(source.value);
      copy.textContent='Скопировано';
    }catch{
      source.select();
      copy.textContent='Выделено для копирования';
    }
    setTimeout(()=>copy.textContent=original,2000);
  });
}
