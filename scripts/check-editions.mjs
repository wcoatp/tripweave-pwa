// Run after the two Pages builds. The MIT bundle and the display catalogue
// must remain disjoint even if a future edit changes an image name.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {translator} from '../src/core.js'
import {creditLine,fieldNotes} from '../src/showcase.js'
import {makeIndex,findRows} from '../src/travel.js'
import {calendar} from '../src/kit.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const read=name=>readFileSync(resolve(root,name))
const json=name=>JSON.parse(read(name))
const version=json('package.json').version
const archives=['pwa','starter'].map(kind=>read('release/tripweave-'+kind+'-v'+version+'.zip'))
const main=json('dist/trip.json'),edition=json('dist/central-europe/trip.json')
const photos=new Map(edition.credits.map(c=>['assets/'+c.file,c]))
const all=edition.days.flatMap(d=>d.stops)
assert.equal(main.id,'portugal-by-rail')
assert.equal(main.days.flatMap(d=>d.stops).length,9)
assert.equal(main.edition,undefined)
assert.equal(edition.id,'rivers-and-rail')
assert.equal(photos.size,45)
assert.equal(all.length,41)
assert.equal(new Set(all.map(s=>s.image)).size,41)
assert.deepEqual(edition.days.flatMap((d,i)=>d.connection?[i+1]:[]),[3,4,5,8,10,11,12])
for(const name of [...photos.keys(),'assets/poses.png','assets/guide.png']){
  const bytes=read('dist/central-europe/'+name)
  assert.ok(archives.every(archive=>!archive.includes(bytes)),'Reserved file in archive '+name)
}
for(const file of ['src/trip.json','dist/trip.json']){
  assert.ok(!read(file).includes(edition.id))
}
for(const dir of ['dist/','dist/central-europe/']){
  const worker=read(dir+'sw.js').toString().split('\n')
  const assets=JSON.parse(worker[1].split(' = ')[1])
  const integrity=JSON.parse(worker[2].split(' = ')[1])
  for(const name of assets){
    assert.ok(!name.startsWith('central-europe/'))
    assert.equal(integrity[name],'sha256-'+createHash('sha256').update(read(dir+name)).digest('base64'))
  }
  const html=read(dir+'index.html').toString()
  for(const k of ['url','title','description','image'])assert.ok(html.includes('property="og:'+k+'"'))
  assert.ok(html.includes('property="og:url" content="https://wcoatp.github.io/tripweave-pwa/'+dir.slice(5)+'"'))
}
const rows=makeIndex(edition)
for(const [query,day] of [['D7 維也納',6],['維也納 D7',6],['森坦德',2],['克倫洛夫',10]]){
  const results=findRows(rows,query)
  assert.ok(results.some(r=>r.day===day && r.stop===0),query)
}
const lengths=[]
for(const [i,d] of edition.days.entries()){
  assert.ok(d.intro && photos.has(d.cover))
  for(const s of d.stops){
    assert.ok(photos.has(s.image))
    assert.equal(new URL(s.source).protocol,'https:')
    lengths.push(['text','story','tip','shot'].map(k=>s[k]['zh-TW']).join('').length)
    for(const lang of ['zh-TW','en']){
      const t=translator(lang)
      const html=fieldNotes(s,t)
      assert.ok(html.includes('class="tw-story"'))
      for(const key of ['text','story','tip','shot']) {
        assert.ok(archives.every(archive=>!archive.includes(t(s[key]))),'Showcase text in ZIP · '+key)
      }
      const credit=creditLine({trip:edition,t,day:i,image:s.image,station:true})
      assert.ok(credit.includes('#/credits/'+edition.credits.indexOf(photos.get(s.image))+'"'))
      assert.ok(t(photos.get(s.image).alt))
      for(const k of ['text','story','tip','shot'])assert.ok(!/TODO|FIXME|待補|待撰|lorem ipsum/i.test(t(s[k])))
    }
  }
}
assert.ok(Math.min(...lengths)>=250 && Math.max(...lengths)<=400)
for(const lang of ['zh-TW','en']){
  const data=calendar({trip:edition,t:translator(lang),edition:true})
  assert.equal(data.split('BEGIN:VEVENT').length,15)
  assert.ok(data.split('\r\n').every(row=>Buffer.byteLength(row)<=75))
}
console.log('Verified both manifests, 45 photos, 41 bilingual stories, '+Math.min(...lengths)+'–'+Math.max(...lengths)+' Chinese characters, calendar and ZIP separation.')
