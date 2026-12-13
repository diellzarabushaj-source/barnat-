const { test, expect } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs');
const {facets, filterRows} = require('../lib/registry-column-data.js');

const BASE = 'http://127.0.0.1:4173';
const OUTPUT = '/tmp/atc-visual';
fs.mkdirSync(OUTPUT, { recursive:true });

test.use({ serviceWorkers:'block' });

function sendSubstances(route, rows, query) {
  const filtered = filterRows(rows, query, {}, 'substance');
  return route.fulfill({json:{
    ok:true, column:'substance', meta:{completeRegistry:true},
    ...facets(filtered, 'substance', '', Number(query.offset), query.byAtc === '1'),
  }});
}

async function mockAtc(page) {
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    const code = query.atc;
    const rows = ['20 mg', '40 mg'].map((strength, index) => ({
      id:String(index + 1), tradeName:'PRODUKT TESTUES', activeSubstance:'Substancë testuese',
      strength, form:'Tabletë', atc:code + 'AA01',
    }));
    if (query.view === 'registry-facets') return sendSubstances(route, rows, query);
    return route.fulfill({json:{ok:true, rows, pagination:{total:2, totalPages:1}}});
  });
  await page.route('**/api/auth*', async route => {
    const url = new URL(route.request().url());
    if (route.request().method() !== 'GET' || url.pathname !== '/api/auth' || url.search) return route.continue();
    await route.fulfill({ status:200, contentType:'application/json', body:JSON.stringify({ authenticated:true, user:{ name:'Dr. Test User', email:'test@example.test' } }) });
  });
  await page.route('**/api/atc-counts', async route => {
    await route.fulfill({
      status:200,
      contentType:'application/json',
      headers:{ 'X-MedIndex-Data-Source':'supabase-bounded-atc' },
      body:JSON.stringify({
        ok:true, total:4003, classifiedTotal:3920, unclassifiedTotal:83,
        groupCounts:{ A:760,B:280,C:690,D:210,G:190,H:120,J:560,L:130,M:260,N:410,P:30,R:250,S:150,V:80 },
        counts:{ A10:165,C09:188,J01:390,N02:126,N03:84,R03:110,S01:95 }
      })
    });
  });
}

