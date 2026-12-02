/* Shared search and catalogue filters. Prices shown here never determine payment amounts. */
(() => {
 'use strict';
 const collections = {haloCollection:['Halo Ring Collection','halo-collection.html','隱藏光環戒指系列'],petLoverCollection:['Pet Lover Collection','pet-lover-collection.html','寵物之愛系列'],tennisCollection:['Tennis Collection','tennis-collection.html','網球手鏈系列'],keepsakeCollection:['Keepsake Collection','keepsake-collection.html','珍藏系列'],
  dailySparkle: ['Daily Sparkle', 'daily-sparkle.html', '日常閃耀'],
  occasionalWear: ['High Note', 'high-note-collection.html', '華麗樂章'],
  foreverBond: ['Forever Bond', 'forever-bond.html', '永恆之約'],
  silverCollection: ['Silver Collection', 'silver-collection.html', '純銀系列'],
  singleLady: ['Aura', 'aura-collection.html', 'Aura 系列'],
  mensCollection: ["Men’s Collection", 'mens-collection.html', '男士系列']
 };
 const collectionInfo=id=>window.VDProducts?.collections[id]||collections[id]||[id,'view-catalogue.html',id];
 const types = {'Collar Charm':['Collar charms','寵物項圈吊飾'],'Bracelet Charm':['Bracelet charms','手鏈吊飾'],'Key Ring':['Key rings','鑰匙圈'],'Key Charm':['Initial key charms','字母鑰匙吊飾'],Ring:['Rings','戒指'], Earring:['Earrings','耳環'], Necklace:['Pendants','吊墜'], Bracelet:['Bracelets','手鏈'], Anklet:['Anklets','腳鏈'], Pendant:['Pendants','吊墜'], Brooch:['Brooches','胸針'], Tiara:['Tiaras','冠冕']};
 const typeOf = category => category === 'Earring Stud' ? 'Earring' : category === 'Pendant' ? 'Necklace' : category;
 const zh = () => document.documentElement.lang.startsWith('zh');
 const t = (en, cn) => zh() ? cn : en;
 const normal = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const translatedName = name => typeof translations !== 'undefined' && zh() ? translations['zh-HK']['product-'+name] || name : name;
 function productURL(product) {
  const registered=window.VDProducts?.find(product.collection,product.name);
  if(registered)return VDProducts.url(registered);
  const url = new URL(collectionInfo(product.collection)[1], location.href);
  url.searchParams.set('piece', product.name);
  url.searchParams.set('lang', zh() ? 'zh-HK' : 'en');
  return url.href;
 }
 function inventory() {
  return (window.VDCatalogueGroups || []).flatMap(group => group.items.map(item => {
   const registered=window.VDProducts?.find(group.collection,item.name);
   const starting=window.VDDiamondCatalogue?.products[registered?.id];
   return {...item, id:registered?.id, price: registered?.mode==='enquiry'?null:starting?Math.min(starting.lab,starting.natural??Infinity):registered?.preset?.price??item.price, mode:registered?.mode, collection: group.collection, category: group.category};
  }));
 }
 function matches(product, query) {
  const text = normal([product.name, translatedName(product.name), collectionInfo(product.collection)[0], collectionInfo(product.collection)[2], product.category, ...(types[typeOf(product.category)] || [])].join(' '));
  return normal(query).trim().split(/\s+/).every(word => text.includes(word));
 }
 function money(product) {
  if (product.mode==='enquiry' || product.price===null || !Number.isFinite(Number(product.price)) || product.price === '') return t('Price on request','價格請洽詢');
  const amount = new Intl.NumberFormat('en-GB', {style:'currency',currency:product.currency || 'GBP', minimumFractionDigits:Number.isInteger(Number(product.price))?0:2, maximumFractionDigits:2}).format(Number(product.price));
  return (product.fixedPrice ? '' : t('From ','起價 ')) + amount;
 }
 function element(tag, text, className) { const el=document.createElement(tag); if(text!==undefined)el.textContent=text; if(className)el.className=className; return el; }
 function ringStyle(product){if(typeOf(product.category)!=='Ring')return '';const n=normal(product.name);if(/halo/.test(n))return 'halo';if(/three.stone|trilogy/.test(n))return 'three';if(/solitaire/.test(n))return 'solitaire';if(/etern|band|promise|bond|knot/.test(n))return 'bands';if(/signet|cluster|cocktail|crown|bypass/.test(n))return 'statement';return 'other';}
 function filterProduct(product,filters={}) {
  const registry=window.VDProducts;
  if(registry&&!registry.activeProduct(product))return false;
  if(registry?.silverFamily(product))return false;
  const edit=registry?.navigationGroups.some(g=>g.id===filters.collection);
  const inCollection=!filters.collection||(edit?registry.shoppingGroups(product).includes(filters.collection):filters.collection==='silverCollection'?registry?.silverFamily(product):product.collection===filters.collection);
  return (!filters.style||ringStyle(product)===filters.style)&&inCollection&&(!filters.type||typeOf(product.category)===filters.type)&&matches(product,filters.query||'')&&(!filters.max||(product.price!==null&&product.price!==''&&Number.isFinite(Number(product.price))&&(!product.currency||product.currency==='GBP')&&Number(product.price)<=Number(filters.max)));
 }
 document.addEventListener('DOMContentLoaded', () => {
  const products=inventory();
  window.VDCatalogueBrowser={products, matches, productURL,filterProduct};
  const openers=document.querySelectorAll('[data-search-open]');
  if(openers.length) {
   const dialog=document.createElement('dialog'); dialog.className='catalogue-search'; dialog.id='catalogueSearch'; dialog.setAttribute('aria-labelledby','catalogueSearchTitle');
   dialog.innerHTML='<div class="search-heading"><h2 id="catalogueSearchTitle"></h2><button type="button" class="search-close"></button></div><label for="jewellerySearch"></label><input id="jewellerySearch" type="search" autocomplete="off"><p class="search-status" role="status" aria-live="polite"></p><div class="search-results"></div><a class="search-all" href="view-catalogue.html"></a>';
   document.body.append(dialog);
   const input=dialog.querySelector('input'), results=dialog.querySelector('.search-results'), status=dialog.querySelector('.search-status');
   let opener=null;
   function render() {
    dialog.querySelector('h2').textContent=t('Find your piece','尋找您的珠寶');
    dialog.querySelector('.search-close').textContent=t('Close ×','關閉 ×');
    dialog.querySelector('label').textContent=t('Search by piece, collection or jewellery type','搜尋作品、系列或珠寶類別');
    input.placeholder=t('Try “link charm” or “bracelets”','例如「link charm」或「手鏈」');
    const query=input.value.trim(),filters={query,collection:document.getElementById('landingCollection')?.value||'',type:document.getElementById('landingType')?.value||'',max:document.getElementById('landingPrice')?.value||''};
    const active=!!(filters.collection||filters.type||filters.max), found=query||active ? products.filter(p=>filterProduct(p,filters)) : [];
    results.replaceChildren();
    status.textContent=query||active ? found.length ? t(found.length+' matching pieces','找到 '+found.length+' 件作品') : t('No pieces found. Try a collection or a shorter name.','未找到作品，請嘗試系列名稱或較短的名稱。') : t('Start typing to explore all collections.','輸入關鍵字以探索所有系列。');
    found.slice(0,8).forEach(p=>{
     const a=element('a',undefined,'search-result'); a.href=productURL(p); a.target='_blank'; a.rel='noopener';
     const img=new Image(); img.src='images/'+(p.thumbnail||p.image); img.alt=window.VDProducts?.imageAlt(p)||p.name+' — Victoria Diamonds jewellery'; img.loading='lazy'; img.width=70; img.height=80;
     const copy=element('span'); copy.append(element('strong',translatedName(p.name)),element('small',collectionInfo(p.collection)[zh()?2:0]+' · '+money(p)));
     a.append(img,copy,element('span','→')); results.append(a);
    });
    const all=dialog.querySelector('.search-all'),params=new URLSearchParams();[['q',query],['collection',filters.collection],['type',filters.type],['max',filters.max]].forEach(([key,value])=>{if(value)params.set(key,value);});all.href='view-catalogue.html?'+params; all.textContent=t('Browse all matching pieces →','瀏覽所有符合的作品 →');
   }
   openers.forEach(button=>button.addEventListener('click',()=>{opener=button;document.querySelectorAll('.collection-menu[open]').forEach(d=>d.open=false);render();dialog.showModal();input.focus();}));
   dialog.querySelector('.search-close').addEventListener('click',()=>dialog.close());
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
   dialog.addEventListener('close',()=>opener?.focus());
   input.addEventListener('input',render);
   input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();render();location.href=dialog.querySelector('.search-all').href;}});
  }
  const sort=document.getElementById('sortSelect');
  if(!sort) return;
  const controls=element('section',undefined,'catalogue-filters'); controls.setAttribute('aria-label','Find jewellery');
  const makeSelect=(id,label,options)=>{const wrap=element('label',label);const select=element('select');select.id=id;options.forEach(([value,name])=>{const option=element('option',name);option.value=value;select.append(option);});wrap.append(select);controls.append(wrap);return select;};
  const label=element('label',t('Search pieces','搜尋作品'));const query=element('input');query.type='search';query.id='catalogueQuery';label.append(query);controls.append(label);
  const registry = window.VDProducts;
  const groups = registry?.navigationGroups || [];
  const collection = makeSelect('collectionFilter', t('Collection','系列'), [
   ['', t('All collections','所有系列')],
   ...groups.filter(group => group.id !== 'tennis').map(group => [group.id, t(group.en, group.zh)]),
   ['prismCollection', t('Colour Diamond','彩色鑽石')],
   ['tennis', t('Tennis','網球珠寶')]
  ]);
  // Keep bookmarked collection filters working without listing them in the menu.
  const supportedCollections = registry?.collections || collections;
  function selectCollection(value) {
   for (const option of collection.querySelectorAll('option[hidden]')) option.remove();
   if (Object.hasOwn(supportedCollections, value) && ![...collection.options].some(option => option.value === value)) {
    const option = element('option', supportedCollections[value][zh() ? 2 : 0]);
    option.value = value;
    option.hidden = true;
    collection.append(option);
   }
   collection.value = value;
   if (collection.selectedIndex === -1) collection.value = '';
  }
  const availableTypes = new Set(products.filter(product => filterProduct(product)).map(product => typeOf(product.category)));
  const type=makeSelect('typeFilter',t('Jewellery type','珠寶類別'),[['',t('All types','所有類別')],...Object.entries(types).filter(([key])=>availableTypes.has(key)).map(([key,value])=>[key,value[zh()?1:0]])]);
  const style=makeSelect('ringStyleFilter',t('Ring style','戒指款式'),[['',t('All ring styles','所有戒指款式')],['solitaire',t('Solitaire','單鑽')],['halo',t('Halo & hidden halo','光環及隱藏光環')],['three',t('Three-stone','三石')],['bands',t('Bands & eternity','戒環及永恆戒指')],['statement',t('Statement & signet','個性及印章戒指')],['other',t('Other ring designs','其他戒指設計')]]);
  const price=makeSelect('priceFilter',t('Displayed price (GBP)','顯示價格（英鎊）'),[['',t('Any price','所有價格')],['200',t('Up to £200','£200 以下')],['1000',t('Up to £1,000','£1,000 以下')],['2500',t('Up to £2,500','£2,500 以下')],['5000',t('Up to £5,000','£5,000 以下')]]);
  const reset=element('button',t('Clear filters','清除篩選'));reset.type='button';controls.append(reset);
  const status=element('p',undefined,'filter-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const empty=element('div',t('No pieces match these filters. Try another search or clear the filters.','沒有符合篩選的作品。請嘗試其他關鍵字或清除篩選。'),'filter-empty');empty.hidden=true;
  document.querySelector('.catalogue-sort-wrapper').before(controls,status,empty);
  const ringNav=element('nav',undefined,'ring-style-shortcuts');ringNav.setAttribute('aria-label',t('Browse rings by style','按款式瀏覽戒指'));ringNav.append(element('strong',t('Find your ring','尋找您的戒指')));[...style.options].forEach(option=>{const a=element('a',option.value?option.textContent:t('All rings','所有戒指'));a.href='view-catalogue.html?type=Ring'+(option.value?'&style='+option.value:'');ringNav.append(a)});controls.before(ringNav);
  const grids=Array.from(document.querySelectorAll('.product-grid'));
  const grouped=element('section',undefined,'collection-section shopping-group-results');
  const groupHeading=element('h2');
  const groupSections=element('div');
  grouped.append(groupHeading,groupSections);empty.after(grouped);
  const homes=new Map();
  grids.forEach(grid=>Array.from(grid.children).forEach((card,index)=>{card.dataset.browseOrder=index;homes.set(card,grid);}));
  const byPrice=(a,b)=>{
   const pa=Number(a.dataset.price),pb=Number(b.dataset.price);
   const aKnown=a.dataset.price!==''&&Number.isFinite(pa),bKnown=b.dataset.price!==''&&Number.isFinite(pb);
   if(aKnown!==bKnown)return aKnown?-1:1;
   return sort.value==='price-desc'?pb-pa:pa-pb;
  };
  function fromURL() {
   const params=new URLSearchParams(location.search);
   style.value=params.get('style')||'';query.value=params.get('q') || '';selectCollection(params.get('collection') || '');type.value=params.get('type') || '';price.value=params.get('max') || '';sort.value=params.get('sort') || 'default';
   if(!sort.value)sort.value='default';
  }
  function update(persist=true) {
   for(const card of groupSections.querySelectorAll('.product-card'))homes.get(card).append(card);
   groupSections.replaceChildren();
   const edit=window.VDProducts?.navigationGroups.find(g=>g.id===collection.value);
   const selected=new Map();
   grouped.hidden=!edit;
   if(edit)groupHeading.textContent=t(edit.en,edit.zh);
   let count=0;
   grids.forEach(grid=>{
    const group=grid.dataset.grid, category=grid.dataset.category; const cards=Array.from(grid.querySelectorAll('.product-card'));
    cards.forEach(card=>{
     const name=card.querySelector('[data-product-name]').dataset.productName;
     const p=products.find(p=>p.collection===group&&p.name===name);
     if(p){card.dataset.price=p.price??'';const displayed=card.querySelector('.meta-price');if(displayed)displayed.textContent=(p.mode==='custom'?t('From ','起價 '):'')+(p.price===null?t('By appointment','預約諮詢'):new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:Number.isInteger(Number(p.price))?0:2,maximumFractionDigits:2}).format(Number(p.price)));}
     const show=!!p&&filterProduct(p,{collection:collection.value,type:type.value,query:query.value,max:price.value,style:style.value});
     card.hidden=!show;
     if(show){
      count++;
      if(edit){
       const type=typeOf(p.category);
       if(!selected.has(type))selected.set(type,[]);
       selected.get(type).push(card);
      }
     }
    });
    cards.sort((a,b)=>{
     if(sort.value==='default')return Number(a.dataset.browseOrder)-Number(b.dataset.browseOrder);
     const pa=Number(a.dataset.price),pb=Number(b.dataset.price);
     const aKnown=a.dataset.price!==''&&Number.isFinite(pa),bKnown=b.dataset.price!==''&&Number.isFinite(pb);
     if(aKnown!==bKnown)return aKnown?-1:1;
     return sort.value==='price-desc'?pb-pa:pa-pb;
    }).forEach(card=>grid.append(card));
    grid.hidden=!cards.some(card=>!card.hidden);
    if(grid.previousElementSibling?.classList.contains('category-label'))grid.previousElementSibling.hidden=grid.hidden;
   });
   if(edit){
    const order=[...new Set(['Ring','Earring','Necklace','Bracelet','Pendant',...selected.keys()])];
    for(const type of order){
     const cards=selected.get(type);
     if(!cards?.length)continue;
     if(sort.value!=='default')cards.sort(byPrice);
     const section=element('section');
     const heading=element('h3',types[type]?.[zh()?1:0]||type,'category-label');
     const grid=element('div',undefined,'product-grid');
     grid.append(...cards);section.append(heading,grid);groupSections.append(section);
    }
    grouped.hidden=!count;
   }
   document.querySelectorAll('.collection-section:not(.shopping-group-results)').forEach(section=>{
    const visible=Array.from(section.querySelectorAll('.product-card')).filter(card=>!card.hidden).length;
    section.hidden=!visible;
    const counter=section.querySelector('.count');
    if(counter){counter.removeAttribute('data-i18n');counter.textContent=t(visible+' pieces',visible+' 件作品');}
   });
   status.textContent=edit?t(count+' pieces · Sorted within each jewellery type.','共 '+count+' 件作品 · 按珠寶類別排序。'):t(count+' pieces · Starting prices use listed stone weights and starting metal. Sorting applies within each category.','共 '+count+' 件作品 · 起價按列明鑽石重量及起始金屬計算，排序按每個類別進行。');
   empty.hidden=count>0;
   if(persist){const url=new URL(location.href);[['q',query.value.trim()],['collection',collection.value],['type',type.value],['style',style.value],['max',price.value],['sort',sort.value==='default'?'':sort.value]].forEach(([key,value])=>value?url.searchParams.set(key,value):url.searchParams.delete(key));history.replaceState(null,'',url);}
  }
  style.addEventListener('change',()=>{if(style.value)type.value='Ring';update();});
  type.addEventListener('change',()=>{if(type.value!=='Ring')style.value='';update();});
  fromURL();update(false);
  query.addEventListener('input',()=>update());[collection,type,price,style,sort].forEach(el=>el.addEventListener('change',()=>update()));
  reset.addEventListener('click',()=>{query.value='';collection.value='';type.value='';style.value='';price.value='';sort.value='default';update();query.focus();});
  window.addEventListener('popstate',()=>{fromURL();update(false);});
  document.getElementById('langSelect')?.addEventListener('change',()=>location.reload());
 });
})();
