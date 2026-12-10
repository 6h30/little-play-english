// Run inside app/ after `npx cap add ios`: version, orientation and the Info.plist keys the App Store asks for.
import fs from 'node:fs';

const cfg = JSON.parse(fs.readFileSync('xuong.json', 'utf8'));
const proj = 'ios/App/App.xcodeproj/project.pbxproj';
const plist = 'ios/App/App/Info.plist';
for (const f of [proj, plist]) if (!fs.existsSync(f)) throw new Error('Could not find ' + f);
const build = process.env.BUILD_NUMBER || '1', name = process.env.VERSION_NAME || '1.0.0';

let p = fs.readFileSync(proj, 'utf8');
if (!/MARKETING_VERSION = [^;]+;/.test(p) || !/CURRENT_PROJECT_VERSION = [^;]+;/.test(p)) throw new Error('Could not find version settings in project.pbxproj');
p = p.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${name};`)
     .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${build};`);
fs.writeFileSync(proj, p);

let s = fs.readFileSync(plist, 'utf8');
const set = (key, xml) => {
  const re = new RegExp(`<key>${key}</key>\\s*(<array>[\\s\\S]*?</array>|<true/>|<false/>|<string>[\\s\\S]*?</string>)`);
  if (re.test(s)) { s = s.replace(re, `<key>${key}</key>\n\t${xml}`); return; }
  const i = s.lastIndexOf('</dict>');
  if (i < 0) throw new Error('Could not find the end of Info.plist');
  s = s.slice(0, i) + `\t<key>${key}</key>\n\t${xml}\n` + s.slice(i);
};
const arr = list => '<array>\n' + list.map(o => `\t\t<string>UIInterfaceOrientation${o}</string>`).join('\n') + '\n\t</array>';

set('ITSAppUsesNonExemptEncryption', cfg.usesNonExemptEncryption ? '<true/>' : '<false/>');
const only = { portrait: ['Portrait'], landscape: ['LandscapeLeft', 'LandscapeRight'] }[cfg.orientation];
if (only) {
  set('UISupportedInterfaceOrientations', arr(only));
  set('UISupportedInterfaceOrientations~ipad', arr(only));
}
if (only || cfg.fullscreen) set('UIRequiresFullScreen', '<true/>');
if (cfg.fullscreen) {
  set('UIStatusBarHidden', '<true/>');
  set('UIViewControllerBasedStatusBarAppearance', '<false/>');
}
const x = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
set('CFBundleDisplayName', `<string>${x(cfg.homeName || cfg.appName)}</string>`);
// the family photo picker offers "Take Photo": without this text iOS closes the app when it is tapped
set('NSCameraUsageDescription', `<string>${x(cfg.cameraText)}</string>`);
set('CFBundleLocalizations', '<array>\n\t\t<string>en</string>\n\t\t<string>vi</string>\n\t</array>');
fs.writeFileSync(plist, s);
console.log(`iOS ${name} (${build}), orientation ${cfg.orientation}, fullscreen ${cfg.fullscreen}`);
