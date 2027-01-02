import { localDate } from './core.js';

// Each view owns a detached-on-navigation element. Late geolocation, network
// and IndexedDB callbacks never replace a newer day's screen.
export function mountField(root, options) {
  const node = document.createElement('div');
  node.className = 'field';
  root.replaceChildren(node);
  const render = { map: routeMap, weather: forecast, journal: journal }[options.view];
  render(node, { ...options, itinerary: options.trip.days[options.day] });
}

const radians = degrees => degrees * Math.PI / 180;
const wrap = lng => ((lng + 180) % 360 + 360) % 360 - 180;

export function distanceKm(a, b) {
  const h = Math.sin(radians(b.lat - a.lat) / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) *
    Math.sin(radians(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}

// Local equirectangular projection, centered in a 348 × 256 drawing. Keep
// successive stops close when crossing the antimeridian. This is a diagram.
export function projectRoute(stops, user) {
  let lng = stops[0].lng;
  const points = stops.map(p => ({ x: lng += wrap(p.lng - lng), y: -p.lat }));
  if (user) {
    const mid = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    points.push({ x: mid + wrap(user.lng - mid), y: -user.lat });
  }
  const bounds = axis => {
    const values = points.map(p => p[axis]);
    const min = Math.min(...values), max = Math.max(...values);
    return { center: (max + min) / 2, size: max - min };
  };
  const x = bounds('x'), y = bounds('y');
  const aspect = Math.max(0.001, Math.cos(radians(y.center)));
  const scale = Math.min(276 / Math.max(x.size * aspect, 0.001), 174 / Math.max(y.size, 0.001));
  return points.map(p => ({
    x: +(174 + (p.x - x.center) * aspect * scale).toFixed(2),
    y: +(128 + (p.y - y.center) * scale).toFixed(2)
  }));
}

// Offset only the badges. The dashed route, navigation links and distances
// always use the original stops. Selection never changes the layout.
export function layoutMarkers(points, pin) {
  const markers = [];
  const compass = { x: 323, y: 24 };
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const free = p => distance(p, compass) >= 42 && (!pin || distance(p, pin) >= 44) &&
    markers.every(m => Math.max(Math.abs(p.x - m.x), Math.abs(p.y - m.y)) >= 56);
  let height = 256;
  function place(anchor) {
    const clear = p => free(p) && points.every(q => q === anchor || distance(p, q) >= 23);
    if (clear(anchor)) return anchor;
    // Search nearby first, leaving room for the original anchor dots.
    for (let radius = 28; radius <= 84; radius += 8) {
      for (let i = 0; i < 24; i++) {
        const angle = i * Math.PI / 12;
        const x = Math.round(anchor.x + radius * Math.cos(angle));
        const y = Math.round(anchor.y + radius * Math.sin(angle));
        if (x >= 28 && x <= 320 && y >= 28 && y <= 228 && clear({ x, y })) return { x, y };
      }
    }
    // A very dense custom itinerary can grow downwards without shrinking taps.
    for (let y = 44; ; y += 56) {
      for (let x = 34; x <= 314; x += 56) {
        if (clear({ x, y })) {
          height = Math.max(height, y + 44);
          return { x, y };
        }
      }
    }
  }
  for (const point of points) markers.push(place(point));
  return { markers, height };
}

// If a browser blocks removal, keep the setting off for the rest of this tab.
const disabledHere = new Set();

function routeMap(node, { itinerary, trip, day, t, esc, icon, go, stop: initial, onMapSelect, mapOpening = true }) {
  const stops = itinerary.stops;
  let selected = Number.isInteger(initial) && initial >= 0 && initial < stops.length ? initial : 0, user;
  const key = 'tripweave:locate:' + JSON.stringify([new URL('.', document.baseURI).pathname, trip.id]);
  let request = 0;
  node.innerHTML = `
    <section class="atlas">
      <div class="atlas-head">
        <span>${icon('map')}${t('Route sketch', '路線示意圖')}</span>
        <button class="field-action light" data-locate>${icon('locate')}${t('Locate me', '我的位置')}</button>
      </div>
      <div class="atlas-plot"></div>
      <div class="atlas-caption"></div>
    </section>
    <label class="atlas-option">
      <input type="checkbox" data-auto-locate autocomplete="off" aria-describedby="locate-help">
      ${t('Locate me when I reopen the map', '下次開地圖時自動定位')}
    </label>
    <p class="field-help" id="locate-help">${t(
      'With permission, each map opens with one location check. Only this setting is saved. No background tracking.',
      '已授權時，每次開啟地圖只定位一次。只記住開關設定，不儲存位置，也不在背景追蹤。'
    )}</p>
    <div role="status" class="field-status"></div>
    <button class="field-action light" data-nearest hidden>${t('Select nearest stop', '選取最近一站')}</button>
    <div class="atlas-card"></div>
    <p class="field-help atlas-note">${t(
      'Google Maps receives the destination and determines your starting point.',
      '只傳送目的地給 Google 地圖，起點由 Google 地圖判斷。'
    )}</p>
    <div class="atlas-list">${stops.map((s, i) => `
      <button data-pick="${i}">
        <span class="atlas-badge">${i + 1}</span><span>${esc(t(s.title))}</span>
        <time>${esc(s.time)}</time>
      </button>`).join('')}</div>`;
  const locate = node.querySelector('[data-locate]');
  const auto = node.querySelector('[data-auto-locate]');
  const nearest = node.querySelector('[data-nearest]');
  const status = node.querySelector('[role=status]');
  const plot = node.querySelector('.atlas-plot');
  const card = node.querySelector('.atlas-card');

  function draw() {
    const points = projectRoute(stops, user);
    const pin = user && points.pop();
    const { markers, height } = layoutMarkers(points, pin);
    const leaders = points.map((p, i) => p === markers[i] ? '' : `
      <line x1="${p.x}" y1="${p.y}" x2="${markers[i].x}" y2="${markers[i].y}"/>
      <circle cx="${p.x}" cy="${p.y}" r="3"/>`).join('');
    node.querySelector('.atlas-caption').textContent =
      (leaders ? t('Solid lines point to the stops. ', '實線連到景點位置。') : '') +
      t('Dashes show the visit order. Use Maps for directions.', '虛線表示行程順序，導航請開啟地圖。');
    plot.innerHTML = `
      <svg viewBox="0 0 348 ${height}" role="group" aria-label="${esc(t('Select a stop', '選擇景點'))}">
        <g class="compass" aria-hidden="true">
          <text x="323" y="20">N</text><path d="M323 24l-5 13 5-3 5 3z"/>
        </g>
        <polyline class="route-line" points="${points.map(p => p.x + ',' + p.y).join(' ')}"/>
        <g class="atlas-leaders" aria-hidden="true">${leaders}</g>
        ${markers.map((marker, i) => `
          <g data-marker="${i}" role="button" tabindex="0" aria-pressed="${i === selected}"
             aria-label="${i + 1}. ${esc(t(stops[i].title))}" transform="translate(${marker.x} ${marker.y})">
            <circle r="26.5" fill="transparent"/><circle class="route-pin" r="${i === selected ? 17 : 14}"/>
            <text y="5">${i + 1}</text>
          </g>`).join('')}
        ${pin ? `<g class="atlas-user" transform="translate(${pin.x} ${pin.y})" aria-hidden="true">
          <circle r="16" opacity=".17"/><circle r="6" stroke="#fff" stroke-width="2"/>
        </g>` : ''}
      </svg>`;
    for (const button of node.querySelectorAll('[data-pick]')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.pick) === selected));
    }
    const stop = stops[selected];
    const destination = encodeURIComponent(stop.lat + ',' + stop.lng);
    card.innerHTML = `
      <div><small>${esc(stop.time)} · ${esc(t(itinerary.city))}</small>
        <button data-place>${esc(t(stop.title))}${icon('chevron')}</button></div>
      <div class="field-actions">
        <a class="field-action light" target="_blank" rel="noopener noreferrer"
           href="https://www.google.com/maps/search/?api=1&amp;query=${destination}">
          ${icon('pin')}Google Maps</a>
        <a class="field-action" data-walk target="_blank" rel="noopener noreferrer"
           href="https://www.google.com/maps/dir/?api=1&amp;destination=${destination}&amp;travelmode=walking&amp;dir_action=navigate">
          ${icon('arrow')}${t('Walk there', '步行導航')}</a>
      </div>`;
    card.querySelector('[data-place]').onclick = () => go('place', day, selected);
  }
  function select(index, focus = false) {
    selected = index;
    onMapSelect?.(selected);
    draw();
    if (focus) plot.querySelector(`[data-marker="${selected}"]`).focus();
  }
  plot.onclick = e => {
    const marker = e.target.closest('[data-marker]');
    if (marker) select(Number(marker.dataset.marker));
  };
  plot.onkeydown = e => {
    const marker = e.target.closest('[data-marker]');
    if (marker && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      select(Number(marker.dataset.marker), true);
    }
  };
  node.querySelector('.atlas-list').onclick = e => {
    const button = e.target.closest('[data-pick]');
    if (button) select(Number(button.dataset.pick));
  };
  function clearPosition() {
    request++;
    user = null;
    nearest.hidden = true;
    nearest.onclick = null;
    locate.disabled = false;
    status.textContent = '';
    locate.innerHTML = icon('locate') + t('Locate me', '我的位置');
    draw();
  }
  function remembered() {
    try { return !disabledHere.has(key) && localStorage.getItem(key) === '1'; }
    catch { return false; }
  }
  auto.checked = remembered();
  auto.onchange = () => {
    if (!auto.checked) clearPosition();
    try {
      if (auto.checked) {
        localStorage.setItem(key, '1');
        disabledHere.delete(key);
        if (!user && !locate.disabled) status.textContent = t(
          'Saved. To grant permission, tap Locate me.',
          '已儲存。若尚未授權，請點「我的位置」。'
        );
      } else localStorage.removeItem(key);
    } catch {
      disabledHere.add(key);
      auto.checked = false;
      status.textContent = t(
        'Could not save the setting. Automatic location is off for this session.',
        '無法儲存設定，本次瀏覽已停用自動定位。'
      );
    }
  };
  function locateOnce(automatic) {
    const id = ++request;
    const original = selected;
    const current = () => id === request && node.isConnected !== false;
    locate.disabled = true;
    status.textContent = t('Finding your position…', '正在定位…');
    const fail = () => {
      if (!current()) return;
      locate.disabled = false;
      status.textContent = t('Location unavailable. Check location permissions or use the stop list.', '無法定位，請檢查定位權限或使用景點清單。');
    };
    try {
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        if (!current()) return;
        if (automatic && (!remembered() || document.visibilityState === 'hidden')) return clearPosition();
        if (!Number.isFinite(coords?.latitude) || Math.abs(coords.latitude) > 90 ||
            !Number.isFinite(coords.longitude) || Math.abs(coords.longitude) > 180) return fail();
        locate.disabled = false;
        user = { lat: coords.latitude, lng: coords.longitude };
        const km = stops.map(s => distanceKm(s, user));
        const index = km.indexOf(Math.min(...km));
        // Preserve deep links and choices made while an automatic fix was pending.
        if (!automatic && selected === original) select(index);
        else draw();
        locate.innerHTML = icon('close') + t('Hide position', '隱藏位置');
        const distance = km[index] < 1 ? Math.round(km[index] * 1000) + ' m' : km[index].toFixed(1) + ' km';
        const name = t(stops[index].title);
        status.textContent = t(
          `The blue dot marks your position. The closest stop is ${name}, about ${distance} away in a straight line.`,
          `藍點是你目前的位置。最近一站是「${name}」，直線距離約 ${distance}。`
        );
        nearest.hidden = false;
        nearest.onclick = () => select(index, true);
      }, fail, { timeout: 10000, maximumAge: 30000 });
    } catch {
      fail();
    }
  }
  locate.onclick = () => user ? clearPosition() : locateOnce(false);
  draw();
  if (mapOpening && auto.checked && document.visibilityState !== 'hidden') checkPermission();

  async function checkPermission() {
    const id = request;
    let permission;
    try { permission = await navigator.permissions.query({ name: 'geolocation' }); }
    catch { /* Older browsers can still locate on a manual tap. */ }
    if (request !== id || node.isConnected === false || document.visibilityState === 'hidden' ||
        !auto.checked || !remembered()) return;
    if (permission?.state === 'granted') locateOnce(true);
    else status.textContent = t(
      'Automatic location needs existing permission. Tap Locate me to try manually.',
      '自動定位需要瀏覽器已授權。可點「我的位置」手動定位。'
    );
  }
}

