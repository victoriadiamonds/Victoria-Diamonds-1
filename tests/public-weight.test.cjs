const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{},document:{documentElement:{lang:'en'}}};
for(const f of ['catalogue-data','daily-products','high-note-products','remaining-products','mens-products','product-registry','design-rules']){
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'),context);
}
const rules=context.window.VDDesignRules;
test('sub-carat groups above one carat retain the combined weight',()=>{
 const p={diamonds:[{carat:'0.12',qty:10}],details:[{key:'stoneCount',value:'10'}]};
 assert.equal(rules.publicDetails(p)[0].value,'1.20 ct');
 assert.equal(rules.smallTotal({details:[{key:'eachDiamond',value:'0.10 × 17'}]}).toFixed(2),'1.70');
 assert.equal(rules.smallTotal({diamonds:[{carat:'1.00',qty:1}]}),0);
});
test('public specifications omit component prices across the catalogue',()=>{
 for(const p of context.window.VDProducts.products){
  const facts=rules.publicDetails(p);
  assert.ok(!facts.some(d=>['diamondPrice','metalPrice'].includes(d.key)),p.name);
  if(rules.smallTotal(p))assert.equal(facts.map(d=>d.key).join(','),'totalKarat',p.name);
 }
});
