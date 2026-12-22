'use strict';

const fs = require('node:fs');
const path = require('node:path');

require('./harden-profile-photo-url.js');

const root = path.resolve(__dirname, '..');
const landingPath = path.join(root, 'landing.html');
const aboutPath = path.join(root, 'rreth-nesh.html');
const contactPath = path.join(root, 'kontakt.html');
const CONTACT_MARKER = 'drx-contact-v2';

function read(file) {
  return fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
}

function writeIfChanged(file, before, after) {
  if (after !== before) fs.writeFileSync(file, after, 'utf8');
}

function loginReturn(pathname) {
  return `login.html?return=${encodeURIComponent(`/${pathname}`)}`;
}

let landing = read(landingPath);
const landingBefore = landing;
for (const pathname of [
  'klasifikimi.html',
  'icd.html',
  'analizat.html',
  'dozologjia.html',
  'protokollet.html',
  'recetat.html',
  'urgjencat.html',
  'sistemi.html',
]) {
  landing = landing.replaceAll(`href="${pathname}"`, `href="${loginReturn(pathname)}"`);
}

if (!landing.includes('4.017 barna')) throw new Error('Landing registry count is missing or outdated.');
if (landing.includes('href="dozologjia.html"') || landing.includes('href="icd.html"')) {
  throw new Error('Landing still contains protected workspace links that bounce back to itself.');
}
if (!landing.includes(`href="${loginReturn('dozologjia.html')}"`)) {
  throw new Error('Landing protected return-target routing was not materialized.');
}
writeIfChanged(landingPath, landingBefore, landing);

let about = read(aboutPath);
const aboutBefore = about;
about = about.replaceAll('4.013', '4.017');
if (!about.includes('<dd>4.017</dd>')) throw new Error('About-page registry count polish failed.');
writeIfChanged(aboutPath, aboutBefore, about);

let contact = read(contactPath);
const contactBefore = contact;
const inlineContactScript = /\n\s*<script>\s*\(\(\) => \{[\s\S]*?medindexContactForm[\s\S]*?<\/script>\s*\n/;
if (!contact.includes(CONTACT_MARKER)) {
  if (!inlineContactScript.test(contact)) throw new Error('Contact inline-script anchor missing.');
  contact = contact.replace(inlineContactScript, `\n  <script src="contact.js?v=${CONTACT_MARKER}" defer></script>\n`);
}
if (!contact.includes(`contact.js?v=${CONTACT_MARKER}`)) throw new Error('Contact external script was not wired.');
if (/<script>\s*[\s\S]*?medindexContactForm/.test(contact)) throw new Error('Contact form still relies on an inline CSP-blocked script.');
writeIfChanged(contactPath, contactBefore, contact);

console.log('Public DRx polish applied: current Registry counts, honest stats, return-safe CTAs and CSP-safe contact form.');
