// Keep the launcher usable without a character pack, storage or animation.
import { esc } from './core.js';
import { icon } from './icons.js';

const defaults = { theme:'system', large:false, contrast:false, mascot:true, motion:true };
const poses = ['wave', 'map', 'camera', 'snow'];

export function cleanPreferences(input) {
  const output = { ...defaults };
  if (['light','dark','system'].includes(input?.theme)) output.theme = input.theme;
  for (const key of ['large','contrast','mascot','motion']) {
    if (typeof input?.[key] === 'boolean') output[key] = input[key];
  }
  return output;
}

export function poseFor(view) {
  if (view === 'map' || view === 'day' || view === 'search') return 'map';
  if (view === 'place' || view === 'journal') return 'camera';
  return view === 'weather' ? 'snow' : 'wave';
}

let preferences, key, destroy;
function settings() {
  if (!preferences) {
    preferences = { ...defaults };
    try {
      key = 'tripweave:' + new URL('.', location.href).pathname + ':display';
      preferences = cleanPreferences(JSON.parse(localStorage.getItem(key)));
    } catch { /* Session-only settings still work. */ }
  }
  return preferences;
}

function hasCharacter(ctx) {
  return Boolean(ctx.edition && ctx.trip.assistant?.image);
}

function portrait(pose, trip) {
  // Only the separately hosted exhibition supplies these two small images.
  const source = pose === 'wave' ? trip.assistant.image : 'assets/poses.png';
  return `<span class="tw-portrait" data-pose="${pose}" aria-hidden="true"><img alt="" src="${esc(source)}"></span>`;
}

function sampleOnly({trip,edition}) {
  return !edition && trip.weather === false;
}

function tip(ctx) {
  const {t,trip,day,view,edition,phase} = ctx;
  if (view === 'map') return t('Pick a number to see a stop. Location is optional.','點選編號看景點，不必開啟定位。');
  if (view === 'journal' || view === 'place') return t('What would you like to remember from this stop?','這一站，有哪個小細節值得記下來？');
  if (view === 'weather' && sampleOnly(ctx)) return t('This guide shows sample weather only. Check a local forecast before you go.','這裡只有模擬天氣，出門前請另查當地預報。');
  if (view === 'weather') return edition ? t('Check the date above the forecast. The sample is fictional.','先看看預報上方的日期。「示範資料」是模擬天氣。') :
    t('Check the forecast for your first stop.','出發前，看看第一站的天氣。');
  if (edition && phase === 'before') return t('Save the guide while you’re online.','趁還有網路，先確認行程已經存好。');
  if (edition && phase === 'after') return t('Revisit a day in your journal.','挑一天，看看當時留下的筆記。');
  const city = esc(t(trip.days[day].city));
  return t('Day '+(day+1)+' · '+city, '第 '+(day+1)+' 天 · '+city);
}

export function companion(ctx, prefs = settings()) {
  const {t, trip, day, edition, view} = ctx;
  const name = t('Quick tools','旅途工具');
  const face = hasCharacter(ctx) && prefs.mascot ? portrait(poseFor(view),trip) : '';
  const title = face ? t('Xiaoli','小栗') : name;
  const action = (target, label, glyph, suffix='') =>
    `<a href="${target==='map' && ctx.mapTarget ? ctx.mapTarget : '#/'+target+suffix}" data-quick="${target}">${icon(glyph)}${label}</a>`;
  const suffix = '/'+day;
  return `<button type="button" data-top hidden aria-label="${t('Back to top','回到頁首')}">${icon('arrow')}</button>
    <button type="button" data-buddy aria-haspopup="dialog" aria-controls="quick-tools" aria-expanded="false"
      aria-label="${face ? title+' · '+name : name}">${face || icon('plus')}${face ? '<span class="tw-badge">'+icon('plus')+'</span>' : ''}</button>
    <dialog id="quick-tools" aria-labelledby="helper-title" aria-describedby="helper-tip">
      <div class="tw-head">${face}<div><h2 id="helper-title">${title}</h2><p id="helper-tip">${tip(ctx)}</p></div>
        <button type="button" data-close aria-label="${t('Close','關閉')}" autofocus>${icon('close')}</button></div>
      <div class="tw-actions">
        ${action('day', t('Day '+(day+1),'第 '+(day+1)+' 天'),'day',suffix)}
        ${action('map', t('Route map','路線地圖'),'map',suffix)}
        <button type="button" data-quick="camera">${icon('camera')}${t('Camera','拍照')}</button>
        ${action('journal', t('Journal','筆記'),'note',suffix)}
        ${action('weather', sampleOnly(ctx) ? t('Sample weather','模擬天氣') : t('Weather','天氣'),'sun',suffix)}
        ${action('install', t('Install guide','安裝教學'),'phone')}
      </div>
      <div class="tw-links">${action('offline', t('Offline access','離線使用'),'download')}
        ${edition ? action('credits', t('Story & photo credits','故事與影像出處'),'info') : ''}</div>
    </dialog>`;
}

function preview(ctx, index) {
  const { t, trip } = ctx;
  const names = [t('Waving','招手'),t('Map','看地圖'),t('Camera','拍照'),t('Winter hat','戴毛帽')];
  return `${portrait(poses[index],trip)}<span>${names[index]} · ${index+1}/4</span>`;
}

