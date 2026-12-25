import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { computeVersion, swFiles } from '../tools/version.js';

const root = new URL('../', import.meta.url);
test('tous les fichiers de l’app sont disponibles hors ligne', () => {
  const list = swFiles();
  for (const dir of ['js', 'css', 'fonts', 'icons']) {
    for (const f of readdirSync(new URL(dir + '/', root)).filter((x) => !x.endsWith('.txt'))) assert.ok(list.includes(`${dir}/${f}`), `${dir}/${f} manque dans sw.js`);
  }
});
test('la version hors ligne est à jour (sinon : npm run version)', () => {
  assert.ok(readFileSync(new URL('sw.js', root), 'utf8').includes(`VERSION = '${computeVersion()}'`));
});