const sample = [
  { code: 1, lo: 14, hi: 22, rain: 10 },
  { code: 3, lo: 13, hi: 19, rain: 30 },
  { code: 61, lo: 12, hi: 17, rain: 75 }
];

export function weatherUrl(stop, timeZone = 'auto') {
  const params = new URLSearchParams({
    latitude: stop.lat.toFixed(2), longitude: stop.lng.toFixed(2), timezone: timeZone,
    forecast_days: '3', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  });
  return 'https://api.open-meteo.com/v1/forecast?' + params;
}

// Open-Meteo daily WMO codes. Don't turn an unknown or malformed code into rain.
const weatherLabels = new Map([
  [[0], 'Clear', '晴天'],
  [[1], 'Mostly clear', '晴時多雲'],
  [[2], 'Partly cloudy', '多雲時晴'],
  [[3], 'Overcast', '陰天'],
  [[45, 48], 'Fog', '有霧'],
  [[51, 53, 55], 'Drizzle', '毛毛雨'],
  [[56, 57], 'Freezing drizzle', '凍毛雨'],
  [[61, 63, 65], 'Rain', '降雨'],
  [[66, 67], 'Freezing rain', '凍雨'],
  [[71, 73, 75, 77], 'Snow', '降雪'],
  [[80, 81, 82], 'Showers', '陣雨'],
  [[85, 86], 'Snow showers', '陣雪'],
  [[95, 97], 'Thunderstorms', '雷雨'],
  [[96, 99], 'Thunderstorms with hail', '雷雨伴隨冰雹']
].flatMap(([codes, en, zh]) => codes.map(code => [code, [en, zh]])));

