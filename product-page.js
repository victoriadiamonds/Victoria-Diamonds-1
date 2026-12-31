(() => {
 'use strict';
 const params=new URLSearchParams(location.search);
 let language=params.get('lang');
 if(!language){try{language=localStorage.getItem('victoriaLanguage');}catch{}}
 const zh=language?.startsWith('zh');document.documentElement.lang=zh?'zh-HK':'en';
 const t=(en,cn)=>zh?cn:en;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n);
 const translate=(key,fallback)=>zh&&typeof translations!=='undefined'?translations['zh-HK']?.[key]||fallback:fallback;
 window.getProductName=name=>translate('product-'+name,name);
 // The shared shell owns the language control; rebuild this page when the language changes.
 new MutationObserver(()=>{if(document.documentElement.lang.toLowerCase().startsWith('zh')!==!!zh)location.reload();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 const p=window.VDProducts.products.find(p=>p.id===params.get('item')),main=document.getElementById('productMain');
 if(!p){document.title=t('Piece not found','找不到作品')+' | Victoria Diamonds';main.innerHTML=`<div class="error-page"><h1>${t('Let’s find your piece.','尋找您的珠寶作品。')}</h1><p>${t('This piece could not be found. Explore the collections to continue.','找不到此作品，請瀏覽系列繼續探索。')}</p><a href="view-catalogue.html">${t('Browse all pieces →','瀏覽所有作品 →')}</a></div>`;const meta=document.createElement('meta');meta.name='robots';meta.content='noindex';document.head.append(meta);return;}
 const name=getProductName(p.name),collection=VDProducts.collections[p.collection];
 const categoryNames={Ring:'戒指',Earring:'耳環','Earring Stud':'耳釘',Necklace:'項鏈',Bracelet:'手鏈',Anklet:'腳鏈',Brooch:'胸針',Tiara:'冠冕'};
 document.title=name+' | '+collection[0]+' | Victoria Diamonds';
 document.querySelector('meta[name=description]').content=zh?`${name} — ${collection[0]}. `+t('','探索設計及訂購詳情。'):VDProducts.metaDescription(p);
 const canonical=document.querySelector('link[rel="canonical"]')||document.createElement('link');canonical.rel='canonical';canonical.href='https://victoria-diamonds.com/product.html?item='+encodeURIComponent(p.id);if(!canonical.isConnected)document.head.append(canonical);
 const starting=window.VDDiamondCatalogue?.products[p.id];
 const structured=document.getElementById('productStructuredData')||document.createElement('script');structured.id='productStructuredData';structured.type='application/ld+json';structured.textContent=JSON.stringify(window.VDProductSchema.create(p,starting));if(!structured.isConnected)document.head.append(structured);
 const labels={hiddenHalo:t('Hidden halo','隱藏光環'),paveBand:t('Pavé band','密鑲戒臂'),stoneCount:t('Diamond count','鑽石數量'),mainSide:t('Main side stones','主要配石'),secondarySide:t('Secondary side stones','次要配石'),finishingSide:t('Finishing stones','點綴鑽石'),centreStone:t('Centre stone','主石'),sideStone:t('Side stones','配石'),totalKarat:t('Total carat weight','總克拉重量'),eachDiamond:t('Each diamond','每顆鑽石'),diamondPrice:t('Diamond price','鑽石價格'),metalPrice:t('Metal price','金屬價格'),info:t('Details','詳情')};
 const centreRing=!p.haloDesign&&p.mode==='custom'&&p.category==='Ring'&&p.preset.diamonds.length&&!window.VDDesignRules?.isPerStone(p)&&!/band|eternity|alternating/i.test(p.name);
 const originalMetal=p.metal;
 const originalDetails=window.VDDesignRules.publicDetails(p).map(detail=>window.VDDesignRules?.isPerStone(p)&&detail.key==='centreStone'?{...detail,key:'eachDiamond'}:detail);
 const details=originalDetails.map(d=>`<dt>${esc(labels[d.key]||translate(d.key,d.key))}</dt><dd>${esc(d.value)}</dd>`).join('');
 const enquiry='https://wa.me/447594442577?text='+encodeURIComponent('Hello Victoria Diamonds, I would like to enquire about '+p.name+' from '+collection[0]+'. '+canonical.href);
 main.innerHTML=`<nav class="breadcrumb" aria-label="${t('Breadcrumb','導覽路徑')}"><a href="view-catalogue.html">${t('Collections','系列')}</a><a href="${collection[1]}${zh?'?lang=zh-HK':''}">${esc(collection[zh?2:0])}</a></nav>
 <div class="product-layout"><div class="gallery"><a href="images/${esc(p.image)}" target="_blank" rel="noopener" aria-label="${esc(t('Open full image of ','開啟完整圖片：')+name)}"><img src="images/${esc(p.image)}" alt="${esc(window.VDProducts.imageAlt(p))}" fetchpriority="high"></a><p>${t('Select the photograph to view it in full. Original design shown.','點選照片檢視完整圖片。圖片為原始設計。')}</p></div>
 <div><section class="product-intro"><p class="eyebrow">${esc(collection[zh?2:0])} · ${esc(zh?categoryNames[p.category]||p.category:p.category)}</p><h1>${esc(name)}</h1>${p.mode==='silver'?'':`<p>${t('Hand-set in Hatton Garden, UK','英國倫敦 Hatton Garden 手工鑲嵌')}</p>`}<p>${p.mode==='custom'?t('Make this piece your own. Choose your materials and diamonds below, with a confirmed price before you order.','打造專屬珠寶。於下方選擇材質及鑽石，下單前確認報價。'):p.mode==='silver'?t('Your everyday silver piece, ready to order online.','日常純銀珠寶，可於網上訂購。'):t('A piece to discover with our atelier. Contact us to discuss the design and your requirements.','與我們的工作室一起探索此作品，聯絡我們討論設計與需求。')}</p>${p.mode==='silver'?`<p class="product-price">${money(p.price)} <small>GBP</small></p>`:''}</section>
 <section id="order" aria-label="${t('Order your piece','訂購作品')}" tabindex="-1"><div id="productCheckout" class="daily-checkout inline-checkout"></div></section>
 <p class="shipping-assurance">${t('Protected shipping. Free shipping on all orders over £1,000.','受保障配送。所有超過 £1,000 的訂單免運費。')}</p>
 <a class="order-help" href="${enquiry}" target="_blank" rel="noopener">${t('Need help choosing? Ask us about this piece','需要協助選擇？查詢此作品')}</a>
 <section class="product-details"><details><summary>${t('Original design details','原始設計詳情')}</summary><dl>${originalMetal?`<dt>${t('Metal','材質')}</dt><dd>${esc(originalMetal)}</dd>`:''}${details}</dl>${p.mode==='custom'&&!centreRing?`<p>${t('These are the catalogue details of the original design. Your configured stone total and price above apply to your custom order; starting selections may differ from the photograph.','以上為原始設計的目錄資料。訂製訂單以您於上方選擇的鑽石總重及價格為準；初始選項可能與圖片不同。')}</p>`:''}</details><details><summary>${t('Ordering & payment','訂購及付款')}</summary><p>${p.mode==='enquiry'?t('Contact the atelier for a personalised quotation before ordering.','訂購前請聯絡工作室索取個人化報價。'):t('Enter your name and email to receive a secure payment link. You will complete payment through the link in your email. Submitting this form does not charge your card.','輸入姓名及電郵以接收安全付款連結，並透過電郵中的連結完成付款。提交此表格不會扣款。')}</p><p>${t('Please confirm sizing and delivery requirements with us. See our','請與我們確認尺寸及配送需求。請參閱')} <a href="${zh?'T&C-zh-HK.pdf':'T&C.pdf'}" target="_blank" rel="noopener">${t('terms and conditions','條款及細則')}</a>.</p></details><details><summary>${t('Caring for your jewellery','珠寶保養')}</summary><p><a href="Jewelry-Care.pdf" target="_blank" rel="noopener">${t('Read our jewellery care guide','閱讀珠寶保養指南')}</a></p></details></section></div></div>`;
 // Bespoke requests never change the payment configuration.
 const request=document.createElement('details');
 request.className='product-details';
 request.innerHTML=`<summary>${t('Request another metal','查詢其他金屬')}</summary>
 <label>${t('Metal for atelier quotation','訂製金屬報價')} <select></select></label>
 <p>${t('The online price applies to the checkout selection only.','網上價格僅適用於結帳時所選的金屬。')}</p>
 <a class="order-help" target="_blank" rel="noopener">${t('Request a quote on WhatsApp','透過 WhatsApp 查詢報價')}</a>`;
 const metalChoice=request.querySelector('select');
 for(const metal of ['18K yellow gold','18K white gold','18K rose gold','Platinum','Sterling silver','Other'])metalChoice.add(new Option(metal,metal));
 metalChoice.onchange=()=>request.querySelector('a').href=enquiry+encodeURIComponent(' Please quote this design in '+metalChoice.value+'.');
 metalChoice.onchange();
 if(!p.preset?.weddingBand)document.getElementById('order').after(request);
 if(p.preset?.weddingBand){
  const intro=document.querySelector('.product-intro');
  intro.querySelector('p:last-child').textContent=t('Choose your diamond origin and metal. The total diamond weight stays the same.','請選擇鑽石來源和金屬。鑽石總重維持不變。');
 }else if(p.preset?.lockDiamonds)document.querySelector('.product-intro > p:not(.eyebrow)').textContent=t('Choose your preferred metal below. The diamond sizes, quality and stone counts are fixed for this design.','於下方選擇喜愛的金屬材質，此設計的鑽石大小、級別及數量已固定。');
 if(p.id==='ow_s_amour'){
  const note=document.createElement('p');
  note.textContent=t('Original band · 12 ct total. The online price reflects your selected configuration.','原款戒指共 12 克拉。網上價格按所選配置計算。');
  document.querySelector('.product-intro').append(note);
 }
 if(p.description){const description=document.createElement('p');description.textContent=p.description;document.querySelector('.product-intro').append(description);}

 if(p.designVisualisation)document.querySelector('.gallery > p').textContent=t('Design visualisation. Confirm final dimensions and construction with the atelier.','設計示意圖。請與工作室確認最終尺寸及結構。');
 if(p.detailImage){
  const gallery=document.querySelector('.gallery'),photo=gallery.querySelector('img'),fullLink=gallery.querySelector('a');
  const views=document.createElement('div');views.className='gallery-views';views.setAttribute('role','group');views.setAttribute('aria-label',t('Photograph view','照片視圖'));
  for(const [label,file] of [[t('Full necklace','完整頸鏈'),p.image],[t('Original detail','原始細節'),p.detailImage]]){
   const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-pressed',String(file===p.image));
   button.addEventListener('click',()=>{photo.src='images/'+file;fullLink.href='images/'+file;views.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));});views.append(button);
  }
  gallery.querySelector('p').before(views);
  gallery.querySelector('p').textContent=t('Select a view, then open the photograph in full. The complete-chain view is reconstructed; the detail view retains the original design photograph.','選擇視圖後可開啟完整照片。完整鏈條視圖經重構；細節視圖保留原始設計照片。');
 }
 if(p.mode==='custom'){const price=document.createElement('p');price.className='product-price';price.id='productQuote';price.setAttribute('aria-live','polite');price.textContent=t('Confirming price…','正在確認價格…');document.querySelector('.product-intro').append(price);}
 if(p.preset?.pendantOnly || (['Necklace','Pendant'].includes(p.category) && !/tennis/i.test(p.name))){const note=document.createElement('p');note.textContent=t('Pendant only. Chain available separately on enquiry.','只包括吊墜。頸鏈可另行查詢訂購。');document.querySelector('.product-intro').append(note);}
 const host=document.getElementById('productCheckout');
 if(p.mode==='custom'){window.VDCheckout.mount(p.preset);}
 else if(p.mode==='enquiry'){host.innerHTML=`<h2>${t('Available by appointment','僅限預約訂購')}</h2><p>${t('This piece cannot be purchased online. Book an appointment to discuss the design, specifications and price with our atelier.','此作品不提供網上購買。請預約與工作室討論設計、規格及價格。')}</p><a class="enquiry-button" href="https://calendly.com/general-victoria-diamonds/30min?utm_content=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">${t('Book an appointment','預約諮詢')}</a>`;}
 else{host.innerHTML=`<form id="fixedForm"><fieldset id="fixedControls"><legend>${t('Order your piece','訂購作品')}</legend><p>${t('One order item · Sterling 925 · Full payment','一項訂單商品 · 925 純銀 · 全額付款')}</p><div class="daily-summary"><div><span>${t('Total due','應付總額')}</span><strong id="fixedTotal">${money(p.price)}</strong></div></div><h3>${t('Your details','聯絡資料')}</h3><div class="daily-fields"><label>${t('Full name','姓名')}<input name="name" autocomplete="name" maxlength="120" required></label><label>${t('Email','電郵')}<input name="email" autocomplete="email" type="email" maxlength="254" required></label></div><input type="hidden" name="deliveryDestination" value="GB"><p id="fixedDeliverySummary" aria-live="polite"></p><p class="daily-note"><a href="returns-policy.html">${t('Returns and sale terms','退換及銷售條款')}</a> &middot; <a href="our-guarantee.html#official-notice">${t('UK Hallmarking Dealer’s Notice','英國貴金屬印記法定告示')}</a></p><p id="fixedStatus" role="status"></p><button class="daily-primary" type="submit">${t('Email my secure payment link','發送安全付款連結至電郵')}</button><p class="daily-note">${t('All payments are in GBP. Submitting this form does not charge your card.','所有付款均以英鎊結算。提交此表格不會扣款。')}</p></fieldset></form>`;
  const material=document.createElement('div');material.className='fixed-material';material.innerHTML='<span class="metal-swatch metal-silver" aria-hidden="true">925</span><span>'+t('Sterling silver','925 純銀')+'<br><small>'+t('925 purity · Fixed design','925 純度 · 固定設計')+'</small></span>';document.querySelector('#fixedControls .daily-summary').before(material);
  const stones=window.VDDesignRules.publicDetails(p).filter(d=>['centreStone','totalKarat'].includes(d.key));if(stones?.length){const specification=document.createElement('p');specification.className='choice-note';specification.textContent=stones.map(d=>labels[d.key]+': '+d.value).join(' · ')+' · '+t('Stone sizes are fixed for this piece.','此作品的鑽石大小固定。');material.after(specification);}
  const fixedDestination=document.querySelector('#fixedForm input[name="deliveryDestination"]');
  const fixedPrice=destination=>{const net=Math.round(p.price*100);return (net+(destination==='GB'?Math.round(net*.20):0))/100;};
  const updateDelivery=()=>{
   document.getElementById('fixedTotal').textContent=money(fixedPrice(fixedDestination.value));
   document.getElementById('fixedDeliverySummary').textContent=t('Free Insured International Shipping','免費國際保價送貨');
  };
  updateDelivery();
  document.getElementById('fixedForm').addEventListener('submit',async e=>{
   e.preventDefault();const form=e.currentTarget,controls=document.getElementById('fixedControls'),status=document.getElementById('fixedStatus');if(controls.disabled)return;
   const data=new FormData(form),customerName=data.get('name').trim(),customerEmail=data.get('email').trim();if(!customerName){status.textContent=t('Please enter your name.','請輸入姓名。');return;}
   window.VDLoading?.set('fixed-payment',true,t('Preparing your payment link…','正在準備付款連結…'));controls.disabled=true;status.textContent=t('Preparing your payment link…','正在準備付款連結…');const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000);
   const api=document.querySelector('meta[name=checkout-api]')?.content||'https://calculator-oofl.onrender.com';
   try{const response=await fetch(api+'/create-payment-link',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({productId:p.id,collection:'silver',metal:'silver',deliveryDestination:data.get('deliveryDestination')==='HK'?'international':data.get('deliveryDestination'),expectedTotal:fixedPrice(data.get('deliveryDestination')),quantity:1,paymentPercentage:100,customerName,customerEmail,...(p.subcollection==='petLover'?{petName:data.get('petName')||'',ringSize:data.get('ringSize')||'',reverseEngraving:data.get('reverseEngraving')||''}:{})})});const result=await response.json();if(!response.ok||result.success!==true)throw Error('Unconfirmed');form.hidden=true;const success=document.createElement('p');success.setAttribute('role','status');success.textContent=t('Your payment link has been sent to '+customerEmail+'. Check your inbox and spam folder.','付款連結已發送至 '+customerEmail+'。請查看收件箱及垃圾郵件。');host.append(success);}catch{status.textContent=t('We could not confirm the payment link. Check your email before trying again, or contact us for help.','未能確認付款連結。再次嘗試前請先查看電郵，或聯絡我們。');}finally{window.VDLoading?.set('fixed-payment',false);clearTimeout(timeout);controls.disabled=false;}
  });
 }
 const sticky=document.createElement('a');sticky.href='#order';sticky.className='sticky-order';sticky.textContent=p.mode==='enquiry'?t('Book appointment ↓','預約諮詢 ↓'):t('Customise & order ↓','訂製及訂購 ↓');if(p.mode==='silver')sticky.textContent=t('Order this piece ↓','訂購此作品 ↓');document.body.append(sticky);
 new IntersectionObserver(entries=>{sticky.hidden=entries[0].isIntersecting;},{threshold:0}).observe(document.getElementById('order'));
})();
