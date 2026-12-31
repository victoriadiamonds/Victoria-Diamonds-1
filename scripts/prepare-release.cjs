// Netlify and CI run the same SEO checks on every deployment. No calculator credentials are needed.
const path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
// Shared header and footer must match partials/ on every page.
execFileSync(process.execPath,['scripts/sync-partials.cjs','--check'],{cwd:root,stdio:'inherit'});
// Every local script and stylesheet reference must carry its current content hash.
execFileSync(process.execPath,['scripts/stamp-assets.cjs','--check'],{cwd:root,stdio:'inherit'});
for(const file of ['scripts/generate-product-html.cjs','scripts/generate-seo-routing.cjs','scripts/generate-sitemap.cjs'])execFileSync(process.execPath,[file],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['--test','tests/seo-release.test.cjs'],{cwd:root,stdio:'inherit'});
// Publish only public files: Netlify serves _site/, never the repository itself.
execFileSync(process.execPath,['scripts/build-site.cjs'],{cwd:root,stdio:'inherit'});
