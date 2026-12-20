// Public, signed-out profiles only. No account data, APIs, browser sessions or retries.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

const profiles={
  michel:'michelcafe.minsk', milano:'milanocafe_minsk',
  paul:'paul.belarus', paris:'cafedeparisminsk'
};
const channels={
  instagram:name=>'https://www.instagram.com/'+name+'/',
  threads:name=>'https://www.threads.com/@'+name
};
const validCount=value=>typeof value==='string' && /^(?:0|[1-9]\d{0,8}|[1-9]\d{0,2}(?:,\d{3}){1,2}|[1-9]\d{0,2}(?:\.\d{1,2})?[KM])$/.test(value);
const minskDay=()=>new Date(Date.now()+10800000).toISOString().slice(0,10);
const object=v=>v!==null && typeof v==='object' && !Array.isArray(v);

// Do not turn rounded counts into supposedly exact numbers.
export function followers(html,name){
  const title=html.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1]||'';
  if(!title.toLowerCase().includes('(@'+name+')'))return null;
  for(const [tag] of html.matchAll(/<meta\b[^>]*>/gi)){
    if(!/\s(?:name=["']description["']|property=["']og:description["'])/i.test(tag))continue;
    const value=tag.match(/\scontent=["']\s*([\d.,KM]+)\s+followers?\b/i)?.[1]?.toUpperCase();
    if(validCount(value))return value;
  }
  return null;
}

export async function collectAudience(existing={},request=fetch,wait=pause){
  const audience={};
  for(const [channel,url] of Object.entries(channels)){
    for(const [brand,name] of Object.entries(profiles)){
      if(existing[brand]?.[channel]!=null)continue;
      try{
        const res=await request(url(name),{redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(12000)});
        if(!res.ok){
          if(res.status===404)continue;
          console.warn(channel,'HTTP',res.status,'— сбор остановлен до следующей проверки');
          break;
        }
        const html=await res.text();
        const value=followers(html,name);
        if(value)(audience[brand]??={})[channel]=value;
        else if(/<title\b[^>]*>[^<]*(?:log\s*in|sign\s*in|captcha|challenge|вход|войти)/i.test(html)){
          console.warn(channel,'требуется вход или проверка');
          break;
        }
        await wait(2000);
      }catch{
        console.warn(channel,'профиль недоступен');
        break;
      }
    }
  }
  return audience;
}

// The job with write access accepts only today's known profile fields.
// Never copy an archive or any other market data from the unprivileged job.
export function mergeAudience(history,reading,today=minskDay()){
  if(!object(history)||!object(reading)||reading.date!==today||!object(reading.audience)||Object.keys(reading).length!==2)throw Error('Invalid audience reading');
  const next=structuredClone(history);
  for(const [brand,counts] of Object.entries(reading.audience)){
    if(!Object.hasOwn(profiles,brand)||!object(counts))throw Error('Invalid brand');
    for(const [channel,value] of Object.entries(counts)){
      if(!Object.hasOwn(channels,channel)||!validCount(value))throw Error('Invalid follower count');
      const day=next[today]??={};
      const audience=day.audience??={};
      const row=audience[brand]??={};
      row[channel]??=value;
    }
  }
  return next;
}

async function main(args){
  const today=minskDay();
  const file=new URL('../market.json',import.meta.url);
  const history=JSON.parse(readFileSync(file,'utf8'));
  if(args[0]==='--merge'){
    const next=mergeAudience(history,JSON.parse(readFileSync(args[1],'utf8')),today);
    if(JSON.stringify(next)===JSON.stringify(history))return;
    const tmp=new URL('./market.tmp',import.meta.url);
    writeFileSync(tmp,JSON.stringify(next,null,2)+'\n');
    renameSync(tmp,file);
    return;
  }
  const audience=await collectAudience(history[today]?.audience);
  const reading={date:today,audience};
  console.log('Подтверждённые новые значения',JSON.stringify(reading));
  if(!args.includes('--preview'))writeFileSync(new URL('./audience.tmp',import.meta.url),JSON.stringify(reading)+'\n');
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)await main(process.argv.slice(2));
