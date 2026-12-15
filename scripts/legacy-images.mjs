import previous from '../data/legacy-images.json' with {type: 'json'};

// Artwork and JPEG fingerprints can differ across build hosts. Only redirect
// known former names to the corresponding files emitted by this build.
export function legacyImageRedirects(pages, {artPrefix, artFiles}) {
  const rules = [];
  if (artPrefix !== previous.artPrefix) {
    const available = new Set(artFiles);
    for (const name of previous.artFiles) {
      if (available.has(name)) rules.push(previous.artPrefix + name + ' ' + artPrefix + name + ' 301');
    }
  }
  for (const page of pages) {
    const hash = previous.social[page.path];
    if (!hash || !page.indexable) continue;
    const slug = page.path === '/' ? 'etusivu' : page.path.slice(1, -1).replaceAll('/', '-');
    const prefix = '/assets/social/' + slug + '-';
    const original = prefix + hash + '.jpg';
    const target = page.social.src;
    if (original === target) continue;
    if (!target.startsWith(prefix) || !/^[a-f0-9]{20}\.jpg$/.test(target.slice(prefix.length))) {
      throw new Error('Unexpected share image for ' + page.path);
    }
    rules.push(original + ' ' + target + ' 301');
  }
  return rules;
}
