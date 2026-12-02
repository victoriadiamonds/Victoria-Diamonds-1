// Keeps the shared header, footer and asset versions identical on every page.
// Pages carry marker comments; this script rewrites what sits between them from partials/*.html.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
require('./build-css.cjs');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const hash = file => crypto.createHash('sha1').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);
const header = read('partials/header.html').trim();
const footer = read('partials/footer.html').trim();
const versions = { 'vd.css': hash('vd.css'), 'shell.js': hash('shell.js') };
const block = (name, body) => [new RegExp('<!-- vd:' + name + ':start -->[\\s\\S]*?<!-- vd:' + name + ':end -->'), '<!-- vd:' + name + ':start -->\n' + body + '\n<!-- vd:' + name + ':end -->'];
const [headerRe, headerOut] = block('header', header);
const [footerRe, footerOut] = block('footer', footer);
let changed = 0, checked = 0;
for (const file of fs.readdirSync(root).filter(name => name.endsWith('.html'))) {
  const original = fs.readFileSync(path.join(root, file), 'utf8');
  let html = original;
  if (headerRe.test(html)) html = html.replace(headerRe, () => headerOut);
  if (footerRe.test(html)) html = html.replace(footerRe, () => footerOut);
  for (const [asset, v] of Object.entries(versions)) {
    html = html.replace(new RegExp('((?:href|src)="' + asset.replace('.', '\\.') + ')(?:\\?v=[^"]*)?"', 'g'), '$1?v=' + v + '"');
  }
  checked++;
  if (html !== original) { fs.writeFileSync(path.join(root, file), html); changed++; }
}
console.log('sync-shell: checked ' + checked + ' pages, updated ' + changed + ' (vd.css?v=' + versions['vd.css'] + ')');