export function displaySettings(ctx) {
  const { t } = ctx, prefs = settings();
  const toggle = (id, title) =>
    `<label>${title}<input type="checkbox" data-pref="${id}" ${prefs[id] ? 'checked' : ''}></label>`;
  const option = (id, label) => `<option value="${id}" ${prefs.theme === id ? 'selected' : ''}>${label}</option>`;
  return `<section id="reading-settings" aria-labelledby="display-title">
    <h2 id="display-title">${t('Reading & display','閱讀與顯示')}</h2>
    <label>${t('Theme','配色')}<select data-pref="theme">
      ${option('system',t('Use device setting','跟隨系統'))}
      ${option('light',t('Light','淺色'))}
      ${option('dark',t('Dark','深色'))}
    </select></label>
    ${toggle('large', t('Larger text','放大文字'))}
    ${toggle('contrast', t('High contrast for outdoors','戶外高對比'))}
    ${toggle('motion', t('Page animations','頁面動態效果'))}
    ${hasCharacter(ctx) ? `<div class="tw-preview">
      <button type="button" data-preview aria-label="${t('Preview the next pose','預覽下一個姿勢')}" ${prefs.mascot?'':'hidden'}>${preview(ctx,0)}</button>
      <div>${toggle('mascot',t('Show Xiaoli','顯示小栗'))}
        <p>${t('Tap the picture to change poses. Hide Xiaoli to use the + button.','點圖看其他姿勢，關閉小栗後仍可用「＋」開啟工具。')}</p>
      </div></div>` : ''}
    <p role="status" data-display-status></p>
  </section>`;
}

export function mountCompanion(ctx) {
  destroy?.();
  const root = document.documentElement, prefs = settings();
  const controls = document.getElementById('reading-settings');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function apply() {
    const night = prefs.theme === 'dark' || (prefs.theme === 'system' && dark.matches);
    root.dataset.tone = night ? 'dark' : 'light';
    root.toggleAttribute('data-large',prefs.large);
    root.toggleAttribute('data-still',!prefs.motion || reduce.matches);
    root.toggleAttribute('data-contrast',prefs.contrast);
    const tint = night ? (prefs.contrast ? '#000000' : '#102024') : (prefs.contrast ? '#ffffff' : ctx.trip.theme.primary);
    document.querySelector('meta[name="theme-color"]').content = tint;
  }
  apply();
  dark.addEventListener?.('change',apply);
  reduce.addEventListener?.('change',apply);

  // Measure the navigation bar including safe area, text wrapping and zoom.
  const nav = document.querySelector('nav');
  const measure = () => {
    if (nav.offsetHeight) root.style.setProperty('--tw-nav',nav.offsetHeight+'px');
  };
  measure();
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  observer?.observe(nav);
  window.addEventListener('resize',measure);
  const dock = document.createElement('div');
  dock.id = 'trip-shortcuts';
  document.body.append(dock);
  let top;
  const onScroll = () => { top.hidden = window.scrollY < Math.min(200,window.innerHeight*.4); };
  function bindDock() {
    dock.innerHTML = companion(ctx,prefs);
    const launcher = dock.querySelector('[data-buddy]');
    const panel = dock.querySelector('#quick-tools');
    top = dock.querySelector('[data-top]');
    onScroll();
    top.onclick = () => {
      document.querySelector('header a')?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:root.hasAttribute('data-still')?'instant':'smooth'});
    };
    launcher.onclick = () => {
      panel.showModal();
      panel.scrollTop = 0;
      launcher.setAttribute('aria-expanded','true');
    };
    panel.onclose = () => launcher.setAttribute('aria-expanded','false');
    panel.onclick = event => {
      const action = event.target.closest('[data-quick]');
      if (event.target === panel || event.target.closest('[data-close]') || action) panel.close();
      if (action?.dataset.quick === 'camera') ctx.openCamera();
    };
  }
  bindDock();
  window.addEventListener('scroll',onScroll,{passive:true});
  if (controls) {
    const sample = controls.querySelector('[data-preview]');
    let index = 0;
    if (sample) sample.onclick = () => {
      index = (index+1)%poses.length;
      sample.innerHTML = preview(ctx,index);
    };
    controls.onchange = event => {
      const input = event.target, id = input.dataset.pref;
      if (!Object.hasOwn(defaults,id)) return;
      prefs[id] = id === 'theme' ? cleanPreferences({theme:input.value}).theme : input.checked;
      apply();
      measure();
      if (id === 'mascot') {
        if (sample) sample.hidden = !prefs.mascot;
        bindDock();
      }
      const status = controls.querySelector('[data-display-status]');
      try {
        localStorage.setItem(key,JSON.stringify(prefs));
        status.textContent = '';
      } catch {
        status.textContent = ctx.t('This preference will reset when you reload.','偏好暫存於本頁，重新整理後會重設。');
      }
    };
  }
  destroy = () => {
    dark.removeEventListener?.('change',apply);
    reduce.removeEventListener?.('change',apply);
    observer?.disconnect();
    window.removeEventListener('resize',measure);
    window.removeEventListener('scroll',onScroll);
    dock.remove();
  };
  return prefs.mascot;
}
