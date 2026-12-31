// Assemble the public site in _site/ from an allowlist, so internal notes, tests, scripts and data
// fixtures in this repository are never published. Netlify publishes _site/ (netlify.toml).
// Then verify that every local reference in the built pages and stylesheets resolves inside _site/.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),site=path.join(root,'_site');
const PUBLIC_DIRS=['images','fonts','assets','documents'];
const PUBLIC_FILE=/^(?:[^/]+\.(?:html|js|css|pdf)|ever\.woff2|ever-font-license\.txt|robots\.txt|sitemap\.xml|_headers|_redirects)$/;
// Copy-on-write clones on APFS/btrfs, so the image folders cost no extra disk space locally.
const copy=(from,to)=>fs.cpSync(from,to,{recursive:true,mode:fs.constants.COPYFILE_FICLONE,filter:src=>!path.basename(src).startsWith('.')});

fs.rmSync(site,{recursive:true,force:true});fs.mkdirSync(site);
for(const name of fs.readdirSync(root))if(fs.statSync(path.join(root,name)).isFile()&&PUBLIC_FILE.test(name))copy(path.join(root,name),path.join(site,name));
for(const dir of PUBLIC_DIRS)copy(path.join(root,dir),path.join(site,dir));

const missing=[];
const check=(from,ref)=>{
 if(!ref||/^(?:[a-z]+:|\/\/|#|data:|mailto:|tel:)/i.test(ref)||ref.includes('${'))return;
 const clean=decodeURIComponent(ref.split(/[?#]/)[0]);if(!clean)return;
 const target=clean.startsWith('/')?path.join(site,clean):path.join(path.dirname(from),clean);
 if(!fs.existsSync(target))missing.push(path.relative(site,from)+' -> '+ref);
};
for(const name of fs.readdirSync(site)){
 const file=path.join(site,name);
 if(name.endsWith('.html')){
  const html=fs.readFileSync(file,'utf8').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'');
  for(const m of html.matchAll(/\s(?:src|href|poster)="([^"]+)"/g))check(file,m[1].replace(/&amp;/g,'&'));
  for(const m of html.matchAll(/\ssrcset="([^"]+)"/g))for(const part of m[1].split(','))check(file,part.trim().split(/\s+/)[0]);
 }
 if(name.endsWith('.css'))for(const m of fs.readFileSync(file,'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g))check(file,m[1]);
}
if(missing.length){console.error('Missing from _site/:\n '+[...new Set(missing)].join('\n '));process.exit(1);}
console.log('Built _site/ ('+fs.readdirSync(site).length+' entries); every local page and stylesheet reference resolves.');
