'use strict';

// Публичные цены в BYN за порцию. Дата источника — день сверки или сохранения меню.
// Если выход не подтверждён, не подставляем массу из доставки или другого заведения.
const priceDate='2026-12-21';
const priceBooks={
  paris:{name:'Café de Paris',date:'2026-12-13',url:'https://drive.google.com/file/d/1sv-y-ag5VPBO8_298MDqvtREr2Z-0N5z/view?usp=drive_link',label:'Основное меню, PDF'},
  brunch:{name:'Café de Paris',date:'2026-12-13',url:'https://t.me/CafeDeParis_by/891',label:'Меню бранчей в Telegram'},
  milano:{name:'Milano',date:priceDate,url:'https://yandex.by/maps/org/milano/1393492015/menu/',label:'Меню в Яндексе от 3 декабря, цены по сохранённой копии. Вес не указан'},
  michel:{name:'Michel',date:'2026-12-13',url:'https://yandex.by/maps/org/michel/115601659483/menu/',label:'Меню от владельца в Яндексе. Карточка давно не обновлялась'},
  paul:{name:'PAUL',date:'2026-12-16',url:'https://paulbelarus.taplink.ws/',label:'Общее меню сети, PDF по ссылке из профиля. Уточнить цены и наличие по адресам'},
  spag:{name:'Spaghetteria',date:priceDate,url:'https://www.spaghetteria.by/menu',label:'Меню траттории на Нововиленской, 27'},
  vincent:{name:'Vincent',date:priceDate,url:'https://vincent-rest.by/menu',label:'Бранч выходного дня на Комсомольской, 8'},
  manor:{name:'Особняк',date:priceDate,url:'https://osobnyak.relax.by/pricing/',label:'Меню на Relax.by, Мельникайте, 2а'},
  thierry:{name:'Тьерри',date:priceDate,url:'https://thierry.by/vypechka/',label:'Выпечка сети, сохранённая версия страницы'},
  beef:{name:'Beef & Beer',date:priceDate,url:'https://beefandbeer.by/ru/menu-ru/32-third-category/326-вителло-тоннато',label:'Вителло тоннато, сохранённая версия страницы'},
  green:{name:'Грюнвальд',date:priceDate,url:'https://elavash87.wixsite.com/grunvald/menus-5',label:'Завтраки на Карла Маркса, 19'}
};

const dishes={
  vitello:'Вителло тоннато', tiramisu:'Тирамису', eggs:'Бенедикт с рыбой',
  mushroom:'Ризотто с белыми грибами', seafood:'Ризотто с морепродуктами', toast:'Авокадо-тост',
  classic:'Круассан', almond:'Миндальный круассан', cheese:'Сырники'
};
// Цена и выход, г. Один и тот же ориентир для разных заведений хранится один раз.
const menuPrices={
  paris:{mushroom:[46,286],vitello:[39,170],tiramisu:[22,170]},
  brunch:{cheese:[28,null],eggs:[44,null]},
  milano:{cheese:[14,null],coffee:[7,null],tiramisu:[16,null],mushroom:[28,null],seafood:[34,null],vitello:[32,null]},
  michel:{toast:[30,195],vitello:[30,190],tiramisu:[20,220]},
  paul:{mini:[2.9,20],lemon:[9.5,136],coffee:[6.5,null],classic:[4.9,55],almond:[9.9,100],cheese:[15,220]},
  spag:{vitello:[37,200],tiramisu:[18,140],mushroom:[35,300],seafood:[39,360]},
  vincent:{coffee:[8.5,null],toast:[35,330],eggs:[35,350],cheese:[25,280]},
  manor:{mushroom:[30,260]},
  thierry:{classic:[3.2,55],almond:[5.2,120]},
  beef:{vitello:[40,190]},
  green:{classic:[3,70]}
};
const pricePairs={
  paris:[['tiramisu','spag'],['vitello','spag'],['vitello','beef'],['eggs','vincent','brunch']],
  milano:[['mushroom','spag'],['mushroom','manor'],['seafood','spag'],['vitello','spag']],
  michel:[['toast','vincent'],['vitello','spag'],['vitello','beef'],['tiramisu','spag']],
  paul:[['classic','thierry'],['almond','thierry'],['cheese','vincent'],['classic','green']]
};
const priceNotes={
  paris:'За порцию тирамису гость платит больше, но за 100 г цены почти совпадают. У бенедикта разная рыба — лосось у нас и форель у Vincent.',
  milano:'Грибное ризотто стоит меньше, чем в обоих меню. Сначала сверим вес и состав, затем оценим цену ужина на двоих.',
  michel:'Тост стоит меньше за порцию, но больше за 100 г. Перед тестом завтраков сверим вес и покажем состав гостю.',
  paul:'Круассаны у нас и у «Тьерри» весят одинаково. Проверим, как гости оценивают разницу в цене.',
  'paul-international':'Для завтрака сравним сырники с ягодами и ванильным соусом у нас и с грушей у Vincent. Проверим цену с кофе.',
  'paul-marx':'На той же улице «Грюнвальд» предлагает круассан в утреннем меню. Сверим цену и вес на нашей витрине.',
  'paul-avenue':'Для заказа по пути от метро сверим в этой пекарне цену круассана с кофе навынос.',
  'paul-dana':'В Dana Mall сравним миндальную начинку и выход у двух пекарен. Обе цены пока взяты из общих меню.',
  'paul-zamok':'Для перерыва в «Замке» проверим стоимость кофе и круассана вместе у стойки.'
};
const bakeryFocus={'paul-international':2,'paul-marx':3,'paul-avenue':0,'paul-dana':1,'paul-zamok':0};