export function readForecast({ daily }) {
  // Civil dates use UTC for arithmetic only. A local DST transition must
  // neither invalidate adjacent days nor allow a skipped day through.
  let previous;
  return [0, 1, 2].map(i => {
    const date = daily.time[i], code = daily.weather_code[i], lo = daily.temperature_2m_min[i];
    const hi = daily.temperature_2m_max[i], rain = daily.precipitation_probability_max?.[i];
    const stamp = typeof date === 'string' ? Date.parse(date) : NaN;
    if (!Number.isFinite(stamp) || date.startsWith('0000') || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        new Date(stamp).toISOString().slice(0, 10) !== date ||
        (i > 0 && stamp - previous !== 86400000)) throw Error('Invalid forecast dates');
    previous = stamp;
    if (rain != null && (!Number.isFinite(rain) || rain < 0 || rain > 100)) throw Error('Invalid precipitation probability');
    if (!weatherLabels.has(code) || ![lo, hi].every(Number.isFinite) || lo > hi) throw Error('Incomplete forecast');
    return { date, code, lo: Math.round(lo), hi: Math.round(hi), rain: rain ?? null };
  });
}

function forecast(node, { itinerary, trip, edition, lang, t, esc, icon }) {
  const stop = itinerary.stops[0];
  // A custom guide can explicitly opt out of weather requests. The published
  // showcase starts on the fictional sample with a separate live action.
  const enabled = edition || trip.weather !== false;
  node.innerHTML = `
    <section class="sky-card">
      <div class="field-kicker">${icon('sun')}${t('Three-day outlook', '三日天氣')}</div>
      <h3>${esc(t(itinerary.city))}</h3>
      <p>${esc(t(stop.title))}</p>
      <div class="sky-results"></div>
    </section>
    <div role="status" class="field-status"></div>
    ${enabled ? `<div class="field-actions">
      <button class="field-action" data-forecast aria-describedby="forecast-help">${icon('sun')}${t('Get local forecast', '查詢當地實際預報')}</button>
      <button class="field-action light" data-sample>${t('View sample', '查看範例')}</button>
    </div>
    <p class="field-help" id="forecast-help">${t(
      'The forecast starts today at the destination, regardless of the itinerary date. Tap to send Open-Meteo the approximate coordinates of the first stop above. The app never uses your GPS for weather.',
      '實際預報從目的地的今天起算，與行程日期無關。點選查詢才會連網，只將上方第一站的概略座標傳給 Open-Meteo，不使用你的定位。'
    )}</p>
    <p class="field-help"><a href="https://open-meteo.com/" rel="noopener noreferrer" target="_blank">${t('Forecast by Open-Meteo', '預報資料來自 Open-Meteo')}</a>
    · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" target="_blank">CC BY 4.0</a>
    · ${t('Rounded to °C', '攝氏溫度取整數')}</p>` :
    `<p class="field-help">${t('These examples stay the same for every stop. Check the local forecast before you go.', '各站都使用同一組示範資料。出發前請另查當地天氣預報。')}</p>`}`;
  const live = node.querySelector('[data-forecast]');
  const demo = node.querySelector('[data-sample]');
  const results = node.querySelector('.sky-results');
  const status = node.querySelector('[role=status]');

  function display(rows, example) {
    const formatter = new Intl.DateTimeFormat(lang, { timeZone: 'UTC', month: 'short', day: 'numeric' });
    const labels = [t('Sample day', '示範首日'), t('Next day', '翌日'), t('Two days later', '第三日')];
    results.innerHTML = `
      <div class="sky-label">${example ? t('Sample · fictional weather', '示範資料 · 非實際預報') :
        t(`Forecast from ${rows[0].date} · local time`, `實際預報 · 當地 ${rows[0].date} 起`)}</div>
      ${rows.map(({ date, code, lo, hi, rain }, i) => `
        <div class="sky-day">
          <div><strong>${example ? labels[i] : formatter.format(new Date(date))}</strong>
          <span>${t(...weatherLabels.get(code))}</span></div>
          <span>${t('Precip.', '降水機率')} ${rain === null ? '—' : rain + '%'}</span>
          <b>${lo}° – ${hi}°C</b>
        </div>`).join('')}`;
  }
  if (edition || !enabled) display(sample, true);
  if (!enabled) return;
  demo.onclick = () => {
    display(sample, true);
    status.textContent = t('Showing a built-in sample.', '正在顯示內建範例。');
  };
  live.onclick = async () => {
    if (live.disabled) return;
    if (navigator.onLine === false) {
      display(sample, true);
      status.textContent = t('Offline. Showing the sample until you reconnect and check again.', '目前離線，先顯示範例。連網後請重新查詢。');
      return;
    }
    results.replaceChildren();
    live.disabled = demo.disabled = true;
    status.textContent = t('Checking the forecast…', '正在查詢預報…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(weatherUrl(stop), {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error'
      });
      if (!response.ok) throw Error('Weather unavailable');
      const data = await response.json();
      const rows = readForecast(data);
      if (typeof data.timezone !== 'string' || rows[0].date !== localDate(data.timezone)) {
        throw Error('Not a forecast for today');
      }
      if (node.isConnected === false) return;
      display(rows, false);
      status.textContent = t('Forecast updated.', '預報已更新。');
    } catch {
      if (node.isConnected === false) return;
      if (edition) {
        display(sample, true);
        status.textContent = t('Forecast unavailable. Showing the sample. Try again later.', '暫時查不到預報，先顯示範例，請稍後再試。');
      } else {
        status.textContent = t('Forecast unavailable. Try again or open the sample.', '暫時查不到預報，請重試或查看範例。');
      }
    } finally {
      clearTimeout(timer);
      live.disabled = demo.disabled = false;
    }
  };
}

