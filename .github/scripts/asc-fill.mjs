// Fills the App Store Connect record through the API from store/store.json and store/shots/ (two languages).
// Safe to run again. Each step is isolated. It never submits the app for review.
// Based on E:\Claude\_xuong_app\khuon, with more than one language, free price and territories.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH, APP_ID, BUILD_NUMBER, COPY_FROM_APP, OVERWRITE_NOTES, REPLACE_SHOTS } = process.env;
const STORE = JSON.parse(fs.readFileSync('store/store.json', 'utf8'));
const KEY = fs.readFileSync(ASC_KEY_PATH, 'utf8');
const b64u = b => Buffer.from(b).toString('base64url');
let token = '', tokenAt = 0;
function jwt() {
  if (token && Date.now() - tokenAt < 600000) return token;
  const head = b64u(JSON.stringify({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = b64u(JSON.stringify({ iss: ASC_ISSUER_ID, iat: now, exp: now + 1000, aud: 'appstoreconnect-v1' }));
  const sig = crypto.sign('sha256', Buffer.from(head + '.' + body), { key: KEY, dsaEncoding: 'ieee-p1363' });
  token = head + '.' + body + '.' + b64u(sig); tokenAt = Date.now(); return token;
}
async function api(method, p, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, {
    method, headers: { Authorization: 'Bearer ' + jwt(), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text(); let j = null; try { j = text ? JSON.parse(text) : null; } catch { }
  if (!r.ok) throw new Error(`${method} ${p} -> ${r.status} ${text.slice(0, 2000)}`);
  return j;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
async function step(name, fn) { try { console.log('== ' + name); await fn(); console.log('   ok'); } catch (e) { failed++; console.log('   FAILED: ' + e.message); } }
const rel = (type, id) => ({ data: { type, id } });

async function upload(kind, relName, relData, file) {
  const buf = fs.readFileSync(file);
  const created = await api('POST', `/v1/${kind}`, { data: { type: kind, attributes: { fileName: path.basename(file), fileSize: buf.length }, relationships: { [relName]: relData } } });
  const id = created.data.id;
  for (const op of created.data.attributes.uploadOperations) {
    const headers = {}; for (const h of op.requestHeaders) headers[h.name] = h.value;
    const r = await fetch(op.url, { method: op.method, headers, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!r.ok) throw new Error('chunk upload failed ' + r.status);
  }
  await api('PATCH', `/v1/${kind}/${id}`, { data: { type: kind, id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 40; i++) {
    const st = (await api('GET', `/v1/${kind}/${id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') { console.log('  ', path.basename(file), 'COMPLETE'); return; }
    if (st?.state === 'FAILED') throw new Error(path.basename(file) + ' ' + JSON.stringify(st.errors).slice(0, 300));
    await sleep(3000);
  }
  throw new Error(path.basename(file) + ' timed out');
}

const EDITABLE = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'];

const versions = (await api('GET', `/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`)).data;
for (const v of versions) console.log('version', v.attributes.versionString, v.attributes.appStoreState);
const version = versions.find(v => EDITABLE.includes(v.attributes.appStoreState));
// Never fall back to another version: that could be the one that is live or in review.
if (!version) { console.log('No editable version: create the next version in App Store Connect first.'); process.exit(1); }
const versionId = version.id;

await step('version: automatic release after approval, copyright', async () => {
  const attributes = { releaseType: 'AFTER_APPROVAL', copyright: STORE.copyright };
  await api('PATCH', `/v1/appStoreVersions/${versionId}`, { data: { type: 'appStoreVersions', id: versionId, attributes } });
});

const locIds = {};
for (const [locale, t] of Object.entries(STORE.locales)) await step('version texts ' + locale, async () => {
  const list = (await api('GET', `/v1/appStoreVersions/${versionId}/appStoreVersionLocalizations`)).data;
  let loc = list.find(l => l.attributes.locale === locale);
  const attributes = { description: t.description, keywords: t.keywords, supportUrl: STORE.supportUrl, promotionalText: t.promo };
  if (loc) await api('PATCH', `/v1/appStoreVersionLocalizations/${loc.id}`, { data: { type: 'appStoreVersionLocalizations', id: loc.id, attributes } });
  else loc = (await api('POST', '/v1/appStoreVersionLocalizations', { data: { type: 'appStoreVersionLocalizations', attributes: { locale, ...attributes }, relationships: { appStoreVersion: rel('appStoreVersions', versionId) } } })).data;
  locIds[locale] = loc.id;
});

let appInfoId;
await step('categories', async () => {
  const infos = (await api('GET', `/v1/apps/${APP_ID}/appInfos`)).data;
  const info = infos.find(i => EDITABLE.includes(i.attributes.appStoreState || i.attributes.state)) || infos[0];
  appInfoId = info.id;
  await api('PATCH', `/v1/appInfos/${appInfoId}`, { data: { type: 'appInfos', id: appInfoId, relationships: { primaryCategory: rel('appCategories', STORE.primaryCategory), secondaryCategory: rel('appCategories', STORE.secondaryCategory) } } });
});

for (const [locale, t] of Object.entries(STORE.locales)) await step('name, subtitle, privacy URL ' + locale, async () => {
  const locs = (await api('GET', `/v1/appInfos/${appInfoId}/appInfoLocalizations`)).data;
  const loc = locs.find(l => l.attributes.locale === locale);
  const attributes = { name: t.name, subtitle: t.subtitle, privacyPolicyUrl: STORE.privacyUrl };
  if (loc) await api('PATCH', `/v1/appInfoLocalizations/${loc.id}`, { data: { type: 'appInfoLocalizations', id: loc.id, attributes } });
  else await api('POST', '/v1/appInfoLocalizations', { data: { type: 'appInfoLocalizations', attributes: { locale, ...attributes }, relationships: { appInfo: rel('appInfos', appInfoId) } } });
});

await step('content rights', async () => {
  await api('PATCH', `/v1/apps/${APP_ID}`, { data: { type: 'apps', id: APP_ID, attributes: { contentRightsDeclaration: STORE.thirdPartyContent ? 'USES_THIRD_PARTY_CONTENT' : 'DOES_NOT_USE_THIRD_PARTY_CONTENT' } } });
});

await step('age rating', async () => {
  const d = (await api('GET', `/v1/appInfos/${appInfoId}/ageRatingDeclaration`)).data;
  await api('PATCH', `/v1/ageRatingDeclarations/${d.id}`, { data: { type: 'ageRatingDeclarations', id: d.id, attributes: STORE.ageRating } });
});

for (const [locale, sizes] of Object.entries(STORE.shots)) for (const [type, dir] of Object.entries(sizes)) await step('screenshots ' + locale + ' ' + type, async () => {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort();
  if (!files.length) throw new Error('no png in ' + dir);
  const sets = (await api('GET', `/v1/appStoreVersionLocalizations/${locIds[locale]}/appScreenshotSets`)).data;
  let set = sets.find(s => s.attributes.screenshotDisplayType === type);
  if (!set) set = (await api('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: type }, relationships: { appStoreVersionLocalization: rel('appStoreVersionLocalizations', locIds[locale]) } } })).data;
  const have = (await api('GET', `/v1/appScreenshotSets/${set.id}/appScreenshots`)).data;
  if (have.length && REPLACE_SHOTS !== 'true') { console.log('   already has', have.length, '- left as they are'); return; }
  for (const s of have) await api('DELETE', `/v1/appScreenshots/${s.id}`);
  if (have.length) console.log('   removed', have.length, 'old screenshots');
  for (const f of files) await upload('appScreenshots', 'appScreenshotSet', rel('appScreenshotSets', set.id), path.join(dir, f));
});

await step('App Review information', async () => {
  let cur = null; try { cur = (await api('GET', `/v1/appStoreVersions/${versionId}/appStoreReviewDetail`)).data; } catch { }
  const attributes = { demoAccountRequired: false };
  if (COPY_FROM_APP) {
    const others = (await api('GET', `/v1/apps/${COPY_FROM_APP}/appStoreVersions?filter[platform]=IOS&limit=5`)).data;
    let copied = false;
    for (const v of others) {
      try {
        const a = (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreReviewDetail`)).data?.attributes;
        if (a?.contactPhone) { for (const k of ['contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail']) attributes[k] = a[k]; console.log('   contact copied (not shown)'); copied = true; break; }
      } catch { }
    }
    if (!copied) console.log('   WARNING: no contact found in the other app');
  }
  if (cur?.attributes.notes && OVERWRITE_NOTES !== 'true') console.log('   notes already exist and are kept');
  else attributes.notes = STORE.reviewNotes;
  if (cur) await api('PATCH', `/v1/appStoreReviewDetails/${cur.id}`, { data: { type: 'appStoreReviewDetails', id: cur.id, attributes } });
  else await api('POST', '/v1/appStoreReviewDetails', { data: { type: 'appStoreReviewDetails', attributes, relationships: { appStoreVersion: rel('appStoreVersions', versionId) } } });
});

if (BUILD_NUMBER) await step('attach build ' + BUILD_NUMBER, async () => {
  const b = (await api('GET', `/v1/builds?filter[app]=${APP_ID}&filter[version]=${BUILD_NUMBER}&limit=5`)).data[0];
  if (!b) throw new Error('build not found (still processing?)');
  await api('PATCH', `/v1/appStoreVersions/${versionId}`, { data: { type: 'appStoreVersions', id: versionId, relationships: { build: rel('builds', b.id) } } });
});

await step('price: free', async () => {
  const points = (await api('GET', `/v1/apps/${APP_ID}/appPricePoints?filter[territory]=USA&limit=200`)).data;
  const free = points.find(p => Number(p.attributes.customerPrice) === 0);
  if (!free) throw new Error('free price point not found');
  const id = '${price1}';
  await api('POST', '/v1/appPriceSchedules', {
    data: { type: 'appPriceSchedules', relationships: { app: rel('apps', APP_ID), baseTerritory: rel('territories', 'USA'), manualPrices: { data: [{ type: 'appPrices', id }] } } },
    included: [{ type: 'appPrices', id, attributes: { startDate: null }, relationships: { appPricePoint: rel('appPricePoints', free.id) } }],
  });
});

await step('availability: everywhere except ' + STORE.excludeTerritories.join(','), async () => {
  let existing = null;
  try { existing = (await api('GET', `/v1/apps/${APP_ID}/appAvailabilityV2`)).data; } catch (e) { if (!/-> 404/.test(e.message)) throw e; }
  if (existing) { console.log('   already set: check it in App Store Connect'); return; }
  const all = (await api('GET', '/v1/territories?limit=200')).data.map(t => t.id);
  const ids = all.map(t => '${t-' + t + '}');
  await api('POST', '/v2/appAvailabilities', {
    data: { type: 'appAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { app: rel('apps', APP_ID), territoryAvailabilities: { data: ids.map(id => ({ type: 'territoryAvailabilities', id })) } } },
    included: all.map((t, i) => ({ type: 'territoryAvailabilities', id: ids[i], attributes: { available: !STORE.excludeTerritories.includes(t) }, relationships: { territory: rel('territories', t) } })),
  });
  console.log('  ', all.length, 'territories listed');
});

// In-app purchases (non-consumable): create what is missing, then review note and screenshot.
// Names and prices that already exist are left as they are.
const territories = async () => (await api('GET', '/v1/territories?limit=200')).data.map(t => t.id).filter(t => !STORE.excludeTerritories.includes(t));
for (const item of STORE.iap || []) await step('in-app purchase ' + item.productId, async () => {
  let found = (await api('GET', `/v1/apps/${APP_ID}/inAppPurchasesV2?filter[productId]=${encodeURIComponent(item.productId)}`)).data[0];
  if (!found) {
    found = (await api('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes: { name: item.refName, productId: item.productId, inAppPurchaseType: 'NON_CONSUMABLE', reviewNote: item.reviewNote }, relationships: { app: rel('apps', APP_ID) } } })).data;
    console.log('   created');
  } else if (item.reviewNote) await api('PATCH', `/v2/inAppPurchases/${found.id}`, { data: { type: 'inAppPurchases', id: found.id, attributes: { reviewNote: item.reviewNote } } });

  const have = (await api('GET', `/v2/inAppPurchases/${found.id}/inAppPurchaseLocalizations`)).data.map(l => l.attributes.locale);
  for (const [locale, l] of Object.entries(item.locales)) if (!have.includes(locale))
    await api('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name: l.name, description: l.description }, relationships: { inAppPurchaseV2: rel('inAppPurchases', found.id) } } });

  const prices = await api('GET', `/v1/inAppPurchasePriceSchedules/${found.id}/manualPrices`).catch(() => null);
  if (!prices?.data?.length) {
    const points = (await api('GET', `/v2/inAppPurchases/${found.id}/pricePoints?filter[territory]=VNM&limit=8000`)).data;
    const point = points.find(p => Number(p.attributes.customerPrice) === item.priceVND);
    if (!point) throw new Error('no VND price point ' + item.priceVND);
    const id = '${price1}';
    await api('POST', '/v1/inAppPurchasePriceSchedules', {
      data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: rel('inAppPurchases', found.id), baseTerritory: rel('territories', 'VNM'), manualPrices: { data: [{ type: 'inAppPurchasePrices', id }] } } },
      included: [{ type: 'inAppPurchasePrices', id, attributes: { startDate: null }, relationships: { inAppPurchaseV2: rel('inAppPurchases', found.id), inAppPurchasePricePoint: rel('inAppPurchasePricePoints', point.id) } }],
    });
    console.log('   price set:', item.priceVND, 'VND');
  } else console.log('   price already set: check it in App Store Connect');

  const av = await api('GET', `/v2/inAppPurchases/${found.id}/inAppPurchaseAvailability`).catch(() => null);
  if (!av?.data) await api('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: rel('inAppPurchases', found.id), availableTerritories: { data: (await territories()).map(id => ({ type: 'territories', id })) } } } });

  const shot = await api('GET', `/v2/inAppPurchases/${found.id}/appStoreReviewScreenshot`).catch(() => null);
  if (shot?.data && item.screenshot && REPLACE_SHOTS === 'true') await api('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${shot.data.id}`);
  if ((!shot?.data || REPLACE_SHOTS === 'true') && item.screenshot) await upload('inAppPurchaseAppStoreReviewScreenshots', 'inAppPurchaseV2', rel('inAppPurchases', found.id), item.screenshot);
  const after = (await api('GET', `/v2/inAppPurchases/${found.id}`)).data.attributes.state;
  console.log('   state:', after);
});

console.log(failed ? `DONE with ${failed} failed step(s)` : 'DONE');
process.exit(failed ? 1 : 0);