// Оба значения округляем до копейки перед вычитанием. Процент относительно другого меню.
const byWeight=()=>location.hash.split('/')[2]==='100g';
const money=n=>n==null?'—':(n/100).toFixed(2).replace('.',',');
function priceRows(key,weighted=byWeight()){
  const brand=selectedBrand(key).scene;
  const pairs=pricePairs[brand].slice();
  if(bakeryFocus[key])pairs.unshift(...pairs.splice(bakeryFocus[key],1));
  return pairs.map(([dish,peer,book=brand])=>{
    const [own,weight]=menuPrices[book][dish], [other,grams]=menuPrices[peer][dish];
    const convert=(amount,g)=>weighted?g?Math.round(amount*10000/g):null:Math.round(amount*100);
    const a=convert(own,weight), b=convert(other,grams);
    const delta=a!=null&&b!=null?a-b:null;
    return {dish,book,peer,weight,grams,a,b,delta,percent:delta==null?null:Math.sign(delta)*Math.round(1000*Math.abs(delta)/b)/10};
  });
}
function priceHub(){
  const weighted=byWeight();
  const choice=(value,label)=>'<button type="button" aria-pressed="'+(value===weighted)+'" data-basis="'+(value?'100g':'portion')+'">'+label+'</button>';
  return '<div class="hub price-hub" role="group" aria-label="Как сравнивать цены в BYN"><small>Минск · BYN</small>'+
    choice(false,'За порцию')+choice(true,'За 100 г')+'</div>';
}
function priceDelta(r){
  if(r.delta==null)return '<span class="no-mass">Нет веса</span>';
  const sign=r.delta>0?'+':r.delta<0?'−':'';
  return '<span class="price-diff '+(r.delta>0?'above':r.delta<0?'below':'')+'">'+sign+money(Math.abs(r.delta))+
    ' <small>'+(r.percent===0?(r.delta===0?'0':'≈ 0'):sign+String(Math.abs(r.percent)).replace('.',','))+'%</small></span>';
}
function priceBrief(k){
  const r=priceRows(k)[0], brand=selectedBrand(k);
  const own=brand.scene==='paul'?'Сеть PAUL':'У нас';
  return '<span class="price-name">'+esc(dishes[r.dish])+'</span>'+
    '<span class="duo"><span>'+esc(own)+'</span><b>'+money(r.a)+'</b></span>'+
    '<span class="duo"><span>'+esc(priceBooks[r.peer].name)+'</span><b>'+money(r.b)+'</b></span>'+priceDelta(r);
}
function priceCard(k){
  const bakery=k.startsWith('paul');
  const unit=byWeight()?'100 г':'порцию';
  const cost=(n,g)=>'<td>'+money(n)+'<small>'+(g?g+' г':'нет веса')+'</small></td>';
  const rows=priceRows(k).map(r=>'<tr><th scope="row">'+esc(dishes[r.dish])+
    '<small>'+out(priceBooks[r.peer].url,priceBooks[r.peer].name)+'</small></th>'+
    cost(r.a,r.weight)+cost(r.b,r.grams)+'<td>'+priceDelta(r)+'</td></tr>').join('');
  const label=bakery?'Сеть':'У нас';
  return '<table class="price-table"><caption>BYN за '+unit+(bakery?' · общее меню PAUL':k==='michel'?' · цены требуют сверки':'')+'</caption>'+
    '<thead><tr><th scope="col">Блюдо и конкурент</th><th scope="col">'+label+'</th><th scope="col">У них</th><th scope="col">Разница</th></tr></thead>'+
    '<tbody>'+rows+'</tbody></table>'+
    '<p class="price-note">'+esc(priceNotes[k])+'</p>'+
    '<button type="button" class="price-source" data-jump="price-sources">Источники и даты '+icon('chevron')+'</button>';
}

