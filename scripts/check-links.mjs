#!/usr/bin/env node
// Check that every link in the static export resolves (internal files + external URLs).
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = 'out';
const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) htmlFiles.push(p);
  }
})(outDir);

const urls = new Set();
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const href = m[1];
    if (href.startsWith('#') || href.startsWith('mailto:')) continue;
    urls.add(href);
  }
}

let failed = 0;
for (let href of urls) {
  if (href.startsWith('/')) {
    href = href.split('?')[0];
    const path = href === '/' ? join(outDir, 'index.html') : join(outDir, href.replace(/\/$/, ''), 'index.html');
    const direct = join(outDir, href);
    if (!existsSync(path) && !existsSync(direct)) {
      console.error(`MISSING internal ${href}`);
      failed++;
    }
  } else if (href.startsWith('http')) {
    try {
      let res = await fetch(href, { method: 'HEAD', redirect: 'follow' });
      if (res.status >= 500) {
        await new Promise((r) => setTimeout(r, 3000));
        res = await fetch(href, { method: 'HEAD', redirect: 'follow' });
      }
      if (res.status >= 400) {
        console.error(`BROKEN ${res.status} ${href}`);
        failed++;
      } else {
        console.log(`ok ${res.status} ${href}`);
      }
    } catch (e) {
      console.error(`ERROR ${href}: ${e.message}`);
      failed++;
    }
  }
}
if (failed) {
  console.error(`${failed} broken link(s)`);
  process.exit(1);
}
console.log(`all ${urls.size} links ok`);