async function openClassification(page, viewport) {
  await page.setViewportSize(viewport);
  await mockAtc(page);
  await page.goto(`${BASE}/klasifikimi.html#N02`, { waitUntil:'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-drx-app', 'classification-v2');
  await expect(page.locator('.app-shell')).toBeVisible();
  await expect(page.locator('#atcGroupCode')).toHaveText('N');
  await expect(page.locator('#atcCategoryValue')).toContainText('N02');
  await expect(page.locator('#atcCategoryPicker')).toBeHidden();
  await expect(page.locator('#metricClassified')).toHaveText(await page.evaluate(() => (3920).toLocaleString('sq-XK')));
  await expect(page.locator('#metricUnclassified')).toHaveText('83');
}

async function changeGroup(page, code) {
  await page.locator('#atcGroupSelect').click();
  await page.locator('[data-group-choice="' + code + '"]').click();
}

async function assertNoDocumentOverflow(page, label) {
  const g = await page.evaluate(() => ({ body:document.body.scrollWidth, html:document.documentElement.scrollWidth, viewport:innerWidth }));
  expect(g.body, `${label}: body overflow`).toBeLessThanOrEqual(g.viewport + 2);
  expect(g.html, `${label}: html overflow`).toBeLessThanOrEqual(g.viewport + 2);
}

for (const profile of [
  { name:'desktop', width:1440, height:1000 },
  { name:'tablet', width:820, height:1180 },
  { name:'mobile', width:390, height:844 },
  { name:'narrow', width:320, height:700 },
]) {
  test(`${profile.name} ATC classification v2 visual audit`, async ({ page }) => {
    await openClassification(page, profile);
    await assertNoDocumentOverflow(page, profile.name);
    const filters = page.getByRole('group', {name:'Filtro barnat sipas grupmoshës'});
    await expect(filters.getByRole('radio')).toHaveCount(4);
    const dimensions = await filters.locator('label').evaluateAll(labels => labels.map(label => {
      const rect = label.getBoundingClientRect();
      return {height:rect.height, width:rect.width, fits:label.scrollWidth <= label.clientWidth + 1};
    }));
    for (const control of dimensions) {
      expect(control.fits).toBeTruthy();
      expect(control.height).toBeGreaterThanOrEqual(44);
      expect(control.width).toBeGreaterThanOrEqual(44);
    }
    const heading = page.locator('#atcMedicinesTitle');
    expect(await heading.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();

    const group = page.getByRole('button', {name:'Grupi anatomik', exact:true});
    await group.click();
    await expect(page.locator('[data-group-choice]')).toHaveCount(14);
    await expect(page.locator('[data-group-choice][aria-current]')).toContainText('Sistemi nervor');
    await expect(page.locator('#atcPickerArt')).toHaveAttribute('data-art','V');
    await expect(page.locator('[data-group-choice] .atc-art')).toHaveCount(14);
    await page.keyboard.press('Escape');
    await expect(group).toBeFocused();
    await expect(page.locator('#atcMedicineList .atc-strength')).toHaveText(['20 mg', '40 mg']);
    await expect(page.locator('#atcMedicineList .atc-ingredient').first()).toHaveText('Substancë testuese');
    await expect(page.locator('#atcMedicineList .atc-form-name').first()).toHaveText('Tabletë');
    await expect(page.locator('#categoryHero .hero-code')).toHaveText('N02');
    await expect(page.locator('#categoryHero .hero-copy h2')).toContainText('Analgjetikë');
    await expect(page.locator('#categoryHero a[href="/index.html?atc=N02"]')).toBeVisible();
    await expect(page.locator('#atcPathItems [data-path-code="N"]')).toBeVisible();
    await expect(page.locator('#atcPathItems [data-path-code="N02"]')).toHaveClass(/is-current/);
    await expect(page.locator('#atcPathRegistry')).toHaveAttribute('href', '/index.html?atc=N02');

    const picker = page.getByRole('button', {name:'Kategoritë',exact:true});
    const panel = page.locator('#atcCategoryPicker');
    await picker.click();
    await expect(panel).toBeVisible();
    await expect(page.locator('#atcShowCategories')).toHaveAttribute('aria-expanded','true');
    await expect(page.locator('[data-category-card="N02"]')).toHaveClass(/is-active/);
    await expect(page.locator('[data-category-card="N02"] .category-count')).toHaveText('126 barna');
    await expect(page.locator('[data-category-card="N02"] .category-meter')).toBeVisible();
    await expect(page.locator('[data-category-card="N01"] .category-meter')).toHaveCount(0);
    await expect(page.locator('[data-subdivision-code="N02A"]')).toBeVisible();
    await expect(page.locator('[data-subdivision-code="N02AA"]')).toBeHidden();
    await page.locator('[data-expand-category="N02A"]').click();
    await expect(page).toHaveURL(/#N02$/);
    await expect(page.locator('[data-subdivision-code="N02AA"]')).toBeVisible();
    const bounds = await panel.boundingBox();
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(profile.height);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(profile.width);
    await assertNoDocumentOverflow(page, 'expanded picker');
    await page.locator('[data-subdivision-code="N02AA"]').click();
    await expect(panel).toBeHidden();
    await expect(picker).toHaveAttribute('aria-expanded','false');
    await expect(page.locator('#atcPathRegistry')).toHaveAttribute('href', '/index.html?atc=N02AA');
    await picker.click();
    await expect(page.locator('[data-subdivision-code="N02AA"]')).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('[data-subdivision-code="N02AA"]')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(picker).toBeFocused();
    await assertNoDocumentOverflow(page, 'chemical subgroup');
    await page.keyboard.press('Control+k');
    await expect(page.locator('#atcSearch')).toBeFocused();
    await page.locator('#atcSearch').fill('dhimbje');
    await expect(page.locator('#atcPath')).toBeHidden();
    await expect(page.locator('[data-search-code="N02"]')).toBeVisible();
    await expect(page.locator('[data-search-code="N02"] .search-result-meta')).toContainText('126 barna');
    await page.locator('#atcSearch').press('ArrowDown');
    const results = page.locator('[data-search-code]');
    await expect(results.first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(results.nth(1)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(results.first()).toBeFocused();
    await page.locator('#atcSearch').focus();
    await page.locator('#atcSearch').fill('diabet');
    await expect(page.locator('#searchResultsView')).toBeVisible();
    await expect(page.locator('[data-search-code="A10"]')).toBeVisible();
    await page.locator('[data-search-code="A10"]').click();
    await expect(page).toHaveURL(/#A10$/);
    await picker.click();
    await expect(page.locator('[data-category-card="A10"]')).toHaveClass(/is-active/);
    await expect(page.locator('[data-subdivision-code="A10A"]')).toBeVisible();
    await page.locator('[data-all-categories="A"]').click();
    await expect(page).toHaveURL(/#A$/);

    await changeGroup(page, 'A');
    await expect(page.locator('#atcPath')).toBeHidden();
    await expect(page.locator('#atcPathRegistry')).toHaveAttribute('href','/index.html?atc=A');
    await expect(page.locator('#atcSelection .atc-emblem .atc-art')).toHaveAttribute('data-art','A');
    await expect(page.locator('#atcSubstancesTitle [data-art="molecule"]')).toBeVisible();
    await expect(page.locator('#atcMedicineList .atc-strength')).toHaveText(['20 mg', '40 mg']);
    await page.evaluate(() => window.scrollTo(0,0));
    const medicines = await page.locator('#atcMedicines').boundingBox();
    const categories = await picker.boundingBox();
    const toolbar = await page.locator('.atc-toolbar').boundingBox();
    expect(Math.abs(medicines.width - toolbar.width)).toBeLessThan(2);
    expect(categories.y + categories.height).toBeLessThan(medicines.y);
    expect(categories.height).toBeGreaterThanOrEqual(44);
    await expect(panel).toBeHidden();
    const table = page.getByRole('table', {name:'Barnat'});
    await expect(table).toBeVisible();
    await expect(table.locator('th')).toHaveText(['Bari','Fortësia','Substanca aktive','Forma','Grupmosha','Kodi ATC']);
    const rows = table.locator('tbody tr');
    await expect(rows).toHaveCount(2);
    await expect(page.locator('#atcPageSize')).toHaveValue('30');
    await expect(page.getByRole('button',{name:'Tabelë',exact:true})).toHaveAttribute('aria-pressed', 'true');
    await expect(rows.first().locator('.atc-form-symbol')).toBeVisible();
    const first = await rows.first().boundingBox();
    const second = await rows.nth(1).boundingBox();
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height - 1);
    expect(Math.abs(first.width - medicines.width)).toBeLessThan(3);
    if (profile.width < 760) {
      const action = await rows.first().locator('button').boundingBox();
      expect(action.y + action.height).toBeLessThan(profile.height - 68);
    }
    await page.locator('[data-layout-choice="list"]').click();
    await expect(table).toHaveCount(0);
    const compact = page.locator('#atcMedicineList ul > li');
    await expect(compact).toHaveCount(2);
    await expect(compact.first().locator('.atc-description')).toHaveText('Substancë testuese · Tabletë');
    expect(Math.abs((await compact.first().boundingBox()).width - medicines.width)).toBeLessThan(3);
    await assertNoDocumentOverflow(page, 'compact medicines');
    await page.locator('[data-layout-choice="table"]').click();
    await expect(rows).toHaveCount(2);
    if (profile.width < 940) {
      await page.locator('#menuButton').click();
      await expect(page.locator('#sidebar')).toHaveClass(/is-open/);
      await expect(page.locator('#sidebarBackdrop')).toBeVisible();
      await page.locator('#sidebarClose').click();
    }

    await page.screenshot({ path:path.join(OUTPUT, `${profile.name}-classification-v2.png`), fullPage:true });
  });
}

test('group search and keyboard selection stay within the mobile picker', async ({page}) => {
  await openClassification(page, {width:320, height:568});
  const trigger = page.locator('#atcGroupSelect');
  const search = page.locator('#atcCategorySearch');
  const groups = page.locator('[data-group-choice]');
  await trigger.press('ArrowDown');
  await expect(search).toBeFocused();
  expect(await groups.evaluateAll(links => links.every(link =>
    link.getBoundingClientRect().height >= 44 && link.scrollWidth <= link.clientWidth + 1))).toBeTruthy();
  await search.fill('zzzz');
  await expect(groups).toHaveCount(0);
  await search.fill('kardiovaskular');
  await expect(groups).toHaveCount(1);
  await search.press('ArrowDown');
  await expect(page.locator('[data-group-choice="C"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/#N02$/);
  await trigger.press('ArrowDown');
  await expect(search).toHaveValue('');
  await search.fill('gjenitourinar');
  await search.press('Enter');
  await expect(page).toHaveURL(/#G$/);
  await expect(page.locator('#atcGroupCode')).toHaveText('G');
  await expect(page.locator('#atcCategoryPicker')).toBeHidden();
  await page.locator('#atcShowCategories').click();
  await expect(page.locator('#atcPickerArt')).toHaveAttribute('data-art','G');
  await expect(page.locator('[data-category-code="G01"]')).toBeVisible();
  await assertNoDocumentOverflow(page, 'group menu');
});

test('illustrations load once and long drug details keep a usable mobile reading area', async ({page}) => {
  const assets = [];
  page.on('request', request => {
    if (request.url().includes('atc-illustrations')) assets.push(request.url());
  });
  await mockAtc(page);
  const forms = ['Tabletë','Capsule','Injection','Eye drops','Oral suspension','Cream','Other'];
  const records = forms.map((form,i) => ({
    id:String(i), atc:'A11DB', tradeName:'PRODUKT TESTUES ' + 'EMËR'.repeat(20),
    form, strength:'250 mg+250 mg+1 mg', activeSubstance:'Substancë testuese me emër të gjatë ' + i,
    approvedPopulation:'Adult only', packaging:'Paketim '.repeat(20), manufacturer:'Prodhues testues',
    drugClass:'Klasa testuese', use:'Përdorim '.repeat(20),
    sourceFields:[{label:'Teksti origjinal',value:'Burim testues'}],
  }));
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') return sendSubstances(route, records, query);
    if (query.view === 'registry-detail') return route.fulfill({json:{row:records[Number(query.id)]}});
    return route.fulfill({json:{rows:records, pagination:{total:records.length,totalPages:1}}});
  });
  await page.route('**/api/dosage**', route => route.fulfill({json:{drugId:'0', adult:{dose:'Tekst testues'}}}));
  await page.setViewportSize({width:390, height:844});
  await page.goto(BASE + '/klasifikimi.html#A');
  const icons = page.locator('#atcMedicineList .atc-art');
  await expect(icons).toHaveCount(forms.length);
  expect(await icons.evaluateAll(nodes => nodes.map(el => el.dataset.art))).toEqual(
    ['tablet','capsule','vial','drops','syrup','tube','box']);
  const url = await icons.first().evaluate(el => getComputedStyle(el).backgroundImage);
  expect(url).toContain('atc-illustrations');
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource')
    .filter(entry => entry.name.includes('atc-illustrations') && entry.decodedBodySize > 0).length)).toBe(1);
  const quick = page.locator('#atcSubstanceQuick');
  await expect(quick.locator('button:visible')).toHaveCount(2);
  await page.setViewportSize({width:320,height:620});
  await expect(quick.locator('button:visible')).toHaveCount(1);
  expect(await quick.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
  await page.locator('.atc-medicine-button').first().click();
  const drawer = page.locator('#atcDrugDrawer');
  await expect(drawer.locator('#atcDrugArt')).toHaveAttribute('data-art','tablet');
  await expect(drawer.locator('#atcDrugCode')).toHaveText('ATC A11DB');
  await expect(drawer.getByText(records[0].strength)).toBeVisible();
  const body = drawer.locator('#atcDrugBody');
  for (const viewport of [{width:320,height:620},{width:740,height:320},{width:1440,height:940}]) {
    await page.setViewportSize(viewport);
    await expect.poll(() => body.evaluate(el => el.clientHeight)).toBeGreaterThan(viewport.height * .45);
    expect(await drawer.evaluate(el => [el,el.querySelector('header'),el.querySelector('#atcDrugBody')]
      .every(box => box.scrollWidth <= box.clientWidth + 1))).toBeTruthy();
  }
  await drawer.getByRole('button',{name:'Burimet'}).click();
  await expect(drawer.getByText('Burim testues')).toBeVisible();
  await expect(drawer.locator('#atcDrugSections [aria-current]')).toHaveText('Burimet');
  await drawer.getByRole('button',{name:'Të dhënat'}).click();
  await expect.poll(() => body.evaluate(el => el.scrollTop)).toBe(0);
  await drawer.getByRole('button',{name:'Mbyll'}).click();
  await expect(page.locator('.atc-medicine-button').first()).toBeFocused();
  expect(assets).toHaveLength(1);
});

test('late ATC counts preserve the current search result and keyboard focus', async ({page}) => {
  await mockAtc(page);
  let respond;
  const pending = new Promise(resolve => { respond = resolve; });
  await page.route('**/api/atc-counts', async route => {
    await pending;
    return route.fulfill({json:{total:5, classifiedTotal:5, unclassifiedTotal:0, counts:{N02:5}}});
  });
  await page.goto(`${BASE}/klasifikimi.html#N`);
  await page.locator('#atcSearch').fill('N02');
  await page.locator('#atcSearch').press('ArrowDown');
  const selected = page.locator('[data-search-code="N02"]');
  await expect(selected).toBeFocused();
  respond();
  await expect(selected).toContainText('5 barna');
  await expect(selected).toBeFocused();
  await page.locator('#clearSearchButton').click();
  await expect(page.locator('#atcSearch')).toBeFocused();
  await page.locator('#atcShowCategories').click();
  await expect(page.locator('[data-category-card="N02"] .category-count')).toHaveText('5 barna');
  await expect(page.locator('[data-category-card="N01"] .category-count')).not.toHaveText('0 barna');
});

test('only exclusively pediatric products are highlighted and filtered before pagination', async ({page}) => {
  const rows = Array.from({length:21}, (_, i) => ({
    id:String(i), tradeName:i === 0 ? 'TEST KIDS' : 'PRODUKT TESTUES ' + i, form:'Syrup', atc:'N02AA01',
    approvedPopulation:i === 0 ? null : i < 10 ? (i % 2 ? 'Adult only' : 'Pediatric and adult both') : 'Pediatric only',
  }));
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({width:320, height:700});
  await mockAtc(page);
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') return sendSubstances(route, rows, query);
    if (query.view === 'registry-detail') return route.fulfill({json:{row:rows[Number(query.id)]}});
    const all = filterRows(rows, query, {});
    const start = (Number(query.page) - 1) * query.pageSize;
    const end = start + Number(query.pageSize);
    return route.fulfill({json:{rows:all.slice(start, end), pagination:{
      total:all.length, totalPages:Math.ceil(all.length / query.pageSize), hasNext:all.length > end,
    }}});
  });
  await page.route('**/api/dosage**', route => route.fulfill({json:{
    drugId:new URL(route.request().url()).searchParams.get('id'), pediatric:{dose:'Tekst testues'},
  }}));
  await page.goto(BASE + '/klasifikimi.html#N02');
  const filter = page.getByRole('radio', {name:'Vetëm për fëmijë', exact:true});
  const list = page.locator('#atcMedicineList');
  const count = page.locator('#atcMedicinesCount');
  const drawer = page.getByRole('dialog');
  await expect(count).toHaveText('21');
  await expect(list.locator('.atc-medicine-row')).toHaveCount(21);
  await page.locator('#atcPageSize').selectOption('10');
  await expect(list.locator('.atc-medicine-row')).toHaveCount(10);
  await expect(list.getByText('TEST KIDS')).toBeVisible();
  await expect(list.locator('.atc-age')).toHaveCount(9);
  const adult = list.locator('[data-population="adult"]').first();
  const shared = list.locator('[data-population="both"]').first();
  await expect(adult.locator('.atc-age')).toHaveText('Vetëm për të rritur');
  await expect(shared.locator('.atc-age')).toHaveText('Fëmijë dhe të rritur');
  const neutral = await adult.locator('.atc-age').evaluate(el => getComputedStyle(el).color);
  await expect(shared.locator('.atc-age')).toHaveCSS('color',neutral);
  await expect(shared.locator('.atc-age')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await shared.click();
  await expect(drawer.locator('#atcDrugPopulation')).toHaveText('Fëmijë dhe të rritur');
  await expect(drawer.getByText('Fëmijë dhe të rritur', {exact:true})).toHaveCount(1);
  await expect(drawer.locator('#atcDrugSections [aria-current]')).toHaveText('Të dhënat');
  await expect(drawer.locator('#atcDrugSections [data-art="adult"]')).toBeVisible();
  await expect(drawer.locator('#atcDrugSections [data-art="child"]')).toBeVisible();
  await expect(drawer.locator('#atcDrugPopulation')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await expect(drawer.locator('[data-drug-dosage]').first()).toHaveAttribute('data-drug-dosage','adult');
  await expect(drawer.locator('[data-drug-dosage="pediatric"]')).toBeAttached();
  await expect(drawer.locator('[data-pediatric]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await filter.check();
  await expect(filter).toBeChecked();
  await expect(count).toHaveText('11');
  await expect(list.locator('.atc-age')).toHaveCount(10);
  await expect(list.getByText('Vetëm për fëmijë')).toHaveCount(10);
  await expect(list.getByText('Fëmijë dhe të rritur')).toHaveCount(0);
  await page.locator('#atcShowCategories').click();
  await expect(page.locator('[data-category-card="N02"] .category-count')).toBeHidden();
  await page.locator('#atcCloseCategories').click();
  const link = new URL(await page.locator('#atcPathRegistry').getAttribute('href'), BASE);
  expect(filterRows(rows, Object.fromEntries(link.searchParams), {})).toEqual(rows.slice(10));
  await assertNoDocumentOverflow(page,'child filter');
  const child = list.locator('[data-population="child"]').first();
  await expect(child.locator('.atc-age')).not.toHaveCSS('color',neutral);
  await expect(child.locator('.atc-age')).not.toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await child.click();
  await expect(drawer.locator('#atcDrugPopulation')).toHaveText('Vetëm për fëmijë');
  await expect(drawer.locator('#atcDrugPopulation')).not.toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await drawer.getByRole('button', {name:'Për fëmijë'}).click();
  await expect(drawer.getByRole('heading', {name:'Dozologjia pediatrike'})).toBeFocused();
  await expect(drawer.locator('[data-drug-dosage]').first()).toHaveAttribute('data-drug-dosage','pediatric');
  await expect(drawer.locator('[data-drug-dosage="adult"]')).toBeAttached();
  await page.keyboard.press('Escape');
  await page.locator('#atcMedicineNext').click();
  await expect(list.locator('.atc-age')).toHaveText(['Vetëm për fëmijë']);
  await expect(page.locator('#atcMedicinePage')).toHaveText('Faqja 2 / 2');
  await changeGroup(page, 'A');
  await expect(page.locator('#atcMedicinesStatus')).toContainText('Nuk ka barna me shënimin “Vetëm për fëmijë”');
  await expect(count).toHaveText('0');
  await changeGroup(page, 'N');
  await expect(count).toHaveText('11');
  await expect(page.locator('#atcMedicinePage')).toHaveText('Faqja 1 / 2');
  await page.getByRole('radio', {name:'Të gjitha'}).check();
  await expect(count).toHaveText('21');
  await expect(page.locator('#atcPathRegistry')).toHaveAttribute('href','/index.html?atc=N');
  await list.getByText('TEST KIDS').click();
  await expect(drawer.getByRole('heading', {name:'Të dhënat e barit'})).toBeVisible();
  await expect(drawer.locator('#atcDrugPopulation')).toBeHidden();
  await expect(drawer.locator('#atcDrugCode')).toHaveText('ATC N02AA01');
  await expect(drawer.locator('#atcDrugArt')).toHaveAttribute('data-art','syrup');
  expect(errors).toEqual([]);
});

test('the pediatric-only filter rejects a shared product even if the server returns it', async ({page}) => {
  await mockAtc(page);
  await page.route('**/api/drug-search**', route => {
    const params = new URL(route.request().url()).searchParams;
    if (params.get('view') !== 'registry-page' || !params.has('columnFilters')) return route.fallback();
    const row = {id:'1', tradeName:'PRODUKT TESTUES', atc:'N02AA01', approvedPopulation:'Pediatric and adult both'};
    return route.fulfill({json:{rows:[row], pagination:{total:1}}});
  });
  await page.goto(BASE + '/klasifikimi.html#N');
  await expect(page.locator('#atcMedicinesCount')).toHaveText('2');
  await page.locator('#atcChildren').click();
  await expect(page.locator('#atcMedicineRetry')).toBeVisible();
  await expect(page.locator('#atcMedicineList .atc-medicine-row')).toHaveCount(0);
  await expect(page.locator('#atcMedicinesCount')).toBeHidden();
  await page.getByRole('radio', {name:'Të gjitha'}).check();
  await expect(page.locator('#atcMedicineList .atc-medicine-row')).toHaveCount(2);
});

test('adult and shared filters are exact, survive ATC navigation and reset cleanly on mobile', async ({page}) => {
  const rows = ['Adult only','Pediatric and adult both','Adult and paediatric','Pediatric only',null].map((approvedPopulation, i) => ({
    id:String(i), tradeName:'TEST ' + i, approvedPopulation, atc:'N02AA01', form:'Tabletë',
  }));
  await page.setViewportSize({width:390,height:844});
  await mockAtc(page);
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') return sendSubstances(route, rows, query);
    if (query.view === 'registry-detail') return route.fulfill({json:{row:rows[Number(query.id)]}});
    const found = filterRows(rows, query, {});
    return route.fulfill({json:{rows:found, pagination:{total:found.length,totalPages:1}}});
  });
  await page.route('**/api/dosage**', route => route.fulfill({json:{
    drugId:new URL(route.request().url()).searchParams.get('id'), adult:{dose:'Tekst testues'}, pediatric:{dose:'Tekst testues'},
    sources:['https://example.test/atc'],
  }}));
  await page.goto(BASE + '/klasifikimi.html#N');
  const list = page.locator('#atcMedicineList');
  const count = page.locator('#atcMedicinesCount');
  const all = page.getByRole('radio', {name:'Të gjitha'});
  const adult = page.getByRole('radio', {name:'Vetëm për të rritur'});
  const both = page.getByRole('radio', {name:'Për të dyja grupmoshat'});
  const registry = async () => Object.fromEntries(new URL(await page.locator('#atcPathRegistry').getAttribute('href'), BASE).searchParams);
  await expect(all).toBeChecked();
  await expect(count).toHaveText('5');
  await adult.check();
  await expect(count).toHaveText('1');
  await expect(list.locator('.atc-age')).toHaveText(['Vetëm për të rritur']);
  expect(filterRows(rows, await registry(), {})).toEqual([rows[0]]);
  await adult.press('ArrowRight');
  await expect(both).toBeChecked();
  await expect(count).toHaveText('2');
  await expect(list.locator('.atc-age')).toHaveText(['Fëmijë dhe të rritur','Fëmijë dhe të rritur']);
  await page.locator('#atcShowCategories').click();
  await expect(page.locator('[data-category-card="N02"] .category-count')).toBeHidden();
  await page.locator('[data-expand-category="N02"]').click();
  await page.locator('[data-expand-category="N02A"]').click();
  await page.locator('[data-subdivision-code="N02AA"]').click();
  await expect(both).toBeChecked();
  await expect(count).toHaveText('2');
  const query = await registry();
  expect(query.atc).toBe('N02AA');
  expect(filterRows(rows, query, {})).toEqual(rows.slice(1,3));
  await list.getByText('TEST 1').click();
  const drawer = page.getByRole('dialog');
  for (const [shortcut, section] of [['Fëmijë','pediatric'],['Të rritur','adult']]) {
    await drawer.getByRole('button',{name:shortcut,exact:true}).click();
    await expect(drawer.locator('#atcDrugSections [aria-current]')).toHaveText(shortcut);
    await expect(drawer.locator('[data-drug-dosage="' + section + '"] h3')).toBeFocused();
  }
  await page.keyboard.press('Escape');
  await changeGroup(page, 'A');
  await expect(count).toHaveText('0');
  await expect(page.locator('#atcMedicinesStatus')).toContainText('Fëmijë dhe të rritur');
  await page.getByRole('button',{name:'Shfaq të gjitha barnat'}).click();
  await expect(all).toBeChecked();
  await expect(all).toBeFocused();
  expect(await registry()).toEqual({atc:'A'});
  await changeGroup(page, 'N');
  await expect(count).toHaveText('5');
  await page.locator('#atcShowCategories').click();
  await expect(page.locator('[data-category-card="N02"] .category-count')).toBeVisible();
  await assertNoDocumentOverflow(page, 'mobile navigation');
});

test('filtering and navigating nested categories only commits a choice on selection', async ({page}) => {
  await mockAtc(page);
  const requests = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname === '/api/drug-search' && url.searchParams.get('view') === 'registry-page') requests.push(url.searchParams.get('atc'));
  });
  await page.goto(BASE + '/klasifikimi.html#B');
  await expect(page.locator('#atcMedicinesCount')).toHaveText('2');
  const open = page.locator('#atcShowCategories');
  const search = page.locator('#atcCategorySearch');
  const category = page.locator('[data-category-code="B01"]');
  const branch = page.locator('[data-subdivision-code="B01A"]');
  const leaf = page.locator('[data-subdivision-code="B01AA"]');
  await open.click();
  await search.fill('nuk ekziston');
  await expect(page.locator('#atcCategoryEmpty')).toBeVisible();
  await search.fill('vitamines k');
  await expect(category).toBeVisible();
  await expect(branch).toBeVisible();
  await expect(leaf).toBeVisible();
  await expect(page.locator('[data-subdivision-code="B01AB"]')).toHaveCount(0);
  await search.press('ArrowDown');
  await expect(category).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(branch).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(leaf).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(leaf).toBeVisible();
  await page.mouse.click(3, 3);
  await expect(open).toBeFocused();
  await open.click();
  await expect(search).toHaveValue('');
  await search.fill('b01aa');
  await expect(leaf).toBeVisible();
  await expect(page).toHaveURL(/#B$/);
  expect(requests).toEqual(['B']);
  await leaf.click();
  await expect(page).toHaveURL(/#B01AA$/);
  await expect(page.locator('#atcMedicinesCount')).toHaveText('2');
  expect(requests).toEqual(['B','B01AA']);
  await open.click();
  await expect(leaf).toHaveAttribute('aria-current','location');
  await expect(page.locator('[data-expand-category="B01AA"]')).toHaveCount(0);
  await page.keyboard.press('Control+k');
  await expect(page.locator('#atcSearch')).toBeFocused();
  await expect(page.locator('#atcCategoryPicker')).toBeHidden();
});

test('all catalog entries have their original names, parents and disclosure controls', async ({page}) => {
  await mockAtc(page);
  await page.setViewportSize({width:320, height:568});
  await page.goto(BASE + '/klasifikimi.html#A');
  await expect(page.locator('#atcMedicinesCount')).toHaveText('2');
  const errors = await page.evaluate(() => {
    const groups = window.MEDINDEX_ATC_GROUPS;
    const names = {...window.MEDINDEX_ATC_SUBGROUPS, ...window.MEDINDEX_ATC_SUBDIVISIONS};
    const problems = [];
    for (const group of Object.keys(groups)) {
      document.querySelector('#atcGroupSelect').click();
      document.querySelector('[data-group-choice="' + group + '"]').click();
      document.querySelector('#atcShowCategories').click();
      const list = document.querySelector('#categoryList');
      const entries = Object.keys(names).filter(code => code.startsWith(group));
      if (list.querySelectorAll('.category-row').length !== entries.length + 1) problems.push(group);
      for (const code of entries) {
        const row = list.querySelector(`[data-category-card="${code}"]`);
        const parent = row?.parentElement.closest('.category-row')?.dataset.categoryCard;
        const expected = code.length === 3 ? undefined : names[code.slice(0,-1)] ? code.slice(0,-1) : code.slice(0,3);
        const expandable = entries.some(child => child !== code && child.startsWith(code));
        const toggle = row?.querySelector(':scope > .atc-option button');
        if (parent !== expected || row?.querySelector('strong')?.textContent !== names[code] ||
            Boolean(toggle) !== expandable) problems.push(code);
        toggle?.click();
      }
      for (const item of list.querySelectorAll('a, button')) {
        const {width, height} = item.getBoundingClientRect();
        if (width < 44 || height < 44) problems.push(item.outerHTML.slice(0,120));
      }
      if (list.scrollWidth > list.clientWidth + 1) problems.push('overflow ' + group);
      document.querySelector('#atcCloseCategories').click();
    }
    return problems;
  });
  expect(errors).toEqual([]);
});

test('table and compact list share the same entries, filter, pagination and detail focus', async ({page}) => {
  const records = Array.from({length:67}, (_,i) => ({
    id:String(i + 1), tradeName:i ? 'BAR TESTUES ' + (i + 1) : 'EMËR'.repeat(20),
    activeSubstance:'Përbërës'.repeat(12), strength:'100 mg + 150 mg + 300 mg / 5 ml',
    form:'Tabletë', atc:'N03AG01', approvedPopulation:i < 65 ? 'Adult only' : 'Pediatric only',
  }));
  const requests = [];
  await mockAtc(page);
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') return sendSubstances(route, records, query);
    if (query.view === 'registry-detail') return route.fulfill({json:{row:records[Number(query.id) - 1]}});
    const rows = filterRows(records, query, {});
    const start = (Number(query.page) - 1) * Number(query.pageSize);
    const end = start + Number(query.pageSize);
    requests.push([query.page, query.pageSize]);
    return route.fulfill({json:{rows:rows.slice(start, end), pagination:{
      total:rows.length, totalPages:Math.ceil(rows.length / query.pageSize), hasNext:rows.length > end,
    }}});
  });
  await page.route('**/api/dosage**', route => route.fulfill({json:{}}));
  await page.setViewportSize({width:320, height:700});
  await page.goto(BASE + '/klasifikimi.html#N03');
  const items = page.locator('.atc-medicine-button');
  const size = page.getByLabel('Barna për faqe');
  const label = page.locator('#atcMedicinePage');
  await expect(items).toHaveCount(30);
  await expect(label).toHaveText('Faqja 1 / 3');
  await expect(items.first().locator('strong')).toHaveText(records[0].tradeName);
  const adult = page.getByRole('radio', {name:'Vetëm për të rritur'});
  await adult.check();
  await expect(page.locator('#atcMedicinesCount')).toHaveText('65');
  for (const layout of ['list','table']) {
    await page.locator('[data-layout-choice="' + layout + '"]').click();
    const fits = await page.locator('.atc-medicine-row').first().evaluate(el => [el,...el.querySelectorAll('strong, small, .atc-strength, .atc-ingredient, .atc-form-name, .atc-age, .atc-medicine-meta')]
      .every(child => child.scrollWidth <= child.clientWidth + 1 && child.scrollHeight <= child.clientHeight + 1));
    expect(fits).toBeTruthy();
    await assertNoDocumentOverflow(page, layout);
  }
  await page.locator('#atcMedicineNext').click();
  await expect(label).toHaveText('Faqja 2 / 3');
  await page.locator('td.atc-ingredient').first().click();
  await expect(page.locator('#atcDrugTitle')).toHaveText('BAR TESTUES 31');
  await page.keyboard.press('Escape');
  await expect(items.first()).toBeFocused();
  await page.getByRole('button', {name:'Listë kompakte'}).click();
  await expect(adult).toBeChecked();
  await expect(items.first().locator('strong')).toHaveText('BAR TESTUES 31');
  await expect(items.last().locator('strong')).toHaveText('BAR TESTUES 60');
  expect(requests).toEqual([['1','30'],['1','30'],['2','30']]);
  await items.first().click();
  await expect(page.locator('#atcDrugTitle')).toHaveText('BAR TESTUES 31');
  await page.keyboard.press('Escape');
  await expect(items.first()).toBeFocused();
  await page.locator('#atcMedicineNext').click();
  await expect(items).toHaveCount(5);
  await expect(page.locator('#atcMedicineNext')).toBeDisabled();
  await size.selectOption('20');
  await expect(label).toHaveText('Faqja 1 / 4');
  await expect(items).toHaveCount(20);
  await expect(page.locator('#atcMedicines')).toHaveAttribute('data-layout','list');
  await expect(adult).toBeChecked();
  await expect(page).toHaveURL(/#N03$/);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  expect(await size.evaluate(el => getComputedStyle(el).color === getComputedStyle(document.querySelector('.atc-page')).color)).toBe(true);
});

test('active substances span all pages, preserve distinct names and transfer both filters to the registry', async ({page}) => {
  const variants = ['amoxicilin', 'Amoxicilline', 'amoxycillin', 'AMOXICILLIN', 'Amoxicillin sodium',
    'Amoxicillin trihydrate', 'Amoxicillin; Clavulanic acid', 'amoxicilin; Clavulanic acid', ''];
  const rows = [...Array.from({length:151}, (_,i) => 'Substancë ' + i), ...variants].map((activeSubstance, i) => ({
    activeSubstance, id:String(i), tradeName:'TEST ' + i, atc:'J01CA04', form:'Tabletë',
    approvedPopulation:i === 151 ? 'Pediatric only' : 'Adult only',
  }));
  rows.push({id:'other', tradeName:'TEST N', activeSubstance:'Amoxicillin', approvedPopulation:'Pediatric only', atc:'N03AG01'});
  const requests = [];
  await page.setViewportSize({width:320,height:700});
  await mockAtc(page);
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') {
      requests.push([query.atc, query.offset]);
      return sendSubstances(route, rows, query);
    }
    if (query.view === 'registry-detail') return route.fulfill({json:{row:rows.find(item => item.id === query.id)}});
    const all = filterRows(rows, query, {});
    const start = (Number(query.page) - 1) * Number(query.pageSize);
    const end = start + Number(query.pageSize);
    return route.fulfill({json:{rows:all.slice(start, end), pagination:{
      total:all.length, totalPages:Math.ceil(all.length / query.pageSize), hasNext:all.length > end,
    }}});
  });
  await page.route('**/api/dosage**', route => route.fulfill({json:{}}));
  await page.goto(BASE + '/klasifikimi.html#J01');
  const count = page.locator('#atcSubstanceCount');
  const quick = page.locator('#atcSubstanceQuick');
  const open = page.locator('#atcShowSubstances');
  const items = page.locator('#atcSubstanceList .atc-substance-line .atc-substance-choice');
  const results = page.locator('#atcMedicineList .atc-medicine-row');
  const link = page.locator('#atcPathRegistry');
  await expect(count).toHaveText('153');
  await expect(page.locator('#atcMedicinesCount')).toHaveText('160');
  await expect(results).toHaveCount(30);
  await expect(quick.getByRole('button', {name:'Amoxicillin, 6 barna', exact:true})).toBeVisible();
  await page.locator('#atcMedicineNext').click();
  await expect(page.locator('#atcMedicinePage')).toHaveText('Faqja 2 / 6');
  await open.click();
  await expect(items).toHaveCount(153);
  const search = page.locator('#atcSubstanceSearch');
  await search.fill('substance 150');
  await expect(items).toHaveCount(1);
  await search.fill('xxxxx');
  await expect(items).toHaveCount(0);
  await expect(page.locator('#atcSubstanceSummary')).toContainText('Nuk u gjet');
  await search.fill('amoxycillin');
  await expect(items.locator('span')).toHaveText(['Amoxicillin','Amoxicillin; Clavulanic acid']);
  await expect(items.locator('small')).toHaveText(['6 barna','2 barna']);
  const forms = page.locator('#atcSubstanceList .atc-substance-forms button');
  await expect(forms).toHaveCount(0);
  await assertNoDocumentOverflow(page, 'substance menu');
  await search.press('ArrowDown');
  await expect(items.first()).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(forms.locator('span')).toHaveText(['Amoxicillin','Amoxicillin sodium','Amoxicillin trihydrate']);
  await expect(forms.locator('small')).toHaveText(['4 barna','1 bar','1 bar']);
  await expect(forms.first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(results).toHaveCount(4);
  await expect(results.locator('.atc-ingredient')).toHaveText(Array(4).fill('Amoxicillin'));
  await expect(results.locator('.atc-form-name')).toHaveText(Array(4).fill('Tabletë'));
  await expect(results.filter({has:page.getByText('Vetëm për fëmijë', {exact:true})})).toHaveCount(1);
  expect(requests).toEqual([['J01','0'],['J01','150']]);
  await results.first().locator('button').click();
  await expect(page.locator('#atcDrugBody').getByText('amoxicilin',{exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('#atcChildren').check();
  await expect(results).toHaveCount(1);
  await expect(count).toHaveText('1');
  const query = Object.fromEntries(new URL(await link.getAttribute('href'), BASE).searchParams);
  expect(query.atc).toBe('J01');
  expect(JSON.parse(query.columnFilters)).toEqual({
    substance:{mode:'include',values:['Amoxicillin']}, atc:{mode:'exclude',values:['J01CR02']}, population:{mode:'include',values:['Vetëm pediatrik']},
  });
  await page.getByRole('radio', {name:'Për të dyja grupmoshat'}).check();
  await expect(results).toHaveCount(0);
  await expect(page.locator('#atcMedicinesStatus')).toContainText('Amoxicillin');
  await page.locator('#atcAgeReset').click();
  await expect(results).toHaveCount(4);
  await expect(count).toHaveText('153');
  await quick.getByRole('button', {name:/Hiq filtrin/}).click();
  await expect(results).toHaveCount(30);
  await expect(link).toHaveAttribute('href','/index.html?atc=J01');
  await quick.getByRole('button',{name:'Amoxicillin, 6 barna'}).click();
  await expect(results).toHaveCount(6);
  await changeGroup(page, 'N');
  await expect(link).toHaveAttribute('href','/index.html?atc=N');
  await expect(count).toHaveText('1');
  await expect(quick.getByRole('button',{name:'Amoxicillin, 1 bar'})).toBeVisible();
  await expect(results).toHaveText([/TEST N/]);
  await assertNoDocumentOverflow(page, 'substance selection');
});

test('incomplete or stale substance lists never replace the active group and mismatched results are rejected', async ({page}) => {
  let fail = true;
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await mockAtc(page);
  await page.route('**/api/drug-search**', async route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets' && query.atc === 'N') {
      if (fail) {
        fail = false;
        return route.fulfill({json:{column:'substance',meta:{completeRegistry:true},offset:0,total:2,hasMore:false,
          values:[{value:'Gabim',count:1}] }});
      }
      await pending;
      return sendSubstances(route, [{atc:'N03AG01',activeSubstance:'E vjetër'}], query);
    }
    if (query.view === 'registry-page' && query.columnFilters) {
      return route.fulfill({json:{rows:[{id:'test',tradeName:'TEST',atc:'A01AA01',activeSubstance:'Tjetër'}]}});
    }
    return route.fallback();
  });
  await page.goto(BASE + '/klasifikimi.html#N');
  const quick = page.locator('#atcSubstanceQuick');
  await expect(page.locator('#atcSubstanceRetry')).toBeVisible();
  await expect(page.locator('#atcMedicineList .atc-medicine-row')).toHaveCount(2);
  await expect(quick).toBeEmpty();
  const requested = page.waitForRequest(req => req.url().includes('view=registry-facets'));
  await page.locator('#atcSubstanceRetry').click();
  await requested;
  await changeGroup(page, 'A');
  await expect(quick).toContainText('Substancë testuese');
  release();
  await page.locator('#atcShowSubstances').click();
  await expect(page.locator('#atcSubstanceCode')).toHaveText('A');
  await page.keyboard.press('Escape');
  await expect(page.locator('#atcShowSubstances')).toBeFocused();
  await quick.locator('button').click();
  await expect(page.locator('#atcMedicineRetry')).toBeVisible();
  await expect(page.locator('#atcMedicineList .atc-medicine-row')).toHaveCount(0);
  await expect(quick).not.toContainText('E vjetër');
});


test('ATC families keep the name and optional disclosure independent, with exact counts and filters', async ({page}) => {
  await mockAtc(page);
  const variants = [
    ['Pantoprazole', 4], ['Pantoprazole sodium', 11], ['Pantoprazole sodium BP', 1],
    ['Pantoprazole sodium sesquihydrate', 32], ['Pantoprazol', 1], ['Pantoprazol sodium', 1],
    ['Pantoprazole sodium sesquihydrate (equivalent to pantoprazole 40 mg)', 1],
    ['Pantoprazole sodium sesquihydrate (on the basis of assay 100%)', 1],
    ['Pantoprazole sodium sesquihydrate; Equivalent to Pantoprazole', 1],
    ['Pantoprazole sodium sesquihydrate; Equivalent to Pantoprazole; Macrogol 400', 1],
    ['Pantoprazole sodium sesquihydrate*', 1],
    ['Pantoprazole; TEST', 1], ['Rabeprazole sodium', 2], ['Rabeprazole sodium monohydrate', 1],
  ];
  const rows = variants.flatMap(([name,n],i) => Array.from({length:n}, (_,j) => ({
    id:i + '-' + j, tradeName:'TEST ' + i, atc:i > 11 ? 'A02BC04' : 'A02BC02',
    approvedPopulation:i < 2 ? 'Adult only' : 'Pediatric and adult both', activeSubstance:name,
  })));
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') return sendSubstances(route, rows, query);
    const all = filterRows(rows, query, {});
    const start = (Number(query.page) - 1) * Number(query.pageSize);
    const end = start + Number(query.pageSize);
    return route.fulfill({json:{rows:all.slice(start,end), pagination:{
      total:all.length, totalPages:Math.ceil(all.length / query.pageSize), hasNext:all.length > end,
    }}});
  });
  await page.setViewportSize({width:390,height:844});
  await page.goto(BASE + '/klasifikimi.html#A02');
  const total = page.locator('#atcMedicinesCount');
  const menu = page.locator('#atcSubstancePicker');
  const open = page.locator('#atcShowSubstances');
  const search = page.locator('#atcSubstanceSearch');
  const toggle = menu.locator('.atc-forms-toggle').first();
  const children = menu.locator('.atc-substance-forms:not([hidden]) button');
  await expect(page.locator('#atcSubstanceCount')).toHaveText('3');
  await open.click();
  await expect(menu.locator('.atc-substance-line small')).toHaveText(['55 barna','1 bar','3 barna']);
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await search.fill('sesquihydrate');
  await expect(menu.locator('.atc-substance-line')).toHaveCount(1);
  await expect(children).toHaveCount(0);
  await toggle.click();
  await expect(children).toHaveCount(11);
  await expect(children.first()).toContainText('sesquihydrate');
  await expect(total).toHaveText('59');
  await assertNoDocumentOverflow(page,'expanded forms');
  await toggle.click();
  await expect(children).toHaveCount(0);
  await menu.locator('.atc-substance-choice').first().click();
  await expect(total).toHaveText('55');
  await expect(page.locator('#atcMedicinePage')).toHaveText('Faqja 1 / 2');
  const query = Object.fromEntries(new URL(await page.locator('#atcPathRegistry').getAttribute('href'),BASE).searchParams);
  expect(JSON.parse(query.columnFilters).substance.values).toHaveLength(11);
  expect(filterRows(rows, query, {})).toHaveLength(55);
  await page.getByRole('radio', {name:'Vetëm për të rritur'}).check();
  await expect(total).toHaveText('15');
  await expect(page.locator('#atcSubstanceCount')).toHaveText('1');
  await open.click();
  await expect(toggle).toHaveText('2 forma');
  const filtered = new URL(await page.locator('#atcPathRegistry').getAttribute('href'), BASE);
  expect(JSON.parse(filtered.searchParams.get('columnFilters')).substance.values).toHaveLength(2);
  await menu.locator('.atc-substance-choice').first().click();
  await expect(page.locator('#atcSubstanceQuick .atc-substance-selected')).toHaveCount(0);
  await page.locator('#atcSubstanceQuick button').first().click();
  await page.getByRole('radio', {name:'Të gjitha'}).check();
  await expect(total).toHaveText('55');
  await expect(page.locator('#atcSubstanceCount')).toHaveText('3');
  await open.click();
  await expect(children).toHaveCount(0);
  await toggle.click();
  await children.filter({hasText:'32 barna'}).click();
  await expect(total).toHaveText('32');
  await expect(page.locator('.atc-ingredient').first()).toHaveText('Pantoprazole sodium sesquihydrate');
  await open.click();
  await expect(children).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
});


test('combinations and unclear records stay separate from a single ingredient within an ATC group', async ({page}) => {
  await mockAtc(page);
  const rows = [
    ['Amoxicillin', 'J01CA04'], ['Amoxicillin trihydrate','J01CA04'],
    ['Amoxicillin; Clavulanic acid','J01CR02'], ['Amoxicillin Trihydrate; Potassium Clavulanate','J01CR02'],
    ['Amoxicillin','J01CR02'], ['Amoxicillin; TEST','J01CR02'],
    ['Clavulanic acid; Amoxicillin','J01CR02'], ['Potassium clavulanate + Amoxicillin trihydrate','J01CR02'],
  ].map(([activeSubstance,atc],i) => ({id:String(i),tradeName:'TEST ' + i, activeSubstance,atc,
    approvedPopulation:i < 6 ? 'Adult only' : 'Pediatric and adult both'}));
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') return sendSubstances(route, rows, query);
    const found = filterRows(rows, query, {});
    return route.fulfill({json:{rows:found, pagination:{total:found.length,totalPages:1}}});
  });
  await page.setViewportSize({width:320,height:700});
  await page.goto(BASE + '/klasifikimi.html#J01');
  const open = page.locator('#atcShowSubstances');
  const lines = page.locator('.atc-substance-line');
  const products = page.locator('#atcMedicineList strong');
  const registry = async () => Object.fromEntries(new URL(await page.locator('#atcPathRegistry').getAttribute('href'),BASE).searchParams);
  await expect(page.locator('#atcSubstanceCount')).toHaveText('4');
  await page.getByRole('radio', {name:'Vetëm për të rritur'}).check();
  await open.click();
  await page.locator('#atcSubstanceSearch').fill('Clavulanate + amoxicilin');
  await expect(lines).toHaveCount(1);
  const combination = lines.filter({hasText:'Amoxicillin + Clavulanic acid'});
  await expect(combination.locator('small')).toHaveText('2 barna');
  await combination.locator('.atc-substance-choice').click();
  await expect(products).toHaveText(['TEST 2','TEST 3']);
  expect(filterRows(rows, await registry(), {})).toEqual(rows.slice(2,4));
  await page.getByRole('radio', {name:'Të gjitha'}).check();
  await expect(products).toHaveText(['TEST 2','TEST 3','TEST 6','TEST 7']);
  expect(filterRows(rows, await registry(), {})).toEqual([rows[2],rows[3],rows[6],rows[7]]);
  await open.click();
  await expect(combination.locator('small')).toHaveText('4 barna');
  const toggle = combination.locator('.atc-forms-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await toggle.click();
  const forms = page.locator('.atc-substance-forms:not([hidden]) button');
  await expect(forms).toHaveCount(4);
  await assertNoDocumentOverflow(page, 'reordered combinations in narrow picker');
  await forms.filter({hasText:'Clavulanic acid; Amoxicillin'}).click();
  await expect(products).toHaveText(['TEST 6']);
  expect(filterRows(rows, await registry(), {})).toEqual([rows[6]]);
  await open.click();
  await lines.filter({hasText:'Verifiko përbërjen'}).locator('.atc-substance-choice').click();
  await expect(products).toHaveText(['TEST 4']);
  await expect(page.locator('#atcMedicineList .atc-review-note')).toBeVisible();
  expect(filterRows(rows, await registry(), {})).toEqual([rows[4]]);
  await open.click();
  await lines.locator('.atc-substance-choice').filter({hasText:/^Amoxicillin2 barna/}).click();
  await expect(products).toHaveText(['TEST 0','TEST 1']);
  expect(filterRows(rows, await registry(), {})).toEqual(rows.slice(0,2));
  await assertNoDocumentOverflow(page, 'single and combination results');
});