// Целый заказ всегда считается за порции, независимо от режима таблиц выше.
const basketPlans=[
  ['Ужин на двоих','Два ризотто с белыми грибами и один тирамису. Без напитков. У Café de Paris в составе есть трюфельное масло.',[
    ['milano','mushroom','mushroom','tiramisu'],['spag','mushroom','mushroom','tiramisu'],['paris','mushroom','mushroom','tiramisu']]],
  ['Завтрак с капучино','Сырники и один капучино. Варианты подачи и объёмы отличаются. У Vincent бранч по выходным.',[
    ['milano','cheese','coffee'],['paul','cheese','coffee'],['vincent','cheese','coffee']]],
  ['Бранч на двоих','Бенедикт с рыбой и одна порция сырников, без напитков. У Vincent форель и груша, у Café de Paris лосось и клубничный кули.',[
    ['vincent','eggs','cheese'],['brunch','eggs','cheese']]],
  ['Два авокадо-тоста','Без напитков. У Michel два тоста по 195 г, у Vincent по 330 г. Меню Michel требует сверки.',[
    ['michel','toast','toast'],['vincent','toast','toast']]]
];
const paulPairs={
  'paul-international':['Сырники с ягодами','cheese'],
  'paul-marx':['Классический круассан','classic'],
  'paul-avenue':['Мини-круассан','mini'],
  'paul-dana':['Миндальный круассан','almond'],
  'paul-zamok':['Лимонная тарталетка','lemon']
};
function basketRow([book,...items],label,picked=false){
  const charges=items.map(item=>Math.round(menuPrices[book][item][0]*100));
  const sum=charges.reduce((a,b)=>a+b,0);
  return '<li'+(picked?' class="picked"':'')+'><span>'+out(priceBooks[book].url,label||priceBooks[book].name)+'<small>'+charges.map(money).join(' + ')+'</small></span><b>'+money(sum)+'</b></li>';
}
function basketSection(keys){
  const rows=basketPlans.map(([title,hint,choices])=>
    '<section class="panel-box"><h3>'+esc(title)+'</h3><ul>'+choices.map(c=>basketRow(c)).join('')+'</ul><p>'+esc(hint)+'</p>'+
    (choices[0][0]==='michel'?'<p>Для идеи Michel сравните '+out('https://citymix.by/minsk/article/934','Mon Nom')+' — три позиции за 13 BYN по обзору от 18.07.2026. Сначала сверим вес и состав.</p>':'')+'</section>');
  const bakery=keys?.find(k=>k.startsWith('paul-'));
  const pairs=Object.entries(paulPairs).map(([k,[name,item]])=>
    basketRow(['paul',item,'coffee'],scope(k)[0].short+' · '+name,k===bakery)).join('');
  return '<section class="support baskets" id="baskets" tabindex="-1">'+sectionHeading('Сколько стоит заказ','BYN за весь заказ · расчёт 22.12.2026')+
    '<div class="pair">'+rows.join('')+
    '<section class="panel-box"><h3>PAUL · что взять к капучино</h3><ul>'+pairs+'</ul><p>Пять идей по общему меню сети с капучино 190 мл. Проверить наличие, акции и цену на месте.</p></section>'+
    '<section class="panel-box"><h3>Праздник на 20 гостей</h3><ul>'+
      '<li><span>'+out('https://freshcatering.by/furshet-klassicheskiy-20-25/','Fresh Catering')+'<small>Выезд · 1 200 ÷ 20 = 60 на гостя</small></span><b>1 200</b></li>'+
      '<li><span>'+out('https://troickiy.relax.by/','Троицкий Холл')+'<small>Банкет · от 120 × 20</small></span><b>от 2 400</b></li></ul>'+
      '<p>Разные форматы. В фуршет входят посуда, доставка и сервировка. Официант ещё 100 BYN. Для зала указана базовая ставка без акций. Сверка 21.12.2026.</p>'+
      '<p>Для Café de Paris составить две сметы. Оба тарифа пока неизвестны.</p></section></div>'+
    note('Суммы по меню без скидок. Это примеры заказов, средний чек по кассе может отличаться. Источники и даты ниже.')+'</section>';
}

function priceExtras(keys){
  const entry=([id,b])=>'<li>'+out(b.url,b.name)+'<time datetime="'+b.date+'">'+dateText(b.date)+'</time><p>'+esc(b.label)+'</p></li>';
  const books=Object.entries(priceBooks);
  const ours=id=>order.includes(id)||id==='brunch';
  return basketSection(keys)+'<section class="support" id="price-sources" tabindex="-1">'+
    sectionHeading('Как сравниваем цены','Минск · '+dateText(priceDate))+
    '<p class="pricing-method">Сравниваем опубликованные меню по парам. Разница — наша цена минус цена конкурента. Цены округляем до копейки перед вычитанием. Процент считаем от цены конкурента. Это выборка заведений, среднюю цену по Минску не рассчитываем.</p>'+
    '<p class="pricing-method">Под ценой указан вес всей порции. Если вес неизвестен, в расчёте за 100 г ставим прочерк. Рецепты и гарниры могут отличаться. Перед изменением цены нужно сверить меню в зале и себестоимость.</p>'+
    '<div class="pair price-books">'+[true,false].map(group=>'<section class="panel-box"><h3>'+(group?'Наши меню':'Другие заведения Минска')+'</h3>'+
      '<ul>'+books.filter(([id])=>ours(id)===group).map(entry).join('')+'</ul></section>').join('')+'</div>'+
    note('Указана дата сверки или сохранения источника. У PAUL цены общие для сети. Выбор пекарни меняет приоритет сравнения, местные цены нужно подтвердить отдельно.')+'</section>';
}
