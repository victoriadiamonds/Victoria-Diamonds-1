// Refactoring safety net: records what the site produces now, then checks a later state against it.
//
//   node scripts/baseline.cjs capture            # write .baseline/ (gitignored)
//   node scripts/baseline.cjs compare            # exit 1 if anything differs from .baseline/
//   node scripts/baseline.cjs compare --no-screens
//
// Records: page titles, script errors and failed local requests per page, the full product registry (window.VDProducts), fingerprints of generated release files,
// and full-page screenshots of representative pages (mobile and desktop, English and Traditional
// Chinese) taken with the local Google Chrome in headless mode. Pages are served from this folder;
// every request to another origin is blocked, so nothing reaches the live calculator.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),http=require('node:http'),crypto=require('node:crypto'),os=require('node:os');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),base=process.env.BASELINE_DIR||path.join(root,'.baseline');
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// BASELINE_PAGES=a.html,b.html limits a run to some pages (for spot checks).
const PAGES=process.env.BASELINE_PAGES?process.env.BASELINE_PAGES.split(','):['index.html','view-catalogue.html','daily-sparkle.html','silver-collection.html','prism-collection.html','tennis-collection.html','halo-collection.html','pet-lover-collection.html','journal.html','journal-diamond-shapes.html','faq.html','returns-policy.html','customisation-process.html',
 ...['ds_s_luminea','silver_link_charm','occasionalWear-celestia-broche','tennis_oval_riviere','prism_aurelle_ring','halo_oh01','pet_d01m','fb_s_ember_trio'].map(id=>'product.html?item='+id)];
const ALL_VIEWPORTS={mobile:{width:390,height:844,mobile:true},desktop:{width:1440,height:900,mobile:false}};
// BASELINE_VIEWPORTS=mobile and BASELINE_LANGUAGES=en narrow a spot check; BASELINE_REQUESTS=file logs every local request.
const VIEWPORTS=Object.fromEntries(Object.entries(ALL_VIEWPORTS).filter(([k])=>!process.env.BASELINE_VIEWPORTS||process.env.BASELINE_VIEWPORTS.split(',').includes(k)));
const LANGUAGES=process.env.BASELINE_LANGUAGES?process.env.BASELINE_LANGUAGES.split(','):['en','zh-HK'];

function products(){
 const c={window:{},document:{documentElement:{lang:'en'}}};
 for(const f of ['catalogue-data.js','daily-products.js','high-note-products.js','remaining-products.js','mens-products.js','product-registry.js','design-rules.js','diamond-prices.js','diamond-catalogue.js','product-schema.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),c);
 const sorted=value=>Array.isArray(value)?value.map(sorted):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,sorted(value[k])])):value;
 const w=c.window;
 return JSON.stringify(sorted({products:w.VDProducts.products.map(p=>({...p,url:w.VDProducts.url(p),imageAlt:w.VDProducts.imageAlt(p),metaDescription:w.VDProducts.metaDescription(p),shoppingGroups:w.VDProducts.shoppingGroups(p),publicDetails:w.VDDesignRules.publicDetails(p),schema:w.VDProductSchema.create(p,w.VDDiamondCatalogue.products[p.id])})),collections:w.VDProducts.collections,navigationGroups:w.VDProducts.navigationGroups}),null,1);
}
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
function fingerprints(){
 // Regenerate first: _generated/ is gitignored, so it would otherwise reflect whatever ran last.
 require('node:child_process').execFileSync(process.execPath,['scripts/generate-product-html.cjs'],{cwd:root,stdio:'ignore'});
 const out={};
 for(const f of ['_redirects','_headers','sitemap.xml'])out[f]=hash(fs.readFileSync(path.join(root,f)));
 const generated=path.join(root,'_generated/product-pages.mjs');
 if(fs.existsSync(generated))out['_generated/product-pages.mjs']=hash(fs.readFileSync(generated));
 return JSON.stringify(out,null,1);
}

