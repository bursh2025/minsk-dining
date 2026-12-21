import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {metrics,validate} from './parse.mjs';

// Keep older research in the repository. Pages needs only review counters,
// search observations, star ratings and audience totals.
const destination=process.argv[2];
const read=name=>JSON.parse(readFileSync(name,'utf8'));
const publish=(name,value)=>writeFileSync(join(destination,name),JSON.stringify(value)+'\n',{flag:'wx'});
const entries=(object,transform)=>Object.fromEntries(
  Object.entries(object).map(([key,row])=>[key,transform(row)])
);
const weekly=read('weekly.json');
validate(weekly);
publish('weekly.json',entries(weekly,day=>entries(day,row=>
  Object.fromEntries(metrics.filter(k=>row[k]!=null).map(k=>[k,row[k]]))
)));
publish('market.json',entries(read('market.json'),({search,audience,cards})=>({
  search,audience,
  cards:cards&&entries(cards,({google,yandex,relax})=>({google,yandex,relax}))
})));
