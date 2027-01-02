import test from 'node:test';
import assert from 'node:assert/strict';
import { backup, deleteRecord, loadNotes, loadRecords, previewBackup, restoreBackup, saveRecord } from '../src/vault.js';

const ctx = { trip: { id: 'test-trip', days: [{}, {}] } };
const other = { trip: { ...ctx.trip, id: 'other-trip' } };
const expense = { id: 'cost-1', created: 123, day: 0, kind: 'expense', title: '火車票', amount: 1250, currency: 'EUR' };
const task = { id: 'check_2', created: 124, day: 1, kind: 'task', title: 'Call home', done: false };
const jpeg = 'data:image/jpeg;base64,' + btoa('\xff\xd8\xff' + 'test'.repeat(13333) + '\xff\xd9');
const ticket = { id: 'photo', created: 125, day: 0, kind: 'ticket', title: 'Train', image: jpeg };
const stay = { id: 'hotel', created: 126, day: 1, kind: 'stay', title: 'Inn', detail: 'Check in after 4' };
const note = { id: '1-23-4-5', created: 127, text: '窗邊的位置', photo: '' };
const photoNote = { id: '9-8-7-6', created: 128, text: '', photo: jpeg };
const password = '沿著河岸慢慢走到下一座城市 🌿';
const scope = (day, path = '/guide/', id = ctx.trip.id) => JSON.stringify([path, id, day]);

// Exact-key IndexedDB fixture. Keep writes provisional until commit and
// schedule key lookups before completing their transaction.
function database(t) {
  const state = { rows: new Map(), reads: [], writes: 0, abort: false };
  const set = (rows, row) => rows.set(JSON.stringify([row.scope, row.id]), structuredClone(row));
  state.add = (scope, row) => set(state.rows, { scope, ...row });
  const db = {
    close() {},
    transaction(name, mode) {
      assert.equal(name, 'entries');
      if (mode === 'readwrite') state.writes++;
      const rows = new Map(state.rows);
      const lookup = (scope, keys) => {
        assert.equal(typeof scope, 'string');
        state.reads.push(scope);
        const result = [...rows.values()].filter(row => row.scope === scope)
          .map(row => keys ? [scope, row.id] : structuredClone(row));
        const request = { result };
        queueMicrotask(() => request.onsuccess?.());
        return request;
      };
      const store = {
        index(name) {
          assert.equal(name, 'byDay');
          return { getAll: scope => lookup(scope, false), getAllKeys: scope => lookup(scope, true) };
        },
        put(row) { set(rows, row); },
        add(row) {
          assert.ok(!rows.has(JSON.stringify([row.scope, row.id])));
          set(rows, row);
        },
        delete(key) { rows.delete(JSON.stringify(key)); }
      };
      const tx = {
        objectStore: () => store,
        abort() { tx.error = Error('aborted'); }
      };
      setImmediate(() => {
        if (state.abort) tx.error = Error('quota');
        if (tx.error) return tx.onabort();
        if (mode === 'readwrite') state.rows = rows;
        tx.oncomplete();
      });
      return tx;
    }
  };
  const mock = (key, value) => {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
  };
  mock('document', { baseURI: 'https://example.org/guide/index.html?private=1#/journal/1' });
  mock('indexedDB', {
    open(name, version) {
      assert.equal(name, 'tripweave-journal');
      assert.equal(version, 1);
      const open = { result: db };
      queueMicrotask(() => open.onsuccess());
      return open;
    }
  });
  return state;
}

test('records can change day or be deleted without touching other paths, trips or journals', async t => {
  const db = database(t);
  db.add(scope(0), note);
  db.add(scope(1, '/other/'), photoNote);
  db.add(scope(1, '/guide/', other.trip.id), photoNote);
  await saveRecord(other, { ...expense, title: 'Private' });
  await saveRecord(ctx, expense);
  await saveRecord(ctx, task);
  const changed = { ...expense, day: 1, amount: 900, currency: 'CZK' };
  await saveRecord(ctx, changed);
  assert.deepEqual(await loadRecords(ctx), [task, changed]);
  assert.deepEqual(db.reads, [scope('vault-v1')]);
  assert.deepEqual(await loadNotes(ctx), [{ ...note, day: 0 }]);
  assert.deepEqual(db.reads.slice(1), [scope(0), scope(1)]);
  await deleteRecord(ctx, expense.id);
  assert.deepEqual(await loadRecords(ctx), [task]);
  assert.equal((await loadRecords(other))[0].title, 'Private');
  document.baseURI = 'https://example.org/other/';
  assert.deepEqual(await loadRecords(ctx), []);
  assert.deepEqual(await loadNotes(ctx), [{ ...photoNote, day: 1 }]);
});

test('typed records reject invalid days, unscoped fields, money, checkboxes and image data', async t => {
  const db = database(t);
  for (const patch of [
    { id: '' }, { id: '../x' }, { day: '1' }, { day: -1 }, { day: 2 }, { day: 0.5 },
    { title: '  ' }, { title: 'a'.repeat(161) }, { detail: 'a'.repeat(4001) },
    { created: -1 }, { created: Infinity }, { created: '2026' }, { kind: 'other' },
    { scope: 'foreign' }, { private: true }, { amount: 0 }, { amount: 1.2 },
    { amount: Number.MAX_SAFE_INTEGER + 1 }, { currency: 'JPY' }, { currency: 'usd' },
    { done: true }, { image: 'https://example.org/photo.jpg' }, { image: 'data:image/svg+xml;base64,YQ==' },
    { image: 'data:image/jpeg;base64,dGVzdA==' }, { image: jpeg + '\n' }, { image: jpeg.slice(0, -4) }
  ]) await assert.rejects(saveRecord(ctx, { ...expense, ...patch }));
  await assert.rejects(saveRecord(ctx, { ...task, done: 'yes' }));
  await assert.rejects(saveRecord(ctx, { ...stay, amount: 123 }));
  await assert.rejects(deleteRecord(ctx, ['foreign', 'id']));
  assert.equal(db.writes, 0);
  for (const currency of ['EUR', 'CZK', 'HUF', 'TWD', 'USD', 'GBP']) {
    await saveRecord(ctx, { ...expense, currency });
  }
  assert.equal((await loadRecords(ctx))[0].currency, 'GBP');
});

