'use strict';
const fields={google:'Google',yandex:'Яндекс',reviews:'Отзывы Яндекса',votes:'Оценки Яндекса',googleCount:'Количество в Google'};
const baseline='2026-12-20';
let loadError=false;
async function loadArchive(){
  try{
    const response=await fetch('./weekly.json',{cache:'no-cache'});
    if(!response.ok)throw Error();
    const archive=await response.json();
    for(const [date,day] of Object.entries(archive)){
      if(date<=baseline||!/^\d{4}-\d\d-\d\d$/.test(date))continue;
      const base=reports[baseline],places={};
      for(const [id,p] of Object.entries(base.places)){
        const a=day[id]?.analysis;
        const verified=a?.from===reviewStart(date)?a:null;
        places[id]={...p,praise:verified?.praise,attention:verified?.attention,check:verified?.check,reviewCount:verified?.size,google:null,yandex:null,votes:null,reviews:null,...day[id]};
      }
      reports[date]={places,networks:base.networks};
    }
    days.splice(0,days.length,...Object.keys(reports).sort().reverse());
  }catch{loadError=true}
  draw();
}
function timing(rows,date){
  const n=rows.filter(p=>p.google!=null && p.yandex!=null).length;
  return '<p class="schedule">'+(loadError?'Архив не загрузился. Показан исходный отчёт.': 'Сбор по понедельникам · 09:00 по Минску. '+(days.length===1?'Первый отчёт. Графики доступны по каждому адресу.':'Оба рейтинга доступны для '+n+' из '+rows.length+' адресов. Прочерк означает отсутствие данных.'))+'</p>';
}
function change(p,date,k){
  const prev=reports[days[days.indexOf(date)+1]]?.places[p.id]?.[k];
  if(prev==null||p[k]==null)return '';
  const n=Math.round((p[k]-prev)*10)/10;
  return ' <small class="delta">'+(n>0?'+':'')+String(n).replace('.',',')+'</small>';
}
function trend(p,date){
  const list=days.filter(d=>d<=date).reverse();
  const keys=Object.keys(fields).filter(k=>k!=='googleCount'||list.some(d=>reports[d].places[p.id][k]!=null));
  const short=d=>d.slice(5).split('-').reverse().join('.')+'.'+d.slice(2,4);
  function chart(k){
    const values=list.map(d=>reports[d].places[p.id][k]);
    const rating=['google','yandex'].includes(k);
    const format=rating?decimal:count;
    const valid=values.filter(Number.isFinite);
    const color=k.startsWith('google')?'#236657':'#a95421';
    let svg='';
    if(valid.length){
      const pad=rating?0.1:1;
      const lo=Math.max(rating?1:0,Math.min(...valid)-pad),hi=Math.min(rating?5:Infinity,Math.max(...valid)+pad);
      const x=i=>list.length===1?175:65+270*(Date.parse(list[i])-Date.parse(list[0]))/(Date.parse(date)-Date.parse(list[0]));
      const y=v=>12+76*(hi-v)/(hi-lo);
      for(const v of [hi,lo])svg+='<text x="0" y="'+(y(v)+4)+'">'+format(v)+'</text><path d="M60 '+y(v)+'H340" stroke="#ded5c7"/>';
      values.forEach((v,i)=>{
        if(v==null)return;
        if(values[i-1]!=null)svg+='<path d="M'+x(i-1)+' '+y(values[i-1])+' L'+x(i)+' '+y(v)+'" stroke="'+color+'" stroke-width="2"/>';
        svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3.5" fill="'+color+'"><title>'+short(list[i])+' · '+format(v)+'</title></circle>';
      });
      svg+='<text x="'+(list.length===1?175:60)+'" text-anchor="'+(list.length===1?'middle':'start')+'" y="110">'+short(list[0])+'</text>'+(list.length===1?'':'<text x="340" text-anchor="end" y="110">'+short(date)+'</text>');
    }
    const last=values.findLastIndex(Number.isFinite);
    const note=p[k]==null&&last>=0?'<small>Последнее значение · '+short(list[last])+' · '+format(values[last])+'</small>':'';
    return '<figure><figcaption>'+fields[k]+' <b>'+format(p[k])+change(p,date,k)+'</b></figcaption>'+(svg?'<svg viewBox="0 0 350 120" role="img" aria-label="'+fields[k]+' по датам">'+svg+'</svg>':'Нет подтверждённых данных')+note+'</figure>';
  }
  return '<section class="trend"><h2>Динамика по адресу</h2><p class="caption">'+(list.length===1?'Первая проверка. Для сравнения нужны две даты.':'Изменения к предыдущей проверке. Пропуски не соединяем. Разница счётчиков учитывает и удалённые отзывы.')+'</p><div>'+keys.map(chart).join('')+'</div>'+
    '<details><summary>История проверок · '+list.length+'</summary><div class="scroll"><table><thead><tr><th>Дата</th>'+keys.map(k=>'<th>'+fields[k]+'</th>').join('')+'</tr></thead><tbody>'+list.reverse().map(d=>{
      const r=reports[d].places[p.id];
      return '<tr><td><a href="'+linkTo(p.slug,d)+'">'+short(d)+'</a></td>'+keys.map(k=>'<td>'+(['google','yandex'].includes(k)?decimal:count)(r[k])+change({...r,id:p.id},d,k)+'</td>').join('')+'</tr>';
    }).join('')+'</tbody></table></div></details></section>';
}
function reviewStart(day){
  const d=new Date(day);
  const first=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-6,1));
  const last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0));
  first.setUTCDate(Math.min(d.getUTCDate(),last.getUTCDate()));
  return first.toISOString().slice(0,10);
}
function topics(sample){
  return Object.entries(sample.counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' — '+v).join(' · ');
}
function guestReviews(p,date){
  const start=reviewStart(date);
  const sample=p.sample?.from===start?p.sample:null;
  const n=p.reviewCount||sample?.size;
  const info='<section class="themes"><h2>Отзывы гостей за 6 месяцев</h2><p class="caption">Яндекс Карты · '+stamp(start)+' — '+stamp(date)+(n?' · В выборке — '+n:'')+'</p>';
  if(!n)return info+'<p>Для этой проверки нет доступных отзывов с подтверждённой датой. <a href="'+linkTo(p.slug,baseline)+'">Первый обзор от 20.12.2026 →</a></p></section>';
  const notes=!p.reviewCount?[['Упоминания по темам',topics(sample)||'Нет совпадений по ключевым словам.'],['Как читать','Один отзыв может затрагивать несколько тем. Упоминание само по себе не означает похвалу или жалобу.']]:
    [['Что хвалят',p.praise],['На что обращают внимание',p.attention],['Что проверить',p.check]];
  return info+notes.map(([h,t])=>'<div><h3>'+esc(h)+'</h3><p>'+esc(t)+'</p></div>').join('')+'</section>';
}
