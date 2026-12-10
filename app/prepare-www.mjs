// Run inside app/: copies only the app's own web files (../) into www/. Notes, tools and art sources stay out.
import fs from 'node:fs';

const FILES = ['index.html', 'style.css', 'skin.css', 'core.js', 'data.js', 'engine.js', 'activities.js', 'canh.js', 'art.js', 'gecko.js',
  'acts.js', 'games.js', 'shell.js', 'manifest.webmanifest', 'privacy.html', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'img', 'voice'];

// a script added to index.html but not listed here would leave the app blank, so stop the build instead
const html = fs.readFileSync('../index.html', 'utf8');
const missing = [...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))"/g)].map(m => m[1]).filter(f => !FILES.includes(f));
if (missing.length) throw new Error('prepare-www.mjs does not copy: ' + missing.join(', '));

fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www');
for (const f of FILES) fs.cpSync('../' + f, 'www/' + f, { recursive: true });
console.log('web files copied to app/www/');
