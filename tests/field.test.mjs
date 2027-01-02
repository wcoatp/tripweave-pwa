import test from 'node:test';
import assert from 'node:assert/strict';
import { dateAt, esc, localDate, translator } from '../src/core.js';
import {
  distanceKm, projectRoute, layoutMarkers, weatherUrl, readForecast, mountField,
  journalScope, journalStore
} from '../src/field.js';

const origin = { lat: 0, lng: 0 };
const east = { lat: 0, lng: 1 };
const north = { lat: 1, lng: 0 };

test('route diagram keeps north above and east to the right', () => {
  const [a, b, c] = projectRoute([origin, east], north);
  assert.ok(a.x < b.x);
  assert.ok(c.y < a.y);
  assert.equal(a.x, c.x);
  assert.equal(b.y, a.y);
  assert.ok(Math.abs(distanceKm(origin, east) - 111.195) < 0.001);
  assert.equal(distanceKm(origin, origin), 0);
});

test('single-stop, repeated, polar and dateline routes remain on screen', () => {
  const centered = { x: 174, y: 128 };
  assert.deepEqual(projectRoute([north]), [centered]);
  assert.deepEqual(projectRoute([north, north]), [centered, centered]);
  const a = { lat: 0, lng: 179.9 }, b = { lat: 0, lng: -179.9 };
  assert.ok(distanceKm(a, b) < 23);
  const [first, last, here] = projectRoute([a, b], { lat: 0, lng: 180 });
  assert.ok(first.x < here.x && here.x < last.x);
  const points = projectRoute([{ lat: 90, lng: 180 }, { lat: -90, lng: -180 }], origin);
  assert.ok(points.every(p => p.x >= 36 && p.x <= 312 && p.y >= 41 && p.y <= 215));
});

test('close stops have separate touch targets and keep their projected anchors', () => {
  // Upper left, lower centre and lower right clusters from the route review.
  const routes = [
    [[130, 41], [127, 60], [221, 215]],
    [[186, 41], [180, 193], [162, 215]],
    [[293, 184], [277, 215], [55, 41]],
    Array(40).fill([174, 128])
  ];
  for (const route of routes) {
    const points = route.map(([x, y]) => Object.freeze({ x, y }));
    for (const pin of [undefined, { ...points[1] }]) {
      const { markers, height } = layoutMarkers(points, pin);
      assert.equal(markers.length, route.length);
      assert.deepEqual(points.map(p => [p.x, p.y]), route);
      if (route.length === 3) assert.equal(height, 256);
      markers.forEach(({ x, y }, i) => {
        assert.ok(x >= 27 && x <= 321 && y >= 27 && y <= height - 27);
        if (pin) assert.ok(Math.hypot(x - pin.x, y - pin.y) >= 44);
        for (const p of markers.slice(0, i)) assert.ok(Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) >= 53);
      });
    }
  }
  const wide = projectRoute([origin, east]);
  assert.deepEqual(layoutMarkers(wide).markers, wide);
});

test('forecast query carries only approximate coordinates and public settings', () => {
  const u = new URL(weatherUrl({ lat: 38.7076, lng: -9.1366, title: 'private' }, 'Europe/Lisbon'));
  assert.equal(u.origin, 'https://api.open-meteo.com');
  assert.deepEqual(Object.fromEntries(u.searchParams), {
    latitude: '38.71', longitude: '-9.14', timezone: 'Europe/Lisbon',
    forecast_days: '3', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  });
});

const daily = {
  time: ['2027-01-01', '2027-01-02', '2027-01-03'],
  weather_code: [3, 0, 80],
  temperature_2m_min: [-1.2, 1, 2],
  temperature_2m_max: [4.8, 10, 12],
  precipitation_probability_max: [null, 0, 78]
};

function forecastResponse(timezone = 'UTC', offset = 0) {
  const today = localDate(timezone);
  const time = [0, 1, 2].map(i => dateAt(today, offset + i));
  return new Response(JSON.stringify({ timezone, daily: { ...daily, time } }));
}

