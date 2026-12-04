/* Shared product presentation for collection pages and landing-page filtered results. */
(() => {
 'use strict';
 const t=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
 const categories={'For Furmom':['For Furmom','給寵物媽媽'],'For Furbaby':['For Furbaby','給毛孩'],'Collar Charm':['Collar charms','寵物項圈吊飾'],'Bracelet Charm':['Bracelet charms','手鏈吊飾'],'Key Ring':['Key rings','鑰匙圈'],'Key Charm':['Initial key charms','字母鑰匙吊飾'],Ring:['Rings','戒指'],Earring:['Earrings','耳環'],'Earring Stud':['Stud earrings','耳釘'],Necklace:['Pendants','吊墜'],Bracelet:['Bracelets','手鏈'],Pendant:['Pendants','吊墜'],Anklet:['Anklets','腳鏈'],Brooch:['Brooches','胸針'],Tiara:['Tiaras','冠冕']};
 const categoryName=category=>t(...(categories[category]||[category,category]));
 const name=product=>document.documentElement.lang.startsWith('zh')&&typeof translations!=='undefined'?(translations['zh-HK']?.['product-'+product.name]||product.name):product.name;
 const price=product=>{const start=window.VDDiamondCatalogue?.products[product.id];return product.mode==='enquiry'?null:start?Math.min(start.lab,start.natural??Infinity):Number(product.preset?.price??product.price);};
 const money=amount=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:Number.isInteger(amount)?0:2,maximumFractionDigits:2}).format(amount);
 const element=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
 function create(product){
  const link=element('a','vd-card showcase-card');link.href=window.VDProducts.url(product);link.dataset.productId=product.id;
  const frame=element('div','vd-card__media'),img=element('img');img.src='images/'+(product.thumbnail||product.image);img.alt=window.VDProducts.imageAlt(product);img.loading='lazy';img.decoding='async';img.width=960;img.height=960;frame.append(img);
  const enquiry=product.mode==='enquiry';
  if(enquiry)frame.append(element('span','vd-card__tag',t('By appointment','僅限預約')));
  const copy=element('div','vd-card__body');copy.append(element('h3','vd-card__name',name(product)));
  const metal=product.metal||{gold:'18K Gold',platinum:'Platinum',silver:'Silver'}[product.preset?.metal];
  const centreRing=product.mode==='custom'&&product.category==='Ring'&&product.preset.diamonds.length&&!window.VDDesignRules?.isPerStone(product)&&!/band|eternity|alternating/i.test(product.name);
  const stones=product.haloDesign?t('Centre stone · ','主石 · ')+product.preset.diamonds[0].carat+' ct · '+t('Hidden halo design','隱藏光環設計'):product.preset?.diamondPriceOptions?t('Diamond size option · ','鑽石大小選項 · ')+product.preset.diamonds[0].carat+' ct':centreRing?t('Centre stone · 1.00 ct','主石 · 1.00 ct'):(window.VDDiamondCatalogue?.products[product.id]?.diamonds||product.preset?.diamonds)?.filter((d,i)=>!window.VDDesignRules.isAccent(product,i)).map(d=>`${d.carat} ct × ${d.qty}`).join(' · ')||window.VDDesignRules.publicDetails(product).filter(d=>['centreStone','totalKarat'].includes(d.key)).map(d=>d.value).join(' · ');
  const noCentre=window.VDDesignRules?.hasNoCentre?.(product),total=noCentre?window.VDDesignRules.totalWeight(product):null;
  const weight=noCentre?(total&&t('Total weight · ','總重量 · ')+total):stones;
  const detail=weight?weight+(product.category.startsWith('Earring')?t(' · per pair',' · 每對'):''):metal;
  if(detail&&!product.quoteOnRequest)copy.append(element('p','vd-card__meta',detail));
  if(product.preset?.pendantOnly || (['Pendant','Necklace'].includes(product.category)&&!/tennis|simple chain/i.test(product.name)))copy.append(element('p','vd-card__note',t('Pendant only. Chain available separately on enquiry.','只包括吊墜。頸鏈可另行查詢訂購。')));
  const value=price(product),priced=value!==null&&!enquiry,amount=element('p','vd-card__price');
  if(priced){if(product.mode!=='silver')amount.append(element('span','',t('From','起價')));amount.append(document.createTextNode(money(value)));}else amount.textContent=t('Price on consultation','價格請洽詢');
  copy.append(amount);link.append(frame,copy);return link;
 }
 window.VDProductCards={create,name,price,categoryName};
})();
