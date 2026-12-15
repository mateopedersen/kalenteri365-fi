import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Pages can parse every redirect before the wildcard limit', () => {
  const rules = readFileSync(new URL('../../dist/_redirects', import.meta.url), 'utf8')
    .trim().split('\n').map(line => line.split(/\s+/));
  const sources = rules.map(([path]) => path);
  assert.equal(new Set(sources).size, sources.length);
  const first = sources.findIndex(path => /[*:]/.test(path));
  assert(first > 0 && first <= 2000);
  assert(rules.length - first <= 100);
  assert.deepEqual(sources.slice(first), ['/pdf-kalenterit/*', '/pyhapaivat/*', '/oma-kalenteri/*', '/palaute/*']);
  for (const icon of ['/apple-touch-icon.png', '/apple-touch-icon-precomposed.png']) {
    assert.deepEqual(rules[sources.indexOf(icon)], [icon, '/assets/icon-180.png', '200']);
  }
});
