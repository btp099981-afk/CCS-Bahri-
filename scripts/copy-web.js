const fs = require('node:fs');
const path = require('node:path');
const web = path.join(process.cwd(), 'www');
for (const required of ['index.html', 'sw.js', 'manifest.webmanifest']) {
  if (!fs.existsSync(path.join(web, required))) {
    throw new Error(`Missing www/${required}; refusing to build an incomplete app.`);
  }
}
const offline = fs.readFileSync(path.join(web, 'offline.js'), 'utf8');
const app = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
for (const api of ['saveDraft', 'getDraft', 'listDrafts', 'deleteDraft', 'saveRecord', 'listRecords', 'deleteRecord', 'savePreference', 'getPreference', 'processQueue', 'retryOperation', 'syncHistory']) {
  if (!offline.includes(api)) {
    console.error(`Missing offline workspace API: ${api}`);
    process.exit(1);
  }
}
for (const handler of ['prayer-request', 'ministry-signup']) {
  if (!app.includes(handler)) {
    console.error(`Missing offline outbox handler: ${handler}`);
    process.exit(1);
  }
}
for (const feature of ['OFFLINE_PUBLIC_TABLES', 'public-table:', 'data-save-hymn', 'data-save-public-file', 'downloadHymn', 'SCOC_SYNC_REQUEST']) {
  const source = feature === 'downloadHymn' ? offline : app + offline + fs.readFileSync(path.join(web, 'sw.js'), 'utf8');
  if (!source.includes(feature)) {
    console.error(`Missing offline capability: ${feature}`);
    process.exit(1);
  }
}
const sw = fs.readFileSync(path.join(web, 'sw.js'), 'utf8');
const match = sw.match(/const\s+CORE\s*=\s*\[([\s\S]*?)\];/);
if (!match) throw new Error('Could not read CORE offline asset list from www/sw.js.');
const assets = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]);
const missing = assets.filter(asset => !fs.existsSync(path.join(web, asset.replace(/^\.\//, ''))));
if (missing.length) {
  console.error('Missing files required for first-run offline cache:');
  for (const asset of missing) console.error(' - ' + asset);
  process.exit(1);
}
const total = assets.reduce((sum, asset) => sum + fs.statSync(path.join(web, asset.replace(/^\.\//, ''))).size, 0);
console.log(`Verified ${assets.length} first-run offline assets; total uncompressed bytes: ${total}.`);