test('forecast leaves missing rain unknown and rejects partial temperatures', () => {
  const [first, second] = readForecast({ daily });
  assert.deepEqual(first, { date: daily.time[0], code: 3, lo: -1, hi: 5, rain: null });
  assert.equal(second.rain, 0);
  assert.throws(() => readForecast({ daily: { ...daily, temperature_2m_min: [null, 1, 2] } }));
  assert.throws(() => readForecast({ daily: { ...daily, time: [] } }));
  for (const code of [-1, 4, 3.5, '0', 100]) {
    assert.throws(() => readForecast({ daily: { ...daily, weather_code: [0, code, 1] } }));
  }
});

test('forecast requires three consecutive valid calendar days', () => {
  const parse = time => readForecast({ daily: { ...daily, time } });
  for (const invalid of [
    ['2027-02-28', '2027-02-29', '2027-03-02'],
    ['2027-04-31', '2027-05-02', '2027-05-03'],
    ['2027-01-01', '2027-01-01', '2027-01-02'],
    ['2027-01-03', '2027-01-02', '2027-01-01'],
    ['2027-01-01', '2027-01-02', '2027-01-04'],
    ['2027-01-01', '2027-01-02', '2027-01-03T00:00Z'],
    ['0000-12-31', '0001-01-01', '0001-01-02']
  ]) assert.throws(() => parse(invalid), /Invalid forecast dates/);
  for (const valid of [
    ['2028-02-28', '2028-02-29', '2028-03-01'],
    ['2027-12-31', '2028-01-01', '2028-01-02'],
    ['2027-03-27', '2027-03-28', '2027-03-29']
  ]) assert.deepEqual(parse(valid).map(row => row.date), valid);
});

test('forecast checks inclusive probability bounds, preserving missing observations', () => {
  const parse = values => readForecast({ daily: { ...daily, precipitation_probability_max: values } });
  assert.deepEqual(parse([0, 50.5, 100]).map(row => row.rain), [0, 50.5, 100]);
  assert.deepEqual(parse(undefined).map(row => row.rain), [null, null, null]);
  for (const value of [-0.1, 100.01, NaN, Infinity, '50']) {
    assert.throws(() => parse([0, value, null]), /Invalid precipitation probability/);
  }
});

// Browser-free fixture with separate control and result nodes. Throwing fetch
// and geolocation spies make unsolicited permission or network work visible.
function fixture(t, view, options = {}) {
  const nodes = new Map();
  const element = () => ({
    innerHTML: '', textContent: '',
    querySelector(selector) {
      if (!nodes.has(selector)) nodes.set(selector, element());
      return nodes.get(selector);
    },
    querySelectorAll() { return []; },
    setAttribute(k, v) { this[k] = v; },
    removeAttribute(k) { delete this[k]; },
    click() {},
    focus() { this.focused = true; },
    replaceChildren() { this.innerHTML = ''; }
  });
  const node = element();
  const mock = (key, value) => {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
  };
  const fetchSpy = t.mock.fn(async () => forecastResponse());
  const locate = t.mock.fn(success => success({ coords: { latitude: 1.0012, longitude: 0.003 } }));
  const stored = new Map();
  mock('localStorage', {
    getItem: k => stored.get(k) ?? null,
    setItem: (k, value) => stored.set(k, value),
    removeItem: k => stored.delete(k)
  });
  mock('document', { baseURI: 'https://example.org/trip/', createElement: () => node });
  mock('navigator', { onLine: true, geolocation: { getCurrentPosition: locate } });
  mock('fetch', fetchSpy);
  const title = { en: 'A & B', 'zh-TW': '一號站' };
  const stops = [{ ...origin, time: '08:00', title }, { ...north, time: '09:00', title: { en: '<second>' } }];
  const trip = { id: 'sample', timeZone: 'UTC', days: [{ city: title, stops }, { city: title, stops }], ...options };
  const go = t.mock.fn(), onMapSelect = t.mock.fn();
  function remount(day = 0, lang = 'en', stop, mapOpening = true) {
    nodes.clear();
    mountField(element(), { view, trip, day, stop, onMapSelect, mapOpening, edition: trip.edition === 'showcase',
      t: translator(lang), lang, esc, icon: () => '', go });
  }
  remount();
  return { node, find: s => nodes.get(s), fetchSpy, locate, go, onMapSelect, remount, mock, stored, trip };
}

