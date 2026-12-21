// PAUL's restaurant pages can show a network-wide count. Only the contacts
// directory binds each counter to both the branch address and its own link.
const cafes = [
  ['1321672131', 'cafe-deparis', /caf[eé] de paris/i, /(?:к\.|карла)\s*маркса,?\s*8(?![\dа-я/])/i],
  ['115601659483', 'michel', /\bmichel\b/i, /(?:к\.|карла)\s*маркса,?\s*9(?![\dа-я/])/i],
  ['1393492015', 'milanocafe', /\bmilano\b/i, /володарского,?\s*19(?![\dа-я/])/i]
];
const branches = [
  ['106379170969', 'paul', /интернациональная,?\s*21(?![\dа-я/])/i],
  ['210637050046', 'paul-7', /(?:к\.|карла)\s*маркса,?\s*17(?![\dа-я/])/i],
  ['210720313594', 'paul-4', /независимости,?\s*48(?![\dа-я/])/i],
  ['192106098226', 'paul-1', /петра мстиславца,?\s*11(?![\dа-я/])/i],
  ['174417984424', 'paul-2', /победителей,?\s*65(?![\dа-я/])/i]
];
const directory = 'https://paul-7.relax.by/contacts/minsk/';
const compact = text => text.replace(/\s+/g,' ').trim();

function uniqueCount(text) {
  const counts = [...text.matchAll(/(?:^|\s)([1-9]\d{0,2}(?: \d{3})+|\d+)\s+отзыв(?:а|ов)?(?=$|\s|[.,)])/gi)]
    .map(m => Number(m[1].replaceAll(' ','')));
  if(new Set(counts).size===1 && Number.isSafeInteger(counts[0]))return counts[0];
}

export function cafeReviews(host,body) {
  const place=cafes.find(([,key])=>host===key+'.relax.by');
  if(!place)return;
  const [,,name,address]=place;
  // Only inspect the venue header, never recommendations of other venues.
  const head=compact(body).split(/Бронировать|Телефоны|В избранное|Фотогалерея|Вы владелец|Похожие заведения/i)[0].slice(0,600);
  if(name.test(head)&&/Минск,/.test(head)&&address.test(head))return uniqueCount(head.replace(address,' '));
}

export function paulReviews(rows) {
  const values={};
  for(const [id,key,address] of branches){
    const matches=rows.filter(({text})=>{
      const line=compact(text);
      return /(?:^|[^a-z])paul\b/i.test(line)&&address.test(line)&&branches.filter(([,,a])=>a.test(line)).length===1;
    });
    if(matches.length!==1)continue;
    const labels=matches[0].links.filter(a=>/^\s*[\d\s]+\s+отзыв(?:а|ов)?\s*$/i.test(a.label));
    if(labels.length!==1||labels[0].host!==key+'.relax.by')continue;
    const count=uniqueCount(compact(labels[0].label));
    if(count!=null)values[id]=count;
  }
  return values;
}

export async function collectRelax(page,day){
  const pending=id=>day[id]?.relax==null;
  const save=(id,n)=>{
    if(n!=null && pending(id))(day[id]??={}).relax=n;
  };
  const urls=cafes.filter(([id])=>pending(id)).map(([id,key])=>[id,'https://'+key+'.relax.by/']);
  if(branches.some(([id])=>pending(id)))urls.unshift([null,directory]);
  for(const [id,url] of urls){
    try{
      const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
      if([401,403,429].includes(response?.status())){
        console.warn('Relax.by',response.status(),'— доступ ограничен');
        break;
      }
      if(!response?.ok())continue;
      const body=await page.locator('body').innerText({timeout:5000});
      if(/captcha|challenge|\/login/i.test(page.url())||/вы не робот|access denied|проверка браузера/i.test(body)){
        console.warn('Relax.by — проверка доступа');
        break;
      }
      const final=new URL(page.url());
      if(final.origin+final.pathname!==url)continue;
      if(id){
        save(id,cafeReviews(final.hostname,body));
      }else{
        const rows=await page.locator('li:visible').evaluateAll(items=>items.map(item=>({
          text:item.innerText,
          links:Array.from(item.querySelectorAll('a[href]'),a=>({host:a.hostname,label:a.innerText}))
        })));
        for(const [branch,n] of Object.entries(paulReviews(rows)))save(branch,n);
      }
    }catch(error){console.warn('Relax.by',id||'PAUL',error.name)}
    await page.waitForTimeout(1500);
  }
}
