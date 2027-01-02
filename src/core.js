// Dates represent civil days in the trip's time zone, never device-local midnights.
export function dateAt(start, offset = 0) {
  const d = new Date(start + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
export function localDate(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en', { timeZone, year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(now);
  const fields = Object.fromEntries(parts.map(p => [p.type,p.value]));
  return [fields.year.padStart(4,'0'),fields.month,fields.day].join('-');
}
export function timing(trip, now = new Date()) {
  const today = localDate(trip.timeZone, now);
  const offset = (Date.parse(today) - Date.parse(trip.start)) / 86400000;
  return { today, offset, active:offset >= 0 && offset < trip.days.length, index: Math.max(0, Math.min(trip.days.length - 1, offset)) };
}
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
}
export function translator(lang) {
  return (value, zh) => typeof value === 'string'
    ? (lang === 'zh-TW' && zh !== undefined ? zh : value)
    : (value?.[lang] ?? value?.en ?? '');
}
export function validateTrip(trip) {
  function check(test, path) { if (!test) throw new Error('Invalid trip field • ' + path); }
  const string = s => typeof s === 'string' && s.trim().length > 0;
  const aliases = list => list === undefined || (Array.isArray(list) && list.every(string));
  const localized = (val, key) => check(string(val?.en) && string(val?.['zh-TW']),key);
  const image = (val, key) => check(typeof val === 'string' && /^assets\/[a-z0-9_-]+\.(svg|png|webp|jpg)$/i.test(val),key);
  check(trip && typeof trip.id === 'string' && /^[a-z0-9-]{1,60}$/.test(trip.id),'id');
  check(string(trip.brand) && trip.brand.length <= 36,'brand');
  check(string(trip.start) && !trip.start.startsWith('0000') && /^\d{4}-\d{2}-\d{2}$/.test(trip.start) && Number.isFinite(Date.parse(trip.start)) && dateAt(trip.start) === trip.start,'start');
  check(string(trip.timeZone),'timeZone');
  try { localDate(trip.timeZone); } catch { check(false,'timeZone'); }
  check(trip.weather === undefined || typeof trip.weather === 'boolean','weather');
  for(const key of ['title','subtitle','country']) localized(trip[key], key);
  for(const key of ['primary','accent']) check(string(trip.theme?.[key]) && /^#[0-9a-f]{6}$/i.test(trip.theme?.[key]),'theme.'+key);
  image(trip.logo,'logo');
  image(trip.cover,'cover');
  if(trip.assistant !== null) {
    image(trip.assistant?.image,'assistant.image');
    localized(trip.assistant?.tip,'assistant.tip');
  }
  check(Array.isArray(trip.days) && trip.days.length >= 1 && trip.days.length <= 366,'days');
  check(/^\d{4}-\d{2}-\d{2}$/.test(dateAt(trip.start,trip.days.length-1)),'date range');
  trip.days.forEach((d,i)=>{
    const prefix = 'days['+i+'].';
    check(d?.localName===undefined || string(d.localName),prefix+'localName');
    check(aliases(d?.aliases),prefix+'aliases');
    if (d.cover!==undefined) image(d.cover,prefix+'cover');
    for (const k of ['intro','connection']) if (d[k]!==undefined) localized(d[k],prefix+k);
    localized(d?.city,prefix+'city');
    localized(d?.title,prefix+'title');
    check(Array.isArray(d.stops) && d.stops.length >= 1 && d.stops.length <= 50,prefix+'stops');
    d.stops.forEach((s,j)=>{
      const key = prefix+'stops['+j+'].';
      check(s?.localName===undefined || string(s.localName),key+'localName');
      check(aliases(s?.aliases),key+'aliases');
      localized(s?.title,key+'title');
      localized(s.text,key+'text');
      if (['story','tip','shot','source'].some(k=>s[k]!==undefined)) {
        for (const k of ['story','tip','shot']) localized(s[k],key+k);
        check(string(s.source) && /^https:\/\/[^\s]+$/.test(s.source) && URL.canParse(s.source) &&
          !new URL(s.source).username && !new URL(s.source).password,key+'source');
      }
      image(s.image,key+'image');
      check(string(s.time) && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) && (!j || s.time >= d.stops[j-1].time),key+'time');
      check(Number.isFinite(s.lat) && Math.abs(s.lat)<=90 && Number.isFinite(s.lng) && Math.abs(s.lng)<=180,key+'coordinates');
    });
  });
  return trip;
}
