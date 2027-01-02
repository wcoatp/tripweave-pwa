import { dateAt } from './core.js';
import { loadRecords, saveRecord, deleteRecord } from './vault.js';
import { download, recordId } from './kit.js';
import { photoJPEG } from './field.js';

const currencies = ['EUR', 'CZK', 'HUF', 'TWD', 'USD', 'GBP'];

// Accept either decimal key on a mobile keyboard, never a grouping separator.
// Construct cents directly so even 1.15 and the largest valid record are exact.
export function parseCents(value) {
  const match = /^(\d*)(?:[.,](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const cents = Number(match[1] + (match[2] || '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

export function formatCents(cents) {
  const digits = String(cents).padStart(3, '0');
  return digits.slice(0, -2) + '.' + digits.slice(-2);
}

function expenses(records) {
  return records.filter(row => {
    if (row.kind !== 'expense') return false;
    if (!currencies.includes(row.currency) || !Number.isSafeInteger(row.amount) || row.amount <= 0) {
      throw Error('Invalid expense');
    }
    return true;
  });
}

// Each record is a safe integer. Its currency's entire trip total can be larger.
export function expenseTotals(records, day) {
  const totals = new Map(currencies.map(currency => [currency, { currency, day: 0n, trip: 0n }]));
  for (const row of expenses(records)) {
    const sum = totals.get(row.currency);
    sum.trip += BigInt(row.amount);
    if (row.day === day) sum.day += BigInt(row.amount);
  }
  return [...totals.values()].filter(sum => sum.trip > 0n);
}

// Quoting alone does not prevent spreadsheets from evaluating cell formulas.
// Check compatibility characters and invisible prefixes without changing the title.
function csvCell(value) {
  const text = String(value);
  const unsafe = /^[\s\p{Cc}\p{Cf}]*[=+@-]|^[\t\r\n]/u.test(text.normalize('NFKC'));
  return '"' + (unsafe ? "'" : '') + text.replaceAll('"', '""') + '"';
}

export function expenseCSV(records, { trip, t }) {
  const rows = [[t('Day', '天數'), t('Date', '行程日期'), t('Item', '支出項目'),
    t('Currency', '幣別'), t('Amount', '金額')]];
  const sorted = expenses(records).sort((a, b) => a.day - b.day || a.created - b.created);
  for (const row of sorted) {
    rows.push([row.day + 1, dateAt(trip.start, row.day), row.title, row.currency, formatCents(row.amount)]);
  }
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

const jpeg = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
export function ticketJPEG(image) {
  if (!jpeg.test(image)) throw Error('Invalid ticket image');
  const bytes = atob(image.split(',')[1]);
  return new Blob([Uint8Array.from(bytes, c => c.charCodeAt(0))], { type: 'image/jpeg' });
}

export function mountWallet(root, ctx) {
  const { day, t, esc, icon, trip } = ctx;
  const wallet = document.createElement('div');
  wallet.className = 'tw-wallet';
  root.replaceChildren(wallet);
  wallet.innerHTML = `
    <p>${t('Records stay in this browser for this trip. Save before switching days. Clearing site data erases them.',
      '資料只存在這個瀏覽器的本趟旅程中。換日前請先儲存，清除網站資料會刪除紀錄。')}</p>
    <section>
      <h2>${t('Expenses', '旅途支出')}</h2>
      <p>${t('Totals are separate for each currency. No conversion is applied.', '各幣別分開加總，不換算匯率。')}</p>
      <div data-totals></div>
      <form data-add="expense" autocomplete="off">
        <label>${t('Item', '支出項目')}<input name="title" required placeholder="${t('Train tickets', '火車票')}"></label>
        <div class="tw-money">
          <label>${t('Amount', '金額')}<input name="amount" required inputmode="decimal" placeholder="12.50"></label>
          <label>${t('Currency', '幣別')}<select name="currency">${currencies.map(c => `<option>${c}</option>`).join('')}</select></label>
        </div>
        <button class="action">${icon('plus')}${t('Add expense', '新增支出')}</button>
      </form>
      <div role="status" data-message="expense"></div>
      <div data-list="expense"></div>
      <button class="under" data-csv disabled>${icon('download')}${t('All expenses (.csv)', '匯出全程支出（CSV）')}</button>
    </section>
    <section>
      <h2>${t('Tickets on this device', '本機票券夾')}</h2>
      <p>${t('Keep the original ticket. These copies are for reference only. Never save passports or identity documents here.',
        '這裡的副本僅供輔助，請保留原始票券。不要存放護照或身分證件。')}</p>
      <p>${t('Images are compressed on this device. Nothing is uploaded. Keep codes out of screenshots and protect downloaded files.',
        '圖片在本機壓縮，不會上傳。請勿截圖分享票券條碼或 QR Code，下載的檔案也請妥善保管。')}</p>
      <div data-list="ticket"></div>
      <form data-add="ticket" autocomplete="off">
        <label>${t('Ticket title', '票券名稱')}<input name="title" required placeholder="${t('Museum admission', '博物館入場券')}"></label>
        <label>${t('Notes (optional)', '備註（選填）')}<textarea name="detail" rows="3" spellcheck="false"></textarea></label>
        <label>${t('Image (optional, up to 12 MB)', '圖片（選填，限 12 MB 以內）')}
          <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif">
        </label>
        <button type="button" class="under" data-clear hidden>${t('Remove selected image', '移除所選圖片')}</button>
        <button class="action">${icon('plus')}${t('Save ticket', '儲存票券')}</button>
      </form>
      <div role="status" data-message="ticket"></div>
    </section>`;
  const find = selector => wallet.querySelector(selector);
  const expense = find('[data-add=expense]');
  const ticket = find('[data-add=ticket]');
  const csv = find('[data-csv]');
  const clear = find('[data-clear]');
  const image = ticket.querySelector('[name=image]');
  image.onchange = () => { clear.hidden = !image.files.length; };
  clear.onclick = () => { image.value = ''; clear.hidden = true; image.focus(); };

  function message(kind, text) {
    find(`[data-message=${kind}]`).textContent = text;
  }
  const storageError = t('Cannot access records. Check browser storage permissions and free space.',
    '無法存取紀錄，請檢查瀏覽器的儲存權限與剩餘空間。');

  function render(records) {
    const totals = expenseTotals(records, day);
    find('[data-totals]').innerHTML = totals.length ? `
      <table><thead><tr><th scope="col">${t('Currency', '幣別')}</th>
      <th scope="col">${t('This day', '當日合計')}</th><th scope="col">${t('Whole trip', '全程合計')}</th></tr></thead>
      <tbody>${totals.map(sum => `<tr><th scope="row">${sum.currency}</th>
        <td>${formatCents(sum.day)}</td><td>${formatCents(sum.trip)}</td></tr>`).join('')}</tbody></table>` : '';
    csv.disabled = !totals.length;
    csv.onclick = () => {
      try {
        download(trip.id + '-expenses.csv', new Blob([expenseCSV(records, ctx)], { type: 'text/csv;charset=utf-8' }));
      } catch { message('expense', t('Could not export the CSV.', '無法匯出 CSV。')); }
    };
    for (const kind of ['expense', 'ticket']) {
      const rows = records.filter(r => r.kind === kind && r.day === day);
      const list = find(`[data-list=${kind}]`);
      const remove = i => `<button class="under" data-remove="${i}" aria-label="${t('Delete', '刪除')} ${esc(rows[i].title)}">${t('Delete', '刪除')}</button>`;
      if (kind === 'expense') {
        list.innerHTML = rows.length ? rows.map((r, i) => `<div class="tw-item">
          <div>${esc(r.title)}<strong>${r.currency} ${formatCents(r.amount)}</strong></div>${remove(i)}</div>`).join('') :
          `<p>${t('No expenses for this day.', '當日尚無支出。')}</p>`;
      } else {
        list.innerHTML = rows.length ? rows.map((r, i) => `<details>
          <summary>${esc(r.title)}</summary>
          ${r.detail ? `<p>${esc(r.detail)}</p>` : ''}
          ${jpeg.test(r.image) ? `<button class="tw-ticket" aria-expanded="false" data-zoom>
            <img alt="${esc(r.title)}"><span>${t('Enlarge image', '放大圖片')}</span></button>` : ''}
          <div class="tw-ticket-actions">
            <button class="under" data-text="${i}">${t('Download text', '下載文字')}</button>
            ${jpeg.test(r.image) ? `<button class="under" data-jpeg="${i}">${t('Download image', '下載圖片')}</button>` : ''}
            ${remove(i)}
          </div></details>`).join('') : `<p>${t('No tickets for this day.', '當日尚無票券。')}</p>`;
        list.querySelectorAll('details').forEach((details, i) => {
          const zoom = details.querySelector('[data-zoom]');
          if (!zoom) return;
          const img = zoom.querySelector('img');
          function enlarge(large) {
            zoom.setAttribute('aria-expanded', String(large));
            zoom.querySelector('span').textContent = large ? t('Shrink image', '縮小圖片') : t('Enlarge image', '放大圖片');
          }
          zoom.onclick = () => enlarge(zoom.getAttribute('aria-expanded') !== 'true');
          // Keep machine-readable codes off screen until this ticket is requested.
          details.ontoggle = () => {
            if (details.open) img.src = rows[i].image;
            else { img.removeAttribute('src'); enlarge(false); }
          };
        });
      }
      list.onclick = event => {
        const button = event.target.closest('[data-remove], [data-jpeg], [data-text]');
        if (!button || busy) return;
        const { remove, jpeg, text } = button.dataset;
        const row = rows[remove ?? jpeg ?? text];
        if (remove !== undefined) {
          const question = kind === 'ticket'
            ? t('Delete this ticket, its notes and any image?', '確定刪除這張票券及其備註和圖片？')
            : t('Delete this expense?', '確定刪除這筆支出？');
          if (window.confirm(question + '\n' + row.title)) {
            run(kind, () => deleteRecord(ctx, row.id), t('Deleted.', '已刪除。'));
          }
          return;
        }
        const name = `ticket-d${day + 1}-${rows.length - Number(jpeg ?? text)}`;
        try {
          if (jpeg !== undefined) download(name + '.jpg', ticketJPEG(row.image));
          else download(name + '.txt', new Blob([row.title, '\n\n', row.detail || ''], { type: 'text/plain;charset=utf-8' }));
        } catch { message('ticket', t('Could not download this ticket.', '無法下載這張票券。')); }
      };
    }
  }

  // Lock both forms while preparing a photo or committing. Reset only after the
  // write succeeds; a failed refresh must never encourage a duplicate save.
  let busy = false;
  async function run(kind, change, success) {
    if (busy) return;
    busy = true;
    const controls = [...wallet.querySelectorAll('button,input,select,textarea')];
    const previous = controls.map(control => control.disabled);
    controls.forEach(control => { control.disabled = true; });
    let committed = false;
    try {
      if (change) {
        message(kind, t('Saving…', '正在儲存…'));
        await change();
        committed = true;
        message(kind, success);
      }
      const records = await loadRecords(ctx);
      if (wallet.isConnected) {
        render(records);
        previous[controls.indexOf(csv)] = csv.disabled;
      }
    } catch (error) {
      if (!kind || committed) {
        const warning = committed ? success + ' ' + t('Reload to refresh your list.', '請重新載入以更新清單。') : storageError;
        message('expense', warning);
        message('ticket', warning);
      } else {
        message(kind, error === invalidImage
          ? t('Try a JPEG or PNG up to 12 MB. Your ticket has not been saved.',
            '票券尚未儲存。請改用 12 MB 以內的 JPEG 或 PNG。')
          : storageError);
      }
    } finally {
      controls.forEach((control, i) => { control.disabled = previous[i]; });
      busy = false;
    }
  }

  const invalidImage = Error('Unable to prepare ticket image');
  for (const form of [expense, ticket]) {
    form.onsubmit = event => {
      event.preventDefault();
      if (busy) return;
      const kind = form.dataset.add;
      const title = form.querySelector('[name=title]').value;
      const record = { kind, day, title };
      if (!title.trim() || title.length > 160) {
        message(kind, t('Enter a title of up to 160 characters.', '請輸入名稱，最多 160 字。'));
        form.querySelector('[name=title]').focus();
        return;
      }
      if (kind === 'expense') {
        const amount = form.querySelector('[name=amount]');
        record.amount = parseCents(amount.value);
        record.currency = form.querySelector('[name=currency]').value;
        if (!record.amount || !currencies.includes(record.currency)) {
          message(kind, t('Check the amount. Use a positive number with up to two decimal places and no thousands separators.',
            '請檢查金額。請輸入大於零的數字，最多兩位小數，不加千分位。'));
          amount.focus();
          return;
        }
      } else {
        const detail = form.querySelector('[name=detail]');
        if (detail.value.length > 4000) {
          message(kind, t('Use up to 4,000 characters for notes.', '備註最多 4,000 字。'));
          detail.focus();
          return;
        }
        record.detail = detail.value;
      }
      run(kind, async () => {
        if (kind === 'ticket' && image.files[0]) {
          try { record.image = await photoJPEG(image.files[0]); }
          catch { throw invalidImage; }
        }
        await saveRecord(ctx, { ...record, id: recordId(), created: Date.now() });
        form.reset();
        if (kind === 'ticket') clear.hidden = true;
        else form.querySelector('[name=currency]').value = record.currency;
      }, t('Saved on this device.', '已儲存於本機。'));
    };
  }
  run();
}
