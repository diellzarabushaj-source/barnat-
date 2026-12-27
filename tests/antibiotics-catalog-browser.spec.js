'use strict';
const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {phase5AuthenticatedSession} = require('./phase5-browser-fixture');

const ROOT = path.resolve(__dirname, '..');
let server;
let url;
test.use({serviceWorkers:'block'});

test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = path.resolve(ROOT, '.' + pathname);
    if (!file.startsWith(ROOT + path.sep)) { res.writeHead(404); return res.end(); }
    try {
      const body = fs.readFileSync(file);
      const mime = ({'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'})[path.extname(file)] || 'application/octet-stream';
      res.writeHead(200, {'Content-Type':mime}); res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:' + server.address().port;
});
test.afterAll(() => new Promise(resolve => server.close(resolve)));
test.beforeEach(async ({page}) => {
  await page.route('**/api/auth*', route => route.fulfill({json:phase5AuthenticatedSession()}));
});

test('Antibiotikët header cannot be covered by an oversized capsule icon at desktop or 320px',async({page})=>{
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto(url+'/antibiotiket.html');
  const icon=page.locator('.abx-heading-symbol');
  await expect(icon).toBeVisible();
  await expect(icon).toHaveText('Rx');
  await expect(icon.locator('svg')).toHaveCount(0);
  const rect=await icon.boundingBox();
  expect(rect).toBeTruthy();
  expect(rect.width).toBeLessThanOrEqual(36);
  expect(rect.height).toBeLessThanOrEqual(36);
  const heading=await page.locator('.abx-catalog-heading').boundingBox();
  const search=await page.locator('#abxCatalogSearch').boundingBox();
  expect(heading.height).toBeLessThan(330);
  expect(search.width).toBeGreaterThan(90);
  expect(search.y).toBeGreaterThan(heading.y);
  expect(search.y).toBeLessThan(650);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('Catalog desktop: all substances in a vertical list, filters above, no NICE calculator', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto(url + '/antibiotiket.html');
  await expect(page.locator('#abxCatalogCount')).toContainText('135 nga 135');
  await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
  await expect(page.locator('table, #indicationPicker, #weightInput')).toHaveCount(0);
  await expect(page.locator('#abxFilterPanel')).toBeHidden();
  await page.locator('#abxFilterToggle').click();
  const top = await page.locator('.abx-catalog-controls').boundingBox();
  const first = await page.locator('.abx-catalog-item').first().boundingBox();
  expect(top.y + top.height).toBeLessThan(first.y);
  await page.locator('#abxCatalogSearch').fill('ALMACIN');
  // Substring search also correctly finds CO-ALMACIN combination products.
  await expect(page.locator('.abx-catalog-item')).toHaveCount(2);
  await expect(page.locator('.abx-catalog-name')).toHaveText(['Amoxicillin','Amoxicillin + Clavulanic acid']);
  await expect(page.locator('.abx-search-hit').first()).toContainText('ALMACIN');
});

for (const width of [320,390,1440]) test(`Catalog mobile/desktop ${width}px: selection persists and list fits screen`, async ({page}) => {
  await page.setViewportSize({width,height:880});
  await page.goto(url + '/antibiotiket.html');
  const first = page.locator('.abx-catalog-item').first();
  const name = await first.locator('.abx-catalog-name').innerText();
  await first.locator('input[type=checkbox]').check();
  await page.locator('#abxCatalogOnlySelected').check();
  await expect(page.locator('.abx-catalog-item')).toHaveCount(1);
  await expect(page.locator('.abx-catalog-name')).toHaveText(name);
  await page.reload();
  await expect(page.locator('.abx-catalog-item input').first()).toBeEnabled();
  await page.locator('#abxCatalogOnlySelected').check();
  await expect(page.locator('.abx-catalog-item')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#abxFilterToggle').click();
  await page.locator('#abxCatalogReset').click();
  await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
});

test('Mayo clinical notes, AKPPM products and blocked calculations stay visible in expanded list details', async ({page}) => {
  await page.goto(url + '/antibiotiket.html?indication=aom');
  await expect(page.locator('#indicationPicker')).toHaveCount(0);
  await page.locator('#abxCatalogSearch').fill('Amoxicillin');
  await page.locator('.abx-catalog-item').filter({has:page.locator('.abx-catalog-name', {hasText:'Amoxicillin'})}).first().getByRole('button',{name:'Shiko detajet'}).click();
  const details = page.locator('.abx-catalog-detail').first();
  await expect(details.getByText('Dozimi sipas Mayo Clinic', {exact:false})).toBeVisible();
  await expect(details.getByText('Produktet në AKPPM', {exact:false})).toBeVisible();
  if(await details.locator('[data-dose-condition]').count())await details.locator('[data-dose-condition]').selectOption({label:'Infeksion nga Helicobacter pylori'});
  await expect(details.getByText('Doza referencë',{exact:false}).first()).toBeVisible();
  await details.getByText('Kufizimet dhe kontrolli',{exact:false}).first().click();
  await expect(details.getByText('Kalkulatori: JO.',{exact:false}).first()).toBeVisible();
  await expect(details.locator('a[href*="mayoclinic.org"]').last()).toHaveAttribute('rel','noopener noreferrer');
});

test('catalog reset clears form and group filters separately from the patient',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxFilterToggle').click();
 await page.locator('#abxCatalogGroup').selectOption({label:'Beta-Laktamët'});
 const names=await page.locator('#abxCatalogSubgroup option').allTextContents();expect(names).not.toContain('Makrolidët');
 await page.locator('#abxCatalogSubgroup').selectOption({label:'Penicilinat'});
 await page.locator('#abxCatalogForm').selectOption({label:'Tabletë'});
 await page.locator('#abxCatalogRoute').selectOption({label:'PO'});
 expect(await page.locator('.abx-catalog-item').count()).toBeGreaterThan(0);
 await page.locator('#abxCatalogPopulation').selectOption({label:'Të rritur'});
 await page.locator('#abxCatalogReset').click();
 await expect(page.locator('#abxCatalogForm')).toHaveValue('');
 await expect(page.locator('#abxCatalogGroup')).toHaveValue('');
 await expect(page.locator('#abxCatalogPopulation')).toHaveValue('Të rritur');
 await page.locator('#abxNewPatient').click();
 await expect(page.locator('#abxCatalogPopulation')).toHaveValue('');await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
});
test('personal selections are isolated between authenticated accounts',async({page})=>{
 await page.goto(url+'/antibiotiket.html');await page.locator('.abx-catalog-item input').first().check();
 await page.unroute('**/api/auth*');await page.route('**/api/auth*',route=>route.fulfill({json:phase5AuthenticatedSession({user:{email:'another@medindex.local'}})}));
 await page.reload();await page.locator('#abxCatalogOnlySelected').check();await expect(page.locator('.abx-catalog-item')).toHaveCount(0);
});
test('saved selections load when authentication finishes before the catalog script',async({page})=>{
 // Use a real displayed ID rather than relying on source row order.
 require('../antibiotiket-catalog-data');
 const selectedId=globalThis.DRX_ANTIBIOTIC_CATALOG.antibiotics[0].id;
 await page.addInitScript(id=>localStorage.setItem('drx.antibiotics.selected.v2:test%40medindex.local',JSON.stringify([id])),selectedId);
 await page.route('**/antibiotiket-catalog.js*',async route=>{
  await page.waitForFunction(()=>Boolean(window.DRX_ANTIBIOTIC_AUTH_READY));
  await page.evaluate(()=>window.DRX_ANTIBIOTIC_AUTH_READY);
  await route.continue();
 });
 await page.goto(url+'/antibiotiket.html');
 await expect(page.locator('input[data-id="'+selectedId+'"]')).toBeChecked();
 await expect(page.locator('input[data-id="'+selectedId+'"]')).toBeEnabled();
 await page.locator('#abxCatalogOnlySelected').check();
 await expect(page.locator('.abx-catalog-item')).toHaveCount(1);
});
test('mobile expanded detail and empty results fit at 320 px',async({page})=>{
 await page.setViewportSize({width:320,height:880});await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxCatalogSearch').fill('Vancomycin');await page.getByRole('button',{name:'Shiko detajet'}).first().click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('#abxCatalogSearch').fill('no-such-antibiotic');await expect(page.getByText('Nuk u gjetën rezultate',{exact:true})).toBeVisible();
 await page.locator('[data-reset]').click();await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
});

for(const width of [320,1440])test('Pneumonia goes directly from patient to product without a ranking panel at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await ui('CatalogIndication').selectOption({label:'Pneumoni e fituar në komunitet'});
 await expect(ui('CatalogDirectory')).toBeHidden();
 await page.locator('[data-population="Të rritur"]').click();
 await expect(page.locator('#abxChoicePanel,.abx-choice-panel,[data-choice-profile],.abx-choice-tier')).toHaveCount(0);
 await expect(ui('SubstanceTrigger')).toBeEnabled();
 await expect(ui('PickedResult')).toBeHidden();
 await expect(page.locator('.abx-dose-line:visible')).toHaveCount(0);
 await chooseProduct(page,'Amoxi-Denk');
 await expect(ui('PickedResult')).toContainText('Pneumoni e fituar në komunitet');
 await expect(ui('PickedResult').locator('a[href*="ng250"]').first()).toBeAttached();
 await ui('ClearProduct').click();
 await expect(ui('PickedResult')).toBeEmpty();
 await expect(ui('CatalogDirectory')).toBeHidden();
 await ui('ShowCatalog').click();
 await expect(ui('CatalogDirectory')).toBeVisible();
 await ui('CatalogIndication').selectOption({label:'Sinusit akut bakterial'});
 await expect(ui('CatalogDirectory')).toBeHidden();
 await expect(page.getByText('Renditja sipas indikacionit')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('reference product choices stay separate and unapproved workspaces never ask for patient data',async({page})=>{
 await page.goto(url+'/antibiotiket.html');await page.locator('#abxCatalogSearch').fill('Amoxicillin');
 const amox=page.locator('[data-antibiotic-id="ABX-631701ffbd23"]');await amox.getByRole('button',{name:'Shiko detajet'}).click();
 await amox.locator('[data-dose-condition]').selectOption({label:'Infeksion nga Helicobacter pylori'});let calc=amox.locator('[data-calculator]');
 await calc.locator('.abx-dose-reference > summary').click();await calc.locator('[data-calc-field="productId"]').selectOption({index:1});const chosen=await calc.locator('[data-calc-field="productId"]').inputValue();
 await expect(calc.locator('input, [data-calculate]')).toHaveCount(0);await expect(calc.locator('.abx-dose-reference')).toHaveAttribute('open','');
 await page.locator('#abxCatalogSearch').fill('Clarithromycin');const clari=page.locator('[data-antibiotic-id="ABX-a92902b63e9f"]');await clari.getByRole('button',{name:'Shiko detajet'}).click();await expect(clari.locator('[data-calculator] input')).toHaveCount(0);
 await page.locator('#abxCatalogSearch').fill('Amoxicillin');await expect(amox.locator('[data-calc-field="productId"]')).toHaveValue(chosen);
 await page.reload();await page.locator('#abxCatalogSearch').fill('Amoxicillin');await amox.getByRole('button',{name:'Shiko detajet'}).click();await amox.locator('[data-dose-condition]').selectOption({label:'Infeksion nga Helicobacter pylori'});await expect(amox.locator('[data-calc-field="productId"]')).toHaveValue('');
});

test('Pediatric references remain in the optional directory at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:880});await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxCatalogIndication').selectOption({label:'Otit media akut'});
 await page.locator('#abxShowCatalog').click();
 await page.locator('[data-antibiotic-id="ABX-631701ffbd23"] [data-detail]').click();
 const calc=page.getByRole('region',{name:'Dozimi për Amoxicillin',exact:true});
 await calc.locator('.abx-dose-reference > summary').click();
 await calc.locator('[data-calc-field="productId"]').selectOption({index:1});
 await expect(calc.locator('input, [data-calculate]')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('#abxCatalogPopulation').selectOption({label:'Të rritur'});
 await expect(page.locator('#abxCatalogDirectory')).toBeHidden();
});

test('Urinary guidance keeps the source restrictions without displaying a ranking',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 const select=page.locator('#abxCatalogIndication');
 await expect(select.locator('optgroup[label="Rrugët urinare"] option').filter({hasText:'Cistit akut'})).toHaveCount(2);
 await expect(select.locator('optgroup[label="Sytë"]')).toContainText('Konjuktivit bakterial');
 await expect(select.locator('optgroup[label="Veshi, hunda dhe fyti"]')).toContainText('Otit media akut');
 const keys=await select.locator('optgroup option').evaluateAll(rows=>rows.map(r=>r.value));
 expect(keys.length).toBe(125);
 expect(new Set(keys).size).toBe(keys.length);
 await expect(page.locator('#abxGuide')).toBeVisible();
 await page.locator('#abxCatalogIndication').selectOption({label:'Cistit akut i pakomplikuar'});
 await expect(page.locator('#abxSubstanceTrigger')).toHaveText('Zgjidh grupmoshën');
 await expect(page.locator('#abxPickedResult')).toBeHidden();
 await expect(page.locator('#abxIndicationSources a[href*="nice.org.uk"]').first()).toBeAttached();
 const data=await page.evaluate(()=>window.DRX_ANTIBIOTIC_CHOICES.profiles.filter(p=>p.id.startsWith('cystitis-')));
 expect(data.map(p=>p.label).join(' ')).toContain('3 muaj–15 vjeç');
 const adult=data.find(p=>p.id==='cystitis-women-nonpregnant');
 expect(adult.label).toContain('Gra ≥16 vjeç');
 expect(adult.rows.map(r=>r.sourceSubstance)).toEqual(expect.arrayContaining(['Trimethoprim','Pivmecillinam']));
 expect(adult.rows.some(r=>r.substanceId==='ABX-15699217069b')).toBe(false);
 expect(JSON.stringify(adult)).toContain('eGFR ≥45');
 await expect(page.locator('.abx-choice-panel')).toHaveCount(0);
});

test('Local skin products remain accessible from the directory without a ranking',async({page})=>{
 await page.setViewportSize({width:320,height:880});await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxCatalogIndication').selectOption({label:'Impetigo'});
 await page.locator('#abxShowCatalog').click();
 await page.locator('[data-antibiotic-id="ABX-d7685aa3e0f9"] [data-detail]').click();
 const calc=page.locator('[data-calculator="ABX-d7685aa3e0f9"]');
 await expect(calc).toContainText('Në përgatitje');
 await expect(calc.locator('[data-calc-field="weight"],[data-calculate]')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [320,1440])test(`Amikacin has a compact reference card without an empty blocked calculator at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:880});await page.goto(url+'/antibiotiket.html');if(width===320)await page.locator('#abxFilterToggle').click();
 await page.locator('#abxCatalogSearch').fill('Amikacin');await page.locator('#abxCatalogIndication').selectOption({label:'Infeksione urinare'});await page.getByRole('button',{name:'Shiko detajet'}).click();
 const card=page.getByRole('region',{name:'Dozimi për Amikacin',exact:true});await expect(card).toBeVisible();await expect(card.locator('input, [data-calculate], .abx-calculator-status')).toHaveCount(0);
 expect((await card.boundingBox()).height).toBeLessThan(240);expect(await card.locator('.abx-dose-reference').getAttribute('open')).toBeNull();
 await card.locator('.abx-dose-reference > summary').click();await card.locator('[data-calc-field="productId"]').selectOption({index:1});await expect(card.locator('input, [data-calculate]')).toHaveCount(0);
 await card.getByText('Verifikimi',{exact:true}).click();await expect(card).toContainText('Llogaritja nuk është miratuar klinikisht');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('one antibiotic keeps source/product selections separate for different indications',async({page})=>{
 await page.goto(url+'/antibiotiket.html');await page.locator('#abxCatalogSearch').fill('Amoxicillin');const item=page.locator('[data-antibiotic-id="ABX-631701ffbd23"]');await item.locator('[data-detail]').click();
 await item.locator('[data-dose-condition]').selectOption({label:'Infeksion nga Helicobacter pylori'});await item.locator('.abx-dose-reference > summary').click();await item.locator('[data-calc-field="productId"]').selectOption({index:1});const chosen=await item.locator('[data-calc-field="productId"]').inputValue();
 await item.locator('[data-dose-condition]').selectOption({label:'Otit media akut'});await expect(item.locator('[data-calc-field="productId"]')).toHaveValue('');
 await item.locator('[data-dose-condition]').selectOption({label:'Infeksion nga Helicobacter pylori'});await expect(item.locator('[data-calc-field="productId"]')).toHaveValue(chosen);await expect(item.locator('[data-calc-result]')).toHaveCount(0);
});

test('Ceftazidime uses the selected product SmPC and requires renal review without leaking it to CEFIN',async({page})=>{
 await page.setViewportSize({width:390,height:880});await page.goto(url+'/antibiotiket.html');await page.locator('#abxFilterToggle').click();await page.locator('#abxCatalogSearch').fill('Ceftazidime');await page.locator('#abxCatalogIndication').selectOption({label:'Infeksione urinare të komplikuara'});await page.locator('[data-antibiotic-id="ABX-7f2058bb1770"]').getByRole('button',{name:'Shiko detajet'}).click();
 const calc=page.locator('[data-calculator="ABX-7f2058bb1770"]');await calc.locator('.abx-dose-reference > summary').click();await calc.locator('[data-calc-field="productId"]').selectOption('PRD-a6635e18e00533');await calc.locator('.abx-calculator-source summary').click();
 await expect(calc.locator('a[href*="cima.aemps.es/cima/dochtml/ft/83901/"]')).toBeVisible();await expect(calc.locator('.abx-calculator-source')).toContainText('1–2 g/dozë');await expect(calc.locator('input, [data-calculate]')).toHaveCount(0);
 await calc.getByText('Verifikimi',{exact:true}).click();await expect(calc).toContainText('funksionit renal');
 await calc.locator('[data-calc-field="productId"]').selectOption('PRD-3f67ae13e70a80');await expect(calc.locator('.abx-calculator-source')).toHaveCount(0);await expect(calc).toContainText('ende nuk ka skemë numerike');await expect(calc.locator('input, [data-calc-result]')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});


test('Smart search: keyboard suggestions and evidence-bound search domains',async({page})=>{
 await page.setViewportSize({width:1280,height:850});
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxFilterToggle').click();
 await expect(page.locator('#abxSmartScopes')).toBeVisible();
 const search=page.locator('#abxCatalogSearch');
 await search.fill('ceftri');
 await expect(page.locator('.abx-catalog-name mark.abx-smart-highlight').first()).toBeVisible();
 await expect(page.locator('#abxSmartSuggestions [data-abx-index]').first()).toBeVisible();
 await search.press('ArrowDown');
 await page.keyboard.press('Enter');
 await expect(search).toHaveValue('Ceftriaxone');
 await page.locator('[data-abx-scope-tab="substance"]').click();
 await expect(page.locator('[data-abx-scope-tab="substance"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.abx-catalog-name').first()).toContainText('Ceftriaxone');
 await page.locator('[data-abx-scope-tab="product"]').click();
 await search.fill('ALMACIN');
 await expect(page.locator('#abxCatalogCount')).toContainText('rezultate');
 await expect(page.locator('.abx-catalog-item')).toHaveCount(2);
 // The suggestion list stays in flow; it must not intercept the scope switch.
 const beforeScope=await page.locator('[data-abx-scope-tab="indication"]').boundingBox();
 const suggestion=await page.locator('#abxSmartSuggestions').boundingBox();
 if(suggestion){
  expect(suggestion.y+suggestion.height).toBeLessThanOrEqual(beforeScope.y+2);
 }
 await page.locator('[data-abx-scope-tab="indication"]').click();
 await expect(page.locator('#abxSmartSuggestions')).toBeHidden();
 await search.fill('Cistit');
 expect(await page.locator('.abx-catalog-item').count()).toBeGreaterThan(0);
 await page.locator('[data-abx-scope-tab="substance"]').click();
 await expect(page.locator('.abx-catalog-item')).toHaveCount(0);
 await page.locator('[data-remove-filter="scope"]').click();
 await expect(page.locator('.abx-catalog-item').first()).toBeVisible();
});
test('Search results keep active filter buttons attached at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxFilterToggle').click();
 await page.locator('[data-abx-scope-tab="indication"]').click();
 const chip=page.locator('#abxActiveFilterChips [data-remove-filter="scope"]');
 await expect(chip).toBeVisible();
 const original=await chip.elementHandle();
 await page.locator('#abxCatalogSearch').fill('Cistit');
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 expect(await original.evaluate(el=>el.isConnected)).toBe(true);
 await chip.click();
 await expect(page.locator('[data-abx-scope-tab="all"]')).toHaveAttribute('aria-pressed','true');
});
test('Smart mobile: scoped tabs, active filter removal and narrow-screen overflow',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxFilterToggle').click();
 const scope=page.locator('.abx-smart-scope-switch');
 await expect(scope).toBeVisible();
 await scope.locator('[data-abx-scope-tab="indication"]').click();
 await page.locator('#abxCatalogSearch').fill('Cistit');
 await expect(page.locator('#abxActiveFilterChips [data-remove-filter="scope"]')).toBeVisible();
 await page.locator('#abxActiveFilterChips [data-remove-filter="scope"]').click();
 await expect(page.locator('[data-abx-scope-tab="all"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('#abxSmartClear').click();
 await expect(page.locator('#abxCatalogSearch')).toHaveValue('');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});


test('Uiverse-inspired quick route filters preserve product-matched route and reset',async({page})=>{
 await page.setViewportSize({width:1280,height:840});
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxFilterToggle').click();
 const rail=page.locator('.abx-shortcuts');
 await expect(rail).toBeVisible();
 await expect(page.locator('.abx-shortcut-pills button').first()).toHaveAttribute('aria-pressed','true');
 const po=page.locator('button[data-shortcut-route="PO"]');
 await expect(po).toBeVisible();
 await po.click();
 await expect(page.locator('#abxCatalogRoute')).toHaveValue('PO');
 await expect(po).toHaveAttribute('aria-pressed','true');
 const count=await page.locator('.abx-catalog-item').count();
 expect(count).toBeGreaterThan(0);
 expect(count).toBeLessThan(135);
 await page.locator('button[data-shortcut-route=""]').click();
 await expect(page.locator('#abxCatalogRoute')).toHaveValue('');
 await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
});
test('Compact density is accessible, persistent and clinically neutral',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+'/antibiotiket.html');
 const button=page.locator('.abx-density-button');
 await expect(button).toBeVisible();
 await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
 const before=await page.locator('.abx-catalog-item').first().boundingBox();
 await button.click();
 await expect(page.locator('#antibioticsCatalog')).toHaveAttribute('data-density','compact');
 await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
 const after=await page.locator('.abx-catalog-item').first().boundingBox();
 expect(after.height).toBeLessThan(before.height);
 await page.reload();
 await expect(page.locator('#antibioticsCatalog')).toHaveAttribute('data-density','compact');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('Search scopes and quick routes support keyboard navigation',async({page})=>{
 await page.setViewportSize({width:320,height:800});
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxFilterToggle').click();
 const all=page.locator('[data-abx-scope-tab="all"]');
 await all.focus();
 await all.press('ArrowRight');
 await expect(page.locator('[data-abx-scope-tab="substance"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('button[data-shortcut-route=""]').focus();
 await page.keyboard.press('ArrowRight');
 await expect(page.locator('button[data-shortcut-route="PO"]')).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});


test('Long list offers an accessible return to search without hiding clinical content',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:820});
 await page.goto(url+'/antibiotiket.html');
 const back=page.locator('.abx-back-to-search');
 await expect(back).toBeHidden();
 await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await expect(back).toBeVisible();
 const rect=await back.boundingBox();
 expect(rect.width).toBeLessThan(210);
 expect(rect.x+rect.width).toBeLessThanOrEqual(390);
 await back.click();
 await expect.poll(()=>page.evaluate(()=>Math.abs(document.querySelector('#abxCatalogSearch').getBoundingClientRect().top)<innerHeight)).toBe(true);
 await expect(page.locator('#abxCatalogSearch')).toBeVisible();
 await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
});
test('Desktop search shortcut hint matches the current platform',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto(url+'/antibiotiket.html');
 const key=await page.locator('.abx-smart-shortcut').innerText();
 const platform=await page.evaluate(()=>navigator.platform||'');
 expect(key).toBe(/Mac|iPhone|iPad/.test(platform)?'⌘ K':'Ctrl K');
});


test('V8 focused search hides example chips while typing and restores them when cleared',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+'/antibiotiket.html');
 const quick=page.locator('#abxSmartQuick');
 const search=page.locator('#abxCatalogSearch');
 await expect(quick).toBeVisible();
 await search.fill('amoxicillin');
 await expect(quick).toBeHidden();
 await expect(page.locator('.abx-catalog-item').first()).toBeVisible();
 await page.locator('#abxSmartClear').click();
 await expect(search).toHaveValue('');
 await expect(quick).toBeVisible();
 const target=page.locator('.abx-catalog-item-check').first();
 const touch=await target.boundingBox();
 expect(touch.width).toBeGreaterThanOrEqual(44);
 expect(touch.height).toBeGreaterThanOrEqual(44);
 await expect(page.locator('.abx-catalog-item')).toHaveCount(135);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [320,390,1440])test('Allergies screen the catalog, saved items, search and the guideline at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:880});await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await ui('CatalogSearch').fill('ALMACIN');
 await page.locator('.abx-catalog-item-check input').first().check();
 await ui('SmartClear').click();await ui('AllergyToggle').click();
 await ui('AllergySearch').fill('almacin');
 const pen=page.locator('[data-abx-allergy][value=penicillin]');
 await pen.check();await ui('AllergyDone').click();
 await expect(ui('CatalogCount')).toContainText('105 nga 135');
 await expect(ui('Exclusions')).toContainText('30 nga 135');
 await expect(ui('CatalogSelectedCount')).toHaveText('0');
 await expect(ui('SmartQuick')).toBeHidden();
 await ui('CatalogOnlySelected').check();await expect(page.locator('.abx-catalog-item')).toHaveCount(0);
 await ui('CatalogOnlySelected').uncheck();
 await ui('CatalogSearch').fill('ALMACIN');await expect(ui('SmartSuggestions')).toBeHidden();
 await expect(page.locator('.abx-catalog-item')).toHaveCount(0);
 await page.locator('[data-reset]').click();
 await expect(pen).toBeChecked();await expect(ui('CatalogCount')).toContainText('105 nga 135');
 await ui('ChooseInfection').getByRole('button',{name:'Sinusit'}).click();
 await ui('CatalogPopulation').selectOption({label:'Të rritur'});
 await ui('Pregnancy').selectOption('nonpregnant');
 await expect(ui('CatalogDirectory')).toBeHidden();
 await ui('SubstanceTrigger').click();
 await ui('OnlyLinked').click();
 await expect(ui('SubstanceList')).toContainText('Doxycycline');
 await expect(ui('SubstanceList')).toContainText('Clarithromycin');
 await expect(ui('SubstanceList')).not.toContainText('Erythromycin');
 await page.keyboard.press('Escape');
 await ui('Pregnancy').selectOption('pregnancy');
 await ui('SubstanceTrigger').click();
 await ui('OnlyLinked').click();
 await expect(ui('SubstanceList')).not.toContainText('Doxycycline');
 await expect(ui('SubstanceList')).toContainText('Erythromycin');
 await page.keyboard.press('Escape');
 await ui('AllergyToggle').click();await page.locator('[data-abx-allergy][value=macrolide]').check();
 await ui('AllergyDone').click();await expect(ui('OnlyLinked')).toBeHidden();
 await ui('ShowCatalog').click();await expect(ui('CatalogDirectory')).toBeVisible();
 await expect(page.locator('.abx-catalog-name').filter({hasText:/amoxicillin|clarithromycin/i})).toHaveCount(0);
 await ui('NewPatient').click();
 await expect(ui('CatalogCount')).toContainText('135 nga 135');
 await expect(ui('CatalogSelectedCount')).toHaveText('1');await expect(pen).not.toBeChecked();
 await expect(ui('Pregnancy')).toHaveValue('');await expect(ui('AllergySummary')).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [320,390,1440])test('Indication dose rows keep age, source and allergy boundaries at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:880});await page.goto(url+'/antibiotiket.html');
 const indication=page.locator('#abxCatalogIndication'),population=page.locator('#abxCatalogPopulation');
 const clari=page.locator('[data-antibiotic-id="ABX-a92902b63e9f"]');
 await indication.selectOption('COND-e3d467e6cec5');
 await page.locator('#abxShowCatalog').click();
 await expect(clari.locator('.abx-dose-confirm')).toBeVisible();
 await expect(clari.locator('.abx-dose-line')).not.toBeVisible();
 await clari.locator('.abx-dose-confirm summary').click();
 await expect(clari.locator('.abx-dose-line')).toContainText('500 mg 2 herë/ditë 7 ditë');
 await expect(clari.locator('.abx-dose-cite a')).toHaveAttribute('href',/ng19\/chapter/i);
 await expect(clari.locator('.is-pediatric')).toContainText('këshillë specialistike');
 await expect(page.locator('.is-pediatric .abx-dose-line')).toHaveCount(0);
 await expect(page.locator('#abxCatalogRows .abx-dose-line')).toHaveCount(3);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await population.selectOption({label:'Fëmijë / adoleshentë'});
 await expect(page.locator('#abxChildHint')).toContainText('Nën 18 vjeç');
 await expect(page.locator('.abx-dose-line')).toHaveCount(0);
 await population.selectOption('');
 await indication.selectOption({label:'Sinusit akut bakterial'});
 await page.locator('#abxShowCatalog').click();
 await expect(clari.locator('.abx-age-column')).toHaveCount(2);
 await clari.locator('.abx-age-bands summary').click();
 await expect(clari.locator('.abx-age-bands')).toContainText('7,5 mg/kg për dozë');
 await expect(clari.locator('.abx-age-bands')).not.toContainText('7 ditë');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('#abxAllergyToggle').click();await page.locator('[data-abx-allergy][value=macrolide]').check();
 await page.locator('#abxAllergyDone').click();await population.selectOption({label:'Të rritur'});
 await expect(clari).toHaveCount(0);await expect(page.locator('#abxChoicePanel')).toHaveCount(0);
 await page.locator('#abxNewPatient').click();
 await page.locator('#abxCatalogSearch').fill('Clarithromycin');
 await clari.locator('[data-inline-condition]').selectOption('COND-e3d467e6cec5');
 await clari.locator('.abx-dose-confirm summary').click();
 await expect(clari.locator('.abx-dose-line')).toContainText('7 ditë');
 await clari.locator('[data-inline-condition]').selectOption({label:'Sinusit akut bakterial'});
 await expect(clari.locator('.abx-dose-line').first()).toContainText('5 ditë');
 await expect(clari.locator('.abx-dose-grid')).not.toContainText('këmbës diabetike');
 await expect(indication).toHaveValue('');
});

test('Patient context survives clearing allergies and keeps the pregnancy restrictions at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:880});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await ui('CatalogIndication').selectOption({label:'Sinusit akut bakterial'});
 await ui('CatalogPopulation').selectOption({label:'Të rritur'});
 await ui('Pregnancy').selectOption('pregnancy');
 await ui('AllergyToggle').click();
 await page.locator('[data-abx-allergy][value=penicillin]').check();
 await ui('AllergyClear').click();
 await ui('AllergyDone').click();
 await expect(ui('Pregnancy')).toHaveValue('pregnancy');
 await ui('SubstanceTrigger').click();
 await ui('OnlyLinked').click();
 await expect(ui('SubstanceList')).not.toContainText('Doxycycline');
 await expect(ui('SubstanceList')).toContainText('Erythromycin');
 await page.keyboard.press('Escape');
 await ui('NewPatient').click();
 await expect(ui('Pregnancy')).toHaveValue('');
 await page.locator('.abx-catalog-reference-note summary').click();
 await expect(page.locator('.abx-catalog-reference-note details p')).toContainText('27 kanë paqartësi');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('Ambiguous products keep their source and blocked archive rows do not expose numerical doses',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 const search=page.locator('#abxCatalogSearch');
 await search.fill('PANKLAV');
 const item=page.locator('[data-antibiotic-id="ABX-44714d68344a"]');
 await item.locator('[data-detail]').click();
 await expect(item.locator('.abx-catalog-product')).toHaveCount(1);
 await expect(item.locator('.abx-product-issue')).toContainText('shifra');
 await expect(item.locator('.abx-dose-line')).toHaveCount(0);
 await search.fill('Cefpodoxime');
 await page.locator('#abxCatalogIndication').selectOption('COND-0962f25b7d34');
 await page.locator('.abx-catalog-item [data-detail]').first().click();
 const blocked=page.locator('.abx-catalog-regimen').filter({hasText:'M090'});
 await expect(blocked).toContainText('Bllokuar');
 await expect(blocked.locator('.abx-dose-facts')).toHaveCount(0);
 await expect(blocked.locator('a')).toHaveAttribute('href',/^https:\/\//);
});

for(const width of [320,1440])test('Pregnancy context follows the patient group without duplicate banners at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:844});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 const status=ui('Pregnancy'),population=ui('CatalogPopulation');
 await expect(status).toBeHidden();
 await expect(status).toBeDisabled();
 await page.locator('[data-population="Të rritur"]').click();
 await status.selectOption('pregnancy');
 await expect(ui('AllergySummary')).toBeHidden();
 await ui('CatalogIndication').selectOption({label:'Cistit akut'});
 await expect(ui('ShowCatalog')).toContainText('pa vlerësim për shtatzëninë');
 await ui('AllergyToggle').click();
 const allergy=page.locator('[data-abx-allergy][value=penicillin]');
 await allergy.check();
 await ui('AllergyDone').click();
 await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
 await expect(allergy).toBeChecked();
 await expect(status).toBeHidden();
 await expect(status).toHaveValue('');
 await expect(ui('ShowCatalog')).not.toContainText('shtatzëninë');
 await expect(ui('ChoicePanel')).toHaveCount(0);
 await ui('ChildAge').fill('3');
 await ui('ChildWeight').fill('12,5');
 await expect(status).toBeHidden();
 await expect(ui('MoreContext')).toHaveText('Konfirmo statusin');
 await expect(ui('ChoicePanel').locator('.abx-dose-line')).toHaveCount(0);
 await ui('MoreContext').click();
 await expect(status).toBeVisible();
 await expect(status).toHaveValue('');
 await status.selectOption('nonpregnant');
 await expect(ui('ShowCatalog')).not.toContainText('shtatzëninë');
 await population.selectOption('');
 await expect(status).toBeHidden();
 await expect(status).toHaveValue('');
 await expect(allergy).toBeChecked();
 await ui('NewPatient').click();
 await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
 await ui('ChildAge').fill('15');
 await ui('ChildWeight').fill('50');
 await expect(status).toBeVisible();
 await status.selectOption('pregnancy');
 await ui('ChildWeight').fill('');
 await expect(status).toBeHidden();
 await ui('ChildWeight').fill('51');
 await expect(status).toHaveValue('pregnancy');
 await population.selectOption('Të porsalindur');
 await expect(status).toBeHidden();
 await expect(status).toHaveValue('');
 await population.selectOption('Të rritur');
 await expect(status).toBeVisible();
 await expect(status).toHaveValue('');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

async function chooseProduct(page,label,override){
 const combo='Amoxicillin + Clavulanic acid';
 const [substance,form,strength]={
  'DOVICIN':['Doxycycline','Kapsulë','100 mg'],
  'Bivoxa':['Moxifloxacin','Pika okulare','0.5%'],
  'Erytre®':['Erythromycin','Kapsulë','500 mg'],
  'ERYTHROMYCIN 500':['Erythromycin','Tabletë','500 mg'],
  'OSPEN 1.5 - Filmtabletten':['Phenoxymethylpenicillin','Tabletë','1500000 IU'],
  'OSPEN 1.0 - Filmtabletten':['Phenoxymethylpenicillin','Tabletë','1000000 IU'],
  'Anaerobex':['Metronidazole','Tabletë','500 mg'],
  'ALMACIN ®':['Amoxicillin','Suspension oral','250 mg/5 ml'],
  'Amoxi-Denk':['Amoxicillin','Tabletë','500 mg'],
  'CLAREM 500':['Clarithromycin','Tabletë','500 mg'],
  'Ceftriaxon Lagap':['Ceftriaxone','Pluhur për infuzion','2000 mg'],
  'DUOCLAV':[combo,'Tabletë','500 mg+125 mg'],
  'AMOKLAVIN BID':[combo,'Tabletë','1000 mg'],
  'Betamox':[combo,'Suspension oral','(250 mg+62.5 mg)/5 ml'],
  'Betamox Plus 400':[combo,'Suspension oral','(400 mg+57 mg)/5 ml']
 }[label];
 const picker=page.locator('#abxSubstancePicker');
 await page.locator('#abxSubstanceTrigger').click();
 await picker.locator('input').fill(label);
 await picker.getByText(substance,{exact:true}).click();
 await picker.getByText(form,{exact:true}).click();
 await picker.getByText(override||strength,{exact:true}).click();
 await picker.getByText(label,{exact:true}).click();
 await expect(picker).toBeHidden();
}

for(const width of [320,1440])test('Exact concentration and package selection survive only matching filters at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:800});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 const search=ui('CatalogSearch'),picker=ui('SubstancePicker');
 await search.fill('Amoxicillin 1g');
 await expect(page.locator('.abx-catalog-name').filter({hasText:/^Ampicillin$/i})).toHaveCount(0);
 await search.fill('Amoksicilin 0,125 g/5 ml');
 await expect(page.locator('.abx-catalog-name')).toHaveText(['Amoxicillin']);
 await ui('SubstanceTrigger').click();
 await picker.locator('input').fill('125mg/5ml');
 const click=value=>picker.getByText(value,{exact:true}).click();
 await click('Amoxicillin');
 await expect(picker.locator('.abx-sub-form')).toHaveCount(2);
 await click('Suspension oral');
 await expect(picker.locator('.abx-sub-strength')).toHaveCount(1);
 await click('125 mg/5 ml');
 await click('Moxtid®');
 await expect(ui('ProductPack')).toHaveValue('PRD-88821a469697fb');
 await search.fill('Moxtid 125mg/5ml');
 await expect(ui('ProductPack')).toHaveValue('PRD-88821a469697fb');
 await search.fill('Moxtid 250mg/5ml');
 await expect(ui('ProductBrand')).toHaveValue('');
 await expect(ui('ProductPack')).toHaveValue('');
 await expect(ui('PickedResult')).toBeHidden();
 await ui('SubstanceTrigger').click();
 await click('Amoxicillin');
 await click('Suspension oral');
 await click('250 mg/5 ml');
 await click('Moxtid®');
 await expect(ui('ProductPack')).toBeVisible();
 await expect(ui('ProductPack')).toHaveValue('');
 await ui('ProductPack').selectOption({index:1});
 await expect(ui('ProductPack')).toHaveValue(/^PRD-/);
 await ui('AllergyToggle').click();
 await page.locator('[data-abx-allergy][value=penicillin]').check();
 await expect(ui('ProductPack')).toHaveValue('');
 await expect(ui('SubstanceTrigger')).toBeDisabled();
 await expect(page.locator('.abx-catalog-item')).toHaveCount(0);
 await ui('NewPatient').click();
 await expect(search).toHaveValue('');
 await expect(ui('ProductBrand')).toHaveValue('');
 await expect(ui('SubstanceTrigger')).toBeEnabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [320,1440])test('equivalent strengths open the original registration from one row at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:800});
 const ui=id=>page.locator('#abx'+id);
 const picker=ui('SubstancePicker');
 const click=label=>picker.getByText(label,{exact:true}).click();
 for(const [name,form,names,heading,count,brand,raw,id] of [
  ['Fosfomycin','Granula',['3 g'],'3 g',3,'Rebetyn','3.g','PRD-f35c822208f08d'],
  ['Amoxicillin + Clavulanic acid','Tabletë',['500 mg+125 mg','875 mg+125 mg','1000 mg'],'875 mg+125 mg',15,'MONDEX','875 mg / 125 mg','PRD-f67abd532222a1'],
  ['Betamethasone + Gentamicin','Krem',['(0.5 mg+1 mg)/1 g','(1 mg+1 mg)/1 g'],'(1 mg+1 mg)/1 g',4,'Sterozinil','0.1%+0.1%','PRD-a18e69ecaf6695']
 ]){
  await page.goto(url+'/antibiotiket.html');
  await ui('SubstanceTrigger').click();
  await click(name);
  await click(form);
  const buttons=picker.locator('.abx-sub-strength');
  await expect(buttons.locator('strong')).toHaveText(names);
  const row=buttons.filter({has:page.getByText(heading,{exact:true})});
  await expect(row.locator('.abx-sub-total')).toHaveText(count+' produkte');
  await row.click();
  await expect(picker.locator('.abx-sub-option')).toHaveCount(count);
  expect(await ui('SubstanceList').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await click(brand);
  await expect(ui('ProductStrength')).toHaveValue(raw);
  await expect(ui('ProductStrength').locator('option:checked')).toHaveText(heading);
  await expect(ui('ProductPack')).toHaveValue(id);
 }
});

test('Mayo alternatives stay discrete and daily amounts have a daily label',async({page})=>{
 for(const [drug,indication,id,expected] of [
  ['Clarithromycin','Infeksion nga Helicobacter pylori','M125','10 ose 14 ditë'],
  ['Sulfamethoxazole + Trimethoprim','Pneumoni nga Pneumocystis jirovecii','M140','15–20 mg TMP/kg/ditë']
 ]){
  await page.goto(url+'/antibiotiket.html');
  await page.locator('#abxCatalogSearch').fill(drug);
  const item=page.locator('.abx-catalog-item').filter({has:page.locator('.abx-catalog-name',{hasText:drug})}).first();
  await item.getByRole('button',{name:'Shiko detajet'}).click();
  if(await item.locator('[data-dose-condition]').count())await item.locator('[data-dose-condition]').selectOption({label:indication});
  const facts=item.locator('.abx-catalog-regimen').filter({hasText:id}).locator('.abx-dose-facts');
  await expect(facts).toContainText(expected);
  if(id==='M140')await expect(facts).toContainText('Doza totale në 24 orë');
 }
});

for(const width of [320,1440])test('Amoxicillin 1 g and 1000 mg share one expandable tablet row at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:800});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 const picker=ui('SubstancePicker'),search=picker.locator('input');
 const click=label=>picker.getByText(label,{exact:true}).click();
 const strengths=picker.locator('.abx-sub-strength');
 for(const [query,brand,raw] of [['','AMOSOL','1 g'],['amoxicillin 1gr','AMOX','1000 mg']]){
  await ui('SubstanceTrigger').click();
  if(query)await search.fill(query);
  await click('Amoxicillin');
  await click('Tabletë');
  await expect(strengths).toHaveCount(query?1:2);
  if(!query)await expect(strengths.first()).toContainText('500 mg');
  const row=strengths.filter({hasText:'1000 mg (1 g)'});
  await expect(row.locator('.abx-sub-total')).toHaveText('12 produkte');
  await row.click();
  await expect(picker.locator('.abx-sub-option')).toHaveCount(12);
  await expect(picker.getByText('AMOSOL',{exact:true})).toBeVisible();
  await expect(picker.getByText('AMOX',{exact:true})).toBeVisible();
  expect(await ui('SubstanceList').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await click(brand);
  await expect(ui('ProductForm')).toHaveValue('Tabletë');
  await expect(ui('ProductStrength')).toHaveValue(raw);
  await expect(ui('ProductPack')).toHaveValue(/^PRD-/);
 }
});

for(const width of [320,1440])test('Substance picker opens only matching AKPPM sublists at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:736});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 const picker=ui('SubstancePicker'),trigger=ui('SubstanceTrigger'),search=picker.locator('input');
 const parents=picker.locator('.abx-sub-parent'),children=picker.locator('.abx-sub-option');
 const named=text=>picker.getByText(text,{exact:true});
 await trigger.click();
 await expect(picker).toBeVisible();
 await expect(ui('ProductBrand')).toBeHidden();
 await expect(named('Ciprofloxacin')).toHaveCount(1);
 await expect(named('Amoxicillin')).toBeVisible();
 await expect(named('Amoxicillin + Clavulanic acid')).toBeVisible();
 await expect(children).toHaveCount(0);
 await search.fill('xyz-unknown');
 await picker.getByRole('button',{name:'Pastro kërkimin'}).click();
 await expect(search).toBeFocused();
 await search.press('Escape');
 await expect(trigger).toBeFocused();
 await ui('CatalogIndication').selectOption({label:'Impetigo'});
 await expect(trigger).toBeDisabled();
 await page.locator('[data-population="Të rritur"]').click();
  await trigger.click();
 await expect(named('Amoxicillin')).toHaveCount(0);
 await expect(children).toHaveCount(0);
 const forms=picker.locator('.abx-sub-form'),strengths=picker.locator('.abx-sub-strength');
 await parents.filter({hasText:'Clarithromycin'}).locator('.abx-sub-chevron').click();
 await expect(named('Forma')).toBeVisible();
 await expect(named('Tabletë')).toBeVisible();
 await expect(strengths).toHaveCount(0);
 await expect(children).toHaveCount(0);
 await named('Tabletë').click();
 await expect(named('Fortësia')).toBeVisible();
 await expect(named('500 mg')).toHaveCount(1);
 await expect(children).toHaveCount(0);
 await named('250 mg').click();
 await expect(named('Produkti')).toBeVisible();
 await expect(named('CLAREM 250')).toBeVisible();
 await expect(named('CLAREM 500')).toHaveCount(0);
 await expect(children.filter({hasText:'CLAREM 250'})).toContainText('Tabletë · 250 mg');
 await named('500 mg').click();
 await expect(named('CLAREM 250')).toHaveCount(0);
 await expect(named('CLAREM 500')).toBeVisible();
 await expect(named('ERYTHROMYCIN 500')).toHaveCount(0);
 await named('Erythromycin').click();
 await expect(children).toHaveCount(0);
 await expect(strengths).toHaveCount(0);
 await named('Tabletë').click();
 await named('500 mg').click();
 await expect(named('ERYTHROMYCIN 500')).toBeVisible();
 await named('Erythromycin').click();
 await expect(forms).toHaveCount(0);
 await expect(children).toHaveCount(0);
 await search.fill('dEkLaRiT');
 await expect(parents).toHaveCount(1);
 await expect(parents).toContainText('Clarithromycin');
 await expect(children).toHaveCount(0);
 await search.press('ArrowDown');
 for(const layer of [forms,strengths,children]){
  await page.keyboard.press('ArrowRight');
  await expect(layer).toHaveCount(1);
  await page.keyboard.press('ArrowDown');
  await expect(layer).toBeFocused();
 }
 await page.keyboard.press('ArrowLeft');
 await expect(strengths).toBeFocused();
 await expect(children).toHaveCount(0);
 await page.keyboard.press('Enter');
 expect(await ui('SubstanceList').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 await named('DEKLARIT').click();
 await expect(picker).toBeHidden();
 await expect(trigger).toHaveText('Clarithromycin · DEKLARIT');
 await expect(ui('ProductStrength').locator('option:checked')).toHaveText('500 mg');
 await expect(ui('ProductForm')).toHaveValue('Tabletë');
 await trigger.click();
 await expect(search).toHaveValue('');
 await expect(children).toHaveCount(0);
 await named('Clarithromycin').click();
 await named('Tabletë').click();
 await named('500 mg').click();
 await expect(picker.locator('[aria-current=true]')).toContainText('DEKLARIT');
 await named('250 mg').click();
 await expect(named('CLAREM 250')).toBeVisible();
 await picker.getByRole('button',{name:'Mbyll'}).click();
 await expect(trigger).toHaveText('Clarithromycin · DEKLARIT');
 await expect(ui('ProductStrength').locator('option:checked')).toHaveText('500 mg');
 await ui('ClearProduct').click();
 await expect(trigger).toHaveText('Zgjidh substancën aktive');
 await expect(ui('CatalogIndication').locator('option:checked')).toHaveText('Impetigo');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [320,1440])test('Pediatric age and kg narrow the selected AKPPM presentation at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 const choose=label=>chooseProduct(page,label);
 const pediatric=page.locator('[data-population="Fëmijë / adoleshentë"]');
 await pediatric.click();
 await expect(ui('ChildWeight')).toHaveAttribute('required','');
 await expect(ui('ChildAge')).toHaveAttribute('required','');
 await ui('CatalogIndication').selectOption({label:'Otit media akut'});
 await expect(ui('SubstanceTrigger')).toBeDisabled();
 await ui('ChildWeight').fill('12,5');
 await expect(ui('AgeGuide')).toBeVisible();
 await expect(ui('ChildAge')).toHaveValue('');
 await expect(ui('SubstanceTrigger')).toBeDisabled();
 await expect(page.locator('.abx-dose-line')).toHaveCount(0);
 await ui('ChildAge').fill('3');
 await choose('Betamox');
 await expect(ui('ProductForm')).toHaveValue('Suspension oral');
 await expect(ui('ProductStrength')).toHaveValue('(250 mg+62.5 mg)/5 ml');
 await expect(ui('PickedResult')).toContainText('6–11 vjeç');
 await expect(ui('PickedResult').locator('.abx-dose-line')).toHaveCount(0);
 await ui('ChildWeight').fill('22');
 await ui('ChildAge').fill('7');
 await expect(ui('ProductBrand')).toHaveValue('');
 await choose('Betamox');
 await expect(ui('PickedResult').locator('.abx-dose-line')).toContainText('250/62,5');
 await expect(ui('ProductBrand').locator('optgroup').first()).toContainText('Betamox');
 await expect(ui('PickedResult').locator('.abx-dose-cite a')).toHaveAttribute('href',/ng91/i);
 await expect(ui('PickedResult').locator('[data-calculate]')).toHaveCount(0);
 await expect(ui('ChoicePanel')).toHaveCount(0);
 await choose('Betamox Plus 400');
 await expect(ui('PickedResult').locator('.abx-dose-line')).toHaveCount(0);
 await expect(ui('ChildAge')).toHaveValue('7');
 await choose('ALMACIN ®');
 await expect(ui('ProductForm')).toHaveValue('Suspension oral');
 await expect(ui('ProductStrength')).toHaveValue('250 mg/5 ml');
 await expect(ui('PickedResult').locator('.abx-age')).toHaveText('5–17 vjeç');
 await ui('AgeUnit').selectOption('months');
 await expect(ui('ChildAge')).toHaveValue('');
 await expect(ui('PickedResult')).toBeHidden();
 await ui('ChildWeight').fill('8,75');
 await ui('ChildAge').fill('10');
 await choose('ALMACIN ®');
 await expect(ui('PickedResult').locator('.abx-age')).toHaveText('1–11 muaj');
 await ui('ChildWeight').fill('8..5');
 await expect(ui('PickedResult')).toBeHidden();
 await ui('ChildWeight').fill('8,75');
 await pediatric.click();
 await expect(ui('ChildWeight')).toHaveValue('8,75');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,location.href]))).not.toContain('8,75');
 await ui('NewPatient').click();
 for(const id of ['ProductBrand','ProductForm','ProductStrength','ChildWeight','ChildAge','CatalogPopulation','CatalogIndication'])await expect(ui(id)).toHaveValue('');
 await expect(ui('ChildFields')).toBeHidden();
 await expect(ui('PickedResult')).toBeEmpty();
});

test('Adult product selection preserves indication choices and removes an excluded product without substitution',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Të rritur"]').click();
 await expect(ui('ChildFields')).toBeHidden();
 const count=await ui('CatalogIndication').locator('option').count();
 await chooseProduct(page,'CLAREM 500');
 expect(await ui('CatalogIndication').locator('option').count()).toBe(count);
 await ui('CatalogIndication').selectOption({label:'Sinusit akut bakterial'});
 await expect(ui('ProductBrand')).toHaveValue('');
 await chooseProduct(page,'CLAREM 500');
 await expect(ui('ProductStrength')).toHaveValue('500 mg');
 await expect(ui('PickedResult').locator('[data-confirm-status]')).toBeVisible();
 await ui('Pregnancy').selectOption('nonpregnant');
 await expect(ui('PickedResult').locator('.abx-dose-line')).toContainText('500 mg');
 await expect(ui('PickedResult').locator('.is-pediatric')).toHaveCount(0);
 await ui('AllergyToggle').click();
 await page.locator('[data-abx-allergy][value=macrolide]').check();
 await ui('AllergyDone').click();
 await expect(ui('ProductBrand')).toHaveValue('');
 await expect(ui('ProductBrand')).not.toContainText('CLAREM 500');
 await ui('SubstanceTrigger').click();
 await expect(ui('SubstanceList')).not.toContainText('Clarithromycin');
 await ui('SubstancePicker').locator('input').fill('CLAREM');
 await expect(ui('SubstanceList')).toContainText('Nuk u gjet');
 await page.keyboard.press('Escape');
 await expect(ui('PickedResult')).toBeEmpty();
 await expect(ui('ProductNote')).toContainText('Produkti u hoq');
 await ui('NewPatient').click();
 await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
 await ui('CatalogIndication').selectOption({label:'Otit media akut'});
 await ui('ChildWeight').fill('24');
 await ui('ChildAge').fill('7');
 await chooseProduct(page,'Amoxi-Denk');
 await expect(ui('ProductForm')).toHaveValue('Tabletë');
 await expect(ui('ProductStrength')).toHaveValue('500 mg');
 await chooseProduct(page,'Amoxi-Denk','1000 mg');
 await expect(ui('ProductStrength')).toHaveValue('1000 mg');
 await chooseProduct(page,'Ceftriaxon Lagap');
 await expect(ui('ProductForm')).toHaveValue('Pluhur për infuzion');
 await expect(ui('ProductStrength')).toHaveValue('2000 mg');
 await expect(ui('ProductPack')).toBeVisible();
 await expect(ui('ProductPack')).toHaveValue('');
 await ui('ProductPack').selectOption({index:1});
 await expect(ui('ProductPack')).toHaveValue(/^PRD-/);
 await page.reload();
 await expect(ui('CatalogPopulation')).toHaveValue('');
 await expect(ui('ProductBrand')).toHaveValue('');
});

for(const width of [320,1440])test('Cellulitis selection explains the missing component strengths and preserves patient context at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:880});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await expect(ui('FilterPanel')).toBeHidden();
 await expect(ui('FilterToggle')).toHaveAttribute('aria-expanded','false');
 await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
 await ui('ChildWeight').fill('12');
 await ui('ChildAge').fill('3');
 await ui('CatalogSearch').fill('celulit');
 await ui('SmartSuggestions').getByRole('option',{name:/Celulit bakterial/}).click();
 await expect(ui('CatalogIndication').locator('option:checked')).toHaveText('Celulit bakterial');
 await expect(ui('CatalogSearch')).toHaveValue('');
 await ui('CatalogSearch').fill('AMOKLAVIN BID');
 await ui('SmartSuggestions').getByText('AMOKLAVIN BID',{exact:true}).click();
 await expect(ui('ProductForm')).toHaveValue('Tabletë');
 await ui('ProductStrength').selectOption('1000 mg');
 await expect(ui('PickedResult')).toContainText('fortësinë totale');
 await expect(ui('PickedResult').locator('a')).toHaveAttribute('href',/ng141\/chapter/i);
 await expect(ui('PickedResult').locator('.abx-dose-line')).toHaveCount(0);
 await expect(ui('ActiveFilterChips')).toBeHidden();
 await expect(ui('SmartQuick')).toBeHidden();
 const person=await page.locator('.abx-person').boundingBox();
 const product=await ui('ProductPicker').boundingBox();
 if(width>1000)expect(person.y).toBeCloseTo(product.y,0);
 else expect(product.y).toBeGreaterThanOrEqual(person.y+person.height-1);
 await ui('FilterToggle').click();
 await expect(ui('FilterPanel')).toBeVisible();
 await ui('CatalogRoute').selectOption('PO');
 await ui('CatalogRoute').press('Escape');
 await expect(ui('FilterToggle')).toBeFocused();
 await expect(ui('FilterPanel')).toBeHidden();
 await expect(ui('ActiveFilterChips').locator('[data-remove-filter=route]')).toBeVisible();
 await ui('FilterToggle').click();
 await ui('CatalogReset').click();
 await expect(ui('CatalogRoute')).toHaveValue('');
 await expect(ui('ChildWeight')).toHaveValue('12');
 await expect(ui('ProductStrength')).toHaveValue('1000 mg');
 await ui('MoreContext').click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await ui('ReferenceOptions').locator('summary').click();
 await expect(ui('ReferenceOptions')).toContainText('flukloksacilina');
 await expect(ui('ProductBrand').locator('option:checked')).toHaveText('AMOKLAVIN BID');
 const choose=ui('ReferenceOptions').locator('[data-pick-reference]').filter({hasText:'KLAMER'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const exact=await choose.getAttribute('data-pick-reference');
 await choose.click();
 await expect(ui('ProductPack')).toHaveValue(exact);
 await expect(ui('ProductBrand').locator('option:checked')).toHaveText('KLAMER');
 await expect(ui('ProductForm')).toHaveValue('Suspension oral');
 await expect(ui('ProductStrength')).toHaveValue('250 mg/5 ml');
 await expect(ui('ChildAge')).toHaveValue('3');
 await expect(ui('PickedResult').locator('.abx-dose-line')).toHaveCount(1);
 await expect(ui('PickedResult')).toContainText('12–19 kg');
 await ui('ChildWeight').fill('');
 await expect(ui('PickedResult')).toBeEmpty();
});

test('No excluded ingredients or stale references are offered after a change of allergy',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
 await ui('ChildWeight').fill('12');
 await ui('ChildAge').fill('3');
 await ui('CatalogIndication').selectOption({label:'Celulit bakterial'});
 await chooseProduct(page,'AMOKLAVIN BID');
 await expect(ui('ProductStrength')).toHaveValue('1000 mg');
 await ui('MoreContext').click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await ui('ReferenceOptions').locator('summary').click();
 await expect(ui('ReferenceOptions')).toContainText('KLAMER');
 await ui('AllergyToggle').click();
 await page.locator('[data-abx-allergy][value=macrolide]').check();
 await ui('AllergyDone').click();
 await expect(ui('ReferenceOptions')).toHaveCount(0);
 await expect(ui('ProductBrand')).not.toContainText('KLAMER');
 await expect(ui('PickedResult')).not.toContainText('KLAMER');
 await ui('PickedResult').locator('[data-back-indication]').click();
 await expect(ui('CatalogIndication').locator('option:checked')).toHaveText('Celulit bakterial');
 await expect(ui('ChildWeight')).toHaveValue('12');
 await expect(ui('ChoicePanel')).toHaveCount(0);
});

test('one selected indication does not expand to sibling diagnoses from a shared reference',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxCatalogIndication').selectOption({label:'Bakteremi'});
 await page.locator('#abxCatalogSearch').fill('Amikacin');
 const item=page.locator('.abx-catalog-item').filter({has:page.locator('.abx-catalog-name',{hasText:'Amikacin'})}).first();
 await item.getByRole('button',{name:'Shiko detajet'}).click();
 await expect(item.locator('.abx-indication > strong')).toHaveText(['Bakteremi']);
 await expect(item.locator('[data-dose-condition]')).toHaveCount(0);
});

test('a product-specific discrepancy stays visible without a borrowed dose at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:800});
 const ui=id=>page.locator('#abx'+id);
 for(const [substance,indication,strength,brand,authority] of [
  ['Cefpodoxime','Faringjit','40 mg/5 ml','TRIDOX','alims.gov.rs'],
  ['Nitrofurantoin','Infeksione urinare','25 mg/5 ml','PiYELOSEPTYL','biofarma.com.tr']
 ]){
  await page.goto(url+'/antibiotiket.html');
  await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
  await ui('ChildWeight').fill('20');
  await ui('ChildAge').fill('6');
  await ui('CatalogIndication').selectOption({label:indication});
  await ui('SubstanceTrigger').click();
  for(const label of [substance,'Suspension oral',strength,brand])await ui('SubstancePicker').getByText(label,{exact:true}).click();
  const result=ui('PickedResult');
  await expect(result).toContainText('Pa dozë të përputhshme');
  await expect(result.locator('.abx-gap')).toContainText(brand);
  await expect(result.locator('a[href*="'+authority+'"]')).toBeVisible();
  await expect(result.locator('.abx-dose-line,[data-calculate]')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('conflicting archived regimens show sources without numerical instructions',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxCatalogSearch').fill('Nitrofurantoin');
 const item=page.locator('[data-antibiotic-id="ABX-b53e37fb2262"]');
 await item.getByRole('button',{name:'Shiko detajet'}).click();
 await item.locator('[data-dose-condition]').selectOption({label:'Infeksione urinare'});
 const row=item.locator('.abx-catalog-regimen').filter({hasText:'M195'});
 await expect(row).toContainText('Kërkon verifikim');
 await expect(row.locator('a')).toHaveCount(3);
 await expect(row).toContainText('Fëmijë ≥1 muaj');
 await expect(row.locator('.abx-dose-facts')).toHaveCount(0);
 await expect(item.locator('.abx-catalog-regimen').filter({hasText:'M205'})).toHaveCount(0);
});

test('both co-trimoxazole tablet labels specify each amount against its ingredient',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxCatalogSearch').fill('Sulfamethoxazole');
 const item=page.locator('[data-antibiotic-id="ABX-15699217069b"]');
 await item.getByRole('button',{name:'Shiko detajet'}).click();
 const rows=item.locator('.abx-catalog-product').filter({has:page.locator('.abx-product-strength').filter({hasText:'Sulfamethoxazole 800 mg + Trimethoprim 160 mg'})});
 await expect(rows).toHaveCount(2);
 await expect(rows.filter({hasText:'BACTRE®'})).toContainText('800 mg + 160 mg (si në eksport)');
 await expect(rows.filter({hasText:'Trimoks Fort'})).toContainText('160 mg+800 mg (si në eksport)');
});

for(const width of [320,1440])test('selected pediatric signature requires a duration and resets with the patient at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:860});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
 await ui('ChildWeight').fill('14');
 await ui('ChildAge').fill('3');
 await ui('CatalogIndication').selectOption({label:'Otit media akut'});
 await chooseProduct(page,'ALMACIN ®');
 const row=ui('PickedResult'),sig=row.locator('.abx-sig-text');
 await expect(sig).toBeHidden();
 await expect(row.locator('.abx-sig-field button')).toHaveText(['5 ditë','6 ditë','7 ditë']);
 await row.getByRole('button',{name:'7 ditë'}).click();
 await expect(sig).toHaveText('Jepi 5 mL nga goja, 3 herë në ditë, për 7 ditë.');
 await expect(row.locator('.abx-sig-daily')).toHaveText('Gjithsej 15 mL në ditë.');
 await expect(row.locator('.abx-sig-timing')).toBeHidden();
 await expect(row.locator('.abx-sig-tip')).toContainText('shiringë orale');
 await expect(row.locator('.abx-sig-product')).toContainText('ALMACIN ® · 250 mg/5 ml');
 await expect(row.locator('.abx-dose-line')).toContainText('250 mg');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await ui('ShowCatalog').click();
 await expect(sig).toContainText('për 7 ditë.');
 await ui('ShowCatalog').click();
 await expect(sig).toContainText('për 7 ditë.');
 await ui('ChildAge').fill('6');
 await expect(sig).toHaveCount(0);
 await expect(ui('ProductBrand')).toHaveValue('');
 await chooseProduct(page,'ALMACIN ®');
 await expect(row.locator('.abx-sig-reason')).toContainText('peshën');
 await expect(row.locator('.abx-sig-daily')).toHaveCount(0);
 await ui('ChildWeight').fill('21');
 await chooseProduct(page,'ALMACIN ®');
 await expect(sig).toBeHidden();
 await row.getByRole('button',{name:'5 ditë'}).click();
 await expect(sig).toHaveText('Jepi 10 mL nga goja, 3 herë në ditë, për 5 ditë.');
 await expect(row.locator('.abx-sig-daily')).toHaveText('Gjithsej 30 mL në ditë.');
 await ui('ChildWeight').fill('');
 await expect(row).toBeEmpty();
 await ui('ChildWeight').fill('22');
 await expect(sig).toBeHidden();
 await ui('CatalogIndication').selectOption({label:'Pneumoni e fituar në komunitet'});
 await expect(ui('PickedResult')).toBeEmpty();
 await chooseProduct(page,'ALMACIN ®');
 await expect(sig).toHaveText('Jepi 10 mL nga goja, 3 herë në ditë, për 3 ditë.');
 await ui('NewPatient').click();
 await expect(row).toBeEmpty();
});
test('selected adult signature keeps the clinical disclosure, strength and pregnancy context',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Të rritur"]').click();
 await ui('CatalogIndication').selectOption({label:'Infeksion i këmbës diabetike pa osteomielit shoqërues'});
 await chooseProduct(page,'CLAREM 500');
 const row=ui('PickedResult'),sig=row.locator('.abx-sig-text');
 await expect(row.locator('.abx-dose-line')).toHaveCount(0);
 await expect(row.locator('.abx-sig-context')).toBeVisible();
 await row.locator('.abx-sig-context').click();
 await expect(ui('Pregnancy')).toBeFocused();
 await ui('Pregnancy').selectOption('nonpregnant');
 await expect(sig).toBeHidden();
 await row.locator('.abx-dose-confirm summary').first().click();
 await expect(sig).toBeVisible();
 await expect(sig).toHaveText('Merr 1 tabletë nga goja, çdo 12 orë, për 7 ditë.');
 await expect(row.locator('.abx-sig-daily')).toHaveText('Gjithsej 2 tableta në ditë.');
 await expect(row).toContainText('500 mg');
 await ui('Pregnancy').selectOption('pregnancy');
 await expect(sig).toHaveCount(0);
});
test('selected pediatric combination keeps the fixed schedule separate from the per-kg alternative',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Fëmijë / adoleshentë"]').click();
 await ui('ChildWeight').fill('22');
 await ui('ChildAge').fill('7');
 await ui('CatalogIndication').selectOption({label:'Otit media akut'});
 await chooseProduct(page,'Betamox');
 const row=ui('PickedResult'),sig=row.locator('.abx-sig-text');
 await expect(sig).toBeHidden();
 await row.locator('.abx-sig-field button').first().click();
 await expect(sig).toBeHidden();
 await row.getByRole('button',{name:'6 ditë'}).click();
 await expect(sig).toHaveText('Jepi 5 mL nga goja, çdo 8 orë, për 6 ditë.');
 await expect(row.locator('.abx-sig-daily')).toHaveText('Gjithsej 15 mL në ditë.');
 await expect(row.locator('.abx-sig-timing a')).toHaveAttribute('href',/279\/smpc/);
 await chooseProduct(page,'Betamox Plus 400');
 await expect(sig).toHaveCount(0);
});

for(const width of [320,1440])test('IU reference stays separate from mg and requires a matching adult and source at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:880});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Të rritur"]').click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await ui('CatalogIndication').selectOption({label:'Faringjit streptokoksik'});
 await chooseProduct(page,'OSPEN 1.5 - Filmtabletten');
 const result=ui('PickedResult'),mg=result.locator('[data-mg-reference]'),sig=result.locator('.abx-sig-text');
 await expect(mg).toBeVisible();
 await result.getByRole('button',{name:'Skema në IU'}).click();
 await expect(mg).toBeHidden();
 await expect(result.locator('.abx-sig-schedule')).toContainText('1 500 000 IU');
 const weight=result.getByRole('textbox'),confirm=result.getByRole('checkbox');
 await weight.fill('40');
 await expect(confirm).toBeDisabled();
 await weight.fill('71,5');
 await confirm.check();
 await expect(sig).toHaveText('Merr 1 tabletë nga goja, çdo 12 orë, për 10 ditë.');
 await expect(result.locator('.abx-sig-product')).toContainText('1 500 000 IU');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await weight.fill('74');
 await expect(confirm).not.toBeChecked();
 await expect(sig).toBeHidden();
 await confirm.check();
 await result.getByRole('button',{name:'NICE në mg'}).click();
 await expect(mg).toBeVisible();
 await expect(sig).toBeEmpty();
 await result.getByRole('button',{name:'Skema në IU'}).click();
 await expect(weight).toHaveValue('');
 await expect(confirm).toBeDisabled();
 await ui('CatalogIndication').selectOption({label:'Sinusit akut bakterial'});
 await expect(ui('PickedResult')).toBeEmpty();
 await chooseProduct(page,'OSPEN 1.5 - Filmtabletten');
 await expect(result.locator('.abx-sig-schedule')).toHaveCount(0);
 const options=result.locator('#abxReferenceOptions');
 await options.locator('summary').click();
 await expect(options.locator('button')).toHaveCount(1);
 await expect(options.locator('button')).toContainText('OSPEN 1.0');
 await options.locator('button').click();
 await expect(result.locator('.abx-case')).toContainText('OSPEN 1.0');
 await result.getByRole('button',{name:'Skema në IU'}).click();
 await weight.fill('75');
 await confirm.check();
 await expect(sig).toHaveText('Merr 1 tabletë nga goja, 4 herë në ditë, për 5 ditë.');
 await ui('NewPatient').click();
 await expect(result).toBeEmpty();
});
test('only the documented split requires leaflet confirmation and switching course removes the previous text',async({page})=>{
 await page.setViewportSize({width:320,height:850});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Të rritur"]').click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await ui('CatalogIndication').selectOption({label:'Amebiazë intestinale akute'});
 await chooseProduct(page,'Anaerobex');
 const result=ui('PickedResult'),sig=result.locator('.abx-sig-text'),confirm=result.getByRole('checkbox');
 await result.getByRole('button',{name:'7 ditë'}).click();
 await expect(sig).toBeEmpty();
 await confirm.check();
 await expect(sig).toHaveText('Merr 1 tabletë e gjysmë nga goja, 3 herë në ditë, për 7 ditë.');
 await expect(result.locator('.abx-sig-daily')).toHaveText('Gjithsej 4,5 tableta në ditë.');
 await confirm.uncheck();
 await expect(sig).toBeEmpty();
 await ui('CatalogIndication').selectOption({label:'Absces amebik i mëlçisë'});
 await expect(ui('PickedResult')).toBeEmpty();
 await chooseProduct(page,'Anaerobex');
 await result.getByRole('button',{name:/750 mg/}).click();
 await expect(confirm).not.toBeChecked();
 await confirm.check();
 await result.getByRole('button',{name:'6 ditë'}).click();
 await expect(sig).toContainText('e gjysmë');
 await result.getByRole('button',{name:/500 mg/}).click();
 await expect(sig).toBeEmpty();
 await expect(confirm).toHaveCount(0);
 await result.getByRole('button',{name:'8 ditë'}).click();
 await expect(sig).toHaveText('Merr 1 tabletë nga goja, 3 herë në ditë, për 8 ditë.');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [320,1440])test('daily tablet total and documented hours follow the exact product at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:880});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await page.locator('[data-population="Të rritur"]').click();
 await ui('CatalogIndication').selectOption({label:'Pielonefrit akut'});
 if(await ui('MoreContext').isVisible())await ui('MoreContext').click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await chooseProduct(page,'DUOCLAV');
 const row=ui('PickedResult'),daily=row.locator('.abx-sig-daily'),sig=row.locator('.abx-sig-text');
 await expect(row.getByRole('heading',{name:'Signatura dhe doza'})).toBeVisible();
 await expect(daily).toBeEmpty();
 await expect(sig).toBeHidden();
 await row.getByRole('button',{name:'7 ditë'}).click();
 await expect(sig).toHaveText('Merr 1 tabletë nga goja, çdo 8 orë, për 7 ditë.');
 await expect(daily).toHaveText('Gjithsej 3 tableta në ditë.');
 await expect(daily).toBeVisible();
 await expect(row.locator('.abx-sig-timing a')).toHaveAttribute('href',/northernlincolnshireapc/);
 await row.getByRole('button',{name:'10 ditë'}).click();
 await expect(sig).toHaveText('Merr 1 tabletë nga goja, çdo 8 orë, për 10 ditë.');
 await expect(daily).toHaveText('Gjithsej 3 tableta në ditë.');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await chooseProduct(page,'AMOKLAVIN BID','500 mg+125 mg');
 await expect(row.locator('.abx-sig-reason')).toContainText('sa herë në ditë');
 await expect(row.locator('[data-combination-reference]')).toBeHidden();
 await row.getByText('Skema e përgjithshme për substancën').click();
 await expect(row.locator('[data-combination-reference]')).toBeVisible();
 await expect(sig).toHaveCount(0);
 await expect(daily).toHaveCount(0);
 await expect(row.locator('.abx-sig-timing a')).toHaveCount(0);
});

for(const width of [320,1440])test('Eczema distinguishes erythromycin salts and pending patient context at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id),result=ui('PickedResult');
 await ui('CatalogIndication').selectOption('COND-9307454d8680');
 await page.locator('[data-population="Të rritur"]').click();
 await chooseProduct(page,'Erytre®');
 await ui('ProductFacts').locator('summary').click();
 await expect(ui('ProductFacts')).toContainText('RMA-3387/11/05/2023');
 await expect(ui('ProductFacts')).toContainText('estolate');
 for(const status of ['','pregnancy','nonpregnant']){
  await ui('Pregnancy').selectOption(status);
  await expect(result).toContainText('estolat');
  await expect(result.locator('.abx-dose-line,.abx-signature,[data-confirm-status]')).toHaveCount(0);
  await expect(result.locator('a[href*="21610"]')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await ui('Pregnancy').selectOption('');
 await chooseProduct(page,'ERYTHROMYCIN 500');
 await expect(result).toContainText('Konfirmo statusin');
 await expect(result.locator('.abx-dose-line,.abx-signature')).toHaveCount(0);
 await result.locator('[data-confirm-status]').click();
 await expect(ui('Pregnancy')).toBeFocused();
 await ui('Pregnancy').selectOption('pregnancy');
 await expect(result.locator('.abx-dose-confirm')).toHaveCount(1);
 await ui('SubstanceTrigger').click();
 await ui('OnlyLinked').click();
 await ui('SubstancePicker').locator('input').fill('Erytre');
 await expect(ui('SubstanceList')).not.toContainText('Kapsulë');
 await ui('SubstancePicker').locator('input').fill('ERYTHROMYCIN 500');
 await ui('SubstanceList').locator('.abx-sub-option').filter({hasText:'RMA-02297'}).click();
 await expect(ui('ProductPack')).toHaveValue('PRD-19514fe73c3359');
 await ui('Pregnancy').selectOption('nonpregnant');
 await expect(result).toContainText('Skema nuk vlen');
 await expect(result.locator('.abx-dose-line,.abx-signature')).toHaveCount(0);
 await ui('NewPatient').click();
 await expect(ui('ProductFacts')).toBeHidden();
 await expect(ui('ProductFacts').locator('dl')).toBeEmpty();
});

for(const width of [320,1440])test('DOVICIN for adult cellulitis shows source duration without granting a signature at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id),result=ui('PickedResult');
 await ui('CatalogIndication').selectOption({label:'Celulit bakterial'});
 await page.locator('[data-population="Të rritur"]').click();
 await chooseProduct(page,'DOVICIN');
 await expect(ui('Guide')).toBeHidden();
 const reference=result.locator('[data-doxy-reference]');
 await expect(reference).toBeVisible();
 await expect(reference.locator('strong')).toHaveText(['200 mg njëherësh','100 mg një herë në ditë','5–7 ditë']);
 await expect(result.locator('a[href*="ng141"]')).toBeVisible();
 await expect(result).toContainText('Vetëm jashtë shtatzënisë');
 await expect(ui('Pregnancy')).toHaveValue('');
 await expect(result.locator('.abx-signature,.abx-sig-days')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await result.locator('[data-confirm-status]').click();
 await expect(ui('Pregnancy')).toBeFocused();
 await ui('Pregnancy').selectOption('nonpregnant');
 await expect(reference).toBeVisible();
 const days=result.locator('.abx-sig-days button');
 await expect(days).toHaveText(['5 ditë','6 ditë','7 ditë']);
 for(const n of [5,6,7]){
  await days.nth(n-5).click();
  const text=result.locator('.abx-sig-text');
  await expect(text).toContainText('2 kapsula njëherësh');
  await expect(text).toContainText('Nga dita 2 deri në ditën '+n+', merr 1 kapsulë');
 }
 await ui('Pregnancy').selectOption('pregnancy');
 await expect(result.locator('[data-doxy-reference],.abx-signature,.abx-dose-line')).toHaveCount(0);
 await expect(result).not.toContainText('200 mg');
 await ui('Pregnancy').selectOption('');
 await expect(reference).toBeVisible();
 await expect(result.locator('.abx-sig-text')).toHaveCount(0);
 await ui('NewPatient').click();
 await expect(result).toBeEmpty();
});

test('adult ocular monograph stays separate from patient signatures and oral products',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 await page.locator('#abxCatalogIndication').selectOption({label:'Konjuktivit bakterial'});
 await page.locator('[data-population="Të rritur"]').click();
 await chooseProduct(page,'Bivoxa');
 const result=page.locator('#abxPickedResult');
 await expect(result.locator('[data-monograph]')).toContainText('1 pikë në syrin e prekur · 3 herë në ditë · 7 ditë');
 await expect(result.locator('a[href*="dailymed"]')).toBeVisible();
 await expect(result.locator('.abx-signature')).toHaveCount(0);
 await page.locator('#abxPregnancy').selectOption('pregnancy');
 await expect(result.locator('[data-monograph]')).toHaveCount(0);
});

for(const width of [320,1440])test('Search grouped indications without changing the patient or choosing a diagnosis while typing at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:800});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 const dialog=ui('IndicationPicker'),input=dialog.getByRole('searchbox');
 await page.locator('[data-population="Të rritur"]').click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await ui('FindIndication').click();
 await expect(input).toBeFocused();
 await expect(ui('DiagnosisList').locator('button')).toHaveCount(125);
 await input.fill('asnjë përputhje');
 await expect(ui('DiagnosisList')).toContainText('Nuk u gjet indikacion');
 await input.fill('rruget urinare cistit akut');
 await expect(ui('DiagnosisList').locator('button')).toHaveCount(2);
 await expect(ui('CatalogIndication')).toHaveValue('');
 await input.press('ArrowDown');
 await page.keyboard.press('Enter');
 await expect(dialog).toBeHidden();
 await expect(ui('DiagnosisText')).toHaveText('Cistit akut');
 await expect(ui('Guide')).toHaveText('Rrugët urinare');
 await expect(ui('Pregnancy')).toHaveValue('nonpregnant');
 await ui('FindIndication').click();
 await expect(input).toHaveValue('');
 await input.fill('pseudomonas fibroze');
 await input.press('Enter');
 await expect(ui('DiagnosisText')).toContainText('Pseudomonas aeruginosa');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await ui('NewPatient').click();
 await expect(ui('CatalogIndication')).toHaveValue('');
 await expect(ui('DiagnosisText')).toHaveText('Zgjidh indikacionin');
});

test('Source directory follows the selected registration, search, allergies and neonatal limits',async({page})=>{
 await page.setViewportSize({width:320,height:840});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await ui('CatalogIndication').selectOption({label:'Faringjit streptokoksik'});
 await page.locator('[data-population="Të rritur"]').click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await ui('AllergyToggle').click();
 await page.locator('[data-abx-allergy][value=macrolide]').check();
 await ui('AllergyDone').click();
 await ui('CatalogSearch').fill('xyzabc');
 await expect(ui('RecoverProducts')).toBeVisible();
 await expect(ui('IndicationSources').locator('li')).toHaveCount(0);
 await ui('RecoverProducts').click();
 await expect(ui('CatalogSearch')).toHaveValue('');
 await expect(ui('Pregnancy')).toHaveValue('nonpregnant');
 await expect(page.locator('[data-abx-allergy][value=macrolide]')).toBeChecked();
 await ui('SubstanceTrigger').click();
 await ui('SubstancePicker').locator('input').fill('MA-0131/17/06/2022');
 await ui('SubstanceList').getByRole('button',{name:/OSPEN 1.5/}).click();
 await expect(ui('ProductPack')).toHaveValue('PRD-99b5d0f64d91fa');
 await ui('ShowCatalog').click();
 await expect(ui('IndicationSources').locator('li')).toHaveCount(1);
 await expect(ui('IndicationSources')).toContainText('Phenoxymethylpenicillin');
 await ui('CatalogPopulation').selectOption({label:'Të porsalindur'});
 await expect(ui('PickedResult')).toBeEmpty();
 await expect(ui('ChildAge')).toBeHidden();
 await expect(ui('ChildWeight')).toBeHidden();
 await expect(ui('ChildHint')).toContainText('protokoll neonatal');
 await expect(ui('SubstanceTrigger')).toBeDisabled();
 await expect(ui('IndicationSources').locator('li')).toHaveCount(0);
});

test('A restricted adjunct reference asks for status and clears the draft when it changes',async({page})=>{
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await ui('CatalogIndication').selectOption({label:'Trikomoniazë'});
 await page.locator('[data-population="Të rritur"]').click();
 await chooseProduct(page,'Anaerobex');
 const result=ui('PickedResult');
 await expect(result.locator('.abx-signature')).toHaveCount(0);
 await result.locator('.abx-sig-context').click();
 await expect(ui('Pregnancy')).toBeFocused();
 await ui('Pregnancy').selectOption('nonpregnant');
 await expect(result.locator('.abx-signature')).toBeVisible();
 await ui('Pregnancy').selectOption('pregnancy');
 await expect(result.locator('.abx-signature, .abx-dose-line')).toHaveCount(0);
});

test('A comparative monograph is discoverable by status and exact form without enabling a signature',async({page})=>{
 await page.setViewportSize({width:320,height:850});
 await page.goto(url+'/antibiotiket.html');
 const ui=id=>page.locator('#abx'+id);
 await ui('CatalogIndication').selectOption('COND-9b099e2df466');
 await page.locator('[data-population="Të rritur"]').click();
 await ui('CatalogSearch').fill('AKNEFLOKS');
 await ui('SmartSuggestions').getByText('AKNEFLOKS',{exact:true}).click();
 const result=ui('PickedResult');
 await expect(result.locator('[data-monograph],.abx-signature')).toHaveCount(0);
 await result.getByRole('button',{name:'Konfirmo statusin për referencën'}).click();
 await ui('Pregnancy').selectOption('nonpregnant');
 await expect(result.locator('[data-monograph]')).toContainText('deri në 8 javë');
 await expect(result.locator('a[href*="64291"]')).toBeVisible();
 await expect(result.locator('.abx-signature')).toHaveCount(0);
 await ui('ClearProduct').click();
 await ui('SubstanceTrigger').click();
 await ui('OnlyLinked').click();
 await ui('SubstanceList').getByRole('button',{name:/AKNEFLOKS.*Monografi/}).click();
 await expect(result.locator('[data-monograph]')).toBeVisible();
 await ui('Pregnancy').selectOption('pregnancy');
 await expect(result.locator('[data-monograph],.abx-signature')).toHaveCount(0);
});