test('reverse searches work for single registered spellings and never add or drop ingredients', async ({page}) => {
  await mockAtc(page);
  const rows = [
    ['Losartan potassium', 'C09CA01'],
    ['Losartan potassium; Hydrochlorothiazide', 'C09DA01'],
    ['Olmesartan medoxomil; Amlodipine besilate', 'C09DB02'],
    ['Olmesartan medoxomil; Amlodipine besilate; Hydrochlorothiazide', 'C09DX03'],
  ].map(([activeSubstance,atc],index) => ({activeSubstance,atc,id:String(index),tradeName:'Produkt ' + index}));
  await page.route('**/api/drug-search**', route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    if (query.view === 'registry-facets') return sendSubstances(route, rows, query);
    const found = filterRows(rows,query,{});
    return route.fulfill({json:{rows:found,pagination:{total:found.length,totalPages:1}}});
  });
  await page.setViewportSize({width:320,height:700});
  await page.goto(BASE + '/klasifikimi.html#C09');
  await expect(page.locator('#atcSubstanceCount')).toHaveText('4');
  const menu = page.locator('#atcSubstancePicker');
  for (const [query,index] of [
    ['Hydrochlorothiazide / Losartan',1],
    ['Amlodipine + Olmesartan medoxomil',2],
    ['Hydrochlorothiazide + Amlodipine + Olmesartan medoxomil',3],
  ]) {
    await page.locator('#atcShowSubstances').click();
    await page.locator('#atcSubstanceSearch').fill(query);
    const item = menu.locator('.atc-substance-choice');
    await expect(item).toHaveCount(1);
    await expect(item).toContainText(rows[index].activeSubstance);
    await expect(menu.locator('.atc-forms-toggle')).toHaveCount(0);
    await item.click();
    await expect(page.locator('#atcMedicineList strong')).toHaveText([rows[index].tradeName]);
    const link = new URL(await page.locator('#atcPathRegistry').getAttribute('href'),BASE);
    expect(filterRows(rows,Object.fromEntries(link.searchParams),{})).toEqual([rows[index]]);
    await assertNoDocumentOverflow(page,'single combination selection');
  }
});
