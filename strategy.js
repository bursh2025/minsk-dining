'use strict';
const relaxData={
 paris:['https://cafe-deparis.relax.by/',3.6,164],
 michel:['https://michel.relax.by/',3.6,19],
 milano:['https://milanocafe.relax.by/',3.5,91],
 'paul-international':['https://paul.relax.by/',3.4,176],
 'paul-marx':['https://paul-7.relax.by/',2,2],
 'paul-avenue':['https://paul-4.relax.by/',1.5,13],
 'paul-dana':['https://paul-1.relax.by/',2.3,7],
 'paul-zamok':['https://paul-2.relax.by/',1.3,4]
};
const moreSources={
 'paul-marx':[['Delivio · самовывоз','https://delivio.by/minsk/restaurant/paulmarksa']],
 paris:[['Tripadvisor · 3,9 / 224 отзыва','https://www.tripadvisor.ru/Restaurant_Review-g294448-d5533693-Reviews-Cafe_De_Paris-Minsk_Minsk_Region.html']],
 michel:[['Tripadvisor · 4,1 / 49 отзывов','https://www.tripadvisor.ru/Restaurant_Review-g294448-d17416176-Reviews-Michel_Cafe-Minsk_Minsk_Region.html'],['WHERETOEAT · 2025','https://wheretoeat.by/winners_2025/michel-cafe/']],
 milano:[['Tripadvisor · 4,1 / 159 отзывов','https://www.tripadvisor.ru/Restaurant_Review-g294448-d7808906-Reviews-Milano_Cafe-Minsk_Minsk_Region.html']],
 'paul-international':[['Tripadvisor · 3,6 / 191 отзыв','https://www.tripadvisor.ru/Restaurant_Review-g294448-d12814134-Reviews-Paul-Minsk_Minsk_Region.html'],['Delivio','https://delivio.by/minsk/restaurant/paul']],
 'paul-avenue':[['Restaurant Guru','https://restaurantguru.ru/PAUL-Minsk-3']]
};
const channelPlan=()=>[
 ['Яндекс Карты','У всех восьми адресов есть карточки. Обновить меню, фото входов, ссылки и часы. Начать с трёх устаревших меню. '+out(yNews,'Правила публикаций'),'Сначала'],
 ['Google Карты','По каждой точке проверены адресный поиск и рейтинг. Сверить основную категорию, часы и ссылку на действие. Для Michel и Milano заменить общую главную UHG прямой страницей после проверки. '+out(localGoogle,'Местный поиск Google'),'Сначала'],
 ['Instagram','У четырёх брендов есть профили. Закрепить меню с ценами, маршрут и способ брони. Вести с короткого ролика к одному действию и различать точки PAUL по кодам.','Сначала'],
 ['Relax.by и каталоги','На Relax.by подтверждены восемь адресов. У 4 из 5 PAUL меньше 20 отзывов. На Restaurant Guru сверять контакты, на Zabava.by — цены, на Tripadvisor — английское описание. Покупать размещение только с измеримым переходом.','Сверить'],
 ['Threads','Подтверждены три профиля. Проверить, приводят ли ответы про меню, часы и свободные места к запросам гостей. Оценивать обращения, не складывая подписчиков с Instagram.','Без закупки'],
 ['YouTube и короткие видео','У Café de Paris найден канал, у Milano и PAUL есть внешние обзоры. Проверить короткие ролики о блюде и входе, используя исходный материал Instagram. Владение остальными каналами YouTube и профилями TikTok не подтверждено.','Проверить'],
 ['Telegram и городские медиа','У Café de Paris есть канал и бот брони. У Michel сначала проверить расписание в архивном канале. У других брендов свои каналы не подтверждены. Для туристов сверить редакционные подборки, затем пробовать один местный канал с отдельным кодом.','Выборочно'],
 ['2ГИС и доставка','Карточки 2ГИС не подтверждены. Не считать это отсутствием. У трёх уличных PAUL в Яндексе есть меню доставки. Проверить отдельно условия самовывоза, зону и цену в зале.','Уточнить']
];
function newsTest(){
  return '<p>По '+out(yNews,'справке Яндекса')+' публикации не поднимают карточку в поиске. Они помогают объяснить выбор уже заинтересованному гостю. У пяти PAUL видна одинаковая новость о витрине от 17 декабря.</p>'+
    item('Эксперимент на четыре недели','После исправления меню две недели наблюдать обычные будни и выходные. Затем на две недели заменить общий пост у одной точки локальным с отдельным кодом. Соседнюю точку оставить для сравнения. Отметить праздники и смены цен.')+
    item('Решение','Сравнить чеки с кодом и изменение утренних чеков с обычной динамикой второй точки. Повторить с обменом ролями. Количество постов не использовать как показатель успеха.');
}
const demand=[
 ['рестораны минска',1560],['кафе минск',1116],['где поесть в минске',985],['завтраки минск',366],['где поесть в минске вкусно и недорого',366],['рестораны минска с живой музыкой',90]
];
function queryRow(i){
  const [q,results]=discovery[i];
  const hits=[...new Set(results.map(([,b])=>b).filter(Boolean))].map(brandName);
  return fold(esc(q),results.map(([url,b],n)=>'<p>'+(n+1)+'. '+out(url,new URL(url).hostname.replace(/^www\./,''))+(b?' · '+brandName(b):'')+'</p>').join(''),hits.join(', ')||'Нет в выборке');
}
const aiTest=[
 ['Французский ужин вдвоём','Martinique Brasserie, Chez Céline, Le Gosse','https://wheretoeat.by/winners_2025/le-gosse/'],
 ['Завтрак на Карла Маркса','NewsCafe, Coffee Embassy, Грюнвальд','https://embassy.by/nashi-kafe'],
 ['Паста или ризотто возле Володарского','Milano, Café de Paris, Amo','https://yandex.by/maps/org/milano/1393492015/'],
 ['Завтрак на Интернациональной','Zavtraki, PAUL, Зерно','https://belatravel.by/gde-vkusno-pozavtrakat-v-minske/'],
 ['Круассаны на Карла Маркса','PAUL, Тьерри, Грюнвальд','https://yandex.by/maps/org/paul/210637050046/reviews/?page=2'],
 ['Пекарня у метро «Площадь Якуба Коласа»','Пекарная лавка, Каравай, Brio','https://yandex.by/maps/org/pekarnaya_lavka/65818803233/'],
 ['Кофе с выпечкой в Dana Mall','Pâte, Тьерри, HOTFIX','https://hotfix-danamall.relax.by/'],
 ['Кофе с десертом в ТЦ «Замок»','Coffee Embassy, Lavazza Coffee, PAUL','https://restaurantguru.ru/Paul-Minsk-5']
];
const topical=[
 ['Ужин и торжества','Café de Paris · начать с бранчей и ужина. Проверить отдельные запросы про банкет, день рождения и французскую кухню.'],
 ['Завтрак перед работой','Michel · сначала часы, состав, цены и фото своего входа. На той же улице гости видят другие кафе.'],
 ['Паста и ланч','Milano · закрепить запросы с Володарского. Проверить равиоли и римскую пиццу без адреса, затем террасу в сезон.'],
 ['Маршрут и кофе с собой','PAUL · на Маркса уже встречаются круассаны. В двух ТЦ и у метро проверить связку «блюдо + ориентир» после обновления меню.']
];
function reachScreen(target){
  const places=Object.entries(audits).filter(([id])=>!target||id.split('-')[0]===target);
  const local=places.map(([id,a])=>item('<a href="#audit/'+id+'">'+esc(branchName(entries(reports[baseline]).find(p=>p.slug===id)))+' →</a>',a.local.join(' · '))).join('');
  const indices=target?[...new Set(places.flatMap(([,a])=>a.queries))]:discovery.map((_,i)=>i);
  return '<div class="focusBox"><div><small>Проверка 22 запросов · Минск</small><h2>По названию нашлись все четыре бренда</h2><p>Без названия бренда упоминания есть в 6 из 18 выборок. В 12 не встретился ни один из четырёх брендов. Это повод проверить видимость, не оценка потерянных гостей.</p></div></div>'+
    fold('Где теряем гостей без сайта',siteLoss())+
    '<div class="pair">'+panel('Где искать рост',topical.map(([name,desc])=>fold(name,desc)).join(''))+
    panel('Ориентиры спроса',demand.map(([name,n])=>'<div class="barRow"><span>'+name+'</span><b>'+count(n)+'</b><i style="width:'+100*n/1560+'%"></i></div>').join('')+
    '<p class="hint">'+out('https://domain.goserp.ru/brovar-by/','GO SERP · Букварикс')+' · август 2026. Частоты фраз о Минске без фильтра по жителям города. Не суммировать. '+out(wordstat,'Вордстат')+' требует входа. Частоты по региону Минск не получены.</p>')+'</div>'+
    panel('Поисковые запросы',brandFilter('reach',target)+
      fold('Проверенные фразы',indices.map(queryRow).join(''),String(indices.length))+
      fold('Гипотезы по адресам',local,String(places.length*4))+
      fold('Методика и ограничения','По каждой фразе взяты первые пять результатов поискового инструмента ChatGPT. Отмечены упоминания в доступном тексте по теме запроса. Повторяющиеся домены оставлены. Ссылки в общей навигации не учитывались. Google и Яндекс запросили проверку доступа. Персональные позиции по Минску неизвестны. В Вордстате стоит проверять регион Минск и запросы туристов раздельно, сравнивая одинаковые месяцы.')+
      '<button class="jump" id="queryExport">Скачать запросы CSV ↓</button>','Нажмите на фразу, чтобы увидеть пять проверенных источников. Фильтр меняет список ниже.')+
    panel('Рекомендации ИИ',item('Что проверили','В отдельном сеансе модели с веб-поиском задали восемь вопросов без названий брендов. В четырёх ответах из восьми есть хотя бы одно наше заведение. В трёх упомянут PAUL, в одном — сразу Milano и Café de Paris. Michel не встретился.')+
      fold('Вопросы и ответы',aiTest.map(([q,answer,url])=>item(esc(q),esc(answer)+' · '+out(url,'Пример источника'))).join(''),'8 вопросов')+
      fold('Что видно в Google','В присланных снимках по французскому ресторану Café de Paris есть и в блоке мест, и в ответе ИИ. По вопросу о еде в центре в видимом ответе названы Лаўка, Место про еду и Грюнвальд. У снимков нет подтверждённой даты. Это отдельные примеры, не текущие позиции.')+
      fold('Что даст AEO и GEO',item('До запуска','Дать одинаковые ответы о меню, цене, адресе, входе и брони в картах, профилях и каталогах. Так проще проверить, правильно ли ИИ рекомендует место.')+
        item('После запуска','Опубликовать доступную поиску страницу по каждому адресу, текстовое меню и ответы о завтраках, ценах и брони. Проверить индексацию и разметку Restaurant. Упоминание не гарантировано.')+
        item('Как измерять','Раз в месяц повторять вопросы с одинаковым языком и городом. Разделять упоминание, верный адрес, ссылку на свой сайт и состоявшийся визит. Для Google AI, Gemini, ChatGPT, Алисы и Perplexity вести отдельные результаты. Пока сравнительного замера этих сервисов нет.')+
        sources([['Google','https://developers.google.com/search/docs/fundamentals/ai-optimization-guide'],['Алиса','https://www.yandex.ru/support/search/ru/alice'],['ChatGPT','https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt']])),'Один тест с тремя рекомендациями на вопрос. Результат может меняться.');
}
function exportSearch(target){
  const rows=[['Дата','Бренд или адрес','Запрос','Проверка','Упоминания','Вордстат · Минск','Ссылки']];
  const seen=new Set();
  for(const [id,p] of Object.entries(audits)){
    if(target&&id.split('-')[0]!==target)continue;
    for(const q of p.local)rows.push([startDate,id,q,'Гипотеза','','','']);
    for(const i of p.queries)seen.add(i);
  }
  discovery.forEach(([q,r],i)=>{
    if(!target||seen.has(i))rows.push([startDate,target||'Минск',q,'Открытый веб',[...new Set(r.filter(x=>x[1]).map(x=>brandName(x[1])))].join(', ')||'Нет в выборке','',r.map(x=>x[0]).join(' ')]);
  });
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',rows.map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='minsk-search-'+(target||'all')+'-'+startDate+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
