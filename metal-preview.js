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
     ds_m_eternity(){
       band(150,150,115,38,[150,151,100,20]);
       path('M33 139 C55 183 245 183 267 139 V191 H33Z');
     },
     ds_m_splendor(){
       path('M36 126 C36 85 264 85 264 126 L263 157 C260 198 40 198 37 157Z');
       cut();ellipse(150,139,96,10);
       path('M35 122 C55 156 245 156 265 122 V139 C238 174 62 174 35 139Z M35 147 C64 177 236 177 265 147 V190 H35Z');
       path('M150 131 C107 182 121 210 150 210 C179 210 193 182 150 131Z');
     },
     ow_s_tranquility(){
       path('M29 133 C32 85 269 85 272 133 Q277 168 244 167 L195 176 H106 L55 167 Q23 168 29 133');
       cut();ellipse(150,139,102,20);ellipse(150,173,36);
       for(const x of [67,84,104,196,216,233])ellipse(x,x===84||x===216?154:162,9);
       row([92,208],171,9);
     },
     ow_m_athena(){
       path('M19 136 C19 90 279 82 282 136 Q282 177 220 167 Q190 160 178 116 Q158 94 123 102 L124 118 Q59 117 37 137 L98 160 Q100 140 108 144 Q133 198 177 183 L178 201 Q142 200 20 147Z');
       cut();ellipse(151,148,44,42);
       path('M40 136 Q56 116 124 118 L103 161Z M207 119 Q254 121 262 137 L222 147Z');
     },
     ow_m_fae(){
       path('M27 135 C31 87 270 87 273 135 L248 151 Q150 106 52 151Z');
       cut();ellipse(150,142,101,22);ellipse(150,175,41);
     },
     ow_m_skylar(){
       path('M22 126 C24 71 276 71 278 126 L274 155 L213 178 L150 165 L87 178 L26 155Z');
       cut();ellipse(150,127,106,21);ellipse(150,171,38);
       for(const [x,y,r] of [[36,145,9],[59,155,11],[86,162,13]]) {
         ellipse(x,y,r,r+1);ellipse(300-x,y,r,r+1);
       }
     },
     ow_m_celestia(){
       path('M23 141 C23 85 277 85 277 141 L263 155 Q150 124 37 155Z');
       cut();ellipse(150,139,105,18);ellipse(150,168,44);
       for(const x of [55,76,96,204,224,245])ellipse(x,160,15,19);
     },
     fb_m_eternal_connection(){
       path('M12 137 C12 100 155 100 155 137 L154 160 C154 185 12 185 12 160Z M157 146 C157 112 290 112 290 146 L289 159 Q222 188 157 159Z');
       cut();ellipse(83,141,59,10);ellipse(222,145,54,10);
       ellipse(83,165,11);ellipse(222,172,22);ellipse(170,158,9,12);ellipse(276,158,9,12);
     },
     fb_s_moment_to_shine(){
       path('M27 130 C30 85 270 85 273 130 L249 141 Q150 115 51 141Z');
       cut();ellipse(150,136,104,13);ellipse(150,165,52,55);
     },
     fb_m_destiny_couple(){
       ellipse(198,158,82,46);ellipse(86,136,74,25,-.35);
       cut();ellipse(86,133,62,13,-.35);
       path('M150 140 Q227 122 269 145 Q243 176 153 162 L128 155Z');
       row([177,191,205],189,7.5);ellipse(89,154,72,8,-.34);
     },
     fb_s_frost_trio(){cut();row([98,202],173,17,18);ellipse(150,174,21);},
     fb_s_frosted_pair(){cut();row([111,189],172,15);},
     fb_s_bright_interval(){
       cut();ellipse(153,171,16);
       for(const [x,y,r] of [[57,166,10],[85,168,12],[116,170,13]]) {
         ellipse(x,y,r);ellipse(305-x,y,r);
       }
     },
     fb_s_twin_meridian(){
       cut();for(const y of [143,176])row([44,64,87,112,138,164,190,215,238,258],y,12,14);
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
     sl_r_cushion_bypass_swirl(){
       path('M57 155 Q96 82 146 145 Q170 153 206 142 Q240 134 244 164 L228 180 Q150 208 69 178Z');
       cut();path('M71 165 Q96 119 132 153 Q160 186 222 165 Q185 187 71 165Z M57 154 Q92 80 149 145 Q160 158 229 140 L244 157 Q211 151 176 165 Q147 166 126 144 Q96 116 57 154Z');
       pen.fillRect(132,105,45,47);
     },
     sl_r_marquise_crown_cluster(){
       path('M34 164 Q40 148 92 148 L133 179 H167 L206 148 Q266 148 266 164 L264 176 Q150 211 35 176Z');
       cut();ellipse(150,173,88,5);ellipse(150,150,29,55);
       ellipse(111,158,14,31,-.75);ellipse(186,158,14,31,.75);
     },
     sl_r_pear_solitaire_tapered(){
       path('M31 155 C31 132 269 132 269 155 L266 168 Q150 184 33 168Z');
       cut();ellipse(150,157,95,4);ellipse(150,160,40,58);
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
   if(/^fb_s_(frost_trio|frosted_pair|bright_interval|twin_meridian|blue_interval|offset_meridian|glacier_half)$/.test(id))pen.fillRect(0,0,300,300);
   masks[id]();
   // Restore the metal tips that overlap the silhouettes of centre stones.
   const tips={
     ow_s_tranquility:[[121,146],[178,146],[121,199],[178,199]],
     ow_m_fae:[[150,132],[150,215],[112,151],[188,151],[112,195],[188,195]],
     ow_m_skylar:[[150,133],[150,210],[114,150],[187,150],[114,191],[187,191]],
     ow_m_celestia:[[118,136],[182,136],[118,197],[182,197]],
     ds_m_splendor:[[151,132,4],[126,198],[174,198]],
     sl_r_pear_solitaire_tapered:[[150,92,7],[116,196,7],[184,196,7]],
     sl_r_cushion_bypass_swirl:[[137,113,4],[170,112,4],[139,151,4],[173,148,4]],
     sl_r_marquise_crown_cluster:[[149,94,5],[90,140,5],[205,140,5]]
   };
   pen.globalCompositeOperation='source-over';
   for(const [x,y,r=6] of tips[id]||[])ellipse(x,y,r);
   return pen.getImageData(0,0,w,h).data;
 }
 const hasMask=metalMask(0,0);
 const nativeFinish=id==='fb_s_ember_trio'?'rose':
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
       image.src=source;
       await image.decode();
       if(current!==revision) return;
       const blob=await render(image,key);
       if(current!==revision) return;
       next=URL.createObjectURL(blob);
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
   if(previous) URL.revokeObjectURL(previous);
   if(caption && !product.wearingImage) caption.hidden=!!url;
 }
 // Prism changes the master when the customer changes stone colour or view.
 new MutationObserver(()=>{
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
