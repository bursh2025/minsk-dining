'use strict';

// Планы по брифу группы от 22.12.2026. Числа описывают цели и параметры тестов.
const brandPlans = {
  paris: {
    title:'Репутация и события', lead:'Зал и меню в поиске, подарки и банкеты к праздникам.',
    actions:[
      ['Поддержать репутацию','Раз в неделю разбирать отзывы в Google, Яндексе и Relax.by. Выбрать повторяющееся замечание, договориться с залом или кухней об исправлении и проверить его на следующей неделе.'],
      ['Показать зал и блюда','Сверить подачу, вес и цену фирменных блюд. В Reels провести зрителя от входа к столику. В Threads отвечать от имени ресторана, когда человек сам ищет место.'],
      ['Развести три запроса','Отдельные объявления и страницы для подарочного сертификата, банкета в зале и выездного кейтеринга. По каждому направлению считать оплаты отдельно.']
    ],
    film:'От люстры до тарелки',
    mood:'Один плавный проход под инструментальную музыку. В центре внимания зал, свет и подача. Скетчи и реплики сотрудников здесь не нужны.',
    shots:['В бокале отражается люстра. Камера поднимается и открывает зал.','На сильную долю музыка становится громче. Скользим мимо сервированных столиков к окну.','В кадре появляется тарелка. Завершаем общим планом стола и подписью «Café de Paris · Карла Маркса, 8».'],
    refs:['DgpHCGmglq6']
  },
  milano: {
    title:'Романтический ужин', lead:'Музыка Radio Milano, паста и рекомендации гостей.',
    actions:[
      ['Дать услышать вечер','Снять повара в ритме Radio Milano. Последний кадр — столик на двоих в тёплом свете. Из Instagram вести в вечернее меню и к брони.'],
      ['Помочь выбрать столик','На картах и в Relax.by сверить вечерние фото, цены пасты и ссылку на бронь. Поместить рядом фото зала и блюда, чтобы паре было легко решить, куда пойти.'],
      ['Получить рекомендацию','После ужина предложить поделиться треком или роликом с тем, кого гость пригласил бы в следующий раз. При бронировании уточнять, кто посоветовал Milano.']
    ],
    film:'Кухня играет Radio Milano',
    mood:'Первый звук — щелчок ручки радио. На долю секунды звук исчезает, а вместо пластинки крутится паста на вилке. Монтаж под трек, разрешённый для рекламы.',
    shots:['Крупный план проигрывателя. Резкая склейка по кругу на вилку шефа.','Шипение сковороды, поворот запястья, пар. Каждое движение попадает в такт Radio Milano.','Тарелка скользит в тёплый свет между двумя приборами. Титр «Кого пригласите на ужин?» и переход к брони.'],
    refs:['DfHEkavAW0S','DfDcsAqhiz3','DgaCc36Ixtw']
  },
  michel: {
    title:'Собери свой завтрак', lead:'Три мини-блюда и повар, который задаёт ритм.',
    actions:[
      ['Проверить конструктор','Идея для завтраков и обедов — гость выбирает три мини-блюда. Сначала кухне нужно согласовать граммовку, себестоимость, цену и время сборки. 10 руб. за блюдо пока только гипотеза.'],
      ['Начать с выбора','Снять руки повара над тремя тарелками. Предложить зрителю выбрать третий вкус и собрать самую интересную комбинацию в следующем ролике.'],
      ['Проверить спрос','До согласования тестировать интерес к идее без цены и обещания заказа. После запуска сравнить утренние чеки по одинаковым будням и отдельно продажи наборов в обед.']
    ],
    film:'Третью тарелку выбираешь ты',
    mood:'Проверить два первых кадра на одном монтаже. Второй вариант — «Сладкое или солёное? А если оба?» В день съёмки выбрать растущий звук Reels с правами на коммерческое использование.',
    shots:['Повар ловит пустую тарелку в кадре. Надпись «Что поставим третьим?»','Вид сверху. На каждый удар бита шеф ставит по одному мини-блюду. Третье место остаётся пустым.','Рука зависает между двумя вариантами. «Какой соберём завтра?» Кадр замыкается на первой тарелке.'],
    refs:['Dej3bZRBfCz','Dev1NbUPQUJ']
  },
  paul: {
    title:'Один пекарь на весь Минск', lead:'Узнаваемый герой в пяти пекарнях. В кадре реальная выпечка.',
    actions:[
      ['Закрепить образ PAUL','Один кудрявый ИИ-пекарь, белая куртка, тёмный фартук и знакомый жест. Для Reels, обложек и Threads использовать один утверждённый портрет. Соцсети общие для всех точек.'],
      ['Проверить продукт','До съёмки проверить партию в каждой пекарне. Сверить цвет корочки, слои, начинку и подачу с тем, что гость получает сегодня. Финальный крупный план снять с настоящего изделия.'],
      ['Проверить узнаваемость','Показать начало ролика без логотипа и спросить, какую пекарню узнали. Повторить опрос после серии. Чеки сверять по каждому адресу отдельно.']
    ],
    film:'Кудри и круассан',
    mood:'Фирменный жест — пекарь чуть приподнимает одну бровь. Изгиб круассана в следующем кадре повторяет форму его кудрей.',
    shots:['Ультракрупный план завитка. Пекарь замечает камеру и чуть приподнимает бровь.','Склейка по форме на изгиб выпечки. В кадре появляется деталь конкретной пекарни.','Вставить настоящее видео разлома круассана со звуком корочки. Добавить в монтаже PAUL и один адрес.'],
    refs:[]
  }
};

