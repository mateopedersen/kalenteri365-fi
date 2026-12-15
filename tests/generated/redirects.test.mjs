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

test('Double-escaped forest PDF requests land directly on existing originals', () => {
  const dist = new URL('../../dist/', import.meta.url);
  const rules = readFileSync(new URL('_redirects', dist), 'utf8').trim().split('\n');
  for (const period of ['2027-12', '2028-11']) {
    const pdf = `/lataukset/kalenteri-${period}-mets%C3%A4.pdf`;
    assert.ok(rules.includes(`${encodeURI(pdf)} ${pdf} 301`));
    assert.ok(!rules.some(line => line.startsWith(pdf + ' ')));
    assert.equal(readFileSync(new URL(pdf.slice(1), dist)).subarray(0, 5).toString(), '%PDF-');
  }
});

test('the old shopping directory lands on the two dates, without matching actual files', () => {
  const dist = new URL('../../dist/', import.meta.url);
  const rules = readFileSync(new URL('_redirects', dist), 'utf8').split('\n');
  assert.deepEqual(rules.filter(line => line.startsWith('/assets/shopping/')),
    ['/assets/shopping/ /musta-perjantai/#sg-dates 301']);
  assert.ok(readFileSync(new URL('musta-perjantai/index.html', dist), 'utf8').includes('id="sg-dates"'));
});
