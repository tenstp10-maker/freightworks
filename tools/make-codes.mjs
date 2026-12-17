#!/usr/bin/env node
// Makes Freightworks unlock codes, signed with your private key.
// Needs Node 18 or later. Keep the private key file secret and out of this repository.
//
// New key pair (then paste the printed public key into pay/fw-pay.js):
//   node tools/make-codes.mjs init --key freightworks-private-key.pem
//
// Codes for a store (one per line, ready to upload to Payhip "From a list"):
//   node tools/make-codes.mjs store --key freightworks-private-key.pem --product B --from 1 --count 1000 > codes-B.txt
//   Products: B = all six games, J Jetstream, M Mile Marker, R Railhead, D Deep Draft, W Warp & Weft, A Warp & Weft Apparel
//
// One code for a school or class (shared by its students, ends on the expiry date):
//   node tools/make-codes.mjs school --key freightworks-private-key.pem --name ACCLOGISTICS --expires 2027-06-30
//   Add --product M to license one game instead of all six.

import { generateKeyPairSync, createPrivateKey, sign } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name, def) => {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : def;
};
const die = (msg) => { console.error(msg); process.exit(1); };
const PRODUCTS = ['B', 'J', 'M', 'R', 'D', 'W', 'A'];

if (cmd === 'init') {
  const file = opt('key', 'freightworks-private-key.pem');
  if (existsSync(file)) die(`${file} already exists. Pick another name; replacing the key breaks every code already sold.`);
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  writeFileSync(file, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  const j = publicKey.export({ format: 'jwk' });
  console.log(`Saved ${file}. Keep it secret.\nPaste this into pay/fw-pay.js as publicKey:\n` +
    JSON.stringify({ kty: j.kty, crv: j.crv, x: j.x, y: j.y }));
  process.exit(0);
}

const keyFile = opt('key');
if (!keyFile) die('Give the private key file with --key');
const key = createPrivateKey(readFileSync(keyFile));
const codeFor = (payload) =>
  payload + '.' + sign('sha256', Buffer.from(payload), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');

if (cmd === 'store') {
  const product = opt('product', 'B').toUpperCase();
  if (!PRODUCTS.includes(product)) die('Product must be one of ' + PRODUCTS.join(' '));
  const from = parseInt(opt('from', '1'), 10);
  const count = parseInt(opt('count', '1000'), 10);
  if (!(count > 0 && count <= 10000)) die('Count must be 1 to 10000 (Payhip takes up to 10,000 per upload).');
  const lines = [];
  for (let n = from; n < from + count; n++) lines.push(codeFor(`${product}-${String(n).padStart(6, '0')}`));
  console.log(lines.join('\n'));
} else if (cmd === 'school') {
  const product = opt('product', 'B').toUpperCase();
  if (!PRODUCTS.includes(product)) die('Product must be one of ' + PRODUCTS.join(' '));
  const name = (opt('name') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!name) die('Give the school a short label with --name, letters and numbers only');
  const exp = (opt('expires') || '').replace(/-/g, '');
  if (!/^\d{8}$/.test(exp)) die('Give the last day of access with --expires YYYY-MM-DD');
  const code = codeFor(`${product}-S-${name}-${exp}`);
  const site = opt('site', 'https://tenstp10-maker.github.io/freightworks/');
  console.log(`Code:        ${code}\nUnlock link: ${site}unlock/#code=${code}`);
} else {
  die('Usage: node tools/make-codes.mjs init | store | school  (see the top of this file)');
}
