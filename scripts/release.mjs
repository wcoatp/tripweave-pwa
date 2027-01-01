// A deterministic ZIP32 writer for our small static site. Stored entries keep
// bytes identical across Node versions without depending on system zip tools.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync, lstatSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32 } from 'node:zlib'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
const output = join(root, 'release')
const { version } = JSON.parse(readFileSync(join(root, 'package.json')))
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected a stable release version')
const filename = 'tripweave-pwa-v' + version + '.zip'
const paths = []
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
collect()
if(paths.some(name=>name.startsWith('central-europe/')) ||
    JSON.parse(readFileSync(join(dist,'trip.json'))).edition==='showcase'){
  throw Error('Keep the showcase out of the MIT archive. Run npm run release.')
}
for (const name of ['index.html', 'sw.js', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) {
  if (!paths.includes(name)) throw new Error('Missing ' + name)
}
if (paths.length >= 65535) throw new Error('Too many files for ZIP32')
const entries = []
const directory = []
let offset = 0
for (const path of paths.sort()) {
  const name = Buffer.from(path)
  const data = readFileSync(join(dist, path))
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
for (const [file, data] of [[filename, zip], ['SHA256SUMS.txt', checksum + '\n']]) {
  const path = join(output, file)
  if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error('Unexpected symlink')
  writeFileSync(path, data)
}
console.log(checksum)
