import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,renameSync,existsSync,appendFileSync} from 'node:fs';
import {locations,mskDay,parse,validate,metrics} from './parse.mjs';
import {collectRelax} from './relax.mjs';

const date=mskDay();
const file=new URL('../weekly.json',import.meta.url);
const history=JSON.parse(readFileSync(file,'utf8'));
validate(history);
const preview=process.argv.includes('--preview') || date==='2026-12-20';
const chrome='/usr/bin/google-chrome';
const day=history[date]??={};
for(const {id} of locations)day[id]??={};

const browser=await chromium.launch(existsSync(chrome)?{executablePath:chrome}:{});
const ctx=await browser.newContext({locale:'ru-RU',timezoneId:'Europe/Minsk',viewport:{width:1366,height:900}});

async function googleLabels(page,phoneSuffix){
  // Never pick up badges from nearby venues or individual reviewers.
  return page.locator('[role="main"] [aria-label]:visible').evaluateAll((nodes,suffix)=>nodes.filter(node=>{
    const panel=node.closest('[role="main"]');
    const phone=panel?.querySelector('[data-item-id^="phone:"]');
    return phone?.getAttribute('data-item-id').replace(/\D/g,'').endsWith(suffix)
      && (node.compareDocumentPosition(phone)&Node.DOCUMENT_POSITION_FOLLOWING);
  }).map(node=>node.getAttribute('aria-label')).filter(s=>/отзыв|reviews?/i.test(s)),phoneSuffix);
}

async function collect(provider,page){
  const google=provider==='google';
  const field=google?'googleCount':'reviews';
  for(const place of locations){
    const row=day[place.id];
    if(row[field]!=null)continue;
    const url=google?'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent(place.name+' '+place.address+' Минск'):'https://yandex.by/maps/org/'+place.path+'/'+place.id+'/';
    try{
      const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
      if([401,403,429].includes(response?.status())){console.warn(provider,response.status());break}
      if(!response?.ok())continue;
      for(let n=0;n<5;n++){
        await page.waitForTimeout(1400);
        const text=await page.locator('body').evaluate(body=>body.innerText.slice(0,1800),null,{timeout:4000});
        if(/captcha|\/sorry\//i.test(page.url())||/подтвердите, что вы не робот|unusual traffic/i.test(text)){console.warn(provider,'Access limited');return}
        if(google && !page.url().includes('/maps/place/'))continue;
        if(!google && !page.url().includes('/'+place.id+'/'))continue;
        const values=parse(text,place,provider,google?await googleLabels(page,place.phone):[]);
        if(google&&values.googleCount==null&&/ограниченная версия Google Карт|limited (?:view|version) of Google Maps/i.test(text)){
          console.warn('::warning::Google Карты открыты в ограниченном режиме. Для пропусков нужна проверка полных карточек в Chrome.');
          return;
        }
        if(values[field]==null)continue;
        row[field]=values[field];
        break;
      }
    }catch(error){console.warn(place.id,provider,error.name)}
    finally{await page.waitForTimeout(1200)}
  }
}

try{
  const jobs=await Promise.allSettled([
    ctx.newPage().then(page=>collect('google',page)),
    ctx.newPage().then(page=>collect('yandex',page)),
    ctx.newPage().then(page=>collectRelax(page,day))
  ]);
  for(const job of jobs)if(job.status==='rejected')console.warn('::warning::',job.reason?.name);
  if(jobs.every(job=>job.status==='rejected'))throw Error('Все площадки недоступны');
}finally{await browser.close()}

const results=locations.map(({id,name,address})=>[name+' '+address,...metrics.map(key=>day[id][key]??'—')].join(' | '));
const summary=['## Отзывы · Минск · '+date,'Точка | Google | Яндекс | Relax.by','---|---|---|---',...results].join('\n');
console.log(summary);
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n');
if(!preview){
  validate(history);
  const tmp=new URL('./weekly.tmp',import.meta.url);
  writeFileSync(tmp,JSON.stringify(history,null,2)+'\n');
  renameSync(tmp,file);
}
for(const field of metrics){
  if(locations.every(({id})=>day[id][field]==null))console.warn('::warning::Нет доступных показателей '+field+', нужна повторная проверка');
}
