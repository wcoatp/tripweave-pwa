import test from 'node:test'
import assert from 'node:assert/strict'
import { esc, translator } from '../src/core.js'
import { bindCreator, creatorPrompt } from '../src/creator.js'
import { toolsPage } from '../src/guide.js'
import { icon } from '../src/icons.js'

function render(view, lang, edition) {
  const t = translator(lang)
  return toolsPage({
    view, t, lang, edition, icon, esc,
    trip: { brand: 'Test', id: 'private-trip-id', days: [{ title: 'private-day-title' }] },
    names: { more: t('More', '更多'), create: t('Build with AI', '用 AI 做旅遊 App') },
    heading: (_, title) => '<h1>' + title + '</h1>',
    link: (key, title) => '<a href="#/' + key + '">' + (title || key) + '</a>'
  })
}

for (const lang of ['en', 'zh-TW']) {
  const t = translator(lang)
  for (const edition of [false, true]) {
    test(lang + (edition ? ' showcase' : ' starter') + ' links More to the same editable MIT starter', () => {
      const menu = render('more', lang, edition)
      assert.ok(menu.includes('href="#/create">' + t('Build with AI', '用 AI 做旅遊 App')))
      assert.equal(menu.includes('#/customize'), !edition)
      assert.equal(menu.includes('#/credits'), edition)
      const html = render('create', lang, edition)
      assert.match(html, /href="#\/more"/)
      assert.match(html, /releases\/download\/v([\d.]+)\/tripweave-starter-v\1\.zip/)
      for (const file of ['docs/AI_GUIDE', 'docs/TRIP_BRIEF', 'examples/trip-brief']) {
        assert.ok(html.includes('/blob/main/' + file + t('.md', '.zh-TW.md')), file)
      }
      assert.match(html, /D2 Sao Bento/)
      assert.doesNotMatch(html, /private-trip-id|private-day-title/)
      assert.match(html, /<textarea id="creator-text" readonly/)
      assert.ok(html.includes(esc(creatorPrompt(t, { mode: 'project', style: 'simple' }))))
      assert.match(html, /data-prompt-copy/)
      assert.match(html, /data-prompt-file/)
      assert.match(html, /<output role="status"/)
    })
  }

  for (const mode of ['project', 'chat']) for (const style of ['simple', 'illustrated']) {
    test([lang, mode, style].join(' ') + ' instructions respect permissions, privacy and tool access', () => {
      const text = creatorPrompt(t, { mode, style })
      for (const required of [
        'MIT', t('Portugal', '葡萄牙'), 'https://github.com/wcoatp/tripweave-pwa', 'src/trip.json',
        'docs/CUSTOMIZATION.md', 'THIRD_PARTY_NOTICES.md', 'LICENSE', 'IANA', 'YYYY-MM-DD', 'HH:MM',
        'lat', 'lng', 'zh-TW', 'edition', 'credits', t('Do not invent', '不要編造'),
        t('booking details', '訂位資料'), t('Do not copy Xiaoli', '不要複製小栗'),
        t('natural English', '先理解中文'), t('MY TRIP BRIEF', '我的行程需求'), '[ ]'
      ]) assert.ok(text.includes(required), required)
      assert.match(text, /assistant.*null.*weather.*false/)
      if (mode === 'project') {
        assert.match(text, /START-HERE\.md/)
        assert.match(text, /npm ci.*npm run check:trip.*npm run release.*npm start/)
        assert.ok(text.includes(t('Stop before any upload', '請勿上傳')))
      } else {
        assert.ok(text.includes(t('Do not claim', '請勿聲稱')))
        assert.ok(text.includes(t('valid JSON', '完整合法 JSON')))
        assert.match(text, /Markdown/)
        assert.doesNotMatch(text, /npm (ci|run|start)/)
      }
      for (const key of ['intro', 'connection', 'story', 'tip', 'shot', 'HTTPS source']) {
        assert.equal(new RegExp('\\b' + key + '\\b').test(text), style === 'illustrated', key)
      }
    })
  }

  test(lang + ' choices survive translation and copying has a manual fallback', async context => {
    const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
    const clipboard = {}
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard } })
    context.after(() => {
      if (original) Object.defineProperty(globalThis, 'navigator', original)
      else delete globalThis.navigator
    })
    const area = {
      scrollTop: 12,
      focus() { this.focused = true },
      select() { this.selected = true },
      setSelectionRange(start, end) { this.range = [start, end] }
    }
    const status = {}, copy = {}
    const elements = { textarea: area, output: status, '[data-prompt-copy]': copy, '[data-prompt-file]': {} }
    const root = { isConnected: true, querySelector: selector => elements[selector] }
    bindCreator(root, t)
    const choose = (name, value) => root.onchange({ target: { name, value } })
    context.after(() => { choose('mode', 'project'); choose('style', 'simple') })
    choose('mode', 'chat')
    choose('style', 'illustrated')
    const choice = { mode: 'chat', style: 'illustrated' }
    const text = creatorPrompt(t, choice)
    assert.equal(area.value, text)
    assert.equal(area.scrollTop, 0)
    const other = t('zh-TW', 'en')
    const translated = render('create', other, true)
    assert.match(translated, /name="mode" value="chat" checked/)
    assert.match(translated, /name="style" value="illustrated" checked/)
    assert.ok(translated.includes(esc(creatorPrompt(translator(other), choice))))

    let copied
    clipboard.writeText = async value => { copied = value }
    await copy.onclick()
    assert.equal(copied, text)
    assert.ok(status.textContent.includes(t('Copied', '已複製')))

    // The browser can show a permission prompt while the user changes the selection.
    let reject
    clipboard.writeText = () => new Promise((_, fail) => { reject = fail })
    const pending = copy.onclick()
    choose('style', 'simple')
    reject(new Error('denied'))
    await pending
    assert.ok(status.textContent.includes(t('updated', '已更新')))
    assert.equal(area.focused, undefined)
    assert.equal(area.value, creatorPrompt(t, { mode: 'chat', style: 'simple' }))

    for (const write of [async () => { throw new Error('denied') }, undefined]) {
      clipboard.writeText = write
      area.focused = area.selected = false
      area.range = null
      await copy.onclick()
      assert.ok(area.focused && area.selected)
      assert.deepEqual(area.range, [0, area.value.length])
      assert.ok(status.textContent.includes(t('selected text', '已選取')))
    }
  })
}
