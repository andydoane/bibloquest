import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root = new URL('../', import.meta.url);
const rows = readFileSync(new URL('docs/prototype-assets.sha256', root), 'utf8').trim().split(/\r?\n/);
let errors = 0;
const seen = new Set();
for (const line of rows) {
 const match = /^([a-f0-9]{64})  (public\/assets\/[a-z0-9-]+\/[a-z0-9-]+\.(?:png|svg|gif))$/.exec(line);
 if (!match || seen.has(match[2])) { console.error('Invalid manifest entry:', line); errors++; continue; }
 const [, expected, path] = match;
 seen.add(path);
 try {
  const actual = createHash('sha256').update(readFileSync(new URL(path, root))).digest('hex');
  if (actual !== expected) { console.error('Hash mismatch:', path); errors++; }
 } catch (err) { console.error('Cannot read:', path, err.code); errors++; }
}
if (errors) { console.error(errors + ' asset verification error(s)'); process.exitCode = 1; }
else console.log('Verified ' + seen.size + ' prototype assets against exact SHA-256 manifest.');
