'use strict';
const {test,expect} = require('@playwright/test');
const path = require('node:path');
const {phase5AuthenticatedSession} = require('./phase5-browser-fixture');
test.use({serviceWorkers:'block'});
test.beforeEach(async ({page}) => {
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth') return route.fulfill({json:phase5AuthenticatedSession()});
    if (url.pathname === '/api/drug-search') {
      const atc=url.searchParams.get('atc');
      const row=atc==='A10AE04'
        ? {atc,activeSubstance:'Insulin Glargine',pdid:'7020',tradeName:'Semglee',strength:'100 Units/ml',form:'Solution for injection',qualityStatus:'published'}
        : {atc,activeSubstance:'Indapamide',pdid:'4436',tradeName:'RAWEL® SR',strength:'1.5 mg',form:'Prolonged-release tablet',qualityStatus:'published'};
      return route.fulfill({json:{ok:true,query:{atc},rows:[row,{...row,strength:'5 mg'}]}});
    }
    if (url.pathname === '/api/user-library') return route.fulfill({json:{ok:true}});
    if (/^\/(?:clinical-pathways[-a-z0-9]*|sidebar-taxonomy-core-v3|sidebar-taxonomy-v3|protokollet-v2|drx-dashboard-stripe)\.(html|js|css)$/.test(url.pathname)) {
      return route.fulfill({path:path.join(__dirname,'..',url.pathname)});
    }
    return route.abort();
  });
});
const visit = async page => {
  await page.goto('http://localhost/clinical-pathways.html?icd=I10');
  await expect(page.locator('#path-title')).toHaveText('Hipertensioni arterial');
};
for (const width of [320,390,841,1280]) test('single sheet, glossary and source isolation at '+width,async ({page})=>{
  await page.setViewportSize({width,height:855});
  await visit(page);
  const click = selector=>page.locator(selector).first().click();
  const fits = async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await fits();
  await expect(page.locator('#sidebar a[href="/clinical-pathways.html"].is-active')).toHaveCount(1);
  if (width<800) {
    await click('#menuButton');
    await expect(page.locator('#sidebar')).toHaveClass(/is-open/);
    await click('#sidebarClose');
  }
  await expect(page.locator('#detail .pl-feature #path-title')).toHaveCount(1);
  await expect(page.locator('#detail .flow')).toHaveCount(1);
  await expect(page.locator('.anchors,.back,.reset,.preview,[role=tab]')).toHaveCount(0);
  await expect(page.locator('.flow #doses')).toHaveCount(1);
  await expect(page.locator('.node')).toHaveCount(32);
  await expect(page.locator('[data-to]')).toHaveCount(38);
  await expect(page.locator('#cp-start')).toContainText('≥110');
  await click('[data-to=office]');
  await expect(page.locator('#cp-office')).toBeFocused();
  await expect(page.locator('.node')).toHaveCount(32);
  if (width>1000) {
    await expect(page.locator('.wires path').first()).toBeAttached();
    await page.locator('#cp-office [data-term=measure]').hover();
    await expect(page.locator('#tooltip')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#tooltip')).toBeHidden();
  }
  await click('#cp-office .info');
  await expect(page.locator('#term-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#cp-office .info')).toBeFocused();
  await click('.meds');
  await expect(page.locator('#doses')).toBeFocused();
  await expect(page).toHaveURL('http://localhost/clinical-pathways.html?icd=I10');
  await click('#doses [data-term=TZD]');
  await click('dialog .primary');
  await expect(page.locator('.products .link')).toHaveCount(1);
  await expect(page.locator('.products')).toContainText('RAWEL');
  await page.keyboard.press('Escape');
  await expect(page.locator('#doses [data-term=TZD]')).toBeFocused();
  await expect(page.locator('.hf')).toContainText('36 orë');
  await click('.hf [data-term=ARNI]');
  await expect(page.locator('#term-dialog')).toContainText('HFrEF');
  await expect(page.locator('#term-dialog')).toContainText('49/51 mg · 2 herë në ditë');
  await click('dialog .primary');
  await expect(page.locator('#term-dialog')).toContainText('36 orë');
  await page.keyboard.press('Escape');
  await page.selectOption('#guideline','nice');
  await expect(page.locator('.node')).toHaveCount(40);
  await expect(page.locator('[data-to]')).toHaveCount(64);
  await click('[data-to=severe]');
  await expect(page.locator('#cp-severe')).toContainText('≥120');
  await click('[data-to=organs]');
  await click('[data-to=pending]');
  await expect(page.locator('#cp-pending')).toBeFocused();
  await click('#theme');
  await fits();
  await click('#toggleCatalog');
  await page.fill('#search','I10');
  await expect(page.locator('.item')).toHaveCount(1);
  await page.fill('#search','astma');
  await expect(page.locator('.item')).toContainText('Në përgatitje');
  await expect(page.locator('a.item,.node')).toHaveCount(0);
});
test('draft unavailable offline, including an open monograph',async({page,context})=>{
  await visit(page);
  await page.locator('.open-drug').first().click();
  await expect(page.locator('#term-dialog')).toBeVisible();
  await context.setOffline(true);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.flow')).toHaveCount(0);
  await expect(page.locator('.empty')).toContainText('Pa internet');
});
test('all drug class cards show the example, amount and frequency in place',async({page})=>{
  await visit(page);
  const names = new Set();
  for (const guide of ['esc','nice']) {
    await page.selectOption('#guideline',guide);
    for (const button of await page.locator('#doses .term').all()) {
      const key=await button.getAttribute('data-term');
      names.add(key);
      const expected=await button.evaluate(el=>{
        const d=window.DRxPathwayData;
        const m=d.meds[d.classes[el.dataset.term].atc], ex=m.example || m.study;
        return m.name+' · '+ex.amount+' · '+ex.times+' herë në ditë';
      });
      await button.click();
      await expect(page.locator('#term-dialog .sample strong')).toHaveText(expected);
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
  }
  expect([...names].sort()).toEqual(['ACEi','ARB','ARNI','CCB','MRA','TZD','alpha','beta','thiazide']);
  await expect(page.locator('#cp-addRas [data-term=ACEi]')).toHaveCount(1);
  await expect(page.locator('#cp-addCcb [data-term=CCB]')).toHaveCount(2);
  await page.locator('#cp-ras [data-term=ARB]').last().click();
  await expect(page.locator('#term-dialog')).toContainText('Losartan · 50 mg · 1 herë në ditë');
  await expect(page.locator('#term-dialog')).toContainText('Mos kombino ACEi me ARB');
  await expect(page).toHaveURL('http://localhost/clinical-pathways.html?icd=I10&source=nice');
});
for (const width of [320,1280]) test('adult E10 sheet, emergency branches and isolated formulary at '+width,async({page,context})=>{
  await page.setViewportSize({width,height:820});
  await visit(page);
  await page.locator('#toggleCatalog').click();
  await page.fill('#search','E10');
  await expect(page.locator('.item')).toHaveCount(1);
  await page.locator('.item').click();
  await expect(page).toHaveURL(/\?icd=E10$/);
  await page.reload();
  await expect(page.locator('#path-title')).toHaveText('Diabeti mellitus tip 1');
  await expect(page.locator('.notice')).toContainText('Draft');
  await expect(page.locator('.node')).toHaveCount(28);
  await expect(page.locator('[data-to]')).toHaveCount(34);
  await expect(page.locator('#detail')).not.toContainText(/hipertension|ARNI|HFrEF|Ramipril/i);
  await expect(page.locator('.flow #doses .med-row')).toHaveCount(3);
  await page.locator('[data-to=swallow]').click();
  await page.locator('[data-to=rescue]').click();
  await expect(page.locator('#cp-rescue')).toBeFocused();
  await expect(page.locator('#cp-rescue')).toContainText('Asgjë nga goja');
  await page.locator('#cp-rescue [data-term=glucagon]').click();
  await expect(page.locator('#term-dialog .sample')).toContainText('1 mg në muskul');
  await page.locator('#term-dialog .primary').click();
  await expect(page.locator('.products')).toContainText('nuk u konfirmua');
  await page.keyboard.press('Escape');
  await page.locator('#cp-regimen [data-term=basal]').click();
  await expect(page.locator('.sample strong')).toHaveText('Insulinë glargine · Dozë individuale · 1 herë në ditë');
  await page.locator('#term-dialog .primary').click();
  await expect(page.locator('#term-dialog')).not.toContainText(/Entresto|hipertension|HFrEF/);
  await expect(page.locator('.products a')).toHaveCount(1);
  await expect(page.locator('.products')).toContainText('Semglee');
  await page.keyboard.press('Escape');
  await page.locator('.meds').last().click();
  await expect(page.locator('#doses')).toBeFocused();
  await expect(page.locator('#doses')).toContainText('për të gjitha insulinat së bashku');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('#doses [data-term=bolus]').click();
  await expect(page.locator('.sample strong')).toContainText('Para vakteve');
  await context.setOffline(true);
  await expect(page.locator('dialog[open],.flow,#doses')).toHaveCount(0);
  await expect(page.locator('.empty')).toContainText('Pa internet');
});

const libraryUrl='http://localhost/clinical-pathways.html';
for (const width of [320,390,1024,1366]) test('chapter picker and continuous reader at '+width,async({page})=>{
  await page.setViewportSize({width,height:850});
  await page.goto(libraryUrl);
  await expect(page.locator('#directory')).toBeVisible();
  await expect(page.locator('#detail')).toBeHidden();
  await expect(page.locator('#chapterTotal')).toHaveText('10');
  await expect(page.locator('#catalog .item')).toHaveCount(27);
  await expect(page.locator('#catalog a')).toHaveCount(2);
  const category='Endokrinologji';
  if (width>980) {
    await page.locator('#chapters [data-category="'+category+'"]').click();
    await expect(page.locator('#chapters [aria-pressed=true]')).toContainText(category);
  } else await page.selectOption('#category',category);
  await expect(page.locator('#catalog .item')).toHaveCount(4);
  await expect(page.locator('#diseaseHeading')).toHaveText(category);
  await page.locator('[data-show=diagram]').click();
  await expect(page.locator('.item')).toHaveCount(1);
  await page.locator('a[data-disease=dm1]').click();
  await expect(page).toHaveURL(libraryUrl+'?icd=E10');
  await expect(page.locator('#directory')).toBeHidden();
  await expect(page.locator('#routeTitle')).toHaveText('Diabeti mellitus tip 1');
  await expect(page.locator('.chapter-button')).toHaveText(category);
  await page.selectOption('#sectionPicker','cp-regimen');
  await expect(page.locator('#cp-regimen')).toBeFocused();
  await expect(page.locator('#cp-regimen')).toBeInViewport();
  await expect(page.locator('#sectionPicker')).toHaveValue('cp-regimen');
  await expect(page.locator('.node')).toHaveCount(28);
  await page.selectOption('#sectionPicker','doses');
  await expect(page.locator('#doses')).toBeFocused();
  await expect(page.locator('#sectionPicker')).toHaveValue('doses');
  await page.goBack();
  await expect(page.locator('#directory')).toBeVisible();
  await expect(page.locator('#category')).toHaveValue(category);
  await expect(page.locator('.item')).toHaveCount(1);
  await page.goForward();
  await expect(page.locator('#path-title')).toHaveText('Diabeti mellitus tip 1');
  await page.locator('.chapter-button').click();
  await expect(page.locator('.item')).toHaveCount(4);
  await page.locator('[data-show=pending]').click();
  await expect(page.locator('.item')).toHaveCount(3);
  await expect(page.locator('#catalog a,.flow')).toHaveCount(0);
  await page.fill('#search','I10');
  await page.locator('.cp-no-results button').click();
  await expect(page.locator('#catalog .item')).toHaveCount(27);
  await page.fill('#search','hipertension');
  await page.locator('a.item').click();
  await expect(page.locator('#sectionPicker')).toHaveValue('cp-start');
  await expect(page.locator('.node')).toHaveCount(32);
  await page.selectOption('#guideline','nice');
  await page.reload();
  await expect(page.locator('#guideline')).toHaveValue('nice');
  await expect(page.locator('#sectionPicker')).toHaveValue('cp-triage');
  await expect(page.locator('.node')).toHaveCount(40);
  await page.locator('.library-button').click();
  await expect(page.locator('#category')).toHaveValue('');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('unsupported or missing diagnosis never displays a different clinical diagram',async({page})=>{
  await page.goto(libraryUrl+'?icd=E11');
  await expect(page.locator('.item')).toHaveCount(1);
  await expect(page.locator('.item')).toContainText('Në përgatitje');
  await expect(page.locator('.flow,a.item')).toHaveCount(0);
  await page.goto(libraryUrl+'?icd=XYZ');
  await expect(page.locator('.cp-no-results')).toBeVisible();
  await expect(page.locator('.flow')).toHaveCount(0);
  await page.locator('#clearSearch').click();
  await page.locator('#theme').click();
  await page.keyboard.press('Control+k');
  await expect(page.locator('#search')).toBeFocused();
  await page.fill('#search','T1DM');
  await page.locator('a.item').click();
  await expect(page.locator('#path-title')).toHaveText('Diabeti mellitus tip 1');
  await page.keyboard.press('Control+k');
  await expect(page.locator('#search')).toBeFocused();
  await expect(page.locator('#search')).toHaveValue('');
});
