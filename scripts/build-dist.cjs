// Copies only the public site into dist/. Source notes, tests, scripts, data fixtures and partials never ship.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const publicExt = new Set(['.html', '.css', '.js', '.pdf', '.txt', '.xml', '.ico']);
const publicDirs = ['images', 'fonts', 'documents'];
const publicFiles = ['_headers', '_redirects'];
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
let files = 0;
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); files++; };
for (const name of fs.readdirSync(root)) {
  const full = path.join(root, name);
  if (!fs.statSync(full).isFile()) continue;
  if (publicFiles.includes(name) || publicExt.has(path.extname(name).toLowerCase())) copy(full, path.join(dist, name));
}
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
// Top-level images ship only when a page, script or stylesheet names them; product photography and other folders ship whole,
// because product image names are assembled from registry data and prism colour names at run time.
const codeText = ['.html', '.js', '.css'].flatMap(ext => fs.readdirSync(dist).filter(name => name.endsWith(ext)).map(name => fs.readFileSync(path.join(dist, name), 'utf8'))).join('\n');
let skippedImages = 0;
for (const dir of publicDirs) for (const file of walk(path.join(root, dir))) {
  const rel = path.relative(path.join(root, dir), file);
  if (dir === 'images' && !rel.includes(path.sep) && !codeText.includes(rel)) { skippedImages++; continue; }
  if (/\.(png|jpe?g)$/i.test(rel) && fs.existsSync(file.replace(/\.(png|jpe?g)$/i, '.webp')) && !codeText.includes(path.basename(rel))) { skippedImages++; continue; }
  copy(file, path.join(dist, path.relative(root, file)));
}
if (skippedImages) console.log('build-dist: left ' + skippedImages + ' unreferenced top-level images out of dist/');
// Every local reference from a published page must exist in the published folder.
const missing = [];
for (const page of fs.readdirSync(dist).filter(name => name.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(dist, page), 'utf8');
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(ref)) continue;
    const target = decodeURIComponent(ref.split(/[?#]/)[0]);
    if (target && !fs.existsSync(path.join(dist, target))) missing.push(page + ' -> ' + ref);
  }
}
if (missing.length) { console.error('Missing from dist:\n' + missing.join('\n')); process.exit(1); }
console.log('build-dist: ' + files + ' files copied to dist/');