const paidSearch = {
  gift:['Сертификаты','подарочный сертификат в ресторан Минск','Подарочный сертификат в Café de Paris','Подарите ужин в центре Минска. Уточните условия и оформление сертификата.','Сертификат в Café de Paris','Подарите ужин в Минске','Узнайте, как оформить подарок и передать его получателю.','Условия сертификата → Оформить подарок → Оплата сертификата'],
  hall:['Банкеты','ресторан для банкета Минск','Банкет в Café de Paris в центре Минска','Посмотрите зал и меню. Укажите дату и число гостей, чтобы обсудить рассадку.','Банкет в центре Минска','Зал и меню Café de Paris','Планируете праздник? Посмотрите интерьер и уточните свободную дату.','Зал и рассадка → Уточнить дату → Оплаченный банкет'],
  catering:['Кейтеринг','выездной кейтеринг Минск','Выездной кейтеринг Café de Paris в Минске','Обсудим подачу для вашего события. Сообщите место, дату и число гостей.','Кейтеринг в Минске','Café de Paris на выезде','Расскажите о площадке и количестве гостей, чтобы запросить расчёт меню.','Выездное меню → Запросить расчёт → Оплаченный выезд']
};

// Материалы для согласования. До нажатия кнопки загружается только постер.
const adMedia = {
  gift:['Вечер в подарок','Сертификат в конверте с бордовой лентой','Конверт открывается, появляется приглашение на ужин. Официант подаёт блюдо.','Светлый конверт — образ для рекламы. Реальная упаковка отличается.'],
  hall:['Все за одним столом','Праздничная сервировка с розами у окон','Вечерний стол, подача блюда и зал на Карла Маркса, 8.','Сервировка для съёмки предложена как пример.'],
  catering:['Праздник у вас','Официант несёт поднос с канапе','Подача блюда сменяется крупными планами закусок на фуршете.','Состав фуршета нужно согласовать с кухней.'],
  milano:['Столик на двоих','Ужин у окна с пастой и равиоли','Пластинка Radio Milano, шеф у плиты, вилка поднимает пасту. Финал за столиком на двоих.'],
  michel:['Завтрак мечты','Три тарелки на залитом солнцем столе','Шеф предлагает собрать завтрак из трёх вкусов. Тост и чизкейк уже на столе. Третье блюдо выбирает зритель.','Идея конструктора на обсуждении. Цены и состав не утверждены.'],
  paul:['Bonjour, Minsk!','Кудрявый пекарь протягивает круассан','Пекарь PAUL протягивает круассан и разламывает его. Слышен хруст корочки. Пекарь улыбается и шепчет «Bonjour, Minsk!»','Ролик для пяти пекарен создан в Muse Video 2.']
};
function mediaFiles(id){
  const base='images/ads/'+id;
  return {image:base+'.jpg',film:base+'.mp4',cover:base+'-cover.jpg'};
}
function parisCampaign(){
  const key=location.hash.split('/')[2];
  return Object.hasOwn(paidSearch,key)?key:'gift';
}
function mediaPair(id){
  const files=mediaFiles(id),[title,alt,,note]=adMedia[id];
  function tile(isFilm){
    const type=isFilm?'film':'image',src=isFilm?files.cover:files.image;
    const label=isFilm?'Ролик · 10 с':'Лента · 4:5';
    return '<div class="ad-item"><button type="button" class="ad-open" data-media="'+id+'" data-kind="'+type+'" aria-haspopup="dialog" aria-label="'+
      (isFilm?'Смотреть со звуком':'Увеличить изображение')+' · '+title+'"><img alt="'+(isFilm?'':alt)+'" src="'+src+'" width="'+(isFilm?540:1080)+'" height="'+(isFilm?960:1350)+'">'+
      (isFilm?'<span class="ad-play" aria-hidden="true"></span>':'')+'</button>'+
      '<a download href="'+files[type]+'" aria-label="Скачать '+(isFilm?'ролик MP4':'изображение JPG')+' · '+title+'">'+label+' <span aria-hidden="true">↓</span></a></div>';
  }
  return '<section class="ad-media" aria-label="Материалы для рекламы"><div class="ad-files">'+tile(false)+tile(true)+'</div>'+
    '<p class="plan-note">Макеты с ИИ-изображениями. '+(note||'Музыка написана для этого ролика.')+'</p></section>';
}
function showAdMedia(button){
  const id=button.dataset.media;
  if(!Object.hasOwn(adMedia,id))return;
  const film=button.dataset.kind==='film', files=mediaFiles(id), [title,alt,transcript]=adMedia[id];
  const box=document.createElement('dialog');
  box.className='ad-viewer '+(film?'movie-viewer':'picture-viewer');
  box.setAttribute('aria-label',title);
  box.innerHTML='<header><b>'+title+'</b><button type="button" aria-label="Закрыть" autofocus>×</button></header>'+
    (film?'<video playsinline controls preload="metadata" aria-label="'+transcript+'" poster="'+files.cover+'" src="'+files.film+'"></video>':
      '<img src="'+files.image+'" alt="'+alt+'">')+
    '<a download href="'+(film?files.film:files.image)+'">Скачать '+(film?'MP4 · 9:16':'JPG · 4:5')+' ↓</a>';
  const video=box.querySelector('video');
  const close=()=>box.close();
  box.querySelector('button').addEventListener('click',close);
  box.addEventListener('click',event=>{if(event.target===box)close()});
  box.addEventListener('close',()=>{
    window.removeEventListener('hashchange',close);
    if(video){video.pause();video.removeAttribute('src');video.load()}
    box.remove();
    if(button.isConnected)button.focus({preventScroll:true});
  },{once:true});
  window.addEventListener('hashchange',close);
  document.body.append(box);
  box.showModal();
  if(video){
    video.addEventListener('error',()=>{
      if(!box.open)return;
      const message=document.createElement('p');
      message.textContent='Не удалось открыть ролик. Скачайте MP4 по ссылке ниже.';
      video.replaceWith(message);
    },{once:true});
    video.play().catch(()=>{}); // Native controls stay available if playback requires another tap.
  }
}
function clipLink(brand){
  const id=brand==='paris'?'gift':brand;
  return '<div class="clip-link"><button type="button" data-media="'+id+'" data-kind="film" aria-haspopup="dialog"><img width="52" height="74" alt="" src="'+mediaFiles(id).cover+'">'+
    '<span>Смотреть ролик · 10 с<strong>'+adMedia[id][0]+'</strong></span><i class="ad-play" aria-hidden="true"></i></button>'+
    '<a href="#ads/'+brand+'">'+(brand==='paris'?'Все три ролика и фото':'Фото и ролик для рекламы')+' →</a></div>';
}
function adExamples(key='gift'){
  const [,query,ya,yaText,g1,g2,gText,flow]=paidSearch[key];
  const ad=(platform,title,body)=>'<section class="ad-mock"><small>'+platform+' · Реклама</small><h4>'+title+'</h4><p>'+body+'</p></section>';
  return mediaPair(key)+'<div class="ad-notes"><p class="search-term">Запрос «'+query+'»</p><div class="ad-pair">'+ad('Яндекс Директ',ya,yaText)+ad('Google Ads',g1+' | '+g2,gText)+'</div><p class="ad-flow">'+flow+'</p></div>';
}
function campaign(brand){
  const selected=parisCampaign();
  if(brand==='paris')return '<h3>Café de Paris</h3>'+
    '<div class="plan-tabs">'+Object.entries(paidSearch).map(([id,[label]])=>'<button type="button" aria-pressed="'+(id===selected)+'" data-campaign="'+id+'">'+label+'</button>').join('')+'</div>'+
    '<div id="ad-preview" class="ad-campaign" aria-live="polite">'+adExamples(selected)+'</div><details class="ad-season"><summary>Когда запускать рекламу</summary><p class="plan-note">Сезонные кампании усиливать за 14 дней до события. Для 31 декабря стартовое окно открылось 17.12.2026. Следующие даты — 31.01.2027 к 14 февраля и 22.02.2027 к 8 марта. Перед запуском сверить наличие мест и условия сертификатов.</p></details>';
  if(brand==='paul')return '<h3>PAUL · Meta Ads</h3><div class="ad-campaign">'+mediaPair('paul')+
    '<div class="ad-notes"><h4>Один пекарь на весь Минск</h4><p>Пекарь протягивает круассан, разламывает его и шепчет «Bonjour, Minsk!» Хруст корочки и приветствие можно повторять в каждом выпуске.</p>'+
    '<div class="ad-pair"><section><h4>Кому показать</h4>Для теста — совершеннолетним жителям Минска вблизи пяти пекарен. Ролик общий, адрес для маршрута зависит от точки.</section>'+
    '<section><h4>Что проверить</h4>Показать первый кадр без логотипа. Спросить, какую пекарню узнали. Повторить после серии роликов.</section></div>'+
    '<p class="ad-flow">Включите звук. Узнали этот хруст? Найдите свой PAUL в Минске.</p><p class="plan-note">Перед размещением сверить выпечку с витриной. Чеки сравнивать отдельно по каждому адресу.</p></div></div>';
  const milano=brand==='milano';
  return '<h3>'+brands[brand].name+' · Meta Ads</h3><div class="ad-campaign">'+mediaPair(brand)+'<div class="ad-notes"><h4>'+adMedia[brand][0]+'</h4><p>Гипотеза для Instagram Reels и Stories. Сравнить две группы с равным бюджетом. Для первого теста использовать один и тот же ролик.</p><div class="ad-pair">'+
    (milano?'<section><h4>Новые гости</h4>Минск, 25–45 лет, все гендеры. В будни после 16 часов показать повара под Radio Milano. Исключить недавние взаимодействия с аккаунтом.</section><section><h4>Уже знакомы с Milano</h4>Минск, 25–45 лет. За последние 30 дней смотрели хотя бы половину ролика или взаимодействовали с Instagram ресторана. В финале ролика — столик на двоих и вечернее меню.</section>':
    '<section><h4>Новые гости</h4>Минск, 20–40 лет, все гендеры. Утром и перед обедом показать сборку завтрака. Исключить недавние взаимодействия с Instagram кафе.</section><section><h4>Уже знакомы с Michel</h4>Минск, 20–40 лет. Взаимодействовали с Instagram кафе за последние 30 дней. В финале того же ролика предложить выбрать третий вкус в комментариях.</section>')+
    '</div><p class="ad-flow">'+(milano?'«Паста, Radio Milano и столик на двоих. С кем проведёте вечер?» → Меню → Бронь':'«Тост и чизкейк уже на столе. А что добавите третьим?» → Обсуждение идеи')+
    '</p><p class="plan-note">'+(milano?'Сравнить стоимость состоявшейся брони на двоих по отметкам администратора. Отдельно записать рекомендации друзей.':'До согласования считать ответы с конкретным выбором. После запуска сравнивать оплаченные наборы и утренние чеки.')+' Параметры аудитории и доступность размещения проверить в рекламном кабинете.</p></div></div>';
}

