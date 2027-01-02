import test from 'node:test';
import assert from 'node:assert/strict';
import { translator } from '../src/core.js';
import { parseCents, formatCents, expenseTotals, expenseCSV, ticketJPEG } from '../src/wallet.js';

const ctx = { trip: { start: '2028-02-28' }, t: translator('en') };
const row = (title, amount, currency = 'EUR', day = 0, created = 0) =>
  ({ kind: 'expense', day, created, title, currency, amount });

test('amounts stay in integer cents, including decimal-comma keyboards and precision boundaries', () => {
  for (const [input, cents] of [
    [' 1.15 ', 115], ['1,1', 110], ['.01', 1], [',9', 90], ['00042', 4200], ['0.29', 29],
    ['90071992547409.91', Number.MAX_SAFE_INTEGER]
  ]) {
    assert.equal(parseCents(input), cents, input);
    assert.equal(parseCents(formatCents(cents)), cents);
  }
  assert.equal(formatCents(0n), '0.00');
  assert.equal(formatCents(7n), '0.07');
  assert.equal(formatCents(107n), '1.07');
});

test('invalid or ambiguous amounts are never rounded, truncated or interpreted as thousands', () => {
  for (const input of ['', ' ', '0', '00.00', '-3', '+2', '1,000', '3.', '3,', '.',
    '1.005', '4 20', '1,000.89', '1.000,89', '1e3', 'NaN', 'Infinity', '10 HUF',
    '0xFF', '90071992547409.92', '9'.repeat(200)]) {
    assert.equal(parseCents(input), null, input);
  }
});

test('this-day and whole-trip totals preserve all six currencies and never add unrelated records', () => {
  const codes = ['EUR', 'CZK', 'HUF', 'TWD', 'USD', 'GBP'];
  const list = codes.map((code, i) => row('ride', i + 1, code, 1));
  list.push(row('meal', 10, 'CZK'), row('drink', 11, 'CZK'), { kind: 'ticket', title: 'private' });
  assert.deepEqual(expenseTotals(list, 0), codes.map((currency, i) => ({
    currency, day: currency === 'CZK' ? 21n : 0n, trip: BigInt(i + 1) + (currency === 'CZK' ? 21n : 0n)
  })));
  assert.deepEqual(expenseTotals([], 0), []);
  assert.throws(() => expenseTotals([row('currency', 1, 'JPY')], 0));
  assert.throws(() => expenseTotals([row('fractional cent', 1.2)], 0));
  assert.throws(() => expenseCSV([row('negative', -1)], ctx));
});

test('trip sum exceeds the safe-integer range without losing a cent', () => {
  const huge = row('travel', Number.MAX_SAFE_INTEGER);
  const [total] = expenseTotals([huge, huge, row('tip', 1, 'EUR', 1)], 0);
  assert.equal(formatCents(total.day), '180143985094819.82');
  assert.equal(formatCents(total.trip), '180143985094819.83');
});

test('expense CSV is bilingual UTF-8 with civil dates, chronological order and no private records', () => {
  const records = Object.freeze([
    row('Bus', 3, 'GBP', 2),
    row('Tea', 1, 'EUR', 1, 42),
    { kind: 'ticket', title: 'PRIVATE pass', detail: 'PRIVATE note', image: 'PRIVATE jpeg' },
    row('票, "來回"', 1234, 'CZK', 1, 7),
    { kind: 'task', title: 'PRIVATE task' },
    { kind: 'stay', title: 'PRIVATE address' },
    { ...row('Lunch', 110), detail: 'PRIVATE secret', id: 'PRIVATE key' }
  ]);
  assert.equal(expenseCSV(records, ctx), [
    '\uFEFF"Day","Date","Item","Currency","Amount"',
    '"1","2028-02-28","Lunch","EUR","1.10"',
    '"2","2028-02-29","票, ""來回""","CZK","12.34"',
    '"2","2028-02-29","Tea","EUR","0.01"',
    '"3","2028-03-01","Bus","GBP","0.03"', ''
  ].join('\r\n'));
  const zh = expenseCSV(records, { ...ctx, t: translator('zh-TW') });
  assert.match(zh, /"行程日期","支出項目","幣別","金額"/);
  assert.doesNotMatch(zh, /PRIVATE/);
});

test('spreadsheet formula prefixes, quoted separators and control characters stay in text cells', () => {
  for (const title of ['=1+1', ' +2', '-4', '@name', '\t2', '\r\n=4', '＝2', '＠x', '\u200B＋2',
    '\uFEFF\u00A0-2', ' \u0001@x', '=3,"cost"']) {
    const item = row(title, 99);
    assert.ok(expenseCSV([item], ctx).includes(`,"'${title.replaceAll('"', '""')}","EUR"`));
    assert.equal(item.title, title);
  }
  assert.ok(expenseCSV([row('Coffee",=1\nMilk', 55)], ctx).includes(',"Coffee"",=1\nMilk","EUR"'));
});

test('ticket downloads decode only inline JPEG data and preserve the stored bytes', async () => {
  const bytes = Uint8Array.of(255, 216, 255, 224, 0, 255, 217);
  const file = ticketJPEG('data:image/jpeg;base64,' + btoa(String.fromCharCode(...bytes)));
  assert.equal(file.type, 'image/jpeg');
  assert.deepEqual(new Uint8Array(await file.arrayBuffer()), bytes);
  for (const value of ['', 'https://example.org/test.jpg', 'data:image/svg+xml;base64,AAAA',
    'data:image/jpeg;base64,', 'data:image/jpeg;base64,AA"AA']) {
    assert.throws(() => ticketJPEG(value));
  }
});
