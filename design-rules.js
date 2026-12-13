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
 const smallTotal=p=>{
  const rows=diamonds(p),facts=p.details||[],preset=p.preset||p;
  const each=facts.find(d=>d.key==='eachDiamond')?.value;
  const match=String(each||'').match(/^([0-9.]+)\s*(?:ct\s*)?[x×(]\s*(\d+)/i);
  const total=parseFloat(facts.find(d=>d.key==='totalKarat')?.value||p.totalWeight||p.total);
  if(parseFloat(each)<1&&(total||match))return total||Number(match[1])*Number(match[2]);
  if(!rows.length||!rows.every(d=>Number(d.carat)<1))return 0;
  return total||rows.reduce((sum,d,i)=>sum+Number(d.carat)*(i===0&&preset.stoneCount||d.qty||1),0)*(preset.stackingSetMultiplier||1);
 };
 const publicDetails=p=>{
  const weight=smallTotal(p);
  if(weight)return [{key:'totalKarat',value:weight.toFixed(2)+' ct'}];
  return originalFacts(p).filter(d=>!['diamondPrice','metalPrice'].includes(d.key));
 };
 const originalFacts=p=>(p.details||[]).filter(d=>!['hiddenHalo','paveBand','secondarySide','finishingSide'].includes(d.key)&&!(hasAccents(p)&&['sideStone','mainSide','stoneCount','totalKarat','info'].includes(d.key)));
 const hasFixedRingCounts=p=>String(p.preset?.type||p.type).toLowerCase()==='ring';
 window.VDDesignRules={smallTotal,hasFixedRingCounts,isPerStone:p=>perStone.has(p.id),isAccent,hasAccents,publicDetails};
})();
