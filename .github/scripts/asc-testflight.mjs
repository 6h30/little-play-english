// Creates an internal TestFlight group for an app and adds the testers of another app's internal group.
// Safe to run again. It changes nothing else, and never prints e-mail addresses.
import crypto from 'node:crypto';
import fs from 'node:fs';

const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH, APP_ID, COPY_FROM_APP, GROUP_NAME } = process.env;
const KEY = fs.readFileSync(ASC_KEY_PATH, 'utf8');
const b64u = b => Buffer.from(b).toString('base64url');
function jwt() {
  const head = b64u(JSON.stringify({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = b64u(JSON.stringify({ iss: ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }));
  const sig = crypto.sign('sha256', Buffer.from(head + '.' + body), { key: KEY, dsaEncoding: 'ieee-p1363' });
  return head + '.' + body + '.' + b64u(sig);
}
const redact = s => s.replace(/[^\s"'<>]+@[^\s"'<>]+/g, '[email]');
async function api(method, p, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, {
    method, headers: { Authorization: 'Bearer ' + jwt(), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${p} -> ${r.status} ${redact(text).slice(0, 1500)}`);
  return text ? JSON.parse(text) : null;
}
// Asking per app can come back empty for a new app, so read every internal group and check which app owns it.
let owned;
async function internalGroups(app) {
  if (!owned) {
    owned = [];
    for (const g of (await api('GET', '/v1/betaGroups?filter[isInternalGroup]=true&limit=200')).data)
      owned.push([g, (await api('GET', `/v1/betaGroups/${g.id}/app`)).data?.id]);
  }
  return owned.filter(([, owner]) => owner === app).map(([g]) => g);
}
const testersOf = async group => (await api('GET', `/v1/betaGroups/${group}/betaTesters?limit=50`)).data;

if (process.env.LOOK_ONLY === 'true') {
  for (const app of [COPY_FROM_APP, APP_ID])
    for (const g of await internalGroups(app)) console.log('LOOK', app, g.attributes.name, '- testers:', (await testersOf(g.id)).length);
  console.log('LOOK groups found:', (await internalGroups(COPY_FROM_APP)).length, 'for the other app,', (await internalGroups(APP_ID)).length, 'for this app');
  for (const b of (await api('GET', `/v1/builds?filter[app]=${APP_ID}&limit=5`)).data) console.log('LOOK build', b.attributes.version, b.attributes.processingState);
  process.exit(0);
}

// Apple's answers can be empty now and then: ask again a few times before giving up.
let source = [];
for (let i = 1; i <= 10 && !source.length; i++) {
  if (i > 1) await new Promise(r => setTimeout(r, 30000));
  owned = undefined;
  try { source = await internalGroups(COPY_FROM_APP); }
  catch (e) { console.log('attempt', i, e.message.slice(0, 200)); }
  console.log('attempt', i, '- internal groups found for the other app:', source.length);
}
const wanted = new Map();
console.log('internal groups of the other app:', source.length);
for (const g of source) {
  for (const t of await testersOf(g.id)) wanted.set(t.id, t);
  console.log('  by group link:', wanted.size);
  if (!wanted.size) for (const t of (await api('GET', `/v1/betaTesters?filter[betaGroups]=${g.id}&limit=50`)).data) wanted.set(t.id, t);
  console.log('  after group filter:', wanted.size);
}
if (!wanted.size) {
  for (const t of (await api('GET', `/v1/betaTesters?filter[apps]=${COPY_FROM_APP}&limit=50`)).data) wanted.set(t.id, t);
  console.log('  after app filter:', wanted.size);
  if (wanted.size > 2) throw new Error('Too many testers on the other app to be sure which are internal.');
}
if (!wanted.size) throw new Error('The other app has no internal testers to copy.');
console.log('testers to add:', wanted.size);

let group = (await internalGroups(APP_ID))[0];
if (group) console.log('internal group already there:', group.attributes.name);
else {
  group = (await api('POST', '/v1/betaGroups', { data: {
    type: 'betaGroups',
    attributes: { name: GROUP_NAME, isInternalGroup: true, hasAccessToAllBuilds: true },
    relationships: { app: { data: { type: 'apps', id: APP_ID } } },
  } })).data;
  console.log('internal group created:', group.attributes.name);
}

const there = new Set((await testersOf(group.id)).map(t => t.id));
for (const [id, t] of wanted) {
  if (there.has(id)) continue;
  try {
    await api('POST', `/v1/betaGroups/${group.id}/relationships/betaTesters`, { data: [{ type: 'betaTesters', id }] });
  } catch (e) {
    console.log('adding by id did not work, inviting instead:', e.message);
    const { email, firstName, lastName } = t.attributes;
    await api('POST', '/v1/betaTesters', { data: {
      type: 'betaTesters', attributes: { email, firstName, lastName },
      relationships: { betaGroups: { data: [{ type: 'betaGroups', id: group.id }] } },
    } });
  }
}

const after = await testersOf(group.id);
const builds = (await api('GET', `/v1/builds?filter[app]=${APP_ID}&limit=5`)).data;
console.log('testers in the group:', after.length, after.map(t => t.attributes.state || t.attributes.inviteType).join(', '));
console.log('builds:', builds.map(b => `${b.attributes.version} ${b.attributes.processingState}${b.attributes.expired ? ' expired' : ''}`).join(', '));
if (!after.length) process.exit(1);
