// Shared page chrome lives once in partials/ and is copied into every page between its
// <!-- vd:header:start/end --> and <!-- vd:footer:start/end --> markers. Pages keep the markup
// inline (no runtime includes), so crawlers and first paint are unaffected.
//
//   node scripts/sync-partials.cjs          # rewrite pages from partials/
//   node scripts/sync-partials.cjs --check  # exit 1 if any page differs (run by prepare-release)
//
// Slots: <!-- vd:slot:ever --> becomes partials/header-ever.html on the homepage only.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const check=process.argv.includes('--check');
const header=read('partials/header.html'),ever=read('partials/header-ever.html').trim(),footer=read('partials/footer.html');
const slotted=(page)=>header.replace(/\n[ \t]*<!-- vd:slot:ever -->/,page==='index.html'?'\n      '+ever:'');
const drift=[];
for(const page of fs.readdirSync(root).filter(f=>f.endsWith('.html')).sort()){
 const source=read(page);let next=source;
 for(const [name,content] of [['header',slotted(page)],['footer',footer]]){
  const start=`<!-- vd:${name}:start -->`,end=`<!-- vd:${name}:end -->`,a=next.indexOf(start),b=next.indexOf(end);
  if(a<0||b<a){drift.push(page+': missing '+name+' markers');continue;}
  next=next.slice(0,a+start.length)+content+next.slice(b);
 }
 if(next!==source){drift.push(page);if(!check)fs.writeFileSync(path.join(root,page),next);}
}
if(check&&drift.length){console.error('Pages differ from partials/ (run node scripts/sync-partials.cjs):\n '+drift.join('\n '));process.exit(1);}
console.log(check?'All pages match partials/.':(drift.length?'Updated '+drift.length+' pages.':'All pages already match partials/.'));
