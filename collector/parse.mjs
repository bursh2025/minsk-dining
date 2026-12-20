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
export function summarize(texts) {
  const samples=[...new Set(texts.map(s=>s.trim()).filter(s=>s.length>=8))];
  if(!samples.length)return null;
  const counts=Object.fromEntries(Object.entries(themes).map(([k,re])=>[k,samples.filter(s=>re.test(s)).length]).filter(([,n])=>n));
  return {size:samples.length,counts};
}
export function validate(data) {
  for(const [date,day] of Object.entries(data)){
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||date<='2026-12-20'||new Date(date).toISOString().slice(0,10)!==date||date>mskDay())throw Error('Incorrect date '+date);
    if(Object.keys(day).length!==locations.length)throw Error('Incorrect address count');
    for(const {id} of locations){
      const row=day[id];
      if(!row || typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>![...metrics,'sample'].includes(k))) throw Error('Invalid location '+id);
      if(row.sample){
        const {size,counts}=row.sample;
        if(!Number.isSafeInteger(size)||size<1||Object.keys(row.sample).length!==2||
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
