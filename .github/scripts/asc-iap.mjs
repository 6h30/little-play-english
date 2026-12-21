// Creates the app's two in-app purchases through the App Store Connect API, with names, price, availability
// and the screenshot for the reviewer. Safe to run again: what is already there is left alone.
import crypto from 'node:crypto';
import fs from 'node:fs';

const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH, APP_ID } = process.env;
const KEY = fs.readFileSync(ASC_KEY_PATH, 'utf8');
const BASE = 'VNM'; // the price is set in Vietnamese dong; Apple works out the other countries
const NOTE = "Tap the gecko's \"Play today\" button, then \"I am a grown-up\" and type the number written in words (parental gate). The next screen offers the free 7-day trial, the one-time unlock and Restore purchase.";
const ITEMS = [
  { productId: 'app.littleplay.sunnyhills.trial7', name: '7-day Trial', price: 0, locales: {
    'en-US': { name: '7-day Trial', description: 'Everything free for 7 days. No charge.' },
    vi: { name: 'Học thử 7 ngày', description: 'Mở mọi thứ trong 7 ngày, không trừ tiền.' } } },
  { productId: 'app.littleplay.sunnyhills.unlock', name: 'Unlock everything', price: 99000, locales: {
    'en-US': { name: 'Unlock Everything', description: 'All lessons and games. Pay once.' },
    vi: { name: 'Mở khoá toàn bộ', description: 'Mọi bài học và trò chơi, mua một lần.' } } },
];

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
const maybe = p => api('GET', p).catch(e => { if (/-> 404/.test(e.message)) return null; throw e; });
const rel = (type, id) => ({ data: { type, id } });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
async function step(name, fn) { try { console.log('== ' + name); await fn(); console.log('   ok'); } catch (e) { failed++; console.log('   FAILED: ' + e.message); } }

async function uploadShot(iapId, file) {
  const buf = fs.readFileSync(file), kind = 'inAppPurchaseAppStoreReviewScreenshots';
  const created = await api('POST', `/v1/${kind}`, { data: { type: kind, attributes: { fileName: 'paywall.png', fileSize: buf.length }, relationships: { inAppPurchaseV2: rel('inAppPurchases', iapId) } } });
  const id = created.data.id;
  for (const op of created.data.attributes.uploadOperations) {
    const headers = {}; for (const h of op.requestHeaders) headers[h.name] = h.value;
    const r = await fetch(op.url, { method: op.method, headers, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!r.ok) throw new Error('chunk upload failed ' + r.status);
  }
  await api('PATCH', `/v1/${kind}/${id}`, { data: { type: kind, id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 40; i++) {
    const st = (await api('GET', `/v1/${kind}/${id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return;
    if (st?.state === 'FAILED') throw new Error('screenshot ' + JSON.stringify(st.errors).slice(0, 300));
    await sleep(3000);
  }
  throw new Error('screenshot timed out');
}

const territories = (await api('GET', '/v1/territories?limit=200')).data.map(t => t.id);
for (const item of ITEMS) {
  let iap;
  await step('product ' + item.productId, async () => {
    iap = (await api('GET', `/v1/apps/${APP_ID}/inAppPurchasesV2?filter[productId]=${item.productId}`)).data[0];
    if (iap) { console.log('   already there'); return; }
    iap = (await api('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases',
      attributes: { name: item.name, productId: item.productId, inAppPurchaseType: 'NON_CONSUMABLE', reviewNote: NOTE },
      relationships: { app: rel('apps', APP_ID) } } })).data;
  });
  if (!iap) continue;
  await step('names', async () => {
    const have = (await api('GET', `/v2/inAppPurchases/${iap.id}/inAppPurchaseLocalizations`)).data.map(l => l.attributes.locale);
    for (const [locale, t] of Object.entries(item.locales)) {
      if (have.includes(locale)) continue;
      await api('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, ...t }, relationships: { inAppPurchaseV2: rel('inAppPurchases', iap.id) } } });
    }
  });
  await step('availability', async () => {
    if ((await maybe(`/v2/inAppPurchases/${iap.id}/inAppPurchaseAvailability`))?.data) { console.log('   already set'); return; }
    await api('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true },
      relationships: { inAppPurchase: rel('inAppPurchases', iap.id), availableTerritories: { data: territories.map(id => ({ type: 'territories', id })) } } } });
  });
  await step(`price ${item.price} VND`, async () => {
    const points = (await api('GET', `/v2/inAppPurchases/${iap.id}/pricePoints?filter[territory]=${BASE}&limit=8000`)).data;
    const point = points.find(p => Number(p.attributes.customerPrice) === item.price);
    if (!point) throw new Error('no price point for ' + item.price + ' among ' + points.slice(0, 40).map(p => p.attributes.customerPrice).join(', '));
    const id = '${price1}';
    await api('POST', '/v1/inAppPurchasePriceSchedules', {
      data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: rel('inAppPurchases', iap.id), baseTerritory: rel('territories', BASE), manualPrices: { data: [{ type: 'inAppPurchasePrices', id }] } } },
      included: [{ type: 'inAppPurchasePrices', id, attributes: { startDate: null }, relationships: { inAppPurchaseV2: rel('inAppPurchases', iap.id), inAppPurchasePricePoint: rel('inAppPurchasePricePoints', point.id) } }],
    });
  });
  await step('review screenshot', async () => {
    if ((await maybe(`/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`))?.data) { console.log('   already there'); return; }
    await uploadShot(iap.id, '.github/iap/review.png');
  });
}
for (const p of (await api('GET', `/v1/apps/${APP_ID}/inAppPurchasesV2`)).data) console.log('RESULT', p.attributes.productId, p.attributes.state);
console.log(failed ? `DONE with ${failed} failed step(s)` : 'DONE');
process.exit(failed ? 1 : 0);
