// Shared by the starter build and the read-only itinerary check. Never log
// a parser excerpt, user-provided filename, unknown field name or field value.
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { validateTrip } from '../src/core.js'

const src = fileURLToPath(new URL('../src',import.meta.url))
const usage = 'npm run check:trip\nnpm run check:trip -- examples/trip.json'
class TripError extends Error {}

export function parseTripJSON(raw) {
  let text, trip
  try {
    text = typeof raw === 'string' ? raw : new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw)
    trip = JSON.parse(text)
  } catch (error) {
    const location = error.message.match(/\(line (\d+) column (\d+)\)$/)
    const where = location ? ' · '+location[1]+' / '+location[2]+' (line / column · 行 / 欄)' : ''
    throw new TripError('Invalid UTF-8 JSON. Remove Markdown fences and check quotes and commas. 請使用 UTF-8 JSON，移除 Markdown 圍欄並檢查引號及逗號。'+where)
  }
  // JSON.parse silently retains only the last duplicate. The input is now
  // syntactically valid, so quoted tokens safely protect braces inside prose.
  const objects = []
  for (const token of text.matchAll(/[{}]|"(?:\\.|[^"\\])*"\s*:?/g)) {
    const value = token[0]
    if (value === '{') objects.push(new Set())
    else if (value === '}') objects.pop()
    else if (value.endsWith(':')) {
      const name = JSON.parse(value.slice(0,-1))
      const keys = objects.at(-1)
      if (keys.has(name)) {
        const line = text.slice(0,token.index).split(/\r\n?|\n/).length
        throw new TripError('Duplicate JSON key on line '+line+'. Keep one copy. 第 '+line+' 行有重複欄位，請只保留一份。')
      }
      keys.add(name)
    }
  }
  return trip
}

function fail(path, message) {
  const [,d,s] = /^days\[(\d+)\](?:\.stops\[(\d+)\])?/.exec(path) || []
  const day = d === undefined ? '' : ' · Day '+(+d+1)+' / 第 '+(+d+1)+' 天'
  const stop = s === undefined ? '' : ' · Stop '+(+s+1)+' / 第 '+(+s+1)+' 站'
  throw new TripError('Invalid trip field • '+path+day+stop+'\n'+message)
}

function fields(value, path, allowed) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(path,'Expected a JSON object. 請提供 JSON 物件。')
  }
  if (Object.keys(value).some(key=>!allowed.includes(key))) {
    fail(path,'Unexpected field. Compare with docs/CUSTOMIZATION.md and remove unsupported or private data. 有未支援的欄位，請對照文件並移除多餘欄位或個資。')
  }
}

function bilingual(item, parent, names) {
  for (const key of names) {
    if (item[key] !== undefined) fields(item[key],parent+key,['en','zh-TW'])
  }
}

function advice(path) {
  const key = path.split('.').at(-1)
  switch (key) {
    case 'id': return 'Use 1–60 lowercase ASCII letters, digits or hyphens. 請使用 1～60 個小寫英文字母、數字或連字號。'
    case 'brand': return 'Use 1–36 characters for the app name. App 名稱請填寫 1～36 字。'
    case 'start': case 'date range': return 'Check the YYYY-MM-DD start date and date range. 請確認出發日期為 YYYY-MM-DD 且日期範圍有效。'
    case 'timeZone': return 'Use an IANA zone such as Europe/Lisbon. 請使用 IANA 時區，例如 Asia/Taipei。'
    case 'weather': return 'Use true or false. 請填 true 或 false，不加引號。'
    case 'primary': case 'accent': return 'Use a six-digit colour such as #195749. 請使用六位數色碼，例如 #195749。'
    case 'days': return 'Include 1–366 days. 請安排 1～366 天。'
    case 'stops': return 'Include 1–50 stops on each day. 每天請排 1～50 站。'
    case 'aliases': return 'Use a list of nonblank names. 別名請使用非空白字串的陣列。'
    case 'localName': return 'Use the local name or omit this field. 填入當地名稱或省略此欄。'
    case 'logo': case 'image': case 'cover': return 'Use assets/name.svg, .jpg, .png or .webp. 請用 assets/ 開頭的本機圖片路徑。'
    case 'time': return 'Use HH:MM in time order. 請用 24 小時制 HH:MM，按時間排列。'
    case 'coordinates': return 'Use numeric lat (−90…90) and lng (−180…180). 請以數字填寫緯度 lat 和經度 lng。'
    case 'source': return 'Use a public HTTPS link without credentials. 請用公開的 HTTPS 網址，移除帳密或授權資料。'
    case 'story': case 'tip': case 'shot': return 'Provide bilingual story, tip and shot with source, or omit all four. 延伸閱讀需完整填寫雙語 story、tip、shot 及來源 source，也可四欄全部省略。'
    default: return 'Check both en and zh-TW for nonblank text. 請確認 en 與 zh-TW 皆有文字。'
  }
}

