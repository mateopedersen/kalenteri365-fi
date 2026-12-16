import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {PHOTO_CREDITS} from '../../src/photos.mjs';
import {holidays, YEARS} from '../../src/calendar.mjs';
import articles from '../../data/blog.json' with {type:'json'};
import schools from '../../data/finland.json' with {type:'json'};

const root = new URL('../../dist/', import.meta.url);
const page = path => read(new URL('.'+path+'index.html', root), 'utf8');
const credit = '/valokuvat-ja-lisenssit/';
const rights = page(credit);
const records = JSON.parse(read(new URL('../reports/pages.json', root),'utf8'));
const getId = file => file.replace('/assets/photos/','').replace(/(?:-320|-640)?\.webp$/,'');
const routes = new Set(records.map(row => row.path));

function checkPhoto(html, file, path) {
  const item = PHOTO_CREDITS.find(p => p.src === file || getId(p.src) === getId(file));
  assert.ok(item?.author && item.source && item.license && item.licenseUrl && item.alt, path+' '+file);
  assert.ok(html.includes('href="'+credit+'#kuva-'+item.id+'"'), path+' missing photo reference');
  assert.equal(rights.split('id="kuva-'+item.id+'"').length, 2, item.id);
  assert.ok(rights.includes(item.source.replaceAll('&','&amp;')) || rights.includes(item.source), item.source);
  return item;
}

test('Every Finnish holiday, flag calendar, commemoration, school break and date feature has a local, attributed photograph',()=>{
  const events = new Map(YEARS.flatMap(year=>holidays(year)).map(e=>['/juhlapyhat/'+e.slug+'/',e.slug]));
  const schoolRoutes = new Set(schools.schoolCalendars.filter(r=>r.status==='published_by_provider' && r.winterBreak?.length===2).map(r=>'/koulujen-lomat/'+r.municipality.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')+'/'+r.academicYear.replace('/','-')+'/'));
  const features = new Set(['/paivalaskuri/','/karkausvuosi/','/nimipaivat/','/syntymapaivakalenteri/','/kausimuistutukset/','/kellonsiirto/','/tahtitieteellinen-kalenteri/','/musta-perjantai/','/kybermaanantai/','/perseidit/','/auringonpimennys/','/kuunpimennys/']);
  for (const path of routes) {
    if (path !== '/juhlapyhat/' && /^\/(juhlapyhat|merkkipaivat|liputuspaivat|pitkat-viikonloput)\//.test(path)) features.add(path);
  }
  for(const path of [...events.keys(),...schoolRoutes]) features.add(path);
  assert.ok(features.size >= 250);
  for(const path of features) {
    assert.ok(routes.has(path),path);
    const html = page(path);
    const photo = html.match(/<(?:section class="calendar-story"|figure class="holiday-cover[^"]*")>[\s\S]*?<img [^>]*src="([^"]+)"/)?.[1];
    assert.ok(photo, path);
    const record = checkPhoto(html, photo, path);
    if (events.has(path)) assert.ok(record.applicableSlugs.includes(events.get(path)),path);
  }
  const school = page('/koulujen-lomat/');
  assert.ok(school.includes('22.2.2027–26.2.2027, viikko 8') && school.includes('8.3.2027–12.3.2027, viikko 10'));
  const photo = school.match(/<header class="education-hub-intro[^>]+>[\s\S]*?<figure class="education-holiday-photo"><img [^>]*src="([^"]+)"/)?.[1];
  assert.ok(photo);
  assert.equal(checkPhoto(school,photo,'/koulujen-lomat/').id,'arki-koululoma');
  for (const path of routes) {
    if (!/^\/koulujen-lomat\/[a-z]+\/$/.test(path)) continue;
    const html = page(path);
    const src = html.match(/<figure class="place-cover"><img [^>]*src="([^"]+)"/)?.[1];
    assert.ok(src,path);
    checkPhoto(html,src,path);
  }
  const directory = page('/juhlapyhat/');
  for(const path of events.keys()) assert.ok(directory.includes('href="'+path+'"'),path);
});

test('Article images resolve to a source record, and licensing stays out of search and sitemaps',()=>{
  assert.match(rights, /name="robots" content="[^"]*noindex/);
  assert.equal(records.find(row=>row.path===credit).indexable,false);
  for(const file of ['sitemap.xml','sitemap-images.xml'])assert.ok(!read(new URL(file,root),'utf8').includes('https://kalenteri365.fi'+credit));
  for(const post of articles){
    const path='/blogi/'+post.slug+'/', html=page(path);
    const source=html.match(/<figure class="article-lead-photo"><img [^>]*src="([^"]+)"/)?.[1];
    assert.ok(source, path);
    const info=checkPhoto(html,source,path);
    assert.equal(info.id,post.photo,path);
    assert.ok(html.includes(post.author.name),path);
  }
  for(const p of PHOTO_CREDITS.filter(p=>p.sourceSha256)){
    assert.match(p.sourceSha256,/^[a-f0-9]{64}$/);
    assert.equal(createHash('sha256').update(read(new URL('.'+p.src, root))).digest('hex'),p.sha256,p.id);
  }
});