test('map selection survives a language change and routes all input methods to the same stop', t => {
  const { find, onMapSelect, remount, go } = fixture(t, 'map');
  assert.equal(onMapSelect.mock.callCount(), 0);
  find('.atlas-list').onclick({ target: { closest: () => ({ dataset: { pick: '1' } }) } });
  assert.deepEqual(onMapSelect.mock.calls[0].arguments, [1]);
  remount(0, 'zh-TW', 1);
  assert.match(find('.atlas-card').innerHTML, /query=1%2C0"/);
  assert.match(find('.atlas-plot').innerHTML, /data-marker="1"[^>]*aria-pressed="true"/);
  find('[data-place]').onclick();
  assert.deepEqual(go.mock.calls[0].arguments, ['place', 0, 1]);
  const plot = find('.atlas-plot');
  const target = marker => ({ closest: () => ({ dataset: { marker } }) });
  plot.onclick({ target: target('0') });
  assert.match(find('.atlas-card').innerHTML, /一號站/);
  plot.onkeydown({ target: target('1'), key: 'Enter', preventDefault() {} });
  assert.equal(find('[data-marker="1"]').focused, true);
  assert.deepEqual(onMapSelect.mock.calls.map(c => c.arguments), [[1], [0], [1]]);
  remount(0, 'en', 999);
  assert.match(find('.atlas-card').innerHTML, /query=0%2C0"/);
});

test('marker leader lines preserve the underlying route and Google Maps coordinates', t => {
  const coordinates = [north, { lat: 0.9, lng: 0.01 }, origin];
  const stops = coordinates.map((p, i) => ({ ...p, title: String(i), time: '11:00' }));
  const { find } = fixture(t, 'map', { days: [{ city: 'City', stops }] });
  const expected = projectRoute(stops).map(p => p.x + ',' + p.y).join(' ');
  const plot = find('.atlas-plot');
  const before = plot.innerHTML;
  assert.ok(before.includes('points="' + expected + '"'));
  assert.match(before, /<line x1=/);
  assert.match(before, /<circle r="26.5" fill="transparent"/);
  plot.onclick({ target: { closest: () => ({ dataset: { marker: '1' } }) } });
  assert.deepEqual(plot.innerHTML.match(/translate\([^)]+\)/g), before.match(/translate\([^)]+\)/g));
  assert.match(find('.atlas-card').innerHTML, /query=0\.9%2C0\.01"/);
});

test('by default the map only locates on tap and never forwards the local position', t => {
  const { find, locate, fetchSpy, go, onMapSelect } = fixture(t, 'map');
  assert.equal(locate.mock.callCount(), 0);
  assert.match(find('.atlas-card').innerHTML, /A &amp; B/);
  find('[data-locate]').onclick();
  assert.equal(locate.mock.callCount(), 1);
  assert.match(find('.atlas-card').innerHTML, /&lt;second&gt;/);
  assert.match(find('.atlas-card').innerHTML, /query=1%2C0"/);
  const walk = find('.atlas-card').innerHTML.match(/data-walk[^>]+href="([^"]+)"/)[1];
  const url = new URL(walk.replaceAll('&amp;', '&'));
  assert.equal(url.origin + url.pathname, 'https://www.google.com/maps/dir/');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    api: '1', destination: '1,0', travelmode: 'walking', dir_action: 'navigate'
  });
  assert.doesNotMatch(find('.atlas-card').innerHTML, /1\.0012|0\.003|origin=/);
  assert.match(find('.atlas-plot').innerHTML, /atlas-user/);
  find('[data-place]').onclick();
  assert.deepEqual(go.mock.calls[0].arguments, ['place', 0, 1]);
  find('[data-locate]').onclick();
  assert.doesNotMatch(find('.atlas-plot').innerHTML, /atlas-user/);
  assert.equal(find('[data-nearest]').hidden, true);
  assert.equal(find('[role=status]').textContent, '');
  assert.deepEqual(onMapSelect.mock.calls.map(c => c.arguments), [[1]]);
  assert.equal(fetchSpy.mock.callCount(), 0);
});

