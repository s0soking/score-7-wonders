// Écrit dans sw.js une version calculée à partir du contenu des fichiers. Voir tests/offline.test.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
export const swFiles = () => {
  const sw = readFileSync(new URL('sw.js', root), 'utf8');
  return [...sw.match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');
};
export function computeVersion() {
  const hash = createHash('sha256');
  for (const f of swFiles()) hash.update(f).update(readFileSync(new URL(f, root)));
  hash.update(readFileSync(new URL('sw.js', root), 'utf8').replace(/VERSION = '.*'/, ''));
  return hash.digest('hex').slice(0, 10);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = new URL('sw.js', root), v = computeVersion();
  writeFileSync(file, readFileSync(file, 'utf8').replace(/VERSION = '.*'/, `VERSION = '${v}'`));
  console.log('Version', v);
}
