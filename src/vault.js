// Journal v1 keys are [JSON.stringify([basePath, tripId, day]), id].
// A non-numeric third component keeps the tools separate from every day.
function scopeFor({ trip }) {
  const path = new URL('.', document.baseURI).pathname;
  const scope = day => JSON.stringify([path, trip.id, day]);
  return { records: scope('vault-v1'), notes: trip.days.map((_, day) => scope(day)) };
}

function entries(mode, start) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('tripweave-journal', 1);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(Error('Journal blocked'));
    };
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('entries', { keyPath: ['scope', 'id'] });
      store.createIndex('byDay', 'scope');
    };
    request.onsuccess = () => {
      const db = request.result;
      let tx;
      const fail = error => {
        try { tx?.abort(); } catch { /* already aborted */ }
        reject(error);
      };
      try {
        if (blocked) return;
        tx = db.transaction('entries', mode);
        tx.onabort = () => reject(tx.error || Error('Journal aborted'));
        const finish = start(tx.objectStore('entries'), fail);
        // Never report success for a request that subsequently fails at commit.
        tx.oncomplete = () => {
          try { resolve(finish?.()); } catch (error) { reject(error); }
        };
      } catch (error) {
        fail(error);
      } finally {
        db.close();
      }
    };
  });
}

const MAX_BYTES = 32 * 1024 * 1024;
const MAX_IMAGE = 12 * 1024 * 1024;
const MAX_ROWS = 10000;
const JPEG = 'data:image/jpeg;base64,';
const currencies = ['EUR', 'CZK', 'HUF', 'TWD', 'USD', 'GBP'];
const encoder = new TextEncoder();
const previews = new WeakMap();

function requireValid(value) {
  if (!value) throw Error('Invalid trip data');
}

function shape(obj, keys) {
  requireValid(obj && Object.getPrototypeOf(obj) === Object.prototype &&
    Object.keys(obj).every(k => keys.includes(k)));
}

function validId(id) {
  requireValid(typeof id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(id));
}

function textField(text, max) {
  requireValid(typeof text === 'string' && text.length <= max && !text.includes('\0'));
}

// Reject non-canonical base64, including whitespace, extra padding and junk.
// Chunk conversion avoids passing a large photo as function arguments.
function base64(bytes) {
  const parts = [];
  for (let i = 0; i < bytes.length; i += 24576) {
    parts.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))));
  }
  return parts.join('');
}

function decode(value, max) {
  requireValid(typeof value === 'string' && value.length > 0 &&
    value.length <= Math.ceil(max / 3) * 4 && value.length % 4 === 0);
  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0;
  const size = value.length / 4 * 3 - padding;
  requireValid(size <= max);
  const data = new Uint8Array(size);
  for (let i = 0; i < value.length; i += 32768) {
    const chunk = value.slice(i, i + 32768);
    const raw = atob(chunk);
    requireValid(btoa(raw) === chunk && (i + chunk.length === value.length || !chunk.includes('=')));
    for (let j = 0; j < raw.length; j++) data[i / 4 * 3 + j] = raw.charCodeAt(j);
  }
  return data;
}

function imageField(value) {
  if (value === '') return;
  requireValid(typeof value === 'string' && value.startsWith(JPEG));
  const bytes = decode(value.slice(JPEG.length), MAX_IMAGE);
  requireValid(bytes.length >= 5 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 &&
    bytes.at(-2) === 255 && bytes.at(-1) === 217);
}

function validRow(row, days, note = false) {
  const keys = ['id', 'created', 'day'];
  shape(row, note ? [...keys, 'text', 'photo'] :
    [...keys, 'kind', 'title', 'detail', 'image', 'amount', 'currency', 'done']);
  validId(row.id);
  requireValid(Number.isSafeInteger(row.created) && row.created >= 0 && row.created <= 8640000000000000);
  requireValid(Number.isInteger(row.day) && row.day >= 0 && row.day < days);
  if (note) {
    textField(row.text, 4000);
    imageField(row.photo);
    requireValid(row.text.trim() || row.photo);
    return;
  }
  requireValid(['expense', 'ticket', 'task', 'stay'].includes(row.kind));
  textField(row.title, 160);
  requireValid(row.title.trim());
  if ('detail' in row) textField(row.detail, 4000);
  if ('image' in row) imageField(row.image);
  if (row.kind === 'expense') {
    requireValid(Number.isSafeInteger(row.amount) && row.amount > 0 && currencies.includes(row.currency));
  } else {
    requireValid(!('amount' in row) && !('currency' in row));
  }
  if ('done' in row) requireValid(row.kind === 'task' && typeof row.done === 'boolean');
}

function validate(data, days) {
  shape(data, ['records', 'notes']);
  requireValid(Array.isArray(data.records) && Array.isArray(data.notes) &&
    data.records.length + data.notes.length <= MAX_ROWS);
  let bytes = 0;
  for (const group of [data.records, data.notes]) {
    const ids = new Set();
    for (const row of group) {
      validRow(row, days, group === data.notes);
      requireValid(!ids.has(row.id));
      ids.add(row.id);
      // Bound memory before constructing a single JSON string for the file.
      bytes += JSON.stringify(row).length;
      requireValid(bytes <= MAX_BYTES);
    }
  }
}

