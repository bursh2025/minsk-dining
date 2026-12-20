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
        places[id]={...p,google:null,yandex:null,votes:null,reviews:null,...day[id]};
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
  const sample=p.sample;
  return '<section class="trend"><h2>Динамика по адресу</h2><p class="caption">'+(list.length===1?'Первая проверка. Для сравнения нужны две даты.':'Изменения к предыдущей проверке. Пропуски не соединяем. Разница счётчиков учитывает и удалённые отзывы.')+'</p><div>'+keys.map(chart).join('')+'</div>'+
    '<details><summary>История проверок · '+list.length+'</summary><div class="scroll"><table><thead><tr><th>Дата</th>'+keys.map(k=>'<th>'+fields[k]+'</th>').join('')+'</tr></thead><tbody>'+list.reverse().map(d=>{
      const r=reports[d].places[p.id];
      return '<tr><td><a href="'+linkTo(p.slug,d)+'">'+short(d)+'</a></td>'+keys.map(k=>'<td>'+(['google','yandex'].includes(k)?decimal:count)(r[k])+change({...r,id:p.id},d,k)+'</td>').join('')+'</tr>';
    }).join('')+'</tbody></table></div></details></section>'+
    (sample?'<aside class="extra"><strong>Темы отзывов Яндекса · '+stamp(date)+'</strong><p>Видимых отзывов в выборке — '+sample.size+'. Упоминания по ключевым словам могут пересекаться. '+Object.entries(sample.counts).map(([k,v])=>esc(k)+' — '+v).join(' · ')+'</p></aside>':'');
}
