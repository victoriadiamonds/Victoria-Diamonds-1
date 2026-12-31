if(require('./calculator-root.cjs').skipFile(__filename))return;
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const calc=require('./calculator-root.cjs').root,pricing=require(calc+'/pricing'),{quoteDaily}=require(calc+'/daily-checkout'),products=require('../revised-collections.json');
const site={window:{},document:{documentElement:{lang:'en'}}};for(const f of ['catalogue-data.js','daily-products.js','high-note-products.js','remaining-products.js','mens-products.js','product-registry.js'])require('node:vm').runInNewContext(require('node:fs').readFileSync(path.join(__dirname,'..',f),'utf8'),site);
const published=id=>site.window.VDProducts.products.find(p=>p.id===id).preset.price;
test('all twenty revised document prices agree with authoritative checkout',()=>{
 assert.equal(products.length,20);assert.equal(products.filter(p=>p.permanent).length,9);
 for(const p of products){if(p.silver){const q=pricing.computePricing({collection:'silver',productId:p.id,typeFilter:'all',metal:'silver',purity:925,quantity:1,diamonds:[],discount:0,profit:0,designFee:0});assert.equal(q.finalTotal,p.price,p.name);}else{const q=quoteDaily({productId:p.id,metal:'gold',karat:18,purity:925,quantity:1,paymentPercentage:100,diamonds:p.diamonds},p.collection);assert.equal(q.total,published(p.id),p.name);}} // Document prices predate pendant Atelier pricing (3912d8f) and the 20% adjustment (92c0620); the published price must equal checkout.
});
