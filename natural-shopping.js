/* Natural selections use catalogue IDs; the existing server owns quote and payment prices. */
document.addEventListener('DOMContentLoaded',()=>{
 'use strict';
 const item=new URLSearchParams(location.search).get('item'),p=window.VDProducts?.products.find(p=>p.id===item);
 if(p?.prism){window.VDCheckout?.setOrigin('lab');return;}
 if(!p||p.subcollection==='petLover'||!document.getElementById('productMain'))return;
 const data=window.VDDiamondCatalogue,record=data?.products[p.id],t=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
 const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n);
 const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const button=(text,cls)=>{const b=node('button',cls,text);b.type='button';return b;};
 const order=document.getElementById('order'),toolbar=node('div','diamond-origin-toolbar'),caption=node('span','origin-label',t('Diamonds','鑽石')),labOption=button(t('Lab-grown','培育鑽石'),'origin-option'),naturalOption=button(t('Natural','天然鑽石'),'origin-option');toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label',t('Diamond type','鑽石種類'));toolbar.append(caption,labOption,naturalOption);const change={set disabled(v){labOption.disabled=v;naturalOption.disabled=v;},focus(){}};order.before(toolbar);
 const panel=node('section','natural-shopping');panel.hidden=true;panel.setAttribute('aria-label',t('Natural diamond selection','天然鑽石選擇'));order.before(panel);









 let origin=null,active=0,groups=[],page=0,selectedShape='Round',groupFilters={};const size=6;
 const design=record?.naturalDesign||[];
 const halo=p.collection==='haloCollection';
 const selectableItems=halo?data.items.filter(stone=>stone.carat>=0.25):data?.items||[];
 const cheapest=carat=>data.items.filter(d=>d.carat===Number(carat)).sort((a,b)=>a.price-b.price)[0];
 const allowed=p.mode==='custom'&&record?.natural!=null;
 const controls=document.getElementById('dailyControls')||document.getElementById('fixedControls');
 if(controls)new MutationObserver(()=>{const locked=controls.disabled||!!document.querySelector('#dailyForm[hidden],#fixedForm[hidden]');panel.inert=locked;change.disabled=locked;}).observe(controls,{attributes:true,attributeFilter:['disabled']});
 function quote(){window.VDCheckout?.setOrigin(origin,groups.map((g,i)=>({naturalId:g.id,qty:window.VDDesignRules.hasFixedRingCounts(p)?design[i].qty:g.qty})));}
 function setOrigin(value){origin=value;labOption.setAttribute('aria-pressed',String(value==='lab'));naturalOption.setAttribute('aria-pressed',String(value==='natural'));panel.hidden=value!=='natural';
  if(value==='natural'){
   if(!allowed){if(p.mode==='custom')window.VDCheckout?.setOrigin('natural',[]);if(p.mode==='silver')document.querySelector('.product-price').textContent=t('Natural diamonds by appointment','天然鑽石版本請預約諮詢');document.getElementById('productCheckout').hidden=true;renderUnavailable();}
   else{document.getElementById('productCheckout').hidden=false;if(!groups.length)groups=design.map(g=>{const stone=cheapest(g.carat);return stone?{...stone,qty:g.qty}:null;});if(!groups.length||groups.some(g=>!g)){groups=[];document.getElementById('productCheckout').hidden=true;window.VDCheckout?.setOrigin('natural',[]);renderUnavailable();}else{active=0;selectedShape=p.collection==='tennisCollection'?'Round':groups[0].shape;render();quote();}}
  }else{document.getElementById('productCheckout').hidden=false;if(p.mode==='custom')quote();if(p.mode==='silver')document.querySelector('.product-price').textContent=money(p.price)+' GBP';}
  
 }
 function renderUnavailable(){panel.replaceChildren(node('h2','',t('Let’s select every stone together.','讓我們一起挑選每一顆鑽石。')),node('p','',t(p.mode==='silver'||record?.labOnly?'This fixed design is currently available online with its listed lab-grown diamonds. Please contact the atelier for a natural-diamond version.':'A complete natural-diamond price is not available for every required stone size in this design. We will not mix in lab-grown accents or quote an incomplete piece.','此設計未能為所有天然鑽石提供完整網上報價，請預約諮詢。')));const a=node('a','enquiry-button',t('Book a natural-diamond appointment','預約天然鑽石諮詢'));a.href='https://calendly.com/general-victoria-diamonds/30min?utm_content='+encodeURIComponent(p.id);a.target='_blank';a.rel='noopener';panel.append(a);}
 function renderTennis(){
  const rules=window.VDTennisNatural,total=rules.totalCarat(p,record),current=groups[0];
  panel.replaceChildren(node('h2','',t('Choose your bracelet diamonds.','選擇手鏈鑽石。')),node('p','natural-intro',t('Choose the shape and carat per stone. We calculate the stone count automatically and use a priced mid-range combination within H–K colour, SI1–VS1 clarity and Excellent cut.','選擇形狀及每顆克拉，系統自動計算數量，並採用 H–K 顏色、SI1–VS1 淨度及 Excellent 切工範圍內的中間價位組合。')));
  const shapes=node('fieldset','natural-shapes');shapes.append(node('legend','',t('Diamond shape','鑽石形狀')));
  const sizes=Object.keys(p.preset.diamondPriceOptions||{}).map(Number);
  [...new Set(data.items.map(d=>d.shape))].forEach(shape=>{const b=button('','natural-shape');b.setAttribute('aria-pressed',String(shape===selectedShape));const art=node('span','natural-shape-art');art.setAttribute('aria-hidden','true');art.innerHTML=window.VDDiamondVisuals.icon(shape);b.append(art,node('span','',shape));b.disabled=!sizes.some(c=>rules.select(data.items,shape,c,p.preset.stoneCount?c*p.preset.stoneCount:total));b.onclick=()=>{selectedShape=shape;choose(current?.carat||sizes[0]);};shapes.append(b);});panel.append(shapes);
  const options=node('fieldset','natural-shapes tennis-size-options');options.append(node('legend','',t('Carat per stone','每顆克拉')));
  sizes.forEach(carat=>{const stone=rules.select(data.items,selectedShape,carat,p.preset.stoneCount?Number(carat)*p.preset.stoneCount:total),b=button('','natural-shape tennis-size-option');const art=node('span','natural-shape-art');art.setAttribute('aria-hidden','true');art.style.width=(44*Math.cbrt(carat)).toFixed(1)+'px';art.innerHTML=window.VDDiamondVisuals.icon('Round');b.append(art,node('span','',carat.toFixed(2)+' ct'));b.setAttribute('aria-pressed',String(Number(current?.carat)===carat));b.disabled=!stone;b.onclick=()=>choose(carat);options.append(b);});panel.append(options);
  options.querySelectorAll('.tennis-size-option').forEach((choice,i)=>{const carat=sizes[i];const note=selectedShape.toLowerCase()==='round'?t('Approx. width guide ≈ ','參考闊度約 ')+(6.5*Math.cbrt(carat)).toFixed(1)+t(' mm (round stone; setting varies)',' 毫米（圓形鑽石；鑲座尺寸或有不同）'):t('Width varies by shape and setting','闊度因形狀及鑲座而異');choice.append(node('small','stone-width-guide',note));});
  const summary=node('p','natural-current');summary.setAttribute('role','status');summary.textContent=current?current.qty+' × '+Number(current.carat).toFixed(2)+' ct · '+(current.qty*current.carat).toFixed(2)+' ct '+t('total','總重')+' · '+current.colour+' / '+current.clarity+' / '+current.cut:t('No priced combination is available. Contact us for a quotation.','未有可用定價組合，請聯絡我們報價。');panel.append(summary);
  panel.append(node('p','natural-disclosure',t('The midpoint grades are I/J colour and VS2 clarity, with Excellent cut. We select the priced I/J combination closest to their midpoint price; its exact grade is shown above. Every diamond is natural. The complete price is confirmed below.','上方顯示所選級別。中間價位按範圍內最接近中點的目錄價格選定。每顆均為天然鑽石，付款系統將於下方確認完整價格。')));
  function choose(carat){let stone=rules.select(data.items,selectedShape,carat,p.preset.stoneCount?Number(carat)*p.preset.stoneCount:total);if(!stone)stone=sizes.map(c=>rules.select(data.items,selectedShape,c,p.preset.stoneCount?c*p.preset.stoneCount:total)).find(Boolean);groups=stone?[stone]:[];renderTennis();quote();}
 }
 function render(){
  if(p.preset?.fixedGraduated){
   panel.replaceChildren(node('h2','',t('Fixed natural diamond arrangement','固定天然鑽石配置')),node('p','natural-current',groups.map(g=>g.qty+' × '+g.carat+' ct · '+g.colour+' / '+g.clarity).join(' | ')));return;
  }
  if(p.collection==='tennisCollection'&&window.VDTennisNatural){const total=window.VDTennisNatural.totalCarat(p,record),stone=window.VDTennisNatural.select(data.items,selectedShape,groups[0]?.carat,p.preset.stoneCount?Number(groups[0]?.carat)*p.preset.stoneCount:total);groups=stone?[stone]:[];renderTennis();return;}
  panel.replaceChildren();panel.append(node('p','eyebrow',t('NATURAL DIAMOND SELECTION','天然鑽石選擇')),node('h2','',t('Select shape, size and grades.','選擇形狀、大小及級別。')),node('p','natural-intro',t('Begin with a priced combination below. Change the grades to compare options; select a result to update your piece. Photographs show the original design, not the selected natural diamond.','從以下已定價組合開始，調整級別並選擇結果以更新您的珠寶。圖片為原始設計，並非所選天然鑽石。')));
  // Only the main stone is customer-selectable; the remaining natural groups stay in the quote.
  const current=groups[active],summary=node('div','natural-current');summary.append(node('strong','',current.shape+' · '+current.carat+' ct'),node('span','',current.colour+' colour · '+current.clarity+' clarity · '+current.cut+' cut'),node('b','',money(current.price)+' '+t('per stone','每顆')));panel.append(summary);
  const shapes=node('fieldset','natural-shapes');shapes.append(node('legend','',t('Diamond shape','鑽石形狀')));['Round','Oval','Cushion','Emerald','Marquise'].forEach(shape=>{const b=button('','natural-shape');b.dataset.shape=shape;b.setAttribute('aria-pressed',String(shape===selectedShape));const art=node('span','natural-shape-art');art.setAttribute('aria-hidden','true');art.innerHTML=window.VDDiamondVisuals.icon(shape);b.append(art,node('span','',shape));b.onclick=()=>{selectedShape=shape;page=0;renderResults();shapes.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.shape===shape)));};shapes.append(b);});panel.append(shapes);
  const filters=node('div','natural-grade-filters'),controls={};
  const clarityNames={FL:'Flawless',IF:'Internally flawless',VVS1:'Very very slightly included 1',VVS2:'Very very slightly included 2',VS1:'Very slightly included 1',VS2:'Very slightly included 2',SI1:'Slightly included 1',SI2:'Slightly included 2'};
  const gradeHelp={carat:t('Weight of each diamond','每顆鑽石重量'),colour:t('Diamond colour grade','鑽石顏色級別'),clarity:t('Diamond clarity grade','鑽石淨度級別'),cut:t('Listed cut grade','列明切工級別')};
  ['carat','colour','clarity','cut'].forEach(key=>{const label=node('label','');label.append(node('span','',t({carat:'Carat per stone',colour:'Colour',clarity:'Clarity',cut:'Cut'}[key],{carat:'每顆克拉',colour:'顏色',clarity:'淨度',cut:'切工'}[key])),node('small','',gradeHelp[key]));const select=node('select');select.setAttribute('aria-label',key==='carat'?'Natural carat per stone':'Natural '+key);select.append(new Option(t('Any','不限'),''));[...new Set(selectableItems.map(d=>d[key]))].sort((a,b)=>key==='carat'?a-b:key==='clarity'?['FL','IF','VVS1','VVS2','VS1','VS2','SI1','SI2'].indexOf(a)-['FL','IF','VVS1','VVS2','VS1','VS2','SI1','SI2'].indexOf(b):key==='cut'?['Excellent','Very Good','Good'].indexOf(a)-['Excellent','Very Good','Good'].indexOf(b):String(a).localeCompare(String(b))).forEach(value=>select.append(new Option(key==='carat'?value+' ct':key==='clarity'?value+': '+(clarityNames[value]||value):value,value)));select.value=groupFilters[active]?.[key]??(key==='carat'?String(current.carat):'');if(key==='carat'&&p.preset?.lockDiamonds)select.disabled=true;select.onchange=()=>{groupFilters[active]??={};groupFilters[active][key]=select.value;page=0;renderResults();};controls[key]=select;label.append(select);filters.append(label);});panel.append(filters);
  const count=node('p','natural-result-count'),results=node('div','natural-results'),pagination=node('div','natural-pagination');count.setAttribute('role','status');panel.append(count,results,pagination);
  function renderResults(){const list=selectableItems.filter(d=>d.shape===selectedShape&&Object.entries(controls).every(([key,select])=>!select.value||String(d[key])===select.value)).sort((a,b)=>a.price-b.price);page=Math.max(0,Math.min(page,Math.ceil(list.length/size)-1));count.textContent=list.length+' '+t('priced combinations · lowest price first','個已定價組合 · 由低至高');results.replaceChildren();
   list.slice(page*size,page*size+size).forEach(d=>{const b=button('','natural-result');const total=p.preset?.diamondPriceOptions&&design.length===1?parseFloat(p.details?.find(g=>g.key==='totalKarat')?.value):NaN;const qty=Number.isFinite(total)?total/d.carat:groups[active].qty;b.disabled=!Number.isInteger(qty)||qty<1||qty>100;b.setAttribute('aria-pressed',String(d.id===groups[active].id));b.append(node('strong','',d.shape+' · '+d.carat+' ct'),node('span','',d.colour+' colour · '+d.clarity+' clarity'),node('span','',d.cut+' cut'),node('b','',money(d.price)),node('small','',b.disabled?t('Unavailable for this design total','不適用於此設計總重'):d.id===groups[active].id?t('Selected','已選'):t('Select diamond →','選擇鑽石 →')));b.onclick=()=>{groups[active]={...d,qty};render();quote();};results.append(b);});if(!list.length)results.append(node('p','',t('No priced combinations match. Try another grade or shape.','未有符合條件的定價組合，請嘗試其他級別或形狀。')));
   pagination.replaceChildren();const previous=button(t('Previous','上一頁')),next=button(t('Next','下一頁'));previous.disabled=page===0;next.disabled=(page+1)*size>=list.length;previous.onclick=()=>{page--;renderResults();};next.onclick=()=>{page++;renderResults();};pagination.append(previous,node('span','',String(page+1)+' / '+Math.max(1,Math.ceil(list.length/size))),next);
  }
  renderResults();panel.append(node('p','natural-disclosure',t('Every selected group is natural. Stone counts follow this design; your complete metal, diamond and payment total appears below. Catalogue combinations do not represent reserved inventory.','每組所選鑽石均為天然，數量依此設計設定。完整金屬、鑽石及付款總額於下方顯示；目錄組合並不代表已預留庫存。')));
 }
 labOption.onclick=()=>setOrigin('lab');naturalOption.onclick=()=>setOrigin('natural');
 if(p.mode==='enquiry')toolbar.hidden=true;else setOrigin('lab');
});
