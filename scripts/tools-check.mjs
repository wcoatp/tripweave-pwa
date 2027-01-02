// Call on the ready showcase home page, before changing its language. Keep
// mocks on this document only. Context-wide external request guards stay on.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'

export async function exerciseTools(page, base, lang) {
  const start = page.url()
  assert.equal(new URL('.', start).href, base)
  assert.equal(new URL(base).hostname, '127.0.0.1')
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  const english = lang === 'en'
  const label = 'TripWeave test ' + randomUUID()
  const press = async control => {
    await control.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await control.click()
  }
  const open = hash => page.evaluate(target => {
    if (location.hash === target) return
    return new Promise(resolve => {
      addEventListener('hashchange', () => resolve(), { once: true })
      location.replace(target)
    })
  }, hash)
  const setup = await page.evaluate(async label => {
    const trip = await (await fetch('./trip.json')).json()
    const { loadRecords, deleteRecord } = await import(new URL('vault.js', document.baseURI).href)
    const { localDate, dateAt } = await import(new URL('core.js', document.baseURI).href)
    const key = 'tripweave:locate:' + JSON.stringify([new URL('.', document.baseURI).pathname, trip.id])
    const saved = localStorage.getItem(key)
    const [station, nearby] = trip.days[1].stops
    const dates = [0, 1, 2].map(i => dateAt(localDate(trip.timeZone), i))
    const calls = { fixes: 0, queries: 0, watches: 0, online: [], permission: 'prompt' }
    const restore = []
    const replace = (object, field, value) => {
      const descriptor = Object.getOwnPropertyDescriptor(object, field)
      Object.defineProperty(object, field, { configurable: true, value })
      restore.push(() => descriptor ? Object.defineProperty(object, field, descriptor) : delete object[field])
    }
    try {
      // Permit only same-origin requests through the native network stack.
      const nativeFetch = window.fetch.bind(window)
      replace(window, 'fetch', async (input, init) => {
        const req = new Request(input, init)
        const url = new URL(req.url)
        if (url.origin === location.origin) return nativeFetch(input, init)
        calls.online.push({ url: req.url, credentials: req.credentials, referrer: req.referrerPolicy })
        if (url.origin + url.pathname !== 'https://api.open-meteo.com/v1/forecast') throw Error('Unexpected URL')
        return Response.json({ timezone: trip.timeZone, daily: {
          time: dates, weather_code: [66, 3, 0], temperature_2m_min: [-1, 0, 2],
          temperature_2m_max: [5, 8, 11], precipitation_probability_max: [84, 42, 1]
        } })
      })
      replace(navigator, 'permissions', {
        async query({ name }) {
          if (name !== 'geolocation') throw Error('Unexpected permission')
          calls.queries++
          return { state: calls.permission }
        }
      })
      replace(navigator, 'geolocation', {
        getCurrentPosition(done) {
          calls.fixes++
          queueMicrotask(() => done({ coords: { latitude: nearby.lat + 0.0002, longitude: nearby.lng } }))
        },
        watchPosition() { calls.watches++; throw Error('Unexpected tracking') }
      })
      replace(window, '__tripweaveToolsTest', {
        calls,
        async cleanup() {
          try {
            const records = await loadRecords({ trip })
            for (const item of records) {
              if (item.day === 1 && item.title === label && ['task', 'stay'].includes(item.kind)) {
                await deleteRecord({ trip }, item.id)
              }
            }
          } finally {
            if (saved === null) localStorage.removeItem(key)
            else localStorage.setItem(key, saved)
            for (const undo of restore.reverse()) undo()
          }
        }
      })
      localStorage.removeItem(key)
    } catch (error) {
      for (const undo of restore.reverse()) undo()
      throw error
    }
    return { id: trip.id, days: trip.days.length, date: dates[0], first: station, second: nearby }
  }, label)
  const calls = () => page.evaluate(() => window.__tripweaveToolsTest.calls)
  try {
    await open('#/kit/1')
    assert.equal(await page.locator('#day').inputValue(), '1')
    const row = kind => page.locator('[data-list="' + kind + '"] .tw-item').filter({ hasText: label })
    for (const kind of ['task', 'stay']) {
      const form = page.locator('form[data-add="' + kind + '"]')
      await form.locator('[name=title]').fill(label)
      await press(form.locator('button'))
      await row(kind).waitFor()
    }
    assert.equal(await row('task').locator('[data-done]').isChecked(), false)
    await press(row('task').locator('[data-done]'))
    // The checked attribute is emitted only after the IndexedDB commit and rerender.
    await row('task').locator('[data-done][checked]').waitFor()
    const [download] = await Promise.all([
      page.waitForEvent('download'), press(page.locator('[data-calendar]'))
    ])
    try {
      assert.equal(download.suggestedFilename(), setup.id + '.ics')
      const calendar = (await readFile(await download.path(), 'utf8')).replace(/\r\n /g, '')
      assert.ok(calendar.startsWith('BEGIN:VCALENDAR\r\n') && calendar.endsWith('END:VCALENDAR\r\n'))
      assert.equal(calendar.match(/^BEGIN:VEVENT\r?$/gm)?.length, setup.days)
      assert.equal(calendar.match(/^DTSTART;VALUE=DATE:\d{8}\r?$/gm)?.length, setup.days)
      assert.ok(calendar.includes(english ? 'SUMMARY:[Sample] ' : 'SUMMARY:[示範] '))
      assert.equal(calendar.includes(label), false)
    } finally { await download.delete() }

    await open('#/weather/1')
    const result = page.locator('.sky-results')
    const sample = english ? 'fictional weather' : '非實際預報'
    await result.filter({ hasText: sample }).waitFor()
    assert.equal((await calls()).online.length, 0)
    await press(page.locator('[data-forecast]'))
    await result.filter({ hasText: setup.date }).waitFor()
    assert.ok((await result.innerText()).includes(english ? 'Freezing rain' : '凍雨'))
    assert.equal(await result.locator('.sky-day').count(), 3)
    const { online } = await calls()
    assert.equal(online.length, 1)
    assert.equal(online[0].credentials, 'omit')
    assert.equal(online[0].referrer, 'no-referrer')
    const params = new URL(online[0].url).searchParams
    assert.equal(params.get('latitude'), setup.first.lat.toFixed(2))
    assert.equal(params.get('longitude'), setup.first.lng.toFixed(2))
    assert.equal(params.get('timezone'), 'auto')
    await press(page.locator('[data-sample]'))
    await result.filter({ hasText: sample }).waitFor()

    await open('#/map/1')
    const auto = page.locator('[data-auto-locate]')
    const dot = page.locator('.atlas-user')
    assert.equal(await auto.isChecked(), false)
    assert.equal((await calls()).fixes, 0)
    assert.equal((await calls()).queries, 0)
    await press(auto)
    await open('#/kit/1')
    await row('task').locator('[data-done][checked]').waitFor()
    await open('#/map/1')
    assert.equal(await auto.isChecked(), true)
    assert.equal((await calls()).queries, 1)
    assert.equal((await calls()).fixes, 0)
    await page.evaluate(() => { window.__tripweaveToolsTest.calls.permission = 'granted' })
    await open('#/weather/1')
    await open('#/map/1')
    await dot.waitFor()
    assert.equal((await calls()).fixes, 1)
    await press(page.locator('[data-nearest]'))
    await page.locator('[data-marker="1"][aria-pressed=true]').waitFor()
    const walk = new URL(await page.locator('[data-walk]').getAttribute('href'))
    assert.equal(walk.origin + walk.pathname, 'https://www.google.com/maps/dir/')
    assert.deepEqual(Object.fromEntries(walk.searchParams), {
      api: '1', destination: setup.second.lat + ',' + setup.second.lng, travelmode: 'walking', dir_action: 'navigate'
    })
    assert.equal(await auto.isChecked(), true)
    await press(auto)
    await dot.waitFor({ state: 'detached' })
    await open('#/weather/1')
    await open('#/map/1')
    assert.equal(await auto.isChecked(), false)
    const final = await calls()
    assert.equal(final.queries, 2)
    assert.equal(final.fixes, 1)
    assert.equal(final.watches, 0)
    assert.equal(final.online.length, 1)
  } finally {
    try {
      await open(new URL(start).hash || '#/home')
      await page.evaluate(url => history.replaceState(history.state, '', url), start)
    } finally { await page.evaluate(() => window.__tripweaveToolsTest.cleanup()) }
  }
}