const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain'};
// SITE_DIR=_site serves the built site instead of the repository (pages are then read from there).
const served=process.env.SITE_DIR?path.resolve(root,process.env.SITE_DIR):root;
function serve(){
 return new Promise(resolve=>{
  const server=http.createServer((req,res)=>{
   const file=path.join(served,decodeURIComponent(new URL(req.url,'http://x').pathname).replace(/^\/+/,'')||'index.html');
   if(!file.startsWith(served)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end();}
   res.writeHead(200,{'Content-Type':TYPES[path.extname(file).toLowerCase()]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
  }).listen(0,'127.0.0.1',()=>resolve(server));
 });
}

async function chrome(){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'vd-baseline-'));
 const proc=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--hide-scrollbars','--disable-gpu','--force-color-profile=srgb','--font-render-hinting=none','about:blank'],{stdio:'ignore'});
 const portFile=path.join(profile,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await new Promise(r=>setTimeout(r,100));
 const [port,wsPath]=fs.readFileSync(portFile,'utf8').trim().split('\n');
 const ws=new WebSocket('ws://127.0.0.1:'+port+wsPath);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map(),listeners=[];
 ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(new Error(m.error.message)):resolve(m.result);}else listeners.forEach(fn=>fn(m));};
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params,sessionId}));});
 const close=()=>{try{ws.close();}catch{}proc.kill();setTimeout(()=>fs.rmSync(profile,{recursive:true,force:true}),500);};
 return {send,listeners,close};
}

