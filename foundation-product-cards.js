/* Shared product presentation for collection pages and landing-page filtered results. */
(() => {
 'use strict';
 const t=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
 const categories={'For Furmom':['For Furmom','給寵物媽媽'],'For Furbaby':['For Furbaby','給毛孩'],'Collar Charm':['Collar charms','寵物項圈吊飾'],'Bracelet Charm':['Bracelet charms','手鏈吊飾'],'Key Ring':['Key rings','鑰匙圈'],'Key Charm':['Initial key charms','字母鑰匙吊飾'],TennisNecklace:['Tennis necklaces','網球頸鏈'],Chain:['Chains','頸鏈'],Ring:['Rings','戒指'],Earring:['Earrings','耳環'],'Earring Stud':['Stud earrings','耳釘'],Necklace:['Pendants','吊墜'],Bracelet:['Bracelets','手鏈'],Pendant:['Pendants','吊墜'],Anklet:['Anklets','腳鏈'],Brooch:['Brooches','胸針'],Tiara:['Tiaras','冠冕']};
 const typeOf=product=>{
  if(product.category==='Earring Stud')return 'Earring';
  if(['Pendant','Necklace'].includes(product.category)){
   if(/tennis/i.test(product.name))return 'TennisNecklace';
   if(/simple chain/i.test(product.name))return 'Chain';
   return 'Pendant';
  }
  return product.category;
 };
 const carats=value=>String(value).replace(/(\d+(?:\.\d+)?)\s*(?:ct\b|(?=[x×]\s*\d))/gi,(_,n)=>Number(n).toFixed(2)+' ct').replace(/\s*[x×]\s*(?=\d)/g,' × ');
 const categoryName=category=>t(...(categories[category]||[category,category]));
 const name=product=>document.documentElement.lang.startsWith('zh')&&typeof translations!=='undefined'?(translations['zh-HK']?.['product-'+product.name]||product.name):product.name;
 const price=product=>{const start=window.VDDiamondCatalogue?.products[product.id];return product.mode==='enquiry'?null:start?Math.min(start.lab,start.natural??Infinity):Number(product.preset?.price??product.price);};
 const money=amount=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:Number.isInteger(amount)?0:2,maximumFractionDigits:2}).format(amount);
 const element=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
 let nextDetailId=0;
 function create(product, priority=false){
  const card=element('article','vd-card showcase-card');card.dataset.productId=product.id;
  const url=window.VDProducts.url(product);
  const frame=element('a','vd-card__media'),img=element('img');img.src='images/'+(product.thumbnail||product.image);img.alt=window.VDProducts.imageAlt(product);img.loading=priority?'eager':'lazy';if(priority)img.fetchPriority='high';img.decoding='async';img.width=960;img.height=960;frame.href=url;frame.append(img);
  const enquiry=product.mode==='enquiry';
  if(enquiry)frame.append(element('span','vd-card__tag',t('By appointment','僅限預約')));
  const copy=element('div','vd-card__body');const specs=element('div','vd-card__specs');
  const title=element('h3','vd-card__name'),link=element('a','',name(product));link.href=url;title.append(link);
  const metal=product.metal||{gold:'18K Gold',platinum:'Platinum',silver:'Silver'}[product.preset?.metal];
  const facts=window.VDDesignRules.publicDetails(product);
  const weight=facts.find(d=>d.key==='totalKarat')?.value||product.totalWeight;
  const each=facts.find(d=>d.key==='eachDiamond')?.value;
  const centre=facts.find(d=>d.key==='centreStone')?.value;
  const preset=product.preset;
  const configured=(preset?.diamonds||[]).filter((d,i)=>!window.VDDesignRules.isAccent(product,i))
   .map(d=>d.carat+' ct × '+d.qty).join(' · ');
  const small=window.VDDesignRules.smallTotal(product);
  const stoneText=small?t('Total weight · ','總重量 · ')+small.toFixed(2)+' ct':[each,weight&&t('Total weight · ','總重量 · ')+weight].filter(Boolean).join(' · ')||
   (centre?t('Centre stone · ','主石 · ')+centre:product.stone)||
   (configured&&t('Starting configuration · ','起始配置 · ')+configured);
  // Chinese uses the checkout's metal terms; unknown labels stay as written.
  const metalLabel=/^Sterling 925(?: silver)?$/i.test(metal||'')?t('Sterling 925 Silver','925 純銀'):metal&&t(metal,{'18k yellow gold':'18K 黃金','18k white gold':'18K 白金','18k rose gold':'18K 玫瑰金','18k gold':'18K 金',platinum:'鉑金'}[metal.toLowerCase()]||metal);
  if(metal)specs.append(element('p','vd-card__meta',metalLabel));
  if(stoneText&&!product.quoteOnRequest)specs.append(element('p','vd-card__meta',carats(stoneText)));
  if(product.preset?.pendantOnly || (['Pendant','Necklace'].includes(product.category)&&!/tennis|simple chain/i.test(product.name)))copy.append(element('p','vd-card__note',t('Pendant only. Chain available separately on enquiry.','只包括吊墜。頸鏈可另行查詢訂購。')));
  const value=price(product),priced=value!==null&&!enquiry,amount=element('p','vd-card__price');
  if(priced){if(product.mode!=='silver'&&!product.preset?.weddingBand)amount.append(element('span','',(product.id==='ow_s_amour'?t('1 × 1.00 ct configuration from','1 × 1.00 ct 配置起價'):t('From','起價'))));amount.append(document.createTextNode(money(value)));}else amount.textContent=t('Price on consultation','價格請洽詢');
  if(!specs.childElementCount&&product.description)specs.append(element('p','vd-card__meta',product.description));
  copy.prepend(specs);
  copy.append(title,amount);
  if(specs.childElementCount){
   specs.id='piece-specs-'+(++nextDetailId);
   const toggle=element('button','vd-card__toggle',t('Details','詳情'));
   toggle.type='button';toggle.setAttribute('aria-controls',specs.id);toggle.setAttribute('aria-expanded','false');
   toggle.onclick=()=>{
    const open=card.classList.toggle('is-expanded');
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent=open?t('Hide details','收起詳情'):t('Details','詳情');
   };
   copy.append(toggle);
  }
  card.append(frame,copy);return card;
 }
 window.VDProductCards={create,name,price,categoryName,typeOf};
})();