function setAuto(find, value) {
  const input = find('[data-auto-locate]');
  input.checked = value;
  input.onchange();
}

test('remembered location checks once on map open, preserves the selected stop and stores only consent', async t => {
  const { find, locate, remount, stored, trip, onMapSelect, go, fetchSpy } = fixture(t, 'map');
  const query = t.mock.fn(async () => ({ state: 'granted' }));
  navigator.permissions = { query };
  remount();
  assert.equal(query.mock.callCount(), 0);
  assert.equal(find('[data-auto-locate]').checked, false);
  setAuto(find, true);
  assert.equal(locate.mock.callCount(), 0);
  assert.deepEqual([...stored.values()], ['1']);
  remount(1, 'en', 0);
  await Promise.resolve();
  assert.deepEqual(query.mock.calls[0].arguments, [{ name: 'geolocation' }]);
  assert.equal(locate.mock.callCount(), 1);
  assert.equal(onMapSelect.mock.callCount(), 0);
  assert.match(find('.atlas-plot').innerHTML, /atlas-user/);
  assert.match(find('.atlas-card').innerHTML, /destination=0%2C0/);
  assert.match(find('[role=status]').textContent, /<second>.*\d+ m.*straight line/);
  find('[data-nearest]').onclick();
  assert.match(find('.atlas-card').innerHTML, /destination=1%2C0/);
  assert.equal(find('[data-marker="1"]').focused, true);
  find('[data-place]').onclick();
  assert.deepEqual(go.mock.calls[0].arguments, ['place', 1, 1]);
  assert.deepEqual([...stored.values()], ['1']);
  assert.equal(fetchSpy.mock.callCount(), 0);
  remount(1, 'zh-TW', 1, false);
  await Promise.resolve();
  assert.equal(query.mock.callCount(), 1);
  document.baseURI = 'https://example.org/other/';
  remount();
  assert.equal(find('[data-auto-locate]').checked, false);
  document.baseURI = 'https://example.org/trip/';
  trip.id = 'other';
  remount();
  assert.equal(find('[data-auto-locate]').checked, false);
  trip.id = 'sample';
  remount(1, 'zh-TW');
  await Promise.resolve();
  assert.match(find('[role=status]').textContent, /最近一站.*直線距離約/);
  assert.equal(locate.mock.callCount(), 2);
  setAuto(find, false);
  assert.equal(stored.size, 0);
  assert.doesNotMatch(find('.atlas-plot').innerHTML, /atlas-user/);
  assert.equal(find('[data-nearest]').hidden, true);
  assert.equal(find('[role=status]').textContent, '');
  remount();
  await Promise.resolve();
  assert.equal(locate.mock.callCount(), 2);
});

test('auto location never prompts, polls or runs on a hidden map', async t => {
  const { find, locate, remount } = fixture(t, 'map');
  setAuto(find, true);
  for (const permissions of [
    undefined,
    { query: async () => { throw Error('Unsupported'); } },
    { query: async () => ({ state: 'prompt' }) },
    { query: async () => ({ state: 'denied' }) }
  ]) {
    navigator.permissions = permissions;
    remount();
    await Promise.resolve();
    assert.match(find('[role=status]').textContent, /permission/);
  }
  navigator.permissions = { query: async () => ({ state: 'granted' }) };
  document.visibilityState = 'hidden';
  remount();
  await Promise.resolve();
  assert.equal(locate.mock.callCount(), 0);
  document.visibilityState = 'visible';
  find('[data-locate]').onclick();
  assert.equal(locate.mock.callCount(), 1);
});

