'use strict';

// Keys refer to review counters only. Google stars, Yandex votes and
// counts for the entire PAUL network never enter an address total.
const sources = [
  {key:'googleCount',name:'Google'},
  {key:'reviews',name:'Яндекс'},
  {key:'relax',name:'Relax.by'}
];
const knownCount = value => Number.isSafeInteger(value) && value>=0;
function offsetDate(day,n){
  const d=new Date(day+'T12:00Z');
  d.setUTCDate(d.getUTCDate()+n);
  return d.toISOString().slice(0,10);
}
function reviewStats(now,then,places,keys=sources.map(s=>s.key)){
  let total=0, compared=0, change=0, seen=0;
  for(const {id} of places){
    for(const key of keys){
      const a=now?.[id]?.[key], b=then?.[id]?.[key];
      if(!knownCount(a))continue;
      total+=a;
      seen++;
      if(knownCount(b)){
        compared++;
        change+=a-b;
      }
    }
  }
  return {
    total:seen?total:null, change:compared?change:null,
    seen,compared,capacity:places.length*keys.length
  };
}
function countersFor(archive,places){
  const dates=Object.keys(archive).sort().reverse();
  const day=dates.find(d=>reviewStats(archive[d],null,places).seen)||dates[0];
  if(!day)return null;
  const prevDate=offsetDate(day,-7);
  const now=archive[day],then=archive[prevDate];
  const stats=(list,keys)=>reviewStats(now,then,list,keys);
  return {
    day,prevDate,hasWeek:!!then,stale:day!==dates[0],
    sum:stats(places),
    platforms:sources.map(({key,name})=>({key,name,...stats(places,[key])})),
    rows:places.map(p=>({p,sum:stats([p])}))
  };
}
