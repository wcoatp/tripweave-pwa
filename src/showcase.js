import {esc} from './core.js';
import {icon} from './icons.js';

export const phases = ['before','during','after'];
export function scenario(trip, phase){
  const offset = phase==='before' ? -5 : phase==='after' ? trip.days.length : 6;
  return {offset, index:Math.max(0,Math.min(offset,trip.days.length-1)), active:phase==='during'};
}
export function preview({trip,t,phase,state}){
  const index=state.index, city=esc(t(trip.days[index].city));
  const items={
    before:[t('Before','行前'),t('Pack the guide for the train','把行程帶上火車'),t('Check offline access','確認離線準備'),'offline'],
    during:[t('On the road','旅途中'),t('Today in ','今天在')+city,t('Explore day 7','開啟第 7 天'),'day/6'],
    after:[t('Back home','回程後'),t('The last page of the trip','旅程的最後一頁'),t('Write about ','寫下')+city,'journal/13']
  };
  const [,title,action,to]=items[phase];
  return `<section class="preview"><div class="mode">
    <span>${t('Preview','模擬')}</span>
    ${phases.map(key=>`<button data-phase="${key}" aria-pressed="${key===phase}">${items[key][0]}</button>`).join('')}</div>
    <a class="invitation" href="#/${to}"><strong>${title}</strong><span>${action}${icon('chevron')}</span></a>
    </section>`;
}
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
export function companion({trip,t,day,view,phase}){
  const title=t('Xiaoli','小栗'), city=esc(t(trip.days[day].city));
  const tip = view==='map' ? t('Pick a number to see its stop. Your location is optional.','點數字就能找站點，不必開啟定位。') :
    view==='place' || view==='journal' ? t('Which detail would you like to remember?','有哪個小細節，想留給以後的自己？') :
    phase==='before' ? t('Save the guide while you’re online.','趁還有網路，先確認行程已經存好。') :
    phase==='after' ? t('Pick a day to revisit in your journal.','挑一天，看看當時留下的筆記。') :
    t('Shall we take a walk through ','今天想逛逛')+city+t('?','嗎？');
  const face=`<img src="${trip.assistant.image}" alt="">`;
  const action=(dest,label,glyph)=>`<a href="#/${dest}">${icon(glyph)}${label}</a>`;
  return `<button data-buddy aria-label="${title} · ${t('Quick tools','旅途工具')}" aria-haspopup="dialog">${face}<span>${title}</span></button>
    <dialog aria-labelledby="helper-title"><div class="face">${face}<div><h2 id="helper-title">${title}</h2><p>${tip}</p></div>
      <button data-close aria-label="${t('Close','關閉')}" autofocus>${icon('close')}</button></div>
    <div class="tools-grid">
    ${action('day/'+day,t('Day '+(day+1),'第 '+(day+1)+' 天'),'day')}
    ${action('map/'+day,t('Route map','路線地圖'),'map')}
    ${action('journal/'+day,t('Photo & note','拍照與筆記'),'camera')}
    ${action('weather/'+day,t('Weather sample','模擬天氣'),'sun')}
    ${action('install',t('Install guide','安裝教學'),'phone')}
    ${action('offline',t('Offline access','離線使用'),'download')}</div>
    <a class="credit" href="#/credits">${t('Story and photo credits','故事與影像出處')} ↗</a></dialog>`;
}
