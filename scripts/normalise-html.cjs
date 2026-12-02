// Keeps <link>/<meta> tags in the conventional attribute order (rel/name first) and drops XHTML-style self-closing slashes,
// so simple tooling (and the release tests) can match tags without a full HTML parser.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const order = { link: ['rel', 'href'], meta: ['charset', 'http-equiv', 'name', 'property', 'content'] };
const attrRe = /([^\s=\/>]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;
function fixTag(match, name, rest) {
  const attrs = [];
  for (const m of rest.matchAll(attrRe)) attrs.push([m[1], m[2]]);
  const first = order[name.toLowerCase()] || [];
  attrs.sort((a, b) => {
    const ia = first.indexOf(a[0].toLowerCase()), ib = first.indexOf(b[0].toLowerCase());
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  return '<' + name + attrs.map(([k, v]) => ' ' + k + (v === undefined ? '' : '=' + v)).join('') + '>';
}
let changed = 0;
for (const file of fs.readdirSync(root).filter(name => name.endsWith('.html'))) {
  const original = fs.readFileSync(path.join(root, file), 'utf8');
  const parts = original.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/i);
  const out = parts.map((part, i) => i % 2 ? part : part.replace(/<(link|meta)\b([^>]*?)\s*\/?>/gi, fixTag).replace(/<(img|input|br|hr|source)\b([^>]*?)\s*\/>/gi, '<$1$2>').replace(/(<[a-z][^>]*?\s)((?:data-[\w-]+|hidden|defer|async|open|required|disabled|checked|selected|readonly|multiple|inert))=""/gi, '$1$2')).join('');
  if (out !== original) { fs.writeFileSync(path.join(root, file), out); changed++; }
}
console.log('normalise-html: updated ' + changed + ' pages');
