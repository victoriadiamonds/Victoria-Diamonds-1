/* Shared decorative feedback. Quotes, CRM submissions and payments keep their existing handlers. */
(()=>{
 'use strict';
 let serial=0,indicator=null,delay=null;
 const tasks=new Map();
 const t=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
 function ring(){return '<svg class="atelier-ring" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".18"/><path d="M24 4a20 20 0 0 1 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';}
 function ensure(){if(indicator)return;indicator=document.createElement('div');indicator.className='atelier-busy';indicator.hidden=true;indicator.setAttribute('aria-hidden','true');indicator.innerHTML='<div class="atelier-busy-panel">'+ring()+'<span class="atelier-busy-label"></span></div>';document.body.append(indicator);}
 function draw(){
  ensure();clearTimeout(delay);
  if(!tasks.size){indicator.hidden=true;return;}
  const latest=[...tasks.values()].at(-1);indicator.querySelector('.atelier-busy-label').textContent=latest.label;
  // Native dialogs live above body overlays. Keep feedback in that same visual layer.
  const host=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;if(indicator.parentElement!==host)host.append(indicator);
  if(!indicator.hidden)return;
  delay=setTimeout(()=>{if(tasks.size)indicator.hidden=false;},160);
 }
 function set(key,active,label){
  const old=tasks.get(key);if(old)clearTimeout(old.expiry);tasks.delete(key);
  if(active){const expiry=setTimeout(()=>{tasks.delete(key);draw();},65000);tasks.set(key,{label:label||t('Preparing your piece…','正在準備您的珠寶…'),expiry});}
  draw();
 }
 function newsletterSuccess(element){
  if(!element)return;element.removeAttribute('data-i18n');element.dataset.newsletterConfirmation='';element.classList.add('atelier-confirmation');
  const art=document.createElement('div');art.className='atelier-confirmation-art';art.setAttribute('aria-hidden','true');art.innerHTML=ring();
  const eyebrow=document.createElement('p');eyebrow.className='atelier-confirmation-eyebrow';eyebrow.textContent='VICTORIA DIAMONDS';
  const title=document.createElement('h3');title.textContent=t('A little more sparkle, in your inbox.','為您的收件箱增添一點閃耀。');
  const message=document.createElement('p');message.textContent=t('Thank you for subscribing. You’re part of the Victoria Diamonds community.','感謝您的訂閱，歡迎加入 Victoria Diamonds 社群。');
  const note=document.createElement('p');note.className='atelier-confirmation-note';note.textContent=t('Discover new collections, jewellery stories and moments from our London atelier.','探索全新系列、珠寶故事及倫敦工作室的精彩時刻。');
  const follow=document.createElement('a');follow.href='https://www.instagram.com/victoriadiamondsco/';follow.target='_blank';follow.rel='noopener';follow.className='atelier-confirmation-follow';follow.textContent=t('Follow our story on Instagram','在 Instagram 關注我們');
  element.replaceChildren(art,eyebrow,title,message,note,follow);element.setAttribute('role','status');
 }
 window.VDLoading={set};window.VDFeedback={ring,newsletterSuccess};
 document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('.email-subscription-content').forEach(content=>{const column=content.querySelector('.email-subscription-text-column');if(column)content.querySelectorAll('.email-subscription-success,.email-subscription-error').forEach(state=>{if(state.parentElement!==column)column.append(state);});});},{once:true});
 window.addEventListener('pagehide',()=>{tasks.forEach(task=>clearTimeout(task.expiry));tasks.clear();clearTimeout(delay);if(indicator)indicator.hidden=true;});
 new MutationObserver(()=>document.querySelectorAll('[data-newsletter-confirmation]').forEach(newsletterSuccess)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
