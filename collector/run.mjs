import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,renameSync,existsSync,appendFileSync} from 'node:fs';
import {locations,mskDay,parse,validate,summarize} from './parse.mjs';
const date=mskDay();
const file=new URL('../weekly.json',import.meta.url);
const history=JSON.parse(readFileSync(file,'utf8'));
validate(history);
const preview=process.argv.includes('--preview') || date==='2026-12-20';
const chrome='/usr/bin/google-chrome';
const browser=await chromium.launch(existsSync(chrome)?{executablePath:chrome}:{});
const ctx=await browser.newContext({locale:'ru-RU',timezoneId:'Europe/Minsk',viewport:{width:1366,height:900}});
const day=history[date]??={};
let success=0;
async function collect(provider){
  const google=provider==='google';
  const page=await ctx.newPage();
  let stopped=false;
  for(const place of locations){
    const row=day[place.id]??={};
    if(stopped||row[provider]!=null)continue;
    const url=google?'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent(place.name+' '+place.address+' Минск'):'https://yandex.by/maps/org/'+place.path+'/'+place.id+'/';
    try{
      const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
      if([403,429].includes(response?.status())){console.warn(provider,response.status());stopped=true;continue}
      if(!response?.ok())continue;
      for(let n=0;n<5;n++){
        await page.waitForTimeout(1400);
        const text=await page.locator('body').innerText({timeout:4000});
        if(/captcha|\/sorry\//i.test(page.url())||/подтвердите, что вы не робот|unusual traffic/i.test(text)){console.warn(provider,'Access limited');stopped=true;break}
        if(google && !page.url().includes('/maps/place/'))continue;
        if(!google && !page.url().includes('/'+place.id+'/'))continue;
        const values=parse(text,place,provider);
        if(!values[provider])continue;
        if(!google && values.reviews==null && n<4)continue;
        if(!google && values.reviews>values.votes)break;
        Object.assign(row,values);
        if(!google){
          const rows=await page.locator('.business-review-view:visible').evaluateAll(cards=>cards.map(card=>{
            const date=card.querySelector('[itemprop="datePublished"],time[datetime]');
            return {
              date:date?.getAttribute('content')||date?.getAttribute('datetime')||card.querySelector('.business-review-view__date')?.innerText,
              text:card.querySelector('.business-review-view__body-text, [itemprop="reviewBody"]')?.innerText||''
            };
          }));
          const sample=summarize(rows,date);
          if(sample)row.sample=sample;
        }
        success++;
        break;
      }
    }catch(error){console.warn(place.id,provider,error.name)}
    finally{console.log(provider,place.id,JSON.stringify(row));await page.waitForTimeout(1200)}
  }
  await page.close();
}
try{await Promise.all(['google','yandex'].map(collect))}finally{await browser.close()}
const results=locations.map(({id,name,address})=>{
  const v=day[id]??={};
  return [name+' '+address,v.google,v.googleCount,v.yandex,v.votes,v.reviews,v.sample?.size].map(x=>x??'—').join(' | ');
});
const summary=['## Минск · '+date,'Точка | Google | Количество Google | Яндекс | Оценки | Отзывы | Выборка','---|---|---|---|---|---|---',...results].join('\n');
console.log(summary);
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n');
if(!preview){
  validate(history);
  const tmp=new URL('./weekly.tmp',import.meta.url);
  writeFileSync(tmp,JSON.stringify(history,null,2)+'\n');
  renameSync(tmp,file);
}
if(!success&&!Object.values(day).some(v=>v.yandex||v.google))console.warn('::warning::Нет доступных показателей, нужна повторная проверка');
