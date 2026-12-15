import test from 'node:test';
import assert from 'node:assert/strict';
import previous from '../data/legacy-images.json' with {type:'json'};
import {legacyImageRedirects} from '../scripts/legacy-images.mjs';

const path = '/kuukalenteri/2028/heinakuu/';
const old = '/assets/social/kuukalenteri-2028-heinakuu-579637ef5c278c2f35e0.jpg';
const current = '/assets/social/kuukalenteri-2028-heinakuu-c5b6d7cc381596714eb5.jpg';
const page = {path, indexable:true, social:{src:current}};

test('legacy artwork only redirects known names still emitted by the build', () => {
  const artPrefix = '/assets/art-19207918df06e4c7/';
  const artFiles = ['month-12.svg','unrelated.svg'];
  assert.deepEqual(legacyImageRedirects([], {artPrefix,artFiles}), [
    '/assets/art-ca8f282ff5e60c35/month-12.svg ' + artPrefix + 'month-12.svg 301'
  ]);
  assert.deepEqual(legacyImageRedirects([], previous), []);
});

test('an earlier shared calendar points directly to the matching current cover', () => {
  assert.deepEqual(legacyImageRedirects([page], previous), [old + ' ' + current + ' 301']);
  assert.deepEqual(legacyImageRedirects([{...page,social:{src:old}}], previous), []);
  assert.deepEqual(legacyImageRedirects([{...page,indexable:false}], previous), []);
  assert.throws(() => legacyImageRedirects([{...page,social:{src:current.replace('2028','2029')}}], previous));
});

test('all retained image paths are explicit, local and unique', () => {
  const pages = Object.keys(previous.social).map(path => ({
    path, indexable:true,
    social:{src:'/assets/social/' + (path.slice(1,-1).replaceAll('/','-') || 'etusivu') + '-0123456789abcdef0123.jpg'}
  }));
  const rules = legacyImageRedirects(pages, {...previous,artPrefix:'/assets/art-0123456789abcdef/'});
  assert.equal(rules.length, Object.values(previous.social).flat().length + previous.artFiles.length);
  assert.equal(new Set(rules.map(line=>line.split(' ')[0])).size, rules.length);
  for (const rule of rules) {
    const [source, target, status] = rule.split(' ');
    assert.match(source,/^\/assets\/(art-[a-f0-9]{16}\/[a-z0-9_-]+\.svg|social\/[a-z0-9-]+-[a-f0-9]{20}\.jpg)$/);
    assert.notEqual(source,target);
    assert.equal(status,'301');
  }
});

test('multiple retired covers stay on their own page and never redirect a current file', () => {
  const path = '/koulujen-lomat/';
  const src = '/assets/social/koulujen-lomat-18249874dd0fd0d16969.jpg';
  const other = '/assets/social/koulujen-lomat-4c0ad63d5d4a0953d76a.jpg';
  assert.deepEqual(legacyImageRedirects([{path, indexable:true, social:{src}}], previous),
    [other + ' ' + src + ' 301']);
});
