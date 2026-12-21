import {readFileSync,renameSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {locations,mskDay,validate} from './parse.mjs';

// Validate only public information shown on a full Google Maps place card.
// No browser state, reviewer data or star breakdown goes into weekly.json.
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^\p{L}\d]+/gu,' ').trim();
const matches=(actual,expected)=>typeof actual==='string' &&
  (' '+normalize(actual)+' ').includes(' '+normalize(expected)+' ');
const integer=n=>Number.isSafeInteger(n)&&n>=0;

export function mergeGoogle(archive,reading){
  const day=mskDay();
  if(reading?.date!==day||!Array.isArray(reading.places))throw Error('Нужен срез за сегодня по Минску');
  validate(archive);
  const next=structuredClone(archive);
  const seen=new Set();
  for(const card of reading.places){
    const place=locations.find(p=>p.id===card.id);
    if(!place||seen.has(place.id))throw Error('Неизвестный или повторный адрес Google');
    seen.add(place.id);
    const phone=typeof card.phone==='string'?card.phone.replace(/\D/g,''):'';
    if(!matches(card.name,place.name)||!matches(card.address,place.address)||!matches(card.address,'Минск')||
        !['80','375'].some(prefix=>phone===prefix+place.phone)){
      throw Error('Название, адрес или телефон не совпадают для '+place.id);
    }
    const {count,stars}=card;
    if(!integer(count)||!Array.isArray(stars)||stars.length!==5||
        !stars.every(integer)||stars.reduce((a,b)=>a+b,0)!==count){
      throw Error('Проверьте счётчик и распределение по звёздам для '+place.id);
    }
    const rows=next[day]??=Object.fromEntries(locations.map(p=>[p.id,{}]));
    const row=rows[place.id];
    if(row.googleCount!=null&&row.googleCount!==count)throw Error('Уже есть другое значение для '+place.id);
    row.googleCount=count;
  }
  validate(next);
  return next;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const file=new URL('../weekly.json',import.meta.url);
  const archive=JSON.parse(readFileSync(file,'utf8'));
  const next=mergeGoogle(archive,JSON.parse(readFileSync(process.argv[2],'utf8')));
  if(JSON.stringify(archive)!==JSON.stringify(next)){
    const tmp=new URL('./weekly.tmp',import.meta.url);
    writeFileSync(tmp,JSON.stringify(next,null,2)+'\n');
    renameSync(tmp,file);
  }
  const counts=Object.values(next[mskDay()]||{}).map(row=>row.googleCount).filter(integer);
  console.log('Google Maps ·',mskDay(),'· адресов',counts.length,'· отзывов',counts.reduce((a,b)=>a+b,0));
}