test('turning off the switch invalidates both pending permission and late position callbacks', async t => {
  const { find, locate, remount, onMapSelect } = fixture(t, 'map');
  let allow, report;
  navigator.permissions = { query: () => new Promise(resolve => { allow = resolve; }) };
  setAuto(find, true);
  remount();
  setAuto(find, false);
  allow({ state: 'granted' });
  await Promise.resolve();
  assert.equal(locate.mock.callCount(), 0);
  locate.mock.mockImplementation(success => { report = success; });
  setAuto(find, true);
  remount();
  allow({ state: 'granted' });
  await Promise.resolve();
  assert.equal(find('[data-locate]').disabled, true);
  setAuto(find, false);
  report({ coords: { latitude: 1, longitude: 0 } });
  assert.equal(find('[data-locate]').disabled, false);
  assert.equal(onMapSelect.mock.callCount(), 0);
  assert.equal(find('[role=status]').textContent, '');
  assert.doesNotMatch(find('.atlas-plot').innerHTML, /atlas-user/);
});

test('storage failure keeps manual location available and malformed readings do not become pins', t => {
  const { find, locate, remount } = fixture(t, 'map', { id: 'private' });
  localStorage.setItem = () => { throw Error('no storage'); };
  setAuto(find, true);
  assert.equal(find('[data-auto-locate]').checked, false);
  assert.match(find('[role=status]').textContent, /Could not save/);
  remount();
  locate.mock.mockImplementation(success => success({ coords: { latitude: NaN, longitude: 0 } }));
  find('[data-locate]').onclick();
  assert.match(find('[role=status]').textContent, /unavailable/);
  assert.doesNotMatch(find('.atlas-plot').innerHTML, /atlas-user/);
  assert.equal(find('[data-locate]').disabled, false);
});

test('a late position fix cannot change the next page', t => {
  const { node, find, locate, onMapSelect } = fixture(t, 'map');
  let resolve;
  locate.mock.mockImplementation(success => { resolve = success; });
  find('[data-locate]').onclick();
  node.isConnected = false;
  resolve({ coords: { latitude: 1, longitude: 0 } });
  assert.equal(onMapSelect.mock.callCount(), 0);
  assert.doesNotMatch(find('.atlas-plot').innerHTML, /atlas-user/);
});

test('sample and offline views avoid requests, live view strips credentials', async t => {
  const { find, fetchSpy, locate } = fixture(t, 'weather');
  find('[data-sample]').onclick();
  assert.match(find('.sky-results').innerHTML, /fictional/);
  navigator.onLine = false;
  await find('[data-forecast]').onclick();
  assert.match(find('[role=status]').textContent, /Offline/);
  assert.equal(fetchSpy.mock.callCount(), 0);
  navigator.onLine = true;
  await find('[data-forecast]').onclick();
  const [, config] = fetchSpy.mock.calls[0].arguments;
  assert.equal(config.credentials, 'omit');
  assert.equal(config.referrerPolicy, 'no-referrer');
  assert.equal(config.cache, 'no-store');
  assert.match(find('.sky-results').innerHTML, /Forecast/);
  assert.equal(locate.mock.callCount(), 0);
  fetchSpy.mock.mockImplementation(async () => new Response('', { status: 503 }));
  await find('[data-forecast]').onclick();
  assert.equal(find('.sky-results').innerHTML, '');
  assert.match(find('[role=status]').textContent, /unavailable/);
  assert.equal(find('[data-forecast]').disabled, false);
});