// Separate static deployments on one origin as well as trips and days.
export function journalScope(path, tripId, day) {
  return JSON.stringify([path, tripId, day]);
}

// Open only for the operation. Resolve after commit, so a quota failure
// cannot show a success message or erase the user's draft.
export function journalStore(scope, method, entry) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('tripweave-journal', 1);
    open.onupgradeneeded = () => {
      const store = open.result.createObjectStore('entries', { keyPath: ['scope', 'id'] });
      store.createIndex('byDay', 'scope');
    };
    open.onerror = () => reject(open.error);
    let blocked = false;
    open.onblocked = () => {
      blocked = true;
      reject(Error('Journal blocked'));
    };
    open.onsuccess = () => {
      const db = open.result;
      try {
        if (blocked) return;
        const transaction = db.transaction('entries', method === 'list' ? 'readonly' : 'readwrite');
        const store = transaction.objectStore('entries');
        let request;
        if (method === 'list') request = store.index('byDay').getAll(scope);
        else if (method === 'add') request = store.add({ ...entry, scope });
        else if (method === 'delete') request = store.delete([scope, entry.id]);
        else throw Error('Unknown journal operation');
        transaction.onabort = () => reject(transaction.error);
        transaction.oncomplete = () => resolve(request.result);
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

// Re-encode locally to constrain browser storage and discard file metadata.
export async function photoJPEG(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type) || file.size > 12 * 1024 * 1024) {
    throw Error('Unsupported photo');
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const ratio = Math.min(1, 1440 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const graphics = canvas.getContext('2d');
    graphics.fillStyle = '#fff';
    graphics.fillRect(0, 0, canvas.width, canvas.height);
    graphics.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL('image/jpeg', 0.8);
    if (!result.startsWith('data:image/jpeg;base64,')) throw Error('No photo');
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Unsaved content lives for this tab's current page only. Day changes,
// language switches and the Back button can remount the same form.
const drafts = new Map();

function journal(node, { day, trip, t, lang, esc, icon, itinerary }) {
  const scope = journalScope(new URL('.', document.baseURI).pathname, trip.id, day);
  node.innerHTML = `
    <form class="field-book">
      <label class="field-kicker" for="field-entry">${icon('note')}${esc(t(itinerary.city))}</label>
      <textarea id="field-entry" maxlength="4000" rows="4" aria-label="${t('Journal entry', '旅行筆記')}"
        placeholder="${esc(t('What would you like to remember?', '今天有什麼想記住的事？'))}"></textarea>
      <div class="field-preview" hidden>
        <img alt="${t('Photo preview', '照片預覽')}">
        <button type="button" class="field-action light" data-remove>${icon('close')}${t('Remove', '移除')}</button>
      </div>
      <div class="field-actions">
        <button type="button" class="field-action light" data-camera>${icon('camera')}${t('Camera', '拍照')}</button>
        <button type="button" class="field-action light" data-photo>${icon('plus')}${t('Photo', '選圖')}</button>
        <input type="file" accept="image/*" hidden>
        <button class="field-action" type="submit">${icon('check')}${t('Save', '儲存')}</button>
      </div>
    </form>
    <div role="status" class="field-status"></div>
    <p class="field-help">${t(
      'Save before reloading or closing the page. Entries stay in this browser and can be lost if you clear site data. Back up important photos.',
      '關閉或重新整理前請先儲存。筆記只存在這個瀏覽器，清除網站資料就會消失。重要的照片請另外備份。'
    )}</p>
    <div class="field-entries"></div>`;

  const form = node.querySelector('form');
  const draft = form.querySelector('textarea');
  const input = form.querySelector('input');
  const preview = form.querySelector('.field-preview');
  const image = preview.querySelector('img');
  const status = node.querySelector('[role=status]');
  const list = node.querySelector('.field-entries');
  const error = t('Cannot access the journal. Check browser storage settings and free space.', '無法存取筆記，請檢查瀏覽器儲存權限與剩餘空間。');
  const state = drafts.get(scope) ?? { text: '', photo: '' };
  let epoch = 0;

  function remember() {
    if (state.text || state.photo || state.pending) drafts.set(scope, state);
    else drafts.delete(scope);
  }
  draft.oninput = () => {
    state.text = draft.value;
    remember();
  };
  function restore(updated = false) {
    draft.value = state.text;
    if (state.photo) image.src = state.photo;
    else image.removeAttribute('src');
    preview.hidden = !state.photo;
    for (const control of node.querySelectorAll('form button, textarea, [data-delete]')) {
      control.disabled = Boolean(state.pending);
    }
    if (updated) refresh();
  }
  // A photo decode or database write can finish after a language switch.
  // Notify the most recent form only and release its reference promptly.
  function lock() {
    state.pending = restore;
    remember();
    restore();
  }
  function unlock(updated = false) {
    const notify = state.pending;
    delete state.pending;
    remember();
    notify(updated);
  }

  function removePhoto() {
    input.value = '';
    state.photo = '';
    status.textContent = '';
    remember();
    restore();
  }

  async function refresh() {
    const current = ++epoch;
    try {
      const entries = await journalStore(scope, 'list');
      if (current !== epoch) return;
      entries.sort((a, b) => b.created - a.created);
      const format = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short', timeZone: trip.timeZone });
      list.innerHTML = entries.map((entry, i) => `
        <article class="field-entry">
          <div>
            <time>${esc(format.format(entry.created))} · ${esc(trip.timeZone)}</time>
            <button data-delete="${i}" aria-label="${t('Delete entry', '刪除筆記')} ${i + 1}">${icon('trash')}</button>
          </div>
          ${entry.text ? `<p>${esc(entry.text)}</p>` : ''}
          ${/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(entry.photo)
            ? `<img loading="lazy" src="${entry.photo}" alt="${t('Journal photo', '筆記照片')}">` : ''}
        </article>`).join('');
      list.onclick = async e => {
        const button = e.target.closest('[data-delete]');
        if (!button || state.pending) return;
        if (!window.confirm(t('Delete this entry and its photo from this device?', '要從此裝置刪除這則筆記及照片嗎？'))) return;
        lock();
        try {
          await journalStore(scope, 'delete', entries[Number(button.dataset.delete)]);
          button.closest('article').remove();
          status.textContent = t('Entry deleted.', '筆記已刪除。');
        } catch {
          status.textContent = error;
        } finally {
          unlock(true);
        }
      };
    } catch {
      if (current === epoch) status.textContent = error;
    }
  }
  form.querySelector('[data-remove]').onclick = removePhoto;
  form.querySelector('[data-camera]').onclick = () => {
    input.setAttribute('capture', 'environment');
    input.click();
  };
  form.querySelector('[data-photo]').onclick = () => {
    input.removeAttribute('capture');
    input.click();
  };
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    lock();
    status.textContent = t('Preparing photo…', '正在處理照片…');
    try {
      state.photo = await photoJPEG(file);
      status.textContent = t('Photo ready. Save to keep it.', '照片已就緒，按儲存筆記即可保存。');
    } catch {
      status.textContent = t('Could not add the photo. Try a JPEG or PNG up to 12 MB.', '無法加入照片，請試用 12 MB 以內的 JPEG 或 PNG。');
    } finally {
      input.value = '';
      unlock();
    }
  };
  form.onsubmit = async e => {
    e.preventDefault();
    if (state.pending) return;
    state.text = draft.value;
    const text = state.text.trim();
    if (!text && !state.photo) {
      status.textContent = t('Write a note or add a photo first.', '請先寫點文字或加入照片。');
      draft.focus();
      return;
    }
    lock();
    try {
      const id = crypto.getRandomValues(new Uint32Array(4)).join('-');
      await journalStore(scope, 'add', { id, created: Date.now(), text, photo: state.photo });
      state.text = state.photo = '';
      status.textContent = t('Saved on this browser.', '已儲存到此瀏覽器。');
    } catch {
      status.textContent = error;
    } finally {
      unlock(true);
    }
  };
  if (state.pending) state.pending = restore;
  restore(true);
}
