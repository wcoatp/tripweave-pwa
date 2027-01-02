import {esc} from './core.js';
import {icon} from './icons.js';

export {phases,scenario,preview} from './travel.js';
export {companion} from './companion.js';
export function creditLine({trip,t,day,image,station}){
  const i=image?trip.credits.findIndex(c=>'assets/'+c.file===image):day;
  const c=trip.credits[i];
  if(!c)return '';
  return `<a class="credit" href="#/credits/${i}">${station?t('At this stop','本站實景'):t('Day photo','本日代表照')}${c.alt?' · '+esc(t(c.alt)):''} · ${esc(c.author)} · ${esc(c.license)} ↗</a>`;
}
export function fieldNotes(s,t){
  if(!s.story)return '';
  return `<details class="tw-story"><summary>${t('A closer look','多看一點')}</summary>
    <p>${esc(t(s.story))}</p>
    <h2>${t('When you get there','到現場')}</h2><p>${esc(t(s.tip))}</p>
    <h2>${t('Through the lens','取景建議')}</h2><p>${esc(t(s.shot))}</p>
    <a href="${esc(s.source)}" rel="noreferrer" target="_blank">${t('Further reading · Online','延伸閱讀 · 需連網')} ↗</a></details>`;
}
function uses(trip,c,t){
  const image='assets/'+c.file;
  const names=[];
  trip.days.forEach((d,i)=>{
    const label=t('Day '+(i+1),'第 '+(i+1)+' 天');
    if(d.cover===image)names.push(label+t(' cover',' 封面'));
    for(const s of d.stops)if(s.image===image)names.push(label+' · '+t(s.title));
  });
  return esc(names.join(' / '));
}
function source(url,prefix){
  return typeof url==='string' && url.startsWith('https://'+prefix+'/') ? esc(url) : '#/credits';
}
export function rights({trip,t}){
  return `<section class="tools"><a href="#/more" class="return">${icon('back')}${t('More','更多')}</a>
    <h1>${t('Stories & photographs','故事與影像出處')}</h1>
    <p>${t('This independent walk uses fictional dates and times. The images span several seasons. Every stop has its own photograph.','這是獨立編寫的散步指南，日期和時間皆為模擬。照片橫跨不同季節，每個景點都附有一張實景照片。')}</p>
    <p>${t('The code is MIT licensed. The Xiaoli character and editorial stories are reserved for viewing in this showcase, including offline. They are excluded from the MIT grant.','程式採 MIT 授權。小栗角色和本系列旅遊文章保留權利，供本展示線上及離線閱覽，不適用 MIT 授權。')}</p>
    <p>${t('Photographs via Wikimedia Commons. Images are resized and cropped to fit. Each photo and its crops retain the terms linked below.','照片來自維基共享資源，經縮圖與畫面裁切。各照片與裁切版本依下列個別授權或公眾領域聲明提供。')}</p>
    <ol class="credits">${trip.credits.map((c,i)=>`<li id="photo-${i}" tabindex="-1"><img loading="lazy" src="assets/${esc(c.file)}" alt="${c.alt?esc(t(c.alt)):''}"><div>
      <small>${uses(trip,c,t)} · ${esc(c.author)}</small>
      <a target="_blank" rel="noreferrer" href="${source(c.url,'commons.wikimedia.org')}">${esc(c.title)}</a>
      <a target="_blank" rel="noreferrer" href="${source(c.licenseUrl,'creativecommons.org')}">${esc(c.license)} ↗</a></div></li>`).join('')}</ol></section>`;
}
