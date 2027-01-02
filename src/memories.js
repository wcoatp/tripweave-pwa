import {dateAt,esc} from './core.js';
import {loadNotes,backup,previewBackup,restoreBackup} from './vault.js';
import {download} from './kit.js';

export function journalHTML(notes,{trip,t}){
  const groups=new Map();
  for(const note of notes){
    if(!Number.isInteger(note.day) || !trip.days[note.day])continue;
    if(!groups.has(note.day))groups.set(note.day,[]);
    groups.get(note.day).push(note);
  }
  const pages=[];
  for(const [day,list] of [...groups].sort(([a],[b])=>a-b)){
    const title=t(trip.days[day].city);
    pages.push(`<article class="tw-memory"><h2>${esc(title)}</h2><div class="eyebrow">${dateAt(trip.start,day)}</div>
      ${list.sort((a,b)=>a.created-b.created).map((note,i)=>`<figure>
      ${/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(note.photo)?`<img src="${note.photo}" alt="${esc(t('Photo in ','旅行照片 · ')+title)}">
      <a href="${note.photo}" download="day-${day+1}-${i+1}.jpg">${t('Save photo','下載照片')}</a>`:''}
      <figcaption>${esc(note.text)}</figcaption></figure>`).join('')}
      <a href="#/journal/${day}">${t('Open day '+(day+1)+' in Journal','開啟第 '+(day+1)+' 天筆記')}</a></article>`);
  }
  return pages.join('');
}
export function previewSummary(data,t){
  const count=kind=>data.records.filter(r=>r.kind===kind).length;
  const totals=[[t('Notes','筆記'),data.notes.length],[t('Journal photos','筆記照片'),data.notes.filter(n=>n.photo).length],
    [t('Expenses','支出'),count('expense')],[t('Tickets','票券'),count('ticket')],
    [t('Tasks','待辦'),count('task')],[t('Stays','住宿與集合'),count('stay')]];
  return totals.map(([k,v])=>k+' '+v).join(' · ');
}
export function mountMemories(root,ctx){
  const {t,trip,day}=ctx;
  root.innerHTML=`<section class="tw-memory-book">
    <h2>${t('My travel journal','我的旅行回憶錄')}</h2>
    <p>${t('See notes and photos from all days. Print this journal or save it as a PDF using your device. Tickets and expenses are excluded.','彙整每天的筆記與照片，可用裝置的列印功能輸出或另存 PDF。回憶錄不含票券和支出。')}</p>
    <a class="under" href="#/journal/${day}">${t('Write a note','新增筆記')}</a>
    <div data-book></div><button type="button" data-print class="action" hidden>${t('Print journal','列印回憶錄')}</button>
    </section><section>
    <h2>${t('Encrypted backup','加密備份')}</h2>
    <p>${t('Includes saved notes, photos, expenses, tickets, tasks and stays for this guide. Keep the file and password separately. A forgotten password cannot be reset.','包含本旅程已儲存的筆記、照片、支出、票券、待辦與住宿。檔案與密碼請分開保管，忘記密碼無法重設。')}</p>
    <form data-export><label>${t('New password (12–256 characters)','自訂備份密碼（12～256 字）')}<input required type="password" name="key" maxlength="512" autocomplete="new-password"></label>
    <label>${t('Repeat password','再輸入一次密碼')}<input required type="password" name="repeat" maxlength="512" autocomplete="new-password"></label>
    <button class="action">${t('Download encrypted backup','下載加密備份')}</button><output role="status"></output></form></section>
    <section><h2>${t('Restore on this device','在此裝置還原')}</h2>
    <p>${t('Choose a backup with the same trip ID and day count. Review the counts before merging. Existing IDs will be skipped.','選取旅程識別碼和天數相同的備份，先檢閱筆數，再決定是否合併。已存在的紀錄會略過。')}</p>
    <form data-import><label>${t('Backup file (.json)','備份檔（.json）')}<input type="file" name="archive" required accept=".json,application/json"></label>
    <label>${t('Backup password','備份密碼')}<input type="password" name="key" maxlength="512" required autocomplete="off"></label>
    <button class="action">${t('Review backup','檢閱備份')}</button><output role="status"></output>
    <div data-preview hidden><p></p><button class="action" type="button" data-merge>${t('Merge new entries','合併新紀錄')}</button>
    <button class="under" type="button" data-cancel>${t('Cancel','取消')}</button></div></form></section>`;
  const book=root.querySelector('[data-book]');
  const print=root.querySelector('[data-print]');
  print.onclick=()=>window.print();
  let revision=0;
  async function readJournal(){
    const id=++revision;
    try{
      const notes=await loadNotes(ctx);
      if(id!==revision || !root.isConnected)return;
      book.innerHTML=journalHTML(notes,ctx)||`<p>${t('Your first saved note will appear here.','儲存第一篇筆記後，就會出現在這裡。')}</p>`;
      print.hidden=notes.length===0;
    }catch{
      book.textContent=t('Unable to read the journal. Check storage permissions.','無法讀取筆記，請檢查儲存權限。');
      print.hidden=true;
    }
  }
  readJournal();
  const write=root.querySelector('[data-export]'),read=root.querySelector('[data-import]');
  const panel=read.querySelector('[data-preview]');
  let pending=null, busy=false;
  const status=(form,text)=>{form.querySelector('output').textContent=text;};
  const reset=()=>{pending=null;panel.hidden=true;panel.querySelector('p').textContent='';};
  const work=async(form,action,message)=>{
    if(busy)return;
    busy=true;
    const controls=root.querySelectorAll('form input,form button');
    controls.forEach(el=>el.disabled=true);
    status(form,t('Working on this device…','正在本機處理…'));
    try{await action();}
    catch{status(form,message);}
    finally{busy=false;controls.forEach(el=>el.disabled=false);}
  };
  write.onsubmit=e=>{
    e.preventDefault();
    const key=write.elements.key.value;
    if(!key.trim()||[...key].length<12||[...key].length>256||key!==write.elements.repeat.value){
      status(write,t('Enter the same 12–256 character password twice.','兩次請輸入相同的 12～256 字密碼。'));
      return;
    }
    work(write,async()=>{
      const archive=await backup(ctx,key);
      if(!root.isConnected)return;
      download(trip.id+'-backup-'+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify(archive)],{type:'application/json'}));
      write.reset();
      status(write,t('Backup prepared. Check your downloads.','備份已產生，請確認下載位置。'));
    },t('Unable to export. Check local storage and the 32 MiB backup limit.','無法匯出，請確認本機儲存權限及加密前 32 MiB 容量限制。'));
  };
  read.oninput=()=>{reset();status(read,'');};
  read.onsubmit=e=>{
    e.preventDefault();reset();
    const file=read.elements.archive.files[0],password=read.elements.key.value;
    work(read,async()=>{
      if(!file||file.size>45*1024*1024)throw Error('File too large');
      pending=await previewBackup(ctx,JSON.parse(await file.text()),password);
      read.elements.key.value='';
      panel.querySelector('p').textContent=previewSummary(pending,t);
      panel.hidden=false;
      status(read,t('Preview only. Nothing has changed.','目前僅供檢閱，尚未變更資料。'));
    },t('Check the password, trip, file and 45 MiB size limit. No records were added.','請確認密碼、旅程、檔案及 45 MiB 大小限制，未新增任何紀錄。'));
  };
  panel.querySelector('[data-cancel]').onclick=()=>{reset();read.reset();status(read,'');};
  panel.querySelector('[data-merge]').onclick=()=>{
    if(!pending)return;
    work(read,async()=>{
      const added=await restoreBackup(ctx,pending);
      read.reset();reset();
      status(read,t('Entries added: '+added,'已新增 '+added+' 筆紀錄'));
      await readJournal();
    },t('Restore failed. Check storage space and try again.','還原未成功，請確認裝置空間後再試。'));
  };
}
