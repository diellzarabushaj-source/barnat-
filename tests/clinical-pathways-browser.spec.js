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
      const row={atc,activeSubstance:'Indapamide',pdid:'4436',tradeName:'RAWEL® SR',strength:'1.5 mg',form:'Prolonged-release tablet',qualityStatus:'published'};
      return route.fulfill({json:{ok:true,query:{atc},rows:[row,{...row,strength:'5 mg'}]}});
    }
    if (/^\/clinical-pathways[-a-z0-9]*\.(html|js|css)$/.test(url.pathname)) {
      return route.fulfill({path:path.join(__dirname,'..',url.pathname)});
    }
    return route.abort();
  });
});
const visit = async page => {
  await page.goto('http://localhost/clinical-pathways.html');
  await expect(page.locator('#path-title')).toHaveText('Hipertensioni arterial');
};
for (const width of [320,390,1280]) test('HTN diagram, glossary and source isolation at '+width,async ({page})=>{
  await page.setViewportSize({width,height:855});
  await visit(page);
  const click = selector=>page.locator(selector).first().click();
  const fits = async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await fits();
  await click('.preview');
  await expect(page.locator('.node')).toContainText('≥110');
  await fits();
  await click('[data-to=urgent]');
  await expect(page.locator('.urgent.node')).toBeVisible();
  await expect(page.locator('.choice')).toHaveCount(0);
  await click('.back');
  await click('[data-to=office]');
  await fits();
  if (width>1000) {
    await page.locator('[data-term=measure]').hover();
    await expect(page.locator('#tooltip')).toBeVisible();
  }
  await click('.meds');
  await click('[data-term=TZD]');
  await click('dialog .primary');
  await expect(page.locator('.products .link')).toHaveCount(1);
  await expect(page.locator('.products')).toContainText('RAWEL');
  await page.keyboard.press('Escape');
  await expect(page.locator('.meds')).toBeFocused();
  await page.selectOption('#guideline','nice');
  await expect(page.locator('.node')).toHaveCount(0);
  await click('.preview');
  await expect(page.locator('[data-node=triage]')).toBeVisible();
  await click('[data-to=severe]');
  await expect(page.locator('.node')).toContainText('≥120');
  await click('[data-to=organs]');
  await click('[data-to=pending]');
  await expect(page.locator('.choice')).toHaveCount(0);
  await click('#theme');
  await fits();
  if(width<841) await click('#toggleCatalog');
  await page.fill('#search','I10');
  await expect(page.locator('.item')).toHaveCount(1);
  await page.fill('#search','astma');
  await click('.item');
  await expect(page.locator('.node')).toHaveCount(0);
  await expect(page.locator('.empty')).toBeVisible();
});
test('draft unavailable offline, including an open monograph',async({page,context})=>{
  await visit(page);
  await page.locator('.preview').click();
  await page.locator('.meds').click();
  await context.setOffline(true);
  await expect(page.locator('dialog')).toBeHidden();
  await expect(page.locator('.flow')).toHaveCount(0);
  await expect(page.locator('.empty')).toContainText('Pa internet');
});