test('password limits are checked before opening local storage', async t => {
  const db = database(t);
  for (const invalid of ['', ' '.repeat(12), 'x'.repeat(11), '🗺'.repeat(11), 'a'.repeat(257), null]) {
    await assert.rejects(backup(ctx, invalid), /password/);
  }
  assert.deepEqual(db.reads, []);
});

test('encrypted export has fresh parameters, rejects mismatches and previews without writing', async t => {
  const db = database(t);
  db.add(scope(0), note);
  db.add(scope(1, '/elsewhere/'), photoNote);
  await saveRecord(ctx, expense);
  await saveRecord(other, task);
  const first = await backup(ctx, password);
  const file = await backup(ctx, password);
  assert.notEqual(file.salt, first.salt);
  assert.notEqual(file.iv, first.iv);
  assert.notEqual(file.ciphertext, first.ciphertext);
  assert.equal(file.iterations, 600000);
  assert.equal(file.cipher, 'AES-256-GCM');
  assert.equal(file.kdf, 'PBKDF2-SHA-256');
  const serialized = JSON.stringify(file);
  for (const secret of [note.text, expense.title, password, ctx.trip.id, '/guide/', 'private', 'example.org']) {
    assert.ok(!serialized.includes(secret));
  }
  const before = db.writes;
  const preview = await previewBackup(ctx, JSON.parse(serialized), password);
  assert.deepEqual(preview, { records: [expense], notes: [{ ...note, day: 0 }] });
  assert.throws(() => { preview.records[0].title = 'changed'; }, TypeError);
  await assert.rejects(previewBackup(ctx, file, password + '!'));
  await assert.rejects(previewBackup(other, file, password));
  await assert.rejects(previewBackup({ trip: { ...ctx.trip, days: [{}] } }, file, password));
  const damaged = (file.ciphertext.startsWith('x') ? 'y' : 'x') + file.ciphertext.slice(1);
  for (const patch of [
    { version: 2 }, { ciphertext: damaged }, { iv: 'AA==' }, { salt: 'bad' }, { iterations: 1 },
    { ciphertext: file.ciphertext + ' ' }, { plaintext: 'extra' }, { cipher: 'other' }
  ]) await assert.rejects(previewBackup(ctx, { ...file, ...patch }, password));
  await assert.rejects(restoreBackup(other, preview));
  await assert.rejects(restoreBackup(ctx, structuredClone(preview)));
  assert.equal(db.writes, before);
});

test('cross-device restore merges all kinds and journal photos atomically, preserving local IDs', async t => {
  const db = database(t);
  db.add(scope(0), note);
  db.add(scope(1), photoNote);
  for (const row of [expense, task, ticket, stay]) await saveRecord(ctx, row);
  const file = await backup(ctx, password);
  document.baseURI = 'https://new.example/app/';
  const preview = await previewBackup(ctx, file, password);
  assert.deepEqual(preview.records, [stay, ticket, task, expense]);
  assert.deepEqual(preview.notes, [{ ...photoNote, day: 1 }, { ...note, day: 0 }]);
  const localTask = { ...task, done: true };
  const localNote = { ...note, text: 'newer local edit' };
  await saveRecord(ctx, localTask);
  db.add(scope(1, '/app/'), localNote);
  const before = db.writes;
  db.abort = true;
  await assert.rejects(restoreBackup(ctx, preview), /quota/);
  assert.equal(db.writes, before + 1);
  db.abort = false;
  assert.deepEqual(await loadRecords(ctx), [localTask]);
  assert.deepEqual(await loadNotes(ctx), [{ ...localNote, day: 1 }]);
  assert.equal(await restoreBackup(ctx, preview), 4);
  assert.equal(db.writes, before + 2);
  assert.equal(await restoreBackup(ctx, preview), 0);
  assert.deepEqual(await loadRecords(ctx), [stay, ticket, localTask, expense]);
  assert.deepEqual(await loadNotes(ctx), [{ ...photoNote, day: 1 }, { ...localNote, day: 1 }]);
  const restored = db.rows.get(JSON.stringify([scope(1, '/app/'), photoNote.id]));
  assert.deepEqual(restored, { ...photoNote, scope: scope(1, '/app/') });
  document.baseURI = 'https://example.org/guide/';
  assert.deepEqual(await loadRecords(ctx), [stay, ticket, task, expense]);
});

test('shortening an itinerary does not expose older days or prevent a backup', async t=>{
  database(t);
  await saveRecord(ctx,task);
  await saveRecord(ctx,expense);
  const shorter={trip:{...ctx.trip,days:[{}]}};
  assert.deepEqual(await loadRecords(shorter),[expense]);
  const preview=await previewBackup(shorter,await backup(shorter,password),password);
  assert.deepEqual(preview.records,[expense]);
  assert.deepEqual(await loadRecords(ctx),[task,expense]);
});