// This allowlist applies to the MIT starter only. Keep validation of the
// separately licensed exhibition in its own build path.
export function checkTripData(trip) {
  if (trip && (Object.hasOwn(trip,'edition') || Object.hasOwn(trip,'credits'))) {
    fail('trip','Showcase data detected. Start from the MIT Portugal sample. 偵測到展示專用欄位，請從 MIT 葡萄牙範例重新製作。')
  }
  fields(trip,'trip',['id','brand','title','subtitle','country','start','timeZone','weather','theme','logo','cover','assistant','days'])
  bilingual(trip,'',['title','subtitle','country'])
  fields(trip.theme,'theme',['primary','accent'])
  if (trip.assistant !== null) {
    if (!trip.assistant) fail('assistant','Set assistant to null or supply image and tip. 請填 null 或提供 image 和 tip。')
    fields(trip.assistant,'assistant',['image','tip'])
    bilingual(trip.assistant,'assistant.',['tip'])
  }
  if (Array.isArray(trip.days)) trip.days.forEach((day,i)=>{
    const path = 'days['+i+']'
    fields(day,path,['city','title','localName','aliases','cover','intro','connection','stops'])
    bilingual(day,path+'.',['city','title','intro','connection'])
    if (!Array.isArray(day.stops)) return
    day.stops.forEach((stop,j)=>{
      const at = path+'.stops['+j+']'
      fields(stop,at,['title','localName','aliases','time','lat','lng','image','text','story','tip','shot','source'])
      bilingual(stop,at+'.',['title','text','story','tip','shot'])
    })
  })
  try {
    return validateTrip(trip)
  } catch (error) {
    // validateTrip generates paths from fixed field names and numeric indices.
    const path = error.message.match(/^Invalid trip field • ([a-zA-Z0-9.[\] ]+)$/)?.[1]
    if (!path) fail('trip','Check the starter format. 請檢查行程格式。')
    fail(path,advice(path))
  }
}

function checkImages(trip) {
  const dir = join(src,'assets')
  if (!readdirSync(src).includes('assets') || !lstatSync(dir).isDirectory()) {
    fail('assets','Expected a local src/assets directory. 請確認 src/assets 為本機資料夾。')
  }
  const available = new Set(readdirSync(dir))
  const used = new Set()
  function check(path,image) {
    // validateTrip permits only a single simple file under assets/.
    const file = image.slice('assets/'.length)
    const stat = image.startsWith('assets/') && available.has(file) && lstatSync(join(dir,file))
    if (!stat || !stat.isFile() || !stat.size) {
      fail(path,'Check file spelling and case in src/assets. Use a nonempty regular file. 請核對 src/assets 檔名及大小寫，使用非空的一般檔案。')
    }
    used.add(file)
  }
  check('logo',trip.logo)
  check('cover',trip.cover)
  if (trip.assistant) check('assistant.image',trip.assistant.image)
  trip.days.forEach((day,i)=>{
    const path = 'days['+i+']'
    if (day.cover) check(path+'.cover',day.cover)
    day.stops.forEach((stop,j)=>check(path+'.stops['+j+'].image',stop.image))
  })
  return used.size
}

function main(args) {
  if (args[0]==='--help' || args[0]==='-h') return console.log(usage)
  if (args.length>1) throw new TripError(usage)
  const input = args[0] || join(src,'trip.json')
  if (!lstatSync(input).isFile()) throw new TripError('Use a regular JSON file. 請指定一般 JSON 檔案。')
  const trip = checkTripData(parseTripJSON(readFileSync(input)))
  const images = checkImages(trip)
  const days = trip.days.length
  const stops = trip.days.reduce((n,day)=>n+day.stops.length,0)
  const count = (n,unit)=>n+' '+unit+(n===1?'':'s')
  console.log('PASS · '+count(days,'day')+' · '+count(stops,'stop')+' · '+count(images,'image')+
    ' / '+days+' 天 · '+stops+' 站 · '+images+' 張圖片')
  console.log('Before publishing, review names, times, coordinates, both languages, image rights, metadata and personal information.')
  console.log('發布前仍需人工核對地名、時間、座標、中英文、圖片授權及中繼資料，並移除個資與訂位代碼。')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  try { main(process.argv.slice(2)) }
  catch (error) {
    console.error(error instanceof TripError ? error.message : 'Cannot read the itinerary or assets. 請確認行程檔與圖片資料夾可讀取。')
    process.exitCode=1
  }
}