// Use a single snapshot for export. Every request has an exact scope key.
function snapshot(ctx, records, notes) {
  const scopes = scopeFor(ctx);
  return entries('readonly', store => {
    const index = store.index('byDay');
    const tools = records && index.getAll(scopes.records);
    const journal = notes ? scopes.notes.map(scope => index.getAll(scope)) : [];
    const latest = (a, b) => b.created - a.created;
    return () => ({
      records: tools ? tools.result.filter(r=>Number.isInteger(r.day) && r.day>=0 && r.day<scopes.notes.length).map(({ scope, ...record }) => record).sort(latest) : [],
      notes: journal.flatMap((request, day) => request.result.map(({ id, created, text, photo }) =>
        ({ id, created, day, text, photo }))).sort(latest)
    });
  });
}

export async function loadRecords(ctx) {
  return (await snapshot(ctx, true, false)).records;
}

export async function loadNotes(ctx) {
  return (await snapshot(ctx, false, true)).notes;
}

export async function saveRecord(ctx, record) {
  const row = { ...record };
  validRow(row, ctx.trip.days.length);
  const scope = scopeFor(ctx).records;
  await entries('readwrite', store => { store.put({ ...row, scope }); });
}

export async function deleteRecord(ctx, id) {
  validId(id);
  const scope = scopeFor(ctx).records;
  await entries('readwrite', store => { store.delete([scope, id]); });
}

// Format v1 fixes the KDF parameters. Never accept a work factor from a file.
const header = {
  format: 'tripweave-vault', version: 1, cipher: 'AES-256-GCM',
  kdf: 'PBKDF2-SHA-256', iterations: 600000
};

function checkPassword(password) {
  if (typeof password !== 'string' || password.length > 512 || !password.trim() ||
      /[\uD800-\uDFFF]/u.test(password) || [...password].length < 12 || [...password].length > 256) {
    throw Error('Invalid password length');
  }
}

function identity({ trip }) {
  // A different device or base URL is fine. A different trip or day count is not.
  return JSON.stringify([header, trip.id, trip.days.length]);
}

async function vaultKey(password, salt, usage) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: header.iterations, hash: 'SHA-256' },
    key, { name: 'AES-GCM', length: 256 }, false, [usage]
  );
}

export async function backup(ctx, password) {
  checkPassword(password);
  const data = await snapshot(ctx, true, true);
  validate(data, ctx.trip.days.length);
  const plain = encoder.encode(JSON.stringify(data));
  requireValid(plain.length <= MAX_BYTES);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await vaultKey(password, salt, 'encrypt');
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: encoder.encode(identity(ctx)) }, key, plain
  );
  return { ...header, salt: base64(salt), iv: base64(iv), ciphertext: base64(new Uint8Array(ciphertext)) };
}

export async function previewBackup(ctx, object, password) {
  checkPassword(password);
  shape(object, [...Object.keys(header), 'salt', 'iv', 'ciphertext']);
  requireValid(Object.entries(header).every(([k, v]) => object[k] === v));
  const salt = decode(object.salt, 16);
  const iv = decode(object.iv, 12);
  const ciphertext = decode(object.ciphertext, MAX_BYTES + 16);
  requireValid(salt.length === 16 && iv.length === 12 && ciphertext.length > 16);
  const key = await vaultKey(password, salt, 'decrypt');
  const binding = identity(ctx);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: encoder.encode(binding) }, key, ciphertext
  );
  const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plain));
  validate(data, ctx.trip.days.length);
  // Only the validated, unmodified preview may be committed.
  for (const group of [data.records, data.notes]) {
    group.forEach(Object.freeze);
    Object.freeze(group);
  }
  previews.set(data, binding);
  return Object.freeze(data);
}

export async function restoreBackup(ctx, preview) {
  requireValid(previews.get(preview) === identity(ctx));
  const scopes = scopeFor(ctx);
  return entries('readwrite', (store, fail) => {
    const index = store.index('byDay');
    let added = 0;
    // Check keys and enqueue inserts inside one read/write transaction.
    // An existing note is never duplicated under another day or overwritten.
    function merge(rows, keys, entry) {
      if (!rows.length) return;
      const seen = new Set();
      let pending = keys.length;
      for (const scope of keys) {
        const request = index.getAllKeys(scope);
        request.onsuccess = () => {
          try {
            for (const [, id] of request.result) seen.add(id);
            if (--pending) return;
            for (const row of rows) {
              if (seen.has(row.id)) continue;
              store.add(entry(row));
              added++;
            }
          } catch (error) {
            fail(error);
          }
        };
      }
    }
    merge(preview.records, [scopes.records], row => ({ ...row, scope: scopes.records }));
    merge(preview.notes, scopes.notes, ({ day, ...note }) => ({ ...note, scope: scopes.notes[day] }));
    return () => added;
  });
}
