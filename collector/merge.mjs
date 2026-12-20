import {readFileSync,writeFileSync} from 'node:fs';
import {validate,mskDay,locations} from './parse.mjs';
const history=JSON.parse(readFileSync('weekly.json'));
const incoming=JSON.parse(readFileSync(process.argv[2]));
const today=mskDay();
validate(incoming);
if (today==='2026-12-20' && !incoming[today]) process.exit(0);
if(!incoming[today]) throw Error('Нет среза за сегодня');
const day=history[today]??={};
for(const {id} of locations){
  const row=day[id]??={};
  for(const [key,value] of Object.entries(incoming[today][id])){
    if(row[key]==null && value!=null)row[key]=value;
  }
}
validate(history);
writeFileSync('weekly.json',JSON.stringify(history,null,2)+'\n');