async function screenshot(browser,origin,page,viewport,language){
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank'});
 const {sessionId}=await browser.send('Target.attachToTarget',{targetId,flatten:true});
 const s=(m,p)=>browser.send(m,p,sessionId);
 const onEvent=(name,test=()=>true)=>new Promise(resolve=>{const fn=m=>{if(m.sessionId===sessionId&&m.method===name&&test(m.params)){browser.listeners.splice(browser.listeners.indexOf(fn),1);resolve(m.params);}};browser.listeners.push(fn);});
 browser.listeners.push(m=>{if(m.sessionId===sessionId&&m.method==='Fetch.requestPaused'){const local=m.params.request.url.startsWith(origin);s(local?'Fetch.continueRequest':'Fetch.failRequest',local?{requestId:m.params.requestId}:{requestId:m.params.requestId,errorReason:'BlockedByClient'}).catch(()=>{});}});
 const problems=[];
 browser.listeners.push(m=>{if(m.sessionId!==sessionId)return;
  if(m.method==='Runtime.exceptionThrown')problems.push('exception: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).split('\n')[0]);
  if(m.method==='Network.requestWillBeSent'&&process.env.BASELINE_REQUESTS&&m.params.request.url.startsWith(origin))fs.appendFileSync(process.env.BASELINE_REQUESTS,m.params.request.url.slice(origin.length)+'\n');
  if(m.method==='Network.responseReceived'&&m.params.response.url.startsWith(origin)&&m.params.response.status>=400)problems.push('HTTP '+m.params.response.status+' '+m.params.response.url.slice(origin.length));});
 await s('Runtime.enable');await s('Network.enable');
 await s('Fetch.enable',{patterns:[{urlPattern:'*'}]});
 await s('Page.enable');
 await s('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:viewport.mobile});
 await s('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('vdCookieConsent','essential');}catch(e){}
  document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important}';document.head.append(st);});`});
 const url=origin+'/'+page+(language==='zh-HK'?(page.includes('?')?'&':'?')+'lang=zh-HK':'');
 const loaded=onEvent('Page.loadEventFired');await s('Page.navigate',{url});await loaded;
 // Scroll through the page so lazy images and scroll-triggered content load, then return to the top.
 await s('Runtime.evaluate',{expression:`(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));await document.fonts.ready;
  for(const img of document.images)img.loading='eager';
  for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight*0.8){scrollTo(0,y);await wait(120);}
  scrollTo(0,0);await wait(300);
  await Promise.all([...document.images].map(i=>i.complete&&i.naturalWidth?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,5000);})));
  await wait(800);})()`,awaitPromise:true});
 const {result:{value:title}}=await s('Runtime.evaluate',{expression:'document.title'});
 const {cssContentSize}=await s('Page.getLayoutMetrics');
 const height=Math.min(Math.ceil(cssContentSize.height),16000);
 const {data}=await s('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:viewport.width,height,scale:1}});
 await browser.send('Target.closeTarget',{targetId});
 return {png:Buffer.from(data,'base64'),title,problems:[...new Set(problems)].sort()};
}

async function screens(dir){
 fs.mkdirSync(dir,{recursive:true});
 const server=await serve(),origin='http://127.0.0.1:'+server.address().port,browser=await chrome(),names=[],errors={},titles={};
 try{
  for(const page of PAGES)for(const [vname,viewport] of Object.entries(VIEWPORTS))for(const language of LANGUAGES){
   const name=page.replace(/[^a-z0-9]+/gi,'_')+'.'+vname+'.'+language+'.png';
   const shot=await screenshot(browser,origin,page,viewport,language);
   fs.writeFileSync(path.join(dir,name),shot.png);names.push(name);if(shot.problems.length)errors[name]=shot.problems;titles[name]=shot.title;process.stdout.write('.');
  }
 }finally{browser.close();server.close();}
 process.stdout.write('\n');fs.writeFileSync(path.join(dir,'errors.json'),JSON.stringify(errors,null,1));fs.writeFileSync(path.join(dir,'titles.json'),JSON.stringify(titles,null,1));return names;
}

async function main(){
 const [mode,...flags]=process.argv.slice(2),withScreens=!flags.includes('--no-screens');
 if(mode==='capture'){
  if(withScreens)fs.rmSync(base,{recursive:true,force:true});fs.mkdirSync(base,{recursive:true});
  fs.writeFileSync(path.join(base,'products.json'),products());fs.writeFileSync(path.join(base,'fingerprints.json'),fingerprints());
  if(withScreens)console.log('Captured',(await screens(path.join(base,'screens'))).length,'screenshots.');
  return console.log('Baseline written to '+path.relative(root,base)||base+'.');
 }
 if(mode!=='compare')return console.error('Usage: node scripts/baseline.cjs capture|compare [--no-screens]'),process.exit(2);
 if(!fs.existsSync(base))return console.error('No baseline: run capture first.'),process.exit(2);
 const problems=[];
 if(products()!==fs.readFileSync(path.join(base,'products.json'),'utf8'))problems.push('products.json: product registry output changed');
 const before=JSON.parse(fs.readFileSync(path.join(base,'fingerprints.json'),'utf8')),after=JSON.parse(fingerprints());
 for(const k of new Set([...Object.keys(before),...Object.keys(after)]))if(before[k]!==after[k])problems.push(k+': generated output changed');
 if(withScreens&&fs.existsSync(path.join(base,'screens'))){
  const current=path.join(base,'current');fs.rmSync(current,{recursive:true,force:true});
  for(const name of await screens(current)){
   const old=path.join(base,'screens',name);
   if(!fs.existsSync(old)||!fs.readFileSync(old).equals(fs.readFileSync(path.join(current,name))))problems.push('screen '+name+' differs (see .baseline/current/)');
  }
  // Script errors and failed local requests (blocked other origins are not counted) must not get worse.
  const before=JSON.parse(fs.readFileSync(path.join(base,'screens','errors.json'),'utf8')),after=JSON.parse(fs.readFileSync(path.join(current,'errors.json'),'utf8'));
  for(const name of Object.keys(after))for(const e of after[name])if(!(before[name]||[]).includes(e))problems.push('new error on '+name+': '+e);
  const titlesBefore=JSON.parse(fs.readFileSync(path.join(base,'screens','titles.json'),'utf8')),titlesAfter=JSON.parse(fs.readFileSync(path.join(current,'titles.json'),'utf8'));
  for(const name of Object.keys(titlesAfter))if(titlesBefore[name]!==titlesAfter[name])problems.push('title of '+name+': '+JSON.stringify(titlesBefore[name])+' -> '+JSON.stringify(titlesAfter[name]));
 }
 if(problems.length){console.log(problems.join('\n'));process.exit(1);}
 console.log('No differences from the baseline.');
}
main().catch(error=>{console.error(error);process.exit(1);});
