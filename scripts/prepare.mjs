import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// The print and share renderers must use the same Lato files on every build.
// Store the unmodified Google Fonts files (ofl/lato) with their adjacent OFL.txt.
const fonts = [
  ['Lato-Regular.ttf', 'd636e4683231f931eda222d588e944d082bfd3bdba02f928bee461c0f185b251'],
  ['Lato-Bold.ttf', '8a0aace75d33794eece4b28187bfc1df0bbd2888b5d8a56e01788c8d65d16be1'],
];
for (const [name, expected] of fonts) {
  const bytes = await readFile(new URL('../assets/fonts/' + name, import.meta.url));
  if (createHash('sha256').update(bytes).digest('hex') !== expected) {
    throw Error('Font checksum failed: ' + name);
  }
}
console.log('Lato font checksums verified');
