import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, translator } from '../src/core.js';
import {
  distanceKm, projectRoute, weatherUrl, readForecast, mountField,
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

test('forecast leaves missing rain unknown and rejects partial temperatures', () => {
  const [first, second] = readForecast({ daily });
  assert.deepEqual(first, { date: daily.time[0], code: 3, lo: -1, hi: 5, rain: null });
  assert.equal(second.rain, 0);
  assert.throws(() => readForecast({ daily: { ...daily, temperature_2m_min: [null, 1, 2] } }));
  assert.throws(() => readForecast({ daily: { ...daily, time: [] } }));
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
    replaceChildren() { this.innerHTML = ''; }
  });
  const node = element();
  const mock = (key, value) => {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
  };
  const fetchSpy = t.mock.fn(async () => new Response(JSON.stringify({ daily })));
  const locate = t.mock.fn(success => success({ coords: { latitude: 1.0012, longitude: 0.003 } }));
  mock('document', { baseURI: 'https://example.org/trip/', createElement: () => node });
  mock('navigator', { onLine: true, geolocation: { getCurrentPosition: locate } });
  mock('fetch', fetchSpy);
  const title = { en: 'A & B', 'zh-TW': '一號站' };
  const stops = [{ ...origin, time: '08:00', title }, { ...north, time: '09:00', title: { en: '<second>' } }];
  const trip = { id: 'sample', timeZone: 'UTC', days: [{ city: title, stops }, { city: title, stops }], ...options };
  const go = t.mock.fn();
  function remount(day = 0, lang = 'en') {
    nodes.clear();
    mountField(element(), { view, trip, day, t: translator(lang), lang, esc, icon: () => '', go });
  }
  remount();
  return { node, find: s => nodes.get(s), fetchSpy, locate, go, remount, mock };
}

test('map only locates on tap and never forwards the local position', t => {
  const { find, locate, fetchSpy, go } = fixture(t, 'map');
  assert.equal(locate.mock.callCount(), 0);
  assert.match(find('.atlas-card').innerHTML, /A &amp; B/);
  find('[data-locate]').onclick();
  assert.equal(locate.mock.callCount(), 1);
  assert.match(find('.atlas-card').innerHTML, /&lt;second&gt;/);
  assert.match(find('.atlas-card').innerHTML, /query=1%2C0"/);
  assert.match(find('.atlas-plot').innerHTML, /atlas-user/);
  find('[data-place]').onclick();
  assert.deepEqual(go.mock.calls[0].arguments, ['place', 0, 1]);
  find('[data-locate]').onclick();
  assert.doesNotMatch(find('.atlas-plot').innerHTML, /atlas-user/);
  assert.equal(fetchSpy.mock.callCount(), 0);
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

test('sample-only configuration contains no external weather control', t => {
  const { node, find } = fixture(t, 'weather', { weather: false });
  assert.doesNotMatch(node.innerHTML, /data-forecast|open-meteo/);
  assert.equal(find('[data-forecast]').onclick, undefined);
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
