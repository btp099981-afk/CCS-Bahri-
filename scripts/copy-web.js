const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const out = path.join(root, 'www');
const excluded = new Set(['.git', 'node_modules', 'android', 'www', '.github', '.gradle']);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
function copyDir(src, dest) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (src === root && excluded.has(entry.name)) continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else if (entry.isFile()) fs.copyFileSync(from, to);
  }
}
copyDir(root, out);
const swPath = path.join(out, 'sw.js');
if (!fs.existsSync(swPath)) throw new Error('Missing sw.js: offline cache cannot be installed.');
const sw = fs.readFileSync(swPath, 'utf8');
const match = sw.match(/const\\s+CORE\\s*=\\s*\\[([\\s\\S]*?)\\];/);
if (!match) throw new Error('Could not read CORE offline asset list from sw.js.');
const assets = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]);
const missing = assets.filter(asset => !fs.existsSync(path.join(out, asset.replace(/^\\.\\//, ''))));
if (missing.length) {
  console.error('Missing offline cache assets:', missing.join(', '));
  process.exit(1);
}
console.log(`Copied web app and verified ${assets.length} offline cache assets.`);
