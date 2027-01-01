import {esc} from './core.js';
import {icon} from './icons.js';

export {phases,scenario,preview} from './travel.js';
export {companion} from './companion.js';
export function creditLine({trip,t,day}){
  const c=trip.credits[day];
  return `<a class="credit" href="#/credits">${t('Day photo','今日風景')} · ${esc(c.author)} · ${esc(c.license)} ↗</a>`;
}
function source(url,prefix){
  return typeof url==='string' && url.startsWith('https://'+prefix+'/') ? esc(url) : '#/credits';
}
export function rights({trip,t}){
  return `<section class="tools"><a href="#/more" class="return">${icon('back')}${t('More','更多')}</a>
    <h1>${t('Stories & photographs','故事與影像出處')}</h1>
    <p>${t('This independent walk uses fictional dates and times. The images span several seasons. Each photograph represents a day, not every stop.','這是獨立編寫的散步指南，日期和時間皆為模擬。照片橫跨不同季節，每日一景，並非各站實景。')}</p>
    <p>${t('The code is MIT licensed. The Xiaoli character and editorial stories are reserved for viewing in this showcase, including offline. They are excluded from the MIT grant.','程式採 MIT 授權。小栗角色和本系列旅遊文章保留權利，供本展示線上及離線閱覽，不適用 MIT 授權。')}</p>
    <p>${t('Photographs via Wikimedia Commons. Images are resized and cropped to fit. Each photo and its crops retain the terms linked below.','照片來自維基共享資源，經縮圖與畫面裁切。各照片與裁切版本依下列個別授權或公眾領域聲明提供。')}</p>
    <ol class="credits">${trip.credits.map((c,i)=>`<li><img loading="lazy" src="${trip.days[i].stops[0].image}" alt=""><div>
      <small>${t('Day '+(i+1),'第 '+(i+1)+' 天')} · ${esc(c.author)}</small>
      <a target="_blank" rel="noreferrer" href="${source(c.url,'commons.wikimedia.org')}">${esc(c.title)}</a>
      <a target="_blank" rel="noreferrer" href="${source(c.licenseUrl,'creativecommons.org')}">${esc(c.license)} ↗</a></div></li>`).join('')}</ol></section>`;
}
