import {dateAt,esc} from './core.js';
import {loadRecords,saveRecord,deleteRecord} from './vault.js';

// One all-day event per travel day keeps the printed local times stable across zones.
const icsText = value=>String(value).replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
function fold(line){
  let col=0,result='';
  const encoder=new TextEncoder();
  for(const c of line){
    const width=encoder.encode(c).length;
    if(col+width>75){result+='\r\n ';col=1;}
    col+=width;
    result+=c;
  }
  return result;
}
export function calendar({trip,t,edition},now=new Date()){
  const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
  const output=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TripWeave//Itinerary//EN','CALSCALE:GREGORIAN'];
  const ymd=i=>dateAt(trip.start,i).replaceAll('-','');
  trip.days.forEach((d,i)=>{
    const name=(edition?t('[Sample] ','[示範] '):'')+t(d.city)+' · '+t(d.title);
    const text=[trip.timeZone,...d.stops.map(s=>s.time+'  '+t(s.title))].join('\n');
    output.push('BEGIN:VEVENT','UID:'+trip.id+'-'+ymd(i)+'@tripweave.invalid','DTSTAMP:'+stamp,
      'DTSTART;VALUE=DATE:'+ymd(i),'DTEND;VALUE=DATE:'+ymd(i+1),'SUMMARY:'+icsText(name),
      'DESCRIPTION:'+icsText(text),'TRANSP:TRANSPARENT','END:VEVENT');
  });
  return output.concat('END:VCALENDAR').map(fold).join('\r\n')+'\r\n';
}
export function download(name,blob){
  const anchor=document.createElement('a');
  const url=URL.createObjectURL(blob);
  anchor.href=url;
  anchor.download=name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export const recordId=()=>crypto.randomUUID();
export const feedback=(root,text)=>{root.querySelector('[data-status]').textContent=text;};
export function mountKit(root,ctx){
  const {day,t,trip,edition}=ctx;
  const stay=t('Stay or meeting point','住宿或集合地點');
  const task=t('Packing and reminders','行李與待辦');
  const examples=[t('Travel documents','旅行證件'),t('Charging cable','充電線'),t('Save the guide offline','確認離線行程')];
  const section=(type,title,placeholder)=>`<section><h2>${title}</h2>
    <form data-add="${type}"><label>${placeholder}<input name="title" required maxlength="120" autocomplete="off"></label>
    ${type==='stay'?`<label>${t('Address or directions','地址或交通方式')}<input name="detail" maxlength="240" autocomplete="off"></label>`:''}
    <button class="action">${t('Add','新增')}</button></form>
    ${type==='task'?`<button class="under" data-examples>${t('Add three packing suggestions','加入三項行前建議')}</button>`:''}
    <div data-list="${type}"></div></section>`;
  root.innerHTML=`<p>${t('Private to this guide on this device. Select a day above.','資料只存在這台裝置的這份指南中。可在上方切換日期。')}</p>
    <p data-status role="status"></p>
    ${section('task',task,t('What do you need today?','今天要帶什麼或記得做什麼？'))}
    ${section('stay',stay,t('Name or meeting time','名稱或集合時間'))}
    <section><h2>${t('Add the trip to your calendar','將旅程加入行事曆')}</h2>
    <p>${edition?t('Sample dates only. ','日期僅供示範。'):''}${t('One all-day event per day. Times in the description are local. No personal records are included.','每天匯出一個全天活動，說明列出當地時間。不含私人紀錄。')}</p>
    <button class="action" data-calendar>${t('Download itinerary (.ics)','下載行程（.ics）')}</button></section>`;
  const show=async()=>{
    const items=(await loadRecords(ctx)).filter(r=>r.day===day);
    if(!root.isConnected)return;
    for(const kind of ['task','stay']){
      const rows=items.filter(r=>r.kind===kind).sort((a,b)=>a.created-b.created);
      const list=root.querySelector('[data-list='+kind+']');
      list.innerHTML=rows.length?rows.map((r,i)=>`<div class="tw-item">
        ${kind==='task'?`<label><input type="checkbox" data-done="${i}" ${r.done?'checked':''}> ${esc(r.title)}</label>`:
        `<div><strong>${esc(r.title)}</strong> ${esc(r.detail)}
        <a href="https://www.google.com/maps/search/?${esc(new URLSearchParams({api:'1',query:r.detail||r.title}))}" rel="noreferrer" target="_blank">${t('Open in Google Maps · sends this destination','用 Google 地圖開啟 · 會傳送此地點')} ↗</a></div>`}
        <button class="under" data-remove="${i}">${t('Delete','刪除')}</button></div>`).join(''):`<p>${t('Nothing added for this day.','今天還沒有紀錄。')}</p>`;
      list.onchange=e=>{
        if(e.target.dataset.done===undefined)return;
        const row=rows[+e.target.dataset.done];
        run(async()=>{
          try{await saveRecord(ctx,{...row,done:e.target.checked});}
          catch(error){e.target.checked=!!row.done;throw error;}
        });
      };
      list.onclick=e=>{
        const i=e.target.closest('[data-remove]')?.dataset.remove;
        if(i!==undefined && confirm(t('Delete this item?','確定刪除這筆紀錄？')))run(()=>deleteRecord(ctx,rows[+i].id));
      };
    }
  };
  let busy=false;
  async function run(work){
    if(busy)return;
    busy=true;
    const controls=[...root.querySelectorAll('form button, form input, [data-examples], [data-remove], [data-done]')];
    controls.forEach(el=>el.disabled=true);
    try{
      if(work)await work();
      await show();
      feedback(root,work?t('Saved on this device','已存於本機'):'');
    }catch{
      feedback(root,t('Could not access your records. Check device storage and reload.','無法存取紀錄，請確認裝置空間與瀏覽器儲存權限後重新載入。'));
    }finally{busy=false;controls.forEach(el=>el.disabled=false);}
  }
  const add=(kind,title,detail='')=>saveRecord(ctx,{kind,id:recordId(),day,created:Date.now(),title,
     ...(kind==='stay'?{detail}:{done:false})});
  for(const form of root.querySelectorAll('[data-add]'))form.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(form);
    const title=data.get('title').trim();
    if(!title)return;
    run(async()=>{await add(form.dataset.add,title,(data.get('detail')||'').trim());form.reset();});
  };
  root.querySelector('[data-examples]').onclick=()=>run(async()=>{
    const items=await loadRecords(ctx);
    for(const title of examples)if(!items.some(r=>r.kind==='task'&&r.day===day&&r.title===title))await add('task',title);
  });
  root.querySelector('[data-calendar]').onclick=()=>download(trip.id+'.ics',new Blob([calendar(ctx)],{type:'text/calendar;charset=utf-8'}));
  run();
}
