/* Explicit piece rules shared by catalogue presentation and checkout. */
(()=>{
 const perStone=new Set(['ow_l_imperial','ow_m_eternelle','ow_s_amour','ds_m_eternity','fb_m_lumiere_eternity','fb_m_knot','fb_s_eternal_promise','fb_s_amour_eternel','sl_r_curved_chevron_pave_band','sl_r_marquise_round_alternating_band','mens_regent_band','mens_atlas_band','mens_sentinel_band','mens_citadel_band','mens_axis_band']);
 // Accent presets remain pricing inputs, never customer-editable specifications.
 const diamonds=p=>p.preset?.diamonds||p.diamonds||[];
 const isAccent=(p,i)=>{
  const stone=diamonds(p)[i];
  if(i<=0||!stone)return false;
  const carat=Number(stone.carat);
  return Boolean(p.haloDesign||p.lockAccentSize||p.preset?.lockAccentSize)||carat<=0.20||(carat<=0.25&&stone.qty>=10);
 };
 const hasAccents=p=>diamonds(p).some((d,i)=>isAccent(p,i));
 const publicDetails=p=>(p.details||[]).filter(d=>!['hiddenHalo','paveBand','secondarySide','finishingSide'].includes(d.key)&&!(hasAccents(p)&&['sideStone','mainSide','stoneCount','totalKarat','info'].includes(d.key)));
 // Customers see the final carat weight, never per-stone arithmetic such as "0.05 x 30".
 const TERM=/^\s*(?:(\d+)\s*[x×]\s*)?(\d*\.?\d+)\s*(?:ct)?\s*(?:[x×]\s*(\d+))?\s*$/i;
 const totalOf=value=>{
  const terms=String(value).split('·');let total=0,multiplied=false;
  for(const term of terms){
   const m=TERM.exec(term);if(!m||(m[1]&&m[3]))return null;
   const count=Number(m[1]||m[3]||1);if(m[1]||m[3])multiplied=true;
   total+=Number(m[2])*count;
  }
  return multiplied?String(Math.round(total*100)/100)+' ct':null;
 };
 const totalDetails=details=>{
  const rows=details.map(d=>{const total=['centreStone','sideStone','eachDiamond','mainDiamond','secondaryDiamond','mainSide'].includes(d.key)?totalOf(d.value):null;return total?{...d,key:d.key==='eachDiamond'?'totalKarat':d.key,value:total}:d;});
  const hasTotal=rows.some(d=>d.key==='totalKarat');
  const seen=new Set();
  return rows.filter(d=>{
   if(hasTotal&&d.key==='eachDiamond')return false;
   const id=d.key==='totalKarat'?d.key+d.value:'';
   if(id&&seen.has(id))return false;seen.add(id);return true;
  });
 };
 // Pieces built from a run of stones with no centre stone: shown by total weight, and not described as hand-set in the UK.
 const noCentre=new Set(['ds_l_luvia','ds_l_virelle','dailySparkle-luminea-earrings','dailySparkle-lumiere-bracelet','fb_s_wedding_bands',
  'sl_b_diamond_paperclip_link_bracelet','sl_n_pear_cluster_drop_necklace','sl_n_pear_drop_station_necklace',
  'mens_anchor_link_bracelet','mens_vanguard_cuff','mens_foundry_link_bracelet','mens_keystone_link_pendant',
  'aura_laurel_diamond_band','aura_diamond_leaf_circle_pendant','aura_diamond_star_station_bracelet']);
 const hasNoCentre=p=>perStone.has(p.id)||noCentre.has(p.id)||/tennis/i.test(p.name||'');
 // Returns null when the catalogue does not record enough to state a total.
 const totalWeight=p=>{
  const find=key=>(p.details||[]).find(d=>d.key===key)?.value;
  const trim=n=>String(Math.round(n*100)/100)+' ct';
  const listed=parseFloat(find('totalKarat'));if(listed>0)return trim(listed);
  for(const key of ['eachDiamond','centreStone']){const total=find(key)&&totalOf(find(key));if(total)return total;}
  const stones=p.preset?.diamonds||p.diamonds||[];
  if(stones.reduce((n,d)=>n+Number(d.qty),0)>1)return trim(stones.reduce((n,d)=>n+Number(d.carat)*Number(d.qty),0));
  return p.id==='mens_foundry_link_bracelet'?trim(parseFloat(find('eachDiamond'))):null;
 };
 const hasFixedRingCounts=p=>String(p.preset?.type||p.type).toLowerCase()==='ring';
 window.VDDesignRules={hasFixedRingCounts,isPerStone:p=>perStone.has(p.id),isAccent,hasAccents,publicDetails,totalDetails,hasNoCentre,totalWeight};
})();
