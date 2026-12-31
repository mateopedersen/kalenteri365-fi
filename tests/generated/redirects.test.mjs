import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import catalog from '../../data/calendar-packages.json' with {type:'json'};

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
  const forest = catalog.calendars.filter(item => item.style === 'metsä');
  assert.equal(forest.length, 52);
  for (const {stem} of forest) {
    const pdf = encodeURI(`/lataukset/${stem}.pdf`);
    assert.ok(rules.includes(`${encodeURI(pdf.toLowerCase())} ${pdf} 301`));
    assert.ok(rules.includes(`${encodeURI(pdf)} ${pdf} 301`));
    assert.ok(rules.includes(pdf.replaceAll('%C3%A4', '%C3%83%C2%A4') + ' ' + pdf + ' 301'));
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

test('retired shares and styles follow their own page in the current release', () => {
  const root = new URL('../../dist/', import.meta.url);
  const redirects = readFileSync(new URL('_redirects',root),'utf8').trim().split('\n').map(s => s.split(' '));
  for (const [old,route] of [
    ['social/2f5ee574e5e598ab8bf5.jpg','kalenteri/2029/kesakuu'],
    ['social/juhlapyhat-minna-canthin-paiva-c06924f4e65e6e247c87.jpg','juhlapyhat/minna-canthin-paiva'],
    ['runtime/app-ZF62UWMT.js','kuukalenteri'],
    ['site-runtime.4b23855f53317eed.css','kuukalenteri'],
    ['social/auringonnousu-ja-lasku-mikkeli-2030-c0e95083a961a155e780.jpg','auringonnousu-ja-lasku/mikkeli/2030'],
    ['site-runtime.382d900daf8ac48e.css','koulujen-lomat'],
    ['site-runtime.3aa9fffb70fd7a59.css','etuuksien-maksupaivat'],
    ['site-runtime.7ed715f6abb2a727.css','usein-kysyttya'],
  ]) {
    const path = '/assets/' + old;
    const html = readFileSync(new URL(route+'/index.html',root),'utf8');
    const to = redirects.find(rule => rule[0] === path)?.[1] || path;
    assert.ok(html.includes(to), route);
    assert.ok(readFileSync(new URL(to.slice(1),root)).length > 1000);
    assert.ok(!redirects.some(rule => rule[0] === to));
  }
});

test('Case-folded script paths resolve directly to the same bundle', () => {
  const dist = new URL('../../dist/', import.meta.url);
  const rules = readFileSync(new URL('_redirects', dist), 'utf8').split('\n');
  const files = readdirSync(new URL('assets/runtime/', dist));
  for (const file of files.filter(file => file.endsWith('.js'))) {
    if (files.includes(file.toLowerCase())) continue;
    const target = '/assets/runtime/' + file;
    assert.ok(rules.includes(target.toLowerCase() + ' ' + target + ' 301'), target);
    assert.ok(!rules.some(line => line.startsWith(target + ' ')));
  }
  const retired = '/assets/runtime/app-ZF62UWMT.js';
  const oldRule = rules.find(line => line.startsWith(retired + ' '));
  if (oldRule) assert.ok(rules.includes(oldRule.replace(retired, retired.toLowerCase())));
});

test('Retired UI chunk is recovered only for identical production bytes',async()=>{
  const {createHash} = await import('node:crypto');
  const dist = new URL('../../dist/',import.meta.url);
  const rules = readFileSync(new URL('_redirects',dist),'utf8').split('\n');
  const files = readdirSync(new URL('assets/runtime/',dist));
  const target = 'chunk-4MQ5URLV.js';
  const identical = files.includes(target) && createHash('sha256')
    .update(readFileSync(new URL('assets/runtime/'+target,dist)))
    .digest('hex')==='e7744e33cd463050ed0b33c6dd15a50b01bd641e87e79069d2194f81d376e3e1';
  for(const name of ['chunk-HPAEJQKN.js','chunk-hpaejqkn.js']){
    const rule='/assets/runtime/'+name+' /assets/runtime/'+target+' 301';
    assert.equal(rules.includes(rule),identical&&!files.includes('chunk-HPAEJQKN.js')&&!files.includes(name));
  }
});
