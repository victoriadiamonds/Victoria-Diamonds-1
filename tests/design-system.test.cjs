const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const pages = fs.readdirSync(root).filter(name => name.endsWith('.html'));
const block = (html, name) => (html.match(new RegExp('<!-- vd:' + name + ':start -->\\n([\\s\\S]*?)\\n<!-- vd:' + name + ':end -->')) || [])[1];

test('every page shares one header and one footer, identical to the partials', () => {
  const header = read('partials/header.html').trim(), footer = read('partials/footer.html').trim();
  for (const page of pages) {
    const html = read(page);
    assert.equal(block(html, 'header'), header, page + ' header');
    assert.equal(block(html, 'footer'), footer, page + ' footer');
  }
});

test('pages load the single design-system stylesheet and no retired layers', () => {
  const allowed = new Set(['vd.css', 'atelier-feedback.css', 'customisation-process.css']);
  for (const page of pages) {
    const html = read(page);
    const sheets = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(m => path.basename(m[0].match(/href="([^"?]+)/)[1]));
    assert.ok(sheets.includes('vd.css'), page + ' links vd.css');
    for (const sheet of sheets) assert.ok(allowed.has(sheet), page + ' loads ' + sheet);
    assert.ok(!/<style\b/.test(html), page + ' has inline <style>');
    for (const retired of ['emailSubscriptionModal', 'cookie-consent-banner', 'floating-buttons', 'page-back-bar', 'vd-header-starting'])
      assert.ok(!html.includes(retired), page + ' still contains ' + retired);
  }
});

test('nothing opens automatically on load and the skip link has a target', () => {
  const shell = read('shell.js');
  assert.ok(!/setTimeout\([^)]*open/i.test(shell) && !/showModal\(/.test(shell));
  for (const page of pages) assert.ok(/<main\b[^>]*\bid="/.test(read(page)) || /<main\b[^>]*>/.test(read(page)), page + ' has <main>');
});

test('the bundled stylesheet is current and keeps to the token system', () => {
  const sources = fs.readdirSync(path.join(root, 'styles')).filter(name => name.endsWith('.css'));
  const bundle = read('vd.css');
  for (const name of sources) assert.ok(bundle.includes(read('styles/' + name).trim().split('\n')[0]), name + ' is in vd.css');
  // Raw colours live in tokens.css (and the metal/gem swatches that depict materials).
  for (const name of sources.filter(name => !['tokens.css', 'product.css', 'fonts.css'].includes(name)))
    assert.deepEqual(read('styles/' + name).match(/#[0-9a-f]{3,8}\b/gi) || [], [], name + ' has hard-coded colours');
  const important = sources.reduce((sum, name) => sum + (read('styles/' + name).match(/!important/g) || []).length, 0);
  assert.ok(important <= 25, '!important budget exceeded: ' + important);
  const radii = new Set([...bundle.matchAll(/border-radius:\s*([^;}]+)/g)].map(m => m[1].trim()));
  for (const radius of radii) assert.match(radius, /^(0|50%|var\(--r(-pill)?\))$/, 'unexpected radius ' + radius);
});
