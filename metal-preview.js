document.addEventListener('DOMContentLoaded', () => {
 const id = new URLSearchParams(location.search).get('item');
 const product = window.VDProducts?.products.find(p => p.id === id);
 const gallery = document.querySelector('.gallery');
 if (product?.category !== 'Ring' || product.collection === 'silverCollection' || !gallery) return;
 const photo = gallery.querySelector('img'), link = photo.closest('a');
 const zh = document.documentElement.lang.startsWith('zh');
 const labels = zh ? ['原圖','黃金','玫瑰金','鉑金','純銀','白色黃金'] :
   ['Original','Yellow gold','Rose gold','Platinum','Silver','White gold'];
 const keys = ['original','gold','rose','platinum','silver','white'];
 const controls = document.createElement('div');
 controls.className = 'finish-preview';
 controls.setAttribute('role','group');
 controls.setAttribute('aria-label',zh ? '金屬預覽' : 'Metal preview');
 const note = document.createElement('p');
 note.setAttribute('aria-live','polite');
 const disclaimer = zh ? '顏色僅供參考，訂購材質請於下方選擇。' :
   'Colour preview only. Choose your order metal separately.';
 const caption = gallery.querySelector('p');
 let source = photo.src, alt = photo.alt, active = 'original', url, revision = 0;
 const buttons = keys.map((key,i) => {
   const button = document.createElement('button');
   button.type = 'button';
   button.textContent = labels[i];
   button.dataset.finish = key;
   button.onclick = () => show(key);
   controls.append(button);
   return button;
 });
 gallery.append(controls,note);

 // Coordinates use a 300-unit square with the original photo centred and fitted.
 // Outline the metal first, then cut out stones and openings before applying colour.
 function metalMask(w,h) {
   const layer=document.createElement('canvas');
   layer.width=w; layer.height=h;
   const pen=layer.getContext('2d');
   if(w)pen.setTransform(w/300,0,0,w/300,0,(h-w)/2);
   const path=d=>pen.fill(new Path2D(d));
   const ellipse=(x,y,a,b=a,angle=0)=>{
     pen.beginPath();pen.ellipse(x,y,a,b,angle,0,Math.PI*2);pen.fill();
   };
   const cut=()=>pen.globalCompositeOperation='destination-out';
   const row=(xs,y,r,ry=r)=>xs.forEach(x=>ellipse(x,y,r,ry));
   const band=(x,y,a,b,inside)=>{
     ellipse(x,y,a,b);cut();ellipse(...inside);
   };
   const masks={
     fb_s_wedding_bands(){
       ellipse(167,88,67,30,.08);ellipse(86,134,71,34);
       ellipse(220,158,68,33,.12);ellipse(139,202,73,37,.09);
       cut();ellipse(167,88,51,10,.08);ellipse(86,132,54,11);
       ellipse(220,155,51,10,.12);ellipse(139,199,54,12,.09);
     },
     fb_l_eternal_promise_set(){
       ellipse(216,140,69,31);ellipse(87,153,73,33);
       cut();ellipse(216,139,56,11);ellipse(87,152,57,12);
       ellipse(221,161,8);ellipse(85,178,8);
     },
     fb_s_frost_trio(){cut();row([98,202],173,17,18);ellipse(150,174,21);},
     fb_s_frosted_pair(){cut();row([111,189],172,15);},
     fb_s_bright_interval(){
       cut();ellipse(153,171,16);
       for(const [x,y,r] of [[57,166,10],[85,168,12],[116,170,13]]) {
         ellipse(x,y,r);ellipse(305-x,y,r);
       }
     },
     fb_s_blue_interval(){
       cut();row([25,52,82,116,151,187,221,251,278],155,17,19);
     },
     fb_s_offset_meridian(){
       cut();for(const x of [31,46,64,84,107,131,155,180,204,224,243,262,277])
         ellipse(x,164-.092*(x-150)-.00032*(x-150)**2,12.5,15);
     },
     fb_s_glacier_half(){
       cut();for(const x of [24,35,50,71,95,122,150,178,205,229,250,265,276])
         ellipse(x,173-.0011*(x-150)**2,Math.min(13,5+(126-Math.abs(x-150))*.25),14);
     },
     mens_sterling_signet_ring(){
       pen.fillRect(73,108,154,81);cut();pen.fillRect(113,131,74,53);
     },
     pet_d03m(){
       path('M15 173 Q18 154 84 117 Q147 18 215 117 Q285 153 285 175 Q279 231 150 226 Q16 225 15 173Z');
       cut();ellipse(175,95,11);path('M31 186 Q55 143 106 184 Q150 221 194 184 Q245 143 269 186 Q237 208 150 207 Q53 205 31 186');
     },
     pet_c03m(){
       band(150,140,141,41,[150,143,125,20]);
       pen.globalCompositeOperation='source-over';ellipse(150,174,65,57);
       cut();ellipse(188,196,18);ellipse(119,177,20,29);
     },
     christmas_silver_holly_embrace_ring(){
       band(150,146,134,28,[150,145,119,12]);
       pen.globalCompositeOperation='source-over';pen.fillRect(57,94,186,55);
       cut();ellipse(150,173,47,23);
     },
     christmas_silver_noelle_starburst_ring(){
       band(150,157,140,29,[150,161,120,16]);
       ellipse(150,135,30);for(const x of [95,205])ellipse(x,166,17);ellipse(150,191,18);
     }
   };
   if(!w)return Object.hasOwn(masks,id);
   if(!Object.hasOwn(masks,id))return null;
   if(/^fb_s_(frost_trio|frosted_pair|bright_interval|blue_interval|offset_meridian|glacier_half)$/.test(id))pen.fillRect(0,0,300,300);
   masks[id]();

   return pen.getImageData(0,0,w,h).data;
 }
 const studio = [
   'ds_m_eternity',
   'ds_m_splendor',
   'ow_s_tranquility',
   'ow_m_athena',
   'ow_m_fae',
   'ow_m_skylar',
   'ow_m_celestia',
   'fb_m_eternal_connection',
   'fb_s_moment_to_shine',
   'fb_m_destiny_couple',
   'fb_s_twin_meridian',
   'sl_r_cushion_bypass_swirl',
   'sl_r_marquise_crown_cluster',
   'sl_r_pear_solitaire_tapered'
 ].includes(id);
 const hasMask=!studio && metalMask(0,0);
 const nativeFinish=studio?'silver':id==='fb_s_ember_trio'?'rose':
   ['fb_s_wedding_bands','fb_l_eternal_promise_set'].includes(id)?'original':hasMask?'white':'gold';
 // Recompute from the master every time so switching finishes never compounds colour.
 function render(image, key) {
   const canvas = document.createElement('canvas');
   const scale = Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight));
   const w = canvas.width = Math.round(image.naturalWidth*scale);
   const h = canvas.height = Math.round(image.naturalHeight*scale);
   const ctx = canvas.getContext('2d');
   ctx.drawImage(image,0,0,w,h);
   const frame = ctx.getImageData(0,0,w,h), pixels = frame.data;
   const clamp = x => Math.max(0,Math.min(1,x));
   const region=hasMask?metalMask(w,h):null;
   // Keep warm reflections within these diamonds intact across metal changes.
   const protectedStone={
     fb_s_bound_by_destiny:[123,147,177,191],
     mens_bastion_signet_ring:[138,139,162,162],
     mens_helios_signet_ring:[132,132,168,168],
     mens_sovereign_signet_ring:[118,143,182,177]
   }[id];
   const tint = {gold:[.35,.065,-.51],rose:[.36,-.09,-.24],
     platinum:[-.08,-.055,-.015],silver:[.065,.075,.10],white:[.045,.028,.006]}[key];

   for(let j=0;j<pixels.length;j+=4) {
     const r=pixels[j],g=pixels[j+1],b=pixels[j+2],y=(r+2*g+b)/4;
     if(!pixels[j+3])continue;
     if(protectedStone){
       const x=(j/4%w)*300/w, z=150+(Math.floor(j/4/w)-h/2)*300/w;
       if(id==='mens_helios_signet_ring' ? Math.hypot(x-150,z-150)<18.5 : x>=protectedStone[0]&&z>=protectedStone[1]&&x<=protectedStone[2]&&z<=protectedStone[3])continue;
     }
     const mask=region ? region[j+3]/255 :
       id.includes('signet_ring') ? clamp((r-b-2)/12) :
       clamp((r-b-8)/35)*clamp((g-b+3)/15)*clamp((r-g+5)/6);
     if(!mask) continue;
     const strength=4*y*(255-y)/255;
     for(let c=0;c<3;c++) pixels[j+c]+=mask*(y+strength*tint[c]-pixels[j+c]);
   }
   ctx.putImageData(frame,0,0);
   return new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.96));
 }
 async function show(key) {
   key=key.replace('-gold','');
   const current=++revision;
   active=key;
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.finish===key)));
   note.textContent=disclaimer;
   let next;
   if(key!=='original' && key!==nativeFinish) {
     try {
       const image=new Image();
       image.src=studio ? 'images/metals/'+id+'-'+key+'.webp' : source;
       await image.decode();
       if(current!==revision) return;
       if(studio) next=image.src;
       else {
         const blob=await render(image,key);
         if(current!==revision) return;
         next=URL.createObjectURL(blob);
       }
     } catch {
       if(current!==revision) return;
       show('original');
       note.textContent=zh?'無法預覽，顯示原圖。':'Preview unavailable. Showing the original.';
       return;
     }
   }
   const previous=url;
   url=next;
   photo.src=link.href=url||source;
   photo.alt=url ? product.name+' — '+labels[keys.indexOf(key)] : alt;
   const thumb=document.querySelector('#productCheckout .daily-heading img');
   if(thumb){thumb.src=photo.src;thumb.alt=photo.alt;}
   if(previous?.startsWith('blob:')) URL.revokeObjectURL(previous);
   if(caption && !product.wearingImage) caption.hidden=!!url;
 }
 // Prism changes the master when the customer changes stone colour or view.
 if(!studio) new MutationObserver(()=>{
   if(photo.src===url || photo.src===source) return;
   source=photo.src;
   alt=photo.alt;
   show(active);
 }).observe(photo,{attributes:true,attributeFilter:['src']});
 document.addEventListener('input',event=>{
   if(event.target.matches('details.product-details select')) {
     const finish={'18K yellow gold':'gold','18K white gold':'white','18K rose gold':'rose','Platinum':'platinum','Sterling silver':'silver'};
     show(finish[event.target.value] || 'original');
   }
   if(event.target.id==='dailyMetal') show(event.target.value);
 });
 show(document.getElementById('dailyMetal')?.value || 'original');
});
