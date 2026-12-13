// Approved prices include the Essential metal tier and 20% markup.
 // Apply the difference in finished metal prices in pence, preserving each design's stones.
(()=>{
 const bands=[
  ["Ember Trio","18K rose gold",0.3,1432.8,"images/band-ember-trio.webp"],
  ["Sunlit Trio","18K yellow gold",0.3,1432.8,"images/band-sunlit-trio.webp"],
  ["Frost Trio","Platinum",0.3,772.8,"images/band-frost-trio.webp"],
  ["Twin Meridian","Platinum",0.9,960,"images/band-twin-meridian.webp"],
  ["Blue Interval","Platinum",0.35,885,"images/band-blue-interval.webp"],
  ["Offset Meridian","Platinum",0.55,855,"images/band-offset-meridian.webp"],
  ["Golden Arc","18K yellow gold",0.75,1575,"images/band-golden-arc.webp"],
  ["Frosted Pair","Platinum",0.2,745.2,"images/band-frosted-pair.webp"],
  ["Glacier Half","Platinum",0.95,975,"images/band-glacier-half.webp"],
  ["Bright Interval","Platinum",0.45,825,"images/band-bright-interval.webp"]
 ];
 const t=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
 const gbp=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
 const metals=new Map([
  ['18K rose gold',['18K 玫瑰金',135000]],
  ['18K yellow gold',['18K 黃金',135000]],
  ['18K white gold',['18K 白金',135000]],
  ['Platinum',['鉑金',69000]],
  ['Sterling silver 925',['925 純銀',2880]],
  ['9K yellow gold',['9K 黃金',69000]],
  ['14K yellow gold',['14K 黃金',102000]],
  ['22K yellow gold',['22K 黃金',159000]],
  ['Other',['其他',null]]
 ]);
 const host=document.getElementById('bandDesigns');
 for(const [name,original,weight,price,image] of bands){
  const card=document.createElement('article');
  card.innerHTML=`<img src="${image}" alt="${name}" loading="lazy">
   <h3>${name}</h3><p>${t('Total diamond weight','鑽石總重')} · ${weight.toFixed(2)} ct</p>
   <select aria-label="${name} · ${t('Metal','金屬')}"></select>
   <p aria-live="polite"></p><a target="_blank" rel="noopener"></a>`;
  const select=card.querySelector('select'),link=card.querySelector('a');
  metals.forEach(([label],m)=>select.add(new Option(t(m,label),m,false,m===original)));
  select.onchange=()=>{
   const adjustment=metals.get(select.value)[1];
   const standard=adjustment!==null;
   const total=(Math.round(price*100)+adjustment-metals.get(original)[1])/100;
   card.querySelector('[aria-live]').textContent=standard?gbp.format(total):t('Price on request','請查詢價格');
   link.textContent=standard?t('Enquire on WhatsApp','WhatsApp 查詢'):t('Request a quote','查詢報價');
   link.href='https://wa.me/447594442577?text='+encodeURIComponent('Please confirm availability and pricing for the '+name+' wedding band. Metal preference: '+select.value+'.');
  };
  select.onchange();
  host.append(card);
 }
})();
