// Locates the sibling calculator repository (../calculator) for checkout tests.
// Set CALCULATOR_ROOT to use another checkout. Without one, dependent tests are skipped, not failed.
const fs=require('node:fs'),path=require('node:path');
const site=path.resolve(__dirname,'..');
const root=[process.env.CALCULATOR_ROOT,path.resolve(site,'../calculator')].filter(Boolean).find(dir=>fs.existsSync(path.join(dir,'pricing.js')))||null;
const skip=root?false:'calculator repository not found at ../calculator (set CALCULATOR_ROOT)';
const resolve=(...parts)=>path.join(root,...parts);
// Checkout totals add the calculator's selling-price adjustment (delivery-pricing.js) to the engine's finalTotal.
const selling=net=>require(resolve('delivery-pricing')).deliveryPricing(net).total;
// For files that load the calculator at the top level: registers one skipped test and tells the caller to stop.
const skipFile=file=>{if(root)return false;require('node:test').test(path.basename(file),{skip},()=>{});return true;};
module.exports={root,skip,resolve,skipFile,selling};
