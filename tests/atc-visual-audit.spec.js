const { test, expect } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs');

const BASE = 'http://127.0.0.1:4173';
const OUTPUT = '/tmp/atc-visual';
fs.mkdirSync(OUTPUT, { recursive:true });

test.use({ serviceWorkers:'block' });

async function mockAtc(page) {
  await page.route('**/api/drug-search**', route => {
    const code = new URL(route.request().url()).searchParams.get('atc');
    const rows = ['20 mg', '40 mg'].map((strength, index) => ({
      id:String(index + 1), tradeName:'PRODUKT TESTUES', activeSubstance:'Substancë testuese',
      strength, form:'Tabletë', atc:code + 'AA01',
    }));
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
  await expect(page.locator('#atcGroupSelect')).toHaveValue('N');
  await expect(page.locator('[data-category-card="N02"]')).toHaveClass(/is-active/);
  await expect(page.locator('[data-subdivision-code="N02A"]')).toBeVisible();
  await expect(page.locator('#metricClassified')).toHaveText(await page.evaluate(() => (3920).toLocaleString('sq-XK')));
  await expect(page.locator('#metricUnclassified')).toHaveText('83');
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

    await expect(page.locator('#atcGroupSelect option')).toHaveCount(14);
    await expect(page.locator('#atcGroupSelect option:checked')).toContainText('Sistemi nervor');
    await expect(page.locator('[data-category-card="N02"] .category-count')).toHaveText('126 barna');
    await expect(page.locator('[data-category-card="N02"] .category-meter')).toBeVisible();
    await expect(page.locator('[data-category-card="N01"] .category-meter')).toHaveCount(0);
    await expect(page.locator('#atcMedicineList .atc-strength')).toHaveText(['20 mg', '40 mg']);
    await expect(page.locator('#atcMedicineList .atc-medicine-copy small').first()).toContainText('Substancë testuese · Tabletë');
    await expect(page.locator('#categoryHero .hero-code')).toHaveText('N02');
    await expect(page.locator('#categoryHero .hero-copy h2')).toContainText('Analgjetikë');
    await expect(page.locator('#categoryHero a[href="/index.html?atc=N02"]')).toBeVisible();
    await expect(page.locator('[data-subdivision-code="N02A"].subdivision-parent')).toBeVisible();
    await expect(page.locator('[data-subdivision-code="N02AA"].subdivision-child')).toBeVisible();
    await expect(page.locator('#atcPathItems [data-path-code="N"]')).toBeVisible();
    await expect(page.locator('#atcPathItems [data-path-code="N02"]')).toHaveClass(/is-current/);
    await expect(page.locator('#atcPathRegistry')).toHaveAttribute('href', '/index.html?atc=N02');

    await page.locator('[data-subdivision-code="N02AA"]').click();
    await expect(page.locator('#atcPathRegistry')).toHaveAttribute('href', '/index.html?atc=N02AA');
    await expect(page.locator('[data-subdivision-code="N02AA"]')).toHaveAttribute('aria-current', 'location');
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
    await expect(page.locator('[data-category-card="A10"]')).toHaveClass(/is-active/);
    await expect(page.locator('[data-subdivision-code="A10A"]')).toBeVisible();

    await page.locator('#atcGroupSelect').selectOption('A');
    await expect(page.locator('#atcPath')).toBeHidden();
    await expect(page.locator('#atcPathRegistry')).toHaveAttribute('href','/index.html?atc=A');
    await expect(page.locator('#atcSelection .atc-emblem svg')).toBeVisible();
    await expect(page.locator('#atcMedicineList .atc-strength')).toHaveText(['20 mg', '40 mg']);
    await page.evaluate(() => window.scrollTo(0,0));
    const medicines = await page.locator('#atcMedicines').boundingBox();
    const categories = await page.locator('.atc-category-browser').boundingBox();
    if (profile.width >= 1120) {
      expect(Math.abs(medicines.y - categories.y)).toBeLessThan(2);
      expect(medicines.x + medicines.width).toBeLessThan(categories.x);
    } else {
      expect(categories.y).toBeGreaterThanOrEqual(medicines.y + medicines.height);
      await expect(page.locator('#atcShowCategories')).toBeVisible();
    }
    if (profile.width < 760) {
      const second = await page.locator('.atc-medicine-button').nth(1).boundingBox();
      expect(second.y + second.height).toBeLessThan(profile.height - 68);
    }
    if (profile.width < 940) {
      await page.locator('#menuButton').click();
      await expect(page.locator('#sidebar')).toHaveClass(/is-open/);
      await expect(page.locator('#sidebarBackdrop')).toBeVisible();
      await page.locator('#sidebarClose').click();
    }

    await page.screenshot({ path:path.join(OUTPUT, `${profile.name}-classification-v2.png`), fullPage:true });
  });
}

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
  await expect(page.locator('[data-category-card="N02"] .category-count')).toHaveText('5 barna');
  await expect(page.locator('[data-category-card="N01"] .category-count')).not.toHaveText('0 barna');
});