test('sample-only weather is immediately readable and distinct from itinerary day numbers', t => {
  const { node, find, fetchSpy, locate, remount } = fixture(t, 'weather', { weather: false });
  assert.doesNotMatch(node.innerHTML, /data-forecast|data-sample|open-meteo/);
  assert.equal(find('[data-forecast]').onclick, undefined);
  assert.match(find('.sky-results').innerHTML, /fictional weather[\s\S]*Sample day[\s\S]*Next day[\s\S]*Two days later/);
  assert.doesNotMatch(find('.sky-results').innerHTML, /Day [123]/);
  remount(1, 'zh-TW');
  assert.match(find('.sky-results').innerHTML, /非實際預報[\s\S]*示範首日[\s\S]*翌日[\s\S]*第三日/);
  assert.doesNotMatch(find('.sky-results').innerHTML, /第 [123] 天/);
  assert.equal(fetchSpy.mock.callCount(), 0);
  assert.equal(locate.mock.callCount(), 0);
});

test('showcase weather starts with a sample, then requests only the chosen destination and local dates', async t => {
  const { find, node, remount, fetchSpy, locate, trip } = fixture(t, 'weather', {
    edition: 'showcase', weather: false, timeZone: 'Pacific/Honolulu', start: '2099-10-04'
  });
  assert.match(find('.sky-results').innerHTML, /Sample · fictional weather/);
  assert.match(node.innerHTML, /Open-Meteo.*GPS/);
  trip.days[1] = { city: 'Destination', stops: [
    { lat: 1.8721, lng: -157.4222, title: 'Near & far' },
    { lat: 1.9111, lng: -157.401, title: 'Other' }
  ] };
  remount(1, 'zh-TW');
  assert.match(node.innerHTML, /Destination[\s\S]*Near &amp; far/);
  assert.match(node.innerHTML, /目的地的今天.*行程日期.*Open-Meteo.*不使用你的定位/);
  assert.match(find('.sky-results').innerHTML, /示範資料/);
  assert.equal(fetchSpy.mock.callCount(), 0);
  const zone = 'Pacific/Kiritimati';
  fetchSpy.mock.mockImplementation(async () => forecastResponse(zone));
  await find('[data-forecast]').onclick();
  const [url, options] = fetchSpy.mock.calls[0].arguments;
  const params = new URL(url).searchParams;
  assert.equal(params.get('latitude'), '1.87');
  assert.equal(params.get('longitude'), '-157.42');
  assert.equal(params.get('timezone'), 'auto');
  assert.doesNotMatch(url, /2099|Destination|sample|157\.401|Honolulu/);
  assert.equal(options.credentials, 'omit');
  assert.equal(options.redirect, 'error');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.referrerPolicy, 'no-referrer');
  assert.ok(find('.sky-results').innerHTML.includes('實際預報 · 當地 ' + localDate(zone)));
  assert.doesNotMatch(find('.sky-results').innerHTML, /示範資料/);
  find('[data-sample]').onclick();
  assert.match(find('.sky-results').innerHTML, /示範資料/);
  assert.equal(fetchSpy.mock.callCount(), 1);
  assert.equal(locate.mock.callCount(), 0);
});

test('live weather distinguishes freezing rain, snow showers and hail in both languages', async t => {
  const { find, fetchSpy, remount } = fixture(t, 'weather');
  fetchSpy.mock.mockImplementation(async () => {
    const result = await forecastResponse().json();
    result.daily.weather_code = [66, 86, 99];
    return new Response(JSON.stringify(result));
  });
  await find('[data-forecast]').onclick();
  assert.match(find('.sky-results').innerHTML, /Freezing rain[\s\S]*Snow showers[\s\S]*Thunderstorms with hail/);
  remount(1, 'zh-TW');
  await find('[data-forecast]').onclick();
  assert.match(find('.sky-results').innerHTML, /凍雨[\s\S]*陣雪[\s\S]*雷雨伴隨冰雹/);
});

