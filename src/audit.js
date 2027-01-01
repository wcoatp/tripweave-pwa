// The active worker owns the file list. Never mix versions or read another
// guide's cache, journal, photo originals or preferences.
const build = '__TRIPWEAVE_BUILD__';
const picture = /\.(?:png|svg|webp|jpe?g)$/i;

function catalogue(worker) {
  const {port1,port2} = new MessageChannel();
  return new Promise((resolve,reject)=>{
    const timer = setTimeout(()=>reject(Error('Worker not ready')), 5000);
    port1.onmessage = event => { clearTimeout(timer); resolve(event.data); };
    worker.postMessage('tripweave:audit',[port2]);
  }).finally(()=>port1.close());
}

async function decodeImage(blob) {
  const url = URL.createObjectURL(blob);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    return image.naturalWidth > 0 && image.naturalHeight > 0;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function valid(response, name, expected, decode) {
  if (!response || response.status !== 200 || response.redirected) return false;
  const blob = await response.blob();
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  if ('sha256-' + btoa(String.fromCharCode(...new Uint8Array(digest))) !== expected) return false;
  return !picture.test(name) || await decode(blob);
}

// Limit peak memory to a single file. A failed repair can be retried without
// re-downloading the files which already passed. Keep old bytes until the
// replacement matches the build and (for images) decodes successfully.
export async function checkGuide({scope, buildId, integrity, cache, repair=false,
  current=()=>true, progress=()=>{}, decode=decodeImage, download=fetch}) {
  const files = Object.entries(integrity);
  if (!files.length || !integrity['index.html'] || !integrity['trip.json']) throw Error('Missing guide');
  const issues = [];
  let images=0, fixed=0, done=0;
  const checkCurrent = () => { if (!current()) throw Error('Guide changed'); };
  const read = async (url,name,hash) => {
    try { return await valid(await cache.match(url),name,hash,decode); }
    catch { return false; }
  };
  for (const [name,hash] of files) {
    checkCurrent();
    if (!/^(?:assets\/)?[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(name) ||
        !/^sha256-[A-Za-z0-9+/]{43}=$/.test(hash)) throw Error('Invalid guide file');
    const url = new URL(name,scope).href;
    let ok = await read(url,name,hash);
    if (repair && !ok) {
      checkCurrent();
      const abort = new AbortController();
      const timer = setTimeout(()=>abort.abort(),12000);
      try {
        const response = await download(url, {
          mode:'same-origin', redirect:'error', cache:'no-store', signal:abort.signal,
          headers:{'X-TripWeave-Repair':buildId}
        });
        if (await valid(response.clone(),name,hash,decode) && current()) {
          await cache.put(url,response);
          ok = await read(url,name,hash);
          if (ok) fixed++;
        }
      } catch { /* Missing network, quota or unreadable image. Leave it on the retry list. */ }
      finally { clearTimeout(timer); }
    }
    checkCurrent();
    if (!ok) issues.push(name);
    else if (picture.test(name)) images++;
    progress(++done,files.length);
  }
  return {total:files.length,images,fixed,issues};
}

export function mountAudit({t,icon,verifyOffline}) {
  const root = document.getElementById('offline-audit');
  if (!root) return;
  root.innerHTML = `<h2>${t('Before you leave','出發前健檢')}</h2>
    <p>${t('Check the saved guide and open every image on this device. Your journal stays untouched.',
      '在這台裝置上逐檔核對離線行程，並測試每張圖片能否開啟。檢查與修復都不會動到筆記。')}</p>
    <button class="action" type="button" data-audit>${icon('check')}${t('Check offline files','檢查離線檔案')}</button>
    <p data-audit-result role="status"></p>
    <progress hidden aria-label="${t('Files checked','已檢查檔案')}"></progress>
    <div hidden data-issues><details><summary>${t('Files to repair','待修復檔案')}</summary><ul></ul></details>
      <button class="action" type="button" data-repair>${icon('download')}${t('Repair missing or damaged files','只補下載缺漏或受損檔案')}</button>
    </div>`;
  const select = selector => root.querySelector(selector);
  const audit = select('[data-audit]'), fix = select('[data-repair]');
  const output = select('[data-audit-result]'), bar = select('progress'), details = select('[data-issues]');
  const say = (status,text) => { output.dataset.state=status; output.textContent=text; };
  const run = async repair => {
    if (audit.disabled) return;
    if (repair && navigator.onLine === false) {
      say('damaged',t('Reconnect, then retry the repair.','請連上網路再試一次修復。'));
      return;
    }
    fix.disabled = audit.disabled = true;
    say('checking',repair?t('Repairing the guide…','正在修復離線行程…'):t('Checking files…','正在逐檔檢查…'));
    bar.value = 0;
    bar.hidden = false;
    try {
      const scope = new URL('.',location.href).href;
      const registration = await navigator.serviceWorker.getRegistration();
      const worker = registration?.active;
      if (!worker || registration.scope !== scope || !crypto.subtle) throw Error('Unavailable');
      const {revision,integrity} = await catalogue(worker);
      if (revision !== build) throw Error('Version changed');
      const current = () => root.isConnected && registration.active === worker;
      const progress = (done,total) => { bar.max=total; bar.value=done; };
      const cache = await caches.open('tripweave:'+scope+'|'+revision);
      const {total,images,fixed,issues} = await checkGuide({
        scope,buildId:revision,integrity,cache,repair,current,progress
      });
      const ok = !issues.length;
      details.hidden = ok;
      select('ul').replaceChildren(...issues.map(name => {
        const item = document.createElement('li');
        item.textContent=name;
        return item;
      }));
      const count = fixed ? t('Repaired '+fixed+'. ','已修復 '+fixed+' 項。') : '';
      say(ok?'ready':'damaged',count+(ok ?
        t('All '+total+' files match. '+images+' images opened. Try reopening the guide in airplane mode.',
          total+' 個檔案全部相符，'+images+' 張圖均可開啟。可切換飛航模式，再試一次離線重開。') :
        t(issues.length+' of '+total+' files need attention. Connect to repair them. If needed, reopen the guide online and check again.',
          total+' 個檔案中有 '+issues.length+' 個需要修復。請連網補下載，若仍失敗，請連網重開再檢查。')));
      await verifyOffline(ok);
    } catch {
      if (root.isConnected) {
        details.hidden = true;
        say('error',t('Could not finish the full check. Close the guide in all tabs, reopen online in Safari or Chrome and retry.',
          '未能完成離線檔案健檢。請先關閉所有行程分頁，連網後用 Safari 或 Chrome 重開再試。'));
        await verifyOffline(false);
      }
    } finally {
      fix.disabled = audit.disabled = false;
      bar.hidden = true;
    }
  };
  audit.onclick = () => run(false);
  fix.onclick = () => run(true);
}
