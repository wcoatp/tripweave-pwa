// A deterministic ZIP32 writer for our small static site. Stored entries keep
// bytes identical across Node versions without depending on system zip tools.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync, lstatSync } from 'node:fs'
import { dirname, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32 } from 'node:zlib'

const root = resolve(fileURLToPath(new URL('../', import.meta.url)))
const dist = join(root, 'dist')
const output = join(root, 'release')
const { version } = JSON.parse(readFileSync(join(root, 'package.json')))
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected a stable release version')
const starter = process.argv.includes('--starter')
const deployment = 'tripweave-pwa-v' + version + '.zip'
const filename = starter ? 'tripweave-starter-v' + version + '.zip' : deployment
const paths = []
let firstRun
function collect(prefix = '') {
  for (const entry of readdirSync(join(dist, prefix), { withFileTypes: true })) {
    const name = prefix + entry.name
    if (entry.name === '.DS_Store') continue
    if (!/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(entry.name)) throw new Error('Invalid file name')
    if (entry.isDirectory()) collect(name + '/')
    else if (entry.isFile()) paths.push(name)
    else throw new Error('Unexpected file: ' + name)
  }
}
// Only the upstream release invokes --starter. Do not sweep a working
// directory, site exports, display assets, private drafts or CI workflows.
if (starter) {
  paths.push('START-HERE.html','START-HERE.md','LICENSE','THIRD_PARTY_NOTICES.md','SECURITY.md','firebase.json',
    'package.json','package-lock.json','.gitignore','tests/fixtures/portugal.json',
    ...['build','check-trip','release','serve','starter-page'].map(f=>'scripts/'+f+'.mjs'),
    ...['AI_GUIDE','AI_GUIDE.zh-TW','TRIP_BRIEF','TRIP_BRIEF.zh-TW','CUSTOMIZATION',
      'DEPLOYMENT','QUICKSTART','PRIVACY','USER_GUIDE','FEATURES','VERSIONS'].map(f=>'docs/'+f+'.md'),
    ...['trip.json','trip-brief.zh-TW.md','trip-brief.md'].map(f=>'examples/'+f),
    ...['audit','build','check-trip','companion','core','creator','field','install','kit',
      'memories','showcase','travel','vault','wallet'].map(f=>'tests/'+f+'.test.mjs'),
    ...['app.js','audit.js','companion.css','companion.js','core.js','creator.css','creator.js',
      'field.css','field.js','guide.js','icons.js','index.html','install.css','install.js','kit.css',
      'kit.js','memories.js','showcase.css','showcase.js','sw.js','travel.css','travel.js','trip.json',
      'ui.css','vault.js','wallet.css','wallet.js'].map(f=>'src/'+f),
    ...['compass.svg','icon-192.png','icon-512.png','lisbon.svg','mark.svg','porto.svg',
      'sintra.svg','tiles.svg'].map(f=>'src/assets/'+f))
  if(!readFileSync(join(root,'src/trip.json')).equals(readFileSync(join(root,'tests/fixtures/portugal.json'))))
    throw Error('Only the original Portugal example can be packaged as the official starter.')
  const { starterPage } = await import('./starter-page.mjs')
  firstRun = Buffer.from(starterPage(entryBytes('START-HERE.md').toString(),
    entryBytes('src/assets/porto.svg').toString('base64'), version))
} else {
  collect()
  if(paths.some(name=>name.startsWith('central-europe/')) ||
      JSON.parse(readFileSync(join(dist,'trip.json'))).edition==='showcase'){
    throw Error('Keep the showcase out of the MIT archive. Run npm run release.')
  }
  for (const name of ['index.html', 'sw.js', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) {
    if (!paths.includes(name)) throw new Error('Missing ' + name)
  }
}
function entryBytes(path) {
  const file=join(starter?root:dist,path)
  if(!lstatSync(file).isFile()) throw Error('Only regular files can be packaged')
  if(!starter) return readFileSync(file)
  for(let dir=dirname(file);dir!==root;dir=dirname(dir)){
    if(!lstatSync(dir).isDirectory()) throw Error('Unexpected directory link')
    if(dirname(dir)===dir) throw Error('Invalid source root')
  }
  if(!path.endsWith('.md'))return readFileSync(file)
  // The compact kit omits media, upstream workflows and repo-only documents.
  return Buffer.from(readFileSync(file,'utf8').replace(/\]\(([^)#]+)(#[^)]*)?\)/g,(match,to,anchor)=>{
    if (/^[a-z]+:|^\//i.test(to))return match
    const target=posix.normalize(posix.join(posix.dirname(path),to))
    if(paths.includes(target))return match
    return '](https://github.com/wcoatp/tripweave-pwa/blob/v'+version+'/'+target+(anchor||'')+')'
  }))
}
if (paths.length >= 65535) throw new Error('Too many files for ZIP32')
const entries = []
const directory = []
let offset = 0
for (const path of paths.sort()) {
  const name = Buffer.from(path)
  const data = starter && path === 'START-HERE.html' ? firstRun : entryBytes(path)
  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50)
  local.writeUInt16LE(20, 4) // ZIP spec 2.0
  local.writeUInt16LE(33, 12) // 1980-01-01, the ZIP epoch
  local.writeUInt32LE(crc32(data), 14)
  local.writeUInt32LE(data.length, 18)
  local.writeUInt32LE(data.length, 22)
  local.writeUInt16LE(name.length, 26)
  const central = Buffer.alloc(46)
  central.writeUInt32LE(0x02014b50)
  central.writeUInt16LE(20, 4)
  local.copy(central, 6, 4)
  central.writeUInt32LE(offset, 42)
  entries.push(local, name, data)
  directory.push(central, name)
  offset += local.length + name.length + data.length
}
const index = Buffer.concat(directory)
const end = Buffer.alloc(22)
end.writeUInt32LE(0x06054b50)
end.writeUInt16LE(paths.length, 8)
end.writeUInt16LE(paths.length, 10)
end.writeUInt32LE(index.length, 12)
end.writeUInt32LE(offset, 16)
const zip = Buffer.concat([...entries, index, end])
const checksum = createHash('sha256').update(zip).digest('hex') + '  ' + filename
mkdirSync(output, { recursive: true })
if (!lstatSync(output).isDirectory()) throw new Error('Invalid release directory')
const checksums = [checksum]
if(starter) {
  const site = join(output,deployment)
  if(!lstatSync(site).isFile()) throw Error('Build the deployment ZIP first')
  checksums.unshift(createHash('sha256').update(readFileSync(site)).digest('hex')+'  '+deployment)
}
for (const [file, data] of [[filename, zip], ['SHA256SUMS.txt', checksums.join('\n')+'\n']]) {
  const path = join(output, file)
  if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error('Unexpected symlink')
  writeFileSync(path, data)
}
console.log(checksum)
