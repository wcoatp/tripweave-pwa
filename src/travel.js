import {esc,dateAt} from './core.js';
import {icon} from './icons.js';

export const phases=['before','during','after'];
export function scenario(trip,phase,selected=6){
  const last=trip.days.length-1;
  const offset=phase==='before'?-5:phase==='after'?last+1:
    Math.max(0,Math.min(Number.isInteger(selected)?selected:6,last));
  return {offset,index:Math.max(0,Math.min(offset,last)),active:phase==='during'};
}
export function readPreview(params,trip,saved={}){
  const input=params.get('demo');
  const phase=phases.includes(input)?input:phases.includes(saved.phase)?saved.phase:'before';
  const number=Number(params.get('day'));
  const day=input==='during' && Number.isInteger(number) && number>0 && number<=trip.days.length
    ?number-1:saved.day;
  const index=scenario(trip,'during',day).index;
  return {phase,index,clock:!input && validClock(saved.clock)?saved.clock:''};
}
export const validClock=value=>typeof value==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const mins=s=>Number(s.slice(0,2))*60+Number(s.slice(-2));
export function tripTime(zone,now=new Date()){
  return new Intl.DateTimeFormat('en-GB',{hourCycle:'h23',hour:'2-digit',minute:'2-digit',timeZone:zone}).format(now);
}
export function progress(stops,clock){
  const next=stops.findIndex(s=>s.time>clock);
  return {current:next===-1?stops.length-1:next-1,next,wait:next<0?0:mins(stops[next].time)-mins(clock)};
}
export function suggestedTime(stops){
  if(!validClock(stops[0]?.time)) return '09:30';
  const n=Math.min(1439,mins(stops[0].time)+30,stops[1]?Math.max(mins(stops[0].time),mins(stops[1].time)-1):1440);
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
export function timeline({trip,state,t,clock}){
  const d=state.index, stops=trip.days[d].stops;
  if(!state.active || !validClock(clock))return '';
  const {current,next,wait}=progress(stops,clock);
  const cell=(i,label)=>`<a href="#/place/${d}/${i}"><small>${label} · ${stops[i].time}</small>
    <b>${esc(t(stops[i].title))}</b></a>`;
  return `<div class="tw-now" data-now>
    ${current>=0?cell(current,next<0?t('Last stop','最後一站'):t('Now','目前行程')):
      `<div><small>${clock}</small><b>${t('Before the walk','散步前的準備')}</b></div>`}
    ${next>=0?cell(next,t('Next in '+wait+' min','下一站還有 '+wait+' 分鐘')):
      `<a href="#/journal/${d}"><small>${t('Your journal','旅行筆記')}</small><b>${t('Remember this day','記下今天')}</b></a>`}
  </div>`;
}
export function preview({trip,t,phase,state,clock}){
  const {index}=state,city=esc(t(trip.days[index].city));
  const items={
    before:[t('Before','行前'),t('Pack the guide for the train','把行程帶上火車'),t('Check offline access','確認離線準備'),'offline'],
    during:[t('On the road','旅途中'),t('Today in ','今天在')+city,t('Explore day '+(index+1),'開啟第 '+(index+1)+' 天'),'day/'+index],
    after:[t('Back home','回程後'),t('The last page of the trip','旅程的最後一頁'),t('Write about ','寫下')+city,'journal/'+index]
  };
  const [,title,action,to]=items[phase];
  const time=clock||suggestedTime(trip.days[index].stops);
  return `<section class="preview"><div class="mode">
    <span>${t('Preview','模擬')}</span>
    ${phases.map(key=>`<button data-phase="${key}" aria-pressed="${key===phase}">${items[key][0]}</button>`).join('')}</div>
    <a class="invitation" href="#/${to}"><strong>${title}</strong><span>${action}${icon('chevron')}</span></a>
    ${state.active?`<div class="tw-clock">
      <label>${t('Preview day','模擬日期')}<select data-preview-day>
      ${trip.days.map((d,i)=>`<option value="${i}" ${i===index?'selected':''}>${t('Day '+(i+1),'第 '+(i+1)+' 天')} · ${esc(t(d.city))}</option>`).join('')}</select></label>
      <label>${t('Local time','模擬當地時間')}<input data-preview-time type="time" required value="${time}"></label></div>
      ${timeline({trip,state,t,clock:time,edition:true})}`:''}
    </section>`;
}

// The index contains only published, bilingual itinerary data. Never index device data.
export function folded(text){
  return String(text??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replace(/[’'‘]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function textOf(...parts){return folded(parts.flatMap(x=>typeof x==='string'?x:[x?.en,x?.['zh-TW']]).join(' '));}
function namesOf(title,item){return textOf(title,item.localName,item.aliases?.join(' '));}
export function makeIndex(trip) {
  const rows=[];
  trip.days.forEach((d,i)=>{
    const date=dateAt(trip.start,i), city=namesOf(d.city,d);
    rows.push({day:i,date,stop:-1,title:d.city,local:d.localName,
      name:city,words:city+' '+textOf(d.title)});
    d.stops.forEach((s,j)=>{
      const name=namesOf(s.title,s);
      rows.push({day:i,date,stop:j,title:s.title,local:s.localName,
        name,words:city+' '+name+' '+textOf(s.text,s.story,s.tip,s.shot)});
    });
  });
  return rows;
}
export function findRows(rows,query){
  // Extract dates before folding removes punctuation. All filters must agree,
  // regardless of their order or whether a Chinese place name touches them.
  const dates=[],days=[];
  const raw=String(query).normalize('NFKC').replace(
    /(^|[^\d])(?:(\d{4})[-/.年])?(\d{1,2})[-/.月](\d{1,2})(?!\d)日?/g,
    (_,prefix,year,month,day)=>{
      dates.push([year,month.padStart(2,'0'),day.padStart(2,'0')].filter(Boolean).join('-'));
      return prefix+' ';
    });
  const words=folded(raw).replace(/(^|[^a-z0-9])d(?:ay)? *(\d+)|第 *(\d+) *天/g,(_,prefix,en,zh)=>{
    days.push(Number(en||zh)-1);
    return (prefix||'')+' ';
  });
  const terms=words.split(' ').filter(Boolean);
  if(!terms.length&&!dates.length&&!days.length)return [];
  const matches=rows.filter(r=>dates.every(d=>r.date.endsWith(d))&&days.every(d=>r.day===d)&&terms.every(s=>r.words.includes(s)));
  const rank=r=>terms.every(s=>r.name.includes(s))?0:r.stop<0?1:2;
  return terms.length?matches.sort((a,b)=>rank(a)-rank(b)):matches;
}
let lastQuery='', index, source;
export function mountSearch(main,{t,trip}){
  if(source!==trip){source=trip;index=makeIndex(trip);lastQuery='';}
  const hint=trip.days[Math.min(6,trip.days.length-1)].localName || trip.days[0].city.en;
  main.innerHTML=`<section class="tools tw-find">
    <a href="#/home" class="return">${icon('back')}${t('Overview','總覽')}</a>
    <h1>${t('Search this trip','搜尋行程')}</h1>
    <label>${icon('search')}<input type="search" data-query maxlength="80" autocomplete="off" spellcheck="false"
       aria-label="${t('Day, city or stop','天數、城市或景點')}" placeholder="${esc(t('Try D1 or ','試試 D1 或 ')+hint)}"></label>
    <div class="tw-chips">${[...new Set(trip.days.map(d=>t(d.city)))].slice(0,10).map(city=>`<button data-town="${esc(city)}">${esc(city)}</button>`).join('')}</div>
    <p role="status"></p><div data-results></div></section>`;
  const field=main.querySelector('[data-query]'), results=main.querySelector('[data-results]');
  field.value=lastQuery;
  function update(){
    lastQuery=field.value;
    const found=findRows(index,lastQuery);
    main.querySelector('[role=status]').textContent=lastQuery.trim()?(found.length?
      t(found.length+' result'+(found.length===1?'':'s'),'找到 '+found.length+' 筆')+(found.length>80?t(' · First 80 shown',' · 顯示前 80 筆'):''):
      t('No matches. Try another name or day.','找不到結果，請換個地名或天數。')):
      t('Search offline in English, Chinese or the local language. Your notes stay private.','支援中英文及當地名稱，離線也能搜尋。搜尋範圍不含個人筆記。');
    results.innerHTML=found.slice(0,80).map(r=>{
      const name=t(r.title),d=trip.days[r.day];
      const href=r.stop<0?'day/'+r.day:'place/'+r.day+'/'+r.stop;
      return `<a class="row" href="#/${href}"><span><small>${t('Day '+(r.day+1),'第 '+(r.day+1)+' 天')} · ${esc(r.stop<0?t(d.title):t(d.city)+' · '+d.stops[r.stop].time)}</small>
        ${esc(name)}${r.local&&r.local!==name?`<em>${esc(r.local)}</em>`:''}</span>${icon('chevron')}</a>`;
    }).join('');
  }
  main.querySelectorAll('[data-town]').forEach(b=>b.onclick=()=>{field.value=b.dataset.town;update();});
  field.oninput=update;
  update();
}
