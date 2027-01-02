// Exercise only local synthetic entries in a new browser context on loopback.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'

export async function exerciseWallet(page,base,lang,capture,press){
  assert.equal(new URL(base).hostname,'127.0.0.1')
  const title=lang==='en'?'Museum pass':'博物館通行證'
  const item=lang==='en'?'Coffee':'咖啡'
  const go=async(target,selector)=>{
    await page.goto(base+'#/'+target)
    await page.locator(selector).first().waitFor({state:'attached'})
    await page.evaluate(()=>scrollTo(0,0))
  }
  await go('wallet/1','[data-add=expense]')
  const form=kind=>page.locator('[data-add='+kind+']')
  const submit=async kind=>{
    await press('[data-add='+kind+'] button.action')
    await page.locator('[data-list='+kind+'] [data-remove]').first().waitFor({state:'attached'})
  }
  await form('expense').locator('[name=title]').fill(item)
  await form('expense').locator('[name=amount]').fill('2.50')
  await submit('expense')
  assert.match(await page.locator('[data-totals]').innerText(),/2\.50/)
  await page.evaluate(()=>scrollTo(0,0))
  await capture('wallet')
  await form('ticket').locator('[name=title]').fill(title)
  await submit('ticket')
  const csv=page.waitForEvent('download')
  await press('[data-csv]')
  const report=await csv
  const text=await readFile(await report.path(),'utf8')
  assert.ok(text.includes(item)&&!text.includes(title))
  await report.delete()
  await go('memories/1','[data-export]')
  await capture('backup')
  const key=randomUUID()
  for(const name of ['key','repeat'])await page.locator('[data-export] [name='+name+']').fill(key)
  const download=page.waitForEvent('download')
  await press('[data-export] button')
  const archive=await download
  const bytes=await readFile(await archive.path())
  const data=JSON.parse(bytes)
  assert.ok(data.ciphertext && !data.records && !data.notes)
  await page.locator('[data-import] input[type=file]').setInputFiles({name:'test.json',mimeType:'application/json',buffer:bytes})
  await archive.delete()
  await page.locator('[data-import] [name=key]').fill(key)
  await press('[data-import] > button')
  await page.locator('[data-preview]:not([hidden])').waitFor()
  await press('[data-merge]')
  await page.locator('[data-import] output').filter({hasText:/\b0\b/}).waitFor()
  await go('wallet/1','[data-list=ticket] details')
  await page.locator('[data-list=ticket] summary').click()
  for(const kind of ['ticket','expense']){
    const remove=page.locator('[data-list='+kind+'] [data-remove]')
    assert.equal(await remove.count(),1)
    page.once('dialog',d=>d.accept())
    await press('[data-list='+kind+'] [data-remove]')
    await remove.waitFor({state:'detached'})
  }
  await go('kit/1','[data-calendar]')
  await capture('checklist')
  await go('home','.tile')
}
