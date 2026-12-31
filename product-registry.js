/* Stable product identity shared by browsing and ordering. Payment prices remain server-owned. */
(() => {
 'use strict';
 const collections={prismCollection:['Colour Diamond Collection','prism-collection.html','彩色鑽石系列'],christmasCollection:['Christmas Collection','christmas-collection.html','聖誕系列'],haloCollection:['Halo Ring Collection','halo-collection.html','隱藏光環戒指系列'],petLoverCollection:['Pet Lover Collection','pet-lover-collection.html','寵物之愛系列'],tennisCollection:['Tennis Collection','tennis-collection.html','網球手鏈系列'],keepsakeCollection:['Keepsake Collection','keepsake-collection.html','珍藏系列'],dailySparkle:['Daily Sparkle','daily-sparkle.html','日常閃耀'],occasionalWear:['High Note','high-note-collection.html','華麗樂章'],foreverBond:['Forever Bond','forever-bond.html','永恆之約'],silverCollection:['Silver Collection','silver-collection.html','純銀系列'],singleLady:['Aura','aura-collection.html','Aura 系列'],mensCollection:["Men’s Collection",'mens-collection.html','男士系列']};
 const silverIds={'Everyday Silver Ring':'silver_everyday_ring','Twisted Silver Band':'silver_twisted_band','Round Silver Ring':'silver_round_ring','Classic Silver Ring':'silver_classic_ring','Curved Silver Band':'silver_curved_band','Dainty Silver Ring':'silver_dainty_ring','Crescent Silver Ring':'silver_crescent_ring','Loop Silver Ring':'silver_loop_ring','Simple Chain Necklace':'silver_simple_chain','Little Drop Necklace':'silver_little_drop','Everyday Pendant Necklace':'silver_everyday_pendant','Open Cuff Bracelet':'silver_open_cuff','Link Charm Bracelet':'silver_link_charm','Link Charm Bracelet II':'silver_link_charm_ii','Round Stud Earrings':'silver_round_studs','Flower Drop Earrings':'silver_flower_drop','Everyday Silver Anklet':'silver_anklet'};
 const slug=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 // One place for the naming differences between the storefront and the calculator.
 // Storefront collection key -> preset source on window, calculator collection key, checkout route.
 const presetSources={dailySparkle:'DailyProducts',occasionalWear:'HighNoteProducts',mensCollection:'MensProducts'};
 const calculatorKeys={prismCollection:'prism',christmasCollection:'christmas',haloCollection:'halo',tennisCollection:'tennis',occasionalWear:'occasionWear',keepsakeCollection:'keepsake'};
 const defaultCheckout={dailySparkle:['dailySparkle','daily-sparkle'],mensCollection:['mens','mens']},fallbackCheckout=['occasionWear','high-note'];
 const products=(window.VDCatalogueGroups||[]).flatMap(group=>group.items.map(item=>{
  const sourceCollection=item.sourceCollection||group.collection;
  const source=presetSources[sourceCollection]?window[presetSources[sourceCollection]]:null;
  const preset=source?.products.find(p=>p.name===item.name)||window.RemainingProducts?.products.find(p=>p.name===item.name&&p.collection===(calculatorKeys[sourceCollection]||sourceCollection));
  const [defaultCollection,defaultRoute]=defaultCheckout[group.collection]||fallbackCheckout,tennis=group.collection==='tennisCollection';
  const silver=group.collection==='silverCollection'||item.fixedPrice===true;
  return {...item,collection:group.collection,category:group.category,id:item.id||preset?.id||(silver?silverIds[item.name]:group.collection+'-'+slug(item.name)),mode:item.quoteOnRequest?'enquiry':preset?'custom':silver?'silver':'enquiry',preset:preset?{...preset,...(tennis?{lockBraceletTier:true}:{}),collection:tennis?'tennis':preset.collection||defaultCollection,route:tennis?'tennis':preset.route||defaultRoute}:null};
 }));
 const find=(collection,name)=>products.find(p=>p.collection===collection&&p.name===name);
 const url=p=>'product.html?item='+encodeURIComponent(p.id)+(document.documentElement.lang.startsWith('zh')?'&lang=zh-HK':'');
 const imageAlt=p=>[p.name,p.metal|| (p.collection==='silverCollection'?'Sterling 925 silver':''),p.designVisualisation?'lab-grown diamond design visualisation':'original jewellery design',collections[p.collection]?.[0],'Victoria Diamonds'].filter(Boolean).join(' — ');
 const metaDescription=p=>{const collection=collections[p.collection]?.[0]||'Victoria Diamonds';const prefix=p.name+' | '+collection+'. ';const detail=typeof p.description==='string'&&p.description.trim()?p.description.trim():(p.mode==='custom'?'Explore available materials and diamond options online.':p.mode==='silver'?'Explore this sterling silver design and order online.':'Contact our atelier to discuss this design.');const full=(prefix+detail).replace(/\s+/g,' ').trim();if(full.length<=155)return full;return full.slice(0,152).replace(/\s+\S*$/,'')+'…';};
 const navigationGroups=[{"id":"romance","en":"Love and Celebration","zh":"愛與慶典"},{"id":"everyday","en":"Everyday","zh":"日常"},{"id":"celebration","en":"Celebration","zh":"慶典"},{"id":"tennis","en":"Tennis","zh":"網球珠寶"},{"id":"men","en":"Men’s jewellery","zh":"男士珠寶"}];
 const groupURL=id=>'view-catalogue.html?collection='+encodeURIComponent(id);
 const silverFamily=p=>p.mode==='silver'||['silverCollection','petLoverCollection','christmasCollection','keepsakeCollection'].includes(p.collection);
 const activeProduct=p=>p.collection!=='christmasCollection'||p.mode==='silver';
 function shoppingGroups(p){
  if(silverFamily(p))return [];
  const groups=[];
  const ring=p.category==='Ring';
  const romance=ring&&(p.collection==='haloCollection'||p.collection==='foreverBond'||/solitaire|halo|three.stone|eternity|promise|amour|engagement/i.test(p.name)||['ds_s_aurelia','ds_s_timeless','ds_s_princess','ds_s_solenne'].includes(p.id));
  if(romance)groups.push('romance');
  if(['dailySparkle','singleLady','prismCollection','tennisCollection'].includes(p.collection))groups.push('everyday');
  if(['occasionalWear','foreverBond','haloCollection','tennisCollection','prismCollection'].includes(p.collection)||/halo|cluster|stacking|three.stone/i.test(p.name))groups.push('celebration');
  if(p.collection==='tennisCollection')groups.push('tennis');
  if(p.collection==='mensCollection')groups.push('men');
  return groups;
 }
 window.VDProducts={products,collections,find,url,slug,imageAlt,metaDescription,navigationGroups,groupURL,silverFamily,activeProduct,shoppingGroups};
})();

// Apply the same tennis option schedule to every product entry point.
(()=>{const options=window.VDTennisOptions||{};for(const p of window.VDProducts.products){const option=options[p.id];if(!option||!p.preset)continue;p.preset.stoneCount=option.stoneCount;p.preset.diamondPriceOptions=option.prices;const total=option.stoneCount*Number(p.preset.diamonds[0].carat);p.details=(p.details||[]).map(d=>d.key==='totalKarat'?{...d,value:total.toFixed(2)+' ct'}:d);}})();
