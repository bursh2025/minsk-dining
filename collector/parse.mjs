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
export const metrics = ['google','googleCount','yandex','votes','reviews'];
const num = s => s == null ? null : Number(s.replace(/\s/g,'').replace(',','.'));
const normal = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function parse(text,place,provider) {
  const clean=text.replace(/[\u00A0\u202F]/g,' ').replace(/[\u200B-\u200F]/g,'').trim();
  const head=clean.slice(0,1800);
  if (!normal(head).includes(normal(place.name))) return {};
  const phones=[...head.matchAll(/(?:\+375|8[ (.-]*0)[ (.-]*(\d{2})[ ).-]*(\d{3})[ .-]*(\d{2})[ .-]*(\d{2})\b/g)];
  if (!phones.length || phones[0].slice(1).join('')!==place.phone) return {};
  if(provider==='google'){
    const first=head.slice(0,phones[0].index);
    const match=first.match(/(?:^|\n)\s*([1-5][.,]\d)\s*(?:\(\s*(\d[\d ]*)\s*\))?\s*(?:\n|$)/);
    if(!match || num(match[1])>5) return {};
    return {google:num(match[1]),googleCount:num(match[2])};
  }
  const score=head.match(/Рейтинг\s*([1-5][.,]\d)\s+(\d[\d ]*)\s+оцен(?:ок|ки|ка)/i);
  if(!score || num(score[1])>5) return {};
  const reviews=head.match(/(?:^|\n)Отзывы\s*\n\s*(\d[\d ]*)\s*(?:\n|$)/i) || clean.match(/(?:^|\n)\s*(\d[\d ]*)\s+отзыв(?:а|ов)?\s*(?:\n|$)/i);
  return {yandex:num(score[1]),votes:num(score[2]),reviews:num(reviews?.[1])};
}

export const themes = {
  'Сервис': /персонал|обслужив|официант|кассир|сервис|вежлив/i,
  'Ожидание': /ожидан|ждали|медлен|быстр|долго|очеред/i,
  'Кухня': /блюд|завтрак|выпечк|десерт|круассан|паста|кухн|вкусн/i,
  'Напитки': /кофе|капучино|коктейл|напит/i,
  'Атмосфера': /интерьер|уют|атмосфер|музык|террас/i,
  'Цены': /дороговато|дорого|цен[аыуе]|стоимост/i
};
export function since(day){
  const date=new Date(day);
  const start=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()-6,1));
  const last=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0));
  start.setUTCDate(Math.min(date.getUTCDate(),last.getUTCDate()));
  return start.toISOString().slice(0,10);
}
export function published(raw,day){
  const iso=raw?.trim().match(/^(\d{4}-\d\d-\d\d)(?:T|$)/);
  if(iso)return iso[1];
  const m=raw?.trim().match(/^(\d{1,2})\s+([а-я]+)(?:\s+(\d{4}))?$/i);
  if(!m)return '';
  const month='января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ').indexOf(m[2].toLowerCase())+1;
  if(!month)return '';
  return [m[3]||day.slice(0,4),String(month).padStart(2,'0'),m[1].padStart(2,'0')].join('-');
}
export function summarize(rows,day) {
  const from=since(day);
  const samples=[...new Set(rows.filter(r=>{
    const d=published(r.date,day);
    return d>=from && d<=day && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
  }).map(r=>r.text.trim().replace(/\s+/g,' ')).filter(Boolean))];
  if(!samples.length)return null;
  const counts=Object.fromEntries(Object.entries(themes).map(([k,re])=>[k,samples.filter(s=>re.test(s)).length]).filter(([,n])=>n));
  return {from,size:samples.length,counts};
}
export function validate(data) {
  for(const [date,day] of Object.entries(data)){
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||date<='2026-12-20'||new Date(date).toISOString().slice(0,10)!==date||date>mskDay())throw Error('Incorrect date '+date);
    if(Object.keys(day).length!==locations.length)throw Error('Incorrect address count');
    for(const {id} of locations){
      const row=day[id];
      if(!row || typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>![...metrics,'sample','analysis'].includes(k))) throw Error('Invalid location '+id);
      if(row.analysis){
        const a=row.analysis;
        if(a.from!==since(date)||!Number.isSafeInteger(a.size)||a.size<1||Object.keys(a).length!==5||
          ['praise','attention','check'].some(k=>typeof a[k]!=='string'||!a[k].trim()||a[k].length>500))throw Error('Invalid review analysis');
      }
      if(row.sample){
        const {size,counts}=row.sample;
        if(row.sample.from!==since(date)||!Number.isSafeInteger(size)||size<1||Object.keys(row.sample).length!==3||
           Object.entries(counts).some(([k,n])=>!Object.hasOwn(themes,k)||!Number.isSafeInteger(n)||n<1||n>size)) throw Error('Invalid sample');
      }
      for(const key of metrics){
        const n=row[key];
        if(n==null) continue;
        if(!Number.isFinite(n)||(['google','yandex'].includes(key)?n<1||n>5:!Number.isInteger(n)||n<0))throw Error('Invalid '+key+' for '+id);
      }
      if(row.reviews!=null && row.votes!=null && row.reviews>row.votes) throw Error('Check counts for '+id);
    }
  }
}