test('showcase restores a clearly labeled sample offline and after stale, malformed or failed requests', async t => {
  const { find, fetchSpy, locate } = fixture(t, 'weather', { edition: 'showcase', weather: false });
  const check = find('[data-forecast]');
  await check.onclick();
  assert.match(find('.sky-results').innerHTML, /Forecast from/);
  navigator.onLine = false;
  await check.onclick();
  assert.equal(fetchSpy.mock.callCount(), 1);
  assert.match(find('[role=status]').textContent, /Offline/);
  assert.match(find('.sky-results').innerHTML, /fictional weather/);
  navigator.onLine = true;
  for (const response of [
    () => forecastResponse('UTC', -1),
    () => new Response(JSON.stringify({ daily })),
    () => new Response('', { status: 503 }),
    () => { throw Error('Network disconnected'); }
  ]) {
    fetchSpy.mock.mockImplementation(response);
    await check.onclick();
    assert.equal(check.disabled, false);
    assert.match(find('[role=status]').textContent, /unavailable/);
    assert.match(find('.sky-results').innerHTML, /fictional weather/);
  }
  assert.equal(locate.mock.callCount(), 0);
});

test('journal separates paths, trip ids and day numbers', () => {
  const keys = [['/', 'a', 0], ['/', 'a', 1], ['/', 'b', 0], ['/other/', 'a', 0]];
  assert.equal(new Set(keys.map(args => journalScope(...args))).size, keys.length);
});

test('journal retains text and photo across views until a successful save', async t => {
  const { find, remount, mock, fetchSpy } = fixture(t, 'journal');
  const photo = 'data:image/jpeg;base64,dGVzdA==';
  const create = document.createElement;
  document.createElement = tag => tag !== 'canvas' ? create() : {
    getContext: () => ({ fillRect() {}, drawImage() {} }), toDataURL: () => photo
  };
  mock('Image', class {
    naturalWidth = 200;
    naturalHeight = 100;
    async decode() {}
  });
  find('textarea').value = 'my draft';
  find('textarea').oninput();
  find('[data-camera]').onclick();
  assert.equal(find('input').capture, 'environment');
  find('[data-photo]').onclick();
  assert.equal(find('input').capture, undefined);
  find('input').files = [new Blob(['mock image'], { type: 'image/jpeg' })];
  const pending = find('input').onchange();
  remount(0, 'zh-TW');
  await pending;
  assert.equal(find('textarea').value, 'my draft');
  assert.equal(find('img').src, photo);
  remount(1);
  assert.equal(find('textarea').value, '');
  assert.equal(find('img').src, undefined);
  remount(0);
  const submit = () => find('form').onsubmit({ preventDefault() {} });
  mock('indexedDB', { open() { throw Error('Private mode'); } });
  await submit();
  assert.equal(find('textarea').value, 'my draft');
  assert.equal(find('img').src, photo);
  const entries = [];
  globalThis.indexedDB.open = () => {
    const store = {
      add(item) { entries.push(item); return { result: true }; },
      index: () => ({ getAll: () => ({ result: entries }) })
    };
    const request = { result: {
      close() {},
      transaction() {
        const tx = { objectStore: () => store };
        queueMicrotask(() => tx.oncomplete());
        return tx;
      }
    } };
    queueMicrotask(() => request.onsuccess());
    return request;
  };
  await submit();
  assert.equal(entries[0].photo, photo);
  assert.equal(entries[0].text, 'my draft');
  remount(0);
  assert.equal(find('textarea').value, '');
  assert.equal(find('img').src, undefined);
  assert.equal(fetchSpy.mock.callCount(), 0);
});

test('journal never resolves a write that fails during commit', async t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
  t.after(() => previous ? Object.defineProperty(globalThis, 'indexedDB', previous) : delete globalThis.indexedDB);
  const open = {};
  const tx = {
    error: Error('storage full'),
    objectStore: () => ({ add: () => ({ result: true }) })
  };
  Object.defineProperty(globalThis, 'indexedDB', { value: { open: () => open }, configurable: true });
  const pending = journalStore('private', 'add', { id: 1, text: 'keep me' });
  open.result = { transaction: () => tx, close() {} };
  open.onsuccess();
  tx.onabort();
  await assert.rejects(pending, /storage full/);
});
