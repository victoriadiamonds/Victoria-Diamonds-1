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

 // Recompute from the master every time so switching finishes never compounds colour.
 function render(image, key) {
   const canvas = document.createElement('canvas');
   const scale = Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight));
   const w = canvas.width = Math.round(image.naturalWidth*scale);
   const h = canvas.height = Math.round(image.naturalHeight*scale);
   const ctx = canvas.getContext('2d');
   ctx.drawImage(image,0,0,w,h);
   const frame = ctx.getImageData(0,0,w,h), pixels = frame.data;
   const light = new Uint8Array(w*h);
   const clamp = x => Math.max(0,Math.min(1,x));
   let warm = 0, visible = 0;
   for(let i=0,j=0;i<light.length;i++,j+=4) {
     const r=pixels[j],g=pixels[j+1],b=pixels[j+2];
     light[i]=(r+2*g+b)/4;
     if(pixels[j+3]>100 && light[i]<240) {
       visible++;
       if(r-b>32 && r>=g && g>=b) warm++;
     }
   }
   const coloured = warm > visible*.085;
   // Facets produce strong gradients in multiple directions. Measure the weaker
   // principal gradient over a neighbourhood to exclude them and retain band edges.
   const step = Math.max(1,Math.round(w/500));
   const texture = new Uint8Array(w*h);
   // Normalised stone outlines for Frost Trio.
   const stones = {
     fb_s_frost_trio:[[.328,.579,.055],[.5,.579,.069],[.672,.579,.055]],
   }[id];
   if(!coloured && !stones) {
     const radius = Math.max(3,Math.round(w/65));
     const xx=new Float64Array(w), yy=new Float64Array(w), xy=new Float64Array(w);
     function row(y,sign) {
       if(y<step || y>=h-step) return;
       for(let x=step,i=y*w+x;x<w-step;x++,i++) {
         const a=light[i+step]-light[i-step], b=light[i+w*step]-light[i-w*step];
         xx[x]+=a*a*sign;
         yy[x]+=b*b*sign;
         xy[x]+=a*b*sign;
       }
     }
     for(let y=0;y<radius;y++) row(y,1);
     for(let y=0;y<h;y++) {
       row(y+radius,1);
       row(y-radius-1,-1);
       let a=0,b=0,c=0;
       for(let x=-radius;x<w;x++) {
         const add=x+radius, remove=x-radius-1;
         if(add<w){a+=xx[add];b+=yy[add];c+=xy[add];}
         if(remove>=0){a-=xx[remove];b-=yy[remove];c-=xy[remove];}
         if(x<0) continue;
         const energy=(a+b-Math.sqrt((a-b)**2+4*c*c))/(2*(2*radius+1)**2);
         texture[y*w+x]=255*clamp((energy-420)/1250);
       }
     }
   }
   const tint = {gold:[.35,.065,-.51],rose:[.36,-.09,-.24],
     platinum:[-.08,-.055,-.015],silver:[.065,.075,.10],white:[.045,.028,.006]}[key];

   for(let i=step*w+step;i<light.length-step*w-step;i++) {
     const j=i*4, r=pixels[j],g=pixels[j+1],b=pixels[j+2], y=light[i];
     if(!pixels[j+3] || y>=254) continue;
     let mask;
     if(coloured) {
       mask=clamp((r-b-4)/26)*clamp((g-b+3)/12);
       if(b>g || g>r+4) continue;
     } else {
       // Smooth metal reflections have less local detail than faceted stones.
       const dx=Math.abs(2*y-light[i-step]-light[i+step]);
       const dy=Math.abs(2*y-light[i-step*w]-light[i+step*w]);
       let metal=1-texture[i]/255;
       if(stones) {
         const x=(i%w)/w, z=.5+(Math.floor(i/w)-h/2)/w;
         for(const [cx,cy,radius] of stones) {
           if(Math.abs(x-cx)<radius+.005) metal*=clamp((Math.hypot(x-cx,z-cy)-radius)*250);
         }
       }
       mask=metal*clamp(1-Math.min(dx,dy)/65)*clamp((249-y)/21)*
         clamp((35-Math.max(r,g,b)+Math.min(r,g,b))/20);
     }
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
   if(key!=='original') {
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
