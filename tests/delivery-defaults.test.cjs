const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
// Checkout delivers to the UK without a destination dropdown (32edfe5); a legacy HK value still maps to the international rate.
for(const [file,attribute] of [['daily-checkout.js','id="dailyDestination"'],['product-page.js','name="deliveryDestination"']]){
 const source=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
 test(`${file}: delivery destination is fixed to the UK`,()=>{
  assert.match(source,new RegExp('<input type="hidden" '+attribute+' value="GB">'));
  assert.doesNotMatch(source,new RegExp('<select [^>]*'+attribute));
  assert.match(source,/==='HK'\?'international':/);
 });
}
