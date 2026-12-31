// Cache-busting: every local <script src> and stylesheet <link href> in a page gets ?v=<content hash>,
// so a changed file always gets a new URL and an unchanged file keeps its cached copy.
//
//   node scripts/stamp-assets.cjs          # rewrite pages
//   node scripts/stamp-assets.cjs --check  # exit 1 if any reference is stale (run by prepare-release)
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),check=process.argv.includes('--check');
const hashes=new Map();
const version=file=>{if(!hashes.has(file))hashes.set(file,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex').slice(0,10));return hashes.get(file);};
const stale=[];
for(const page of fs.readdirSync(root).filter(f=>f.endsWith('.html')).sort()){
 const source=fs.readFileSync(path.join(root,page),'utf8');
 const next=source.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")([^"?#:]+\.(?:js|css))(?:\?[^"]*)?"/g,(whole,prefix,file)=>{
  if(!fs.existsSync(path.join(root,file))){stale.push(page+': missing '+file);return whole;}
  return prefix+file+'?v='+version(file)+'"';
 });
 if(next!==source){stale.push(page);if(!check)fs.writeFileSync(path.join(root,page),next);}
}
if(check&&stale.length){console.error('Stale asset versions (run node scripts/stamp-assets.cjs):\n '+stale.join('\n '));process.exit(1);}
console.log(check?'All asset references carry current content hashes.':(stale.length?'Stamped '+stale.length+' pages.':'All pages already stamped.'));