const bakeryDetails={
  'paul-international':'За стеклом виден рисунок ратуши на открытке. Фокус переходит с неё на поднос.',
  'paul-marx':'Из бумажного пакета выглядывает закладка с нарисованным круассаном.',
  'paul-avenue':'У края кадра на стол ложатся наушники бегущего на работу гостя.',
  'paul-dana':'Перед стаканчиком кофе проходит бумажная ручка сумки с покупками.',
  'paul-zamok':'На листе бумаги у чашки нарисована башня замка. Тень от неё движется по столу.'
};
function bakerPrompt(k){
  const key=k==='paul'?'paul-international':k;
  const place=scope(key)[0];
  return 'Вертикальный фотореалистичный ролик 9:16, 8 секунд. Утренний Минск, пекарня PAUL, '+place.address+'. Используй прикреплённые кадры пекаря, интерьера этой точки и круассана как строгие референсы. Один и тот же взрослый пекарь с тёмными кудрями, в белой куртке и тёмном фартуке. Сохрани его лицо, причёску и костюм во всех планах. Мягкое боковое солнце, натуральный цвет теста, малая глубина резкости.\n\n0–2 с. Макро тёмного завитка. Пекарь чуть наклоняет голову, ловит взгляд камеры и едва заметно поднимает бровь.\n2–5 с. Точная склейка по дуге с завитка на хрустящий край круассана. Никакого превращения. '+bakeryDetails[key]+'\n5–8 с. Две чистые руки разламывают круассан, видны настоящие слои, крошки падают на бумагу. Камера останавливается, верхняя треть свободна под титр.\n\nТихий шум кофейни, шорох бумаги и сухой хруст в такт. Без речи, надписей, логотипов, случайных лиц, лишних пальцев и скачков света. Не меняй форму и размер изделия.';
}
function filmPlan(brand,k){
  const data=brandPlans[brand];
  const refs=data.refs.map((id,i)=>out('https://www.instagram.com/p/'+id+'/','Instagram · '+(i+1))).join('');
  return clipLink(brand)+'<h3>'+data.film+'</h3><p>'+data.mood+'</p><ol class="steps shots">'+data.shots.map((shot,i)=>'<li><b>'+['0–2 с','2–5 с','5–8 с'][i]+'</b>'+shot+'</li>').join('')+'</ol>'+
    (refs?'<div class="ref-links"><span>Ваши референсы</span>'+refs+'</div>':
    '<div class="prompt-head"><b>Промпт для Seedance или Veo</b><button type="button" class="plan-cta" data-plan-copy="video-script">Копировать</button></div>'+
    '<p class="plan-note">Приложите утверждённые фото героя, пекарни и выпечки. '+(k==='paul'?'Пример для Интернациональной, 21. Выберите другую точку для смены кадра.':'')+'</p>'+
    '<details class="full-prompt"><summary>Показать промпт</summary><p id="video-script">'+esc(bakerPrompt(k))+'</p></details>');
}
function draftView(input){
  const draft=parisThreads.draft(input);
  if(draft.skip)return '<p class="plan-note">Пропускаем. '+draft.skip+'</p>';
  return '<div class="thread-photos">'+draft.photos.map(x=>'<a target="_blank" rel="noopener" href="'+x.url+'"><img src="'+x.url+'" alt="'+x.alt+'"></a>').join('')+'</div><label>Ответ от ресторана<textarea id="thread-copy" maxlength="500" rows="5">'+esc(draft.text)+'</textarea></label>'+
    '<button type="button" class="plan-cta" data-plan-copy="thread-copy">Копировать ответ</button>';
}
function threadPlan(){
  return '<h3>Где поесть в Минске?</h3><p>Проверьте, как помощник выберет ответ. Пример работает локально. Публикация в Threads отключена.</p>'+
    '<label>Текст поста<textarea id="thread-input" maxlength="1200" rows="2">'+esc(parisThreads.sample)+'</textarea></label>'+
    '<div id="thread-result" aria-live="polite">'+draftView(parisThreads.sample)+'</div><p class="plan-note">Перед ответом сверить запрос, актуальность фотографий и подачу. Фото из материалов ресторана.</p>';
}
function monthPlan(brand,k){
  const {goal,unit,measure}=playbook[k];
  return '<ol class="steps">'+brandPlans[brand].actions.map(([title,text])=>'<li><b>'+title+'</b>'+text+'</li>').join('')+'</ol>'+
    '<div class="month-target"><small>Цель на 22.12.2026–21.01.2027</small><strong>'+esc(goal)+' '+esc(unit)+'</strong>'+esc(brand==='michel'?'Сравниваем утро до 12 часов.':measure)+'</div>'+
    '<p class="plan-note">Рабочая цель группы от 21.12.2026. Сравнение с предыдущими четырьмя неделями по тем же дням и часам, без праздников.</p>';
}
function focusIndex(){
  return '<section class="plan-board overview-plan"><h2>Что приведёт гостей</h2><div class="brand-path">'+order.map(key=>{
    const data=brandPlans[key];
    return '<a class="brand-stop" href="#strategy/'+key+'"><span class="stop-image"><img alt="" src="images/concepts/'+key+'.webp"></span><span class="stop-body"><strong>'+brands[key].name+'</strong><b>'+data.title+'</b><span>'+data.lead+'</span></span><i aria-hidden="true">→</i></a>';
  }).join('')+'</div><div class="plan-foot"><a href="#reels">'+icon('ui-film')+'Сценарии Reels</a><a href="#ads/paris">Реклама</a><a href="#threads/paris">Threads</a></div>'+
    '<details class="plan-archive"><summary>Данные и архив</summary><div><a href="#platforms">Площадки</a><a href="#reviews/all">Отзывы</a><a href="#media/all">Подписчики</a><a href="#reels/all/minsk">Прежние идеи</a></div><p>Приоритеты по брифу группы от 22.12.2026. Иллюстрации концептуальные. Результаты кампаний ещё не измерены.</p></details></section>';
}
function focusPage(page,k){
  if(page==='strategy'&&(!k||k==='all'))return focusIndex();
  if(page==='threads'||!k||k==='all')k='paris';
  const brand=selectedBrand(k).scene;
  const data=brandPlans[brand];
  const tabs={strategy:'Акцент',reels:brand==='paul'?'Reels и промпт':'Reels'};
  tabs.ads=brand==='paris'?'Реклама':'Meta Ads';
  if(brand==='paris')tabs.threads='Threads';
  const content=page==='reels'?filmPlan(brand,k):page==='ads'?campaign(brand):page==='threads'?threadPlan():monthPlan(brand,k);
  return '<section class="plan-board plan-focus"><div class="brand-switch"><a href="#strategy" aria-label="Все бренды">← <span>Все бренды</span></a>'+
    order.map(item=>'<a href="'+href(page==='threads'?'strategy':page,item)+'"'+(brand===item?' aria-current="true"':'')+'>'+brands[item].name+'</a>').join('')+
    '</div><div class="plan-layout'+(page==='ads'?' studio':'')+'"><aside><img src="images/concepts/'+brand+'.webp" alt=""><div><h2>'+brands[brand].name+'</h2><p>'+data.title+'</p>'+
    (brand==='paul'?picker(k):'')+'</div></aside><div class="plan-detail"><nav class="plan-tabs" aria-label="Материалы бренда">'+Object.entries(tabs).map(([id,label])=>'<a href="'+href(id,k)+'"'+(page===id?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav><div class="plan-content">'+content+
    '</div></div></div></section>';
}
function isFocusPage(page){
  return ['strategy','ads','threads'].includes(page)||(page==='reels'&&!Object.hasOwn(reelIdeas,location.hash.split('/')[2]));
}
function wireFocus(board){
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
      await navigator.clipboard.writeText(source.value??source.textContent);
      copy.textContent='Скопировано';
    }catch{
      if(source.select)source.select();
      else{
        source.closest('details').open=true;
        const range=document.createRange();
        range.selectNodeContents(source);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
      }
      copy.textContent='Выделено для копирования';
    }
    setTimeout(()=>copy.textContent=original,2000);
  });
}
