export const locations = [
  ['1321672131','cafe_de_paris','Café de Paris','Карла Маркса 8','291291111'],
  ['115601659483','michel','Michel','Карла Маркса 9','447261111'],
  ['1393492015','milano','Milano','Володарского 19','447621111'],
  ['106379170969','paul','PAUL','Интернациональная 21','291772212'],
  ['210637050046','paul','PAUL','Карла Маркса 17','293299775'],
  ['210720313594','paul','PAUL','бульвар Мулявина 2','296242636'],
  ['192106098226','paul','PAUL','Петра Мстиславца 11','293127814'],
  ['174417984424','paul','PAUL','Победителей 65','291227237']
].map(([id,path,name,address,phone])=>({id,path,name,address,phone}));

export const mskDay = () => new Date(Date.now()+10800000).toISOString().slice(0,10);
export const metrics = ['googleCount','reviews','relax'];
const legacyFields = ['google','yandex','votes','sample','analysis'];
const normal = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();

// Only the review total is unambiguous. Ratings, bare numbers in parentheses
// and rounded totals ("1,1 тыс." / "1.1K") must never become review counts.
function labeledCount(line){
  const text=line.trim().replace(/[\u00A0\u202F]/g,' ');
  const number=text.match(/^(?:[1-5][.,]\d\s+(?:зв[её]зд[аы]?|stars?)\s*[,·]\s*)?([\d ]+)\s+(?:отзыв(?:а|ов)?|reviews?)$/i)?.[1]
    ?? text.match(/^(?:[1-5][.,]\d\s*)?\(([\d ]+)\s+(?:отзыв(?:а|ов)?|reviews?)\)$/i)?.[1]
    ?? text.match(/^(?:отзывы|отзывов|reviews)\s*:\s*([\d ]+)$/i)?.[1]
    ?? text.match(/^(?:отзывы|reviews)\s*\(([\d ]+)\)$/i)?.[1];
  if(!number||!/^(?:\d+|[1-9]\d{0,2}(?: \d{3})+)$/.test(number))return;
  const n=Number(number.replaceAll(' ',''));
  if(Number.isSafeInteger(n))return n;
}

export function parse(text,place,provider,labels=[]) {
  const head=text.slice(0,1800).replace(/[\u00A0\u202F]/g,' ').replace(/[\u200B-\u200F]/g,'');
  const phone=/(?:\+375|8[ (.-]*0)[ (.-]*(\d{2})[ ).-]*(\d{3})[ .-]*(\d{2})[ .-]*(\d{2})\b/.exec(head);
  if(!phone||phone.slice(1).join('')!==place.phone)return {};
  const beforePhone=head.slice(0,phone.index);
  if(!normal(beforePhone).includes(normal(place.name)))return {};
  const google=provider==='google';
  const lines=(google?beforePhone:head).split('\n').map(line=>line.trim()).filter(Boolean);
  const candidates=google?[...lines,...labels]:[...lines];
  if(!google){
    // Yandex renders the total under its Reviews tab, separately from votes.
    const tab=lines.findIndex(line=>/^Отзывы(?: [\d ]+)?$/i.test(line));
    if(tab>=0)candidates.push((lines[tab].slice(6).trim()||lines[tab+1]||'')+' отзывов');
  }
  const counts=new Set(candidates.map(labeledCount).filter(n=>n!=null));
  if(counts.size!==1)return {};
  const [count]=counts;
  return google?{googleCount:count}:{reviews:count};
}

// Retain validation of the original report, without collecting review text.
const themes = ['Сервис','Ожидание','Кухня','Напитки','Атмосфера','Цены'];
export function since(day){
  const date=new Date(day);
  const start=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()-6,1));
  const last=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0));
  start.setUTCDate(Math.min(date.getUTCDate(),last.getUTCDate()));
  return start.toISOString().slice(0,10);
}
export function validate(data) {
  for(const [date,day] of Object.entries(data)){
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||date<='2026-12-20'||new Date(date).toISOString().slice(0,10)!==date||date>mskDay())throw Error('Incorrect date '+date);
    if(Object.keys(day).length!==locations.length)throw Error('Incorrect address count');
    const allowed=date<='2026-12-21'?[...metrics,...legacyFields]:metrics;
    for(const {id} of locations){
      const row=day[id];
      if(!row || typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>!allowed.includes(k))) throw Error('Invalid location '+id);
      if(row.analysis){
        const a=row.analysis;
        if(a.from!==since(date)||!Number.isSafeInteger(a.size)||a.size<1||Object.keys(a).length!==5||
          ['praise','attention','check'].some(k=>typeof a[k]!=='string'||!a[k].trim()||a[k].length>500))throw Error('Invalid review analysis');
      }
      if(row.sample){
        const {size,counts}=row.sample;
        if(row.sample.from!==since(date)||!Number.isSafeInteger(size)||size<1||Object.keys(row.sample).length!==3||
           Object.entries(counts).some(([k,n])=>!themes.includes(k)||!Number.isSafeInteger(n)||n<1||n>size)) throw Error('Invalid sample');
      }
      for(const key of allowed){
        if(key==='analysis'||key==='sample')continue;
        const n=row[key];
        if(n==null) continue;
        if(!Number.isFinite(n)||(['google','yandex'].includes(key)?n<1||n>5:!Number.isSafeInteger(n)||n<0))throw Error('Invalid '+key+' for '+id);
      }
      if(row.reviews!=null && row.votes!=null && row.reviews>row.votes) throw Error('Check counts for '+id);
    }
  }
}
