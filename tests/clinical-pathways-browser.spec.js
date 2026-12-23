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
// The guide opens with one card per branch. A click shows the steps, a click on a step its text.
const whole = async page => {
  const map=page.locator('.tool.whole');
  await map.click();
};
const branch = async (page,id) => {
  const name=await page.evaluate(step=>document.getElementById('cp-'+step).closest('.branch').querySelector('.pill').id,id);
  const face=page.locator('#'+name+' .face');
  if (await face.getAttribute('aria-expanded')==='false') await face.click({position:{x:30,y:20}});
  await expect(page.locator('#cp-'+id)).toBeVisible();
};
const open = async (page,id) => {
  await branch(page,id);
  const face=page.locator('#cp-'+id+' .face');
  if (await face.getAttribute('aria-expanded')==='false') await face.click({position:{x:30,y:24}});
  await expect(page.locator('#cp-'+id+' .text')).toBeVisible();
};
for (const width of [320,390,841,1280]) test('single sheet, glossary and source isolation at '+width,async ({page})=>{
  await page.setViewportSize({width,height:855});
  await visit(page);
  const click = selector=>page.locator(selector).first().click();
  const fits = async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await fits();
  // First view: six branches in full sentences, no steps yet.
  await expect(page.locator('.pill .text')).toHaveCount(6);
  await expect(page.locator('.pill .text').first()).toBeVisible();
  await expect(page.locator('.cell:visible')).toHaveCount(0);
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
  await branch(page,'start');
  await click('[data-to=office]');
  await expect(page.locator('#cp-office')).toBeFocused();
  await expect(page.locator('.node')).toHaveCount(32);
  if (width>1000) {
    await expect(page.locator('.wires path').first()).toBeAttached();
    // Any movement of the page closes the short explanation, so wait until the map stands still.
    await expect(async()=>{
      await page.mouse.move(2,2);
      await page.locator('#cp-office [data-term=measure]').hover();
      await expect(page.locator('#tooltip')).toBeVisible({timeout:400});
    }).toPass({timeout:8000});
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
  await expect(page.locator('.all-meds .med-row').first()).toBeHidden();
  await click('.all-meds summary');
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
  await branch(page,'triage');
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
  await page.locator('.all-meds summary').click();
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
    await page.locator('.all-meds summary').click();
    for (const button of await page.locator('#doses .term').all()) {
      const key=await button.getAttribute('data-term');
      names.add(key);
      const expected=await button.evaluate(el=>{
        const d=window.DRxPathwayData;
        const m=d.meds[d.classes[el.dataset.term].atc], ex=m.example || m.study;
        return m.name+' · '+ex.amount+' · '+ex.times+' herë në ditë';
      });
      await button.click();
      await expect(page.locator('#term-dialog .sample strong').first()).toHaveText(expected);
      await expect(page.locator('#term-dialog .sample')).toHaveCount(key==='ACEi' ? 2 : 1);
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
  }
  expect([...names].sort()).toEqual(['ACEi','ARB','ARNI','CCB','MRA','TZD','alpha','beta','thiazide']);
  await expect(page.locator('#cp-addRas [data-term=ACEi]')).toHaveCount(1);
  await expect(page.locator('#cp-addCcb [data-term=CCB]')).toHaveCount(1);
  await open(page,'ras');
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
  await expect(page.locator('.flow #doses .med-row')).toHaveCount(4);
  await branch(page,'triage');
  await page.locator('[data-to=swallow]').click();
  await page.locator('[data-to=rescue]').click();
  await expect(page.locator('#cp-rescue')).toBeFocused();
  await expect(page.locator('#cp-rescue')).toContainText('Asgjë nga goja');
  await page.locator('#cp-rescue [data-term=glucagon]').click();
  await expect(page.locator('#term-dialog .sample')).toContainText('1 mg në muskul');
  await page.locator('#term-dialog .primary').click();
  await expect(page.locator('.products')).toContainText('nuk u konfirmua');
  await page.keyboard.press('Escape');
  await open(page,'regimen');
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
  await page.locator('.all-meds summary').click();
  await page.locator('#doses [data-term=bolus]').click();
  await expect(page.locator('.sample strong')).toContainText('Para vakteve');
  await context.setOffline(true);
  await expect(page.locator('dialog[open],.flow,#doses')).toHaveCount(0);
  await expect(page.locator('.empty')).toContainText('Pa internet');
});

for (const width of [320,1280]) test('insulin dosing: short rows, full explanation on click at '+width,async({page})=>{
  await page.setViewportSize({width,height:820});
  await page.goto('http://localhost/clinical-pathways.html?icd=E10');
  const rows=page.locator('#doses [data-dose]');
  await expect(rows).toHaveCount(13);
  await expect(page.locator('.rung')).toHaveCount(4);
  await expect(page.locator('#doses [data-dose=first]')).toContainText('Semglee1 herë në ditë+NovoRapidPara vakteve');
  await expect(page.locator('.rung').first()).toContainText('Nuk funksionon: Rregullo dozën.');
  await expect(page.locator('#doses .figures')).toContainText('35');
  for (const row of await rows.all()) {
    await row.click();
    await expect(page.locator('#term-dialog .explain .text p').first()).toBeVisible();
    await expect(page.locator('#term-dialog .refs a').first()).toHaveAttribute('href',/^https:/);
    await expect(page.locator('#term-dialog')).toContainText('Draft');
    await page.keyboard.press('Escape');
    await expect(row).toBeFocused();
  }
  await page.locator('[data-dose=lunch]').click();
  await expect(page.locator('#term-dialog')).toContainText('70 g ÷ 14 = 5 njësi');
  await page.keyboard.press('Escape');
  await open(page,'regimen');
  await expect(page.locator('#cp-regimen .text')).toContainText('bazale (Semglee) + analog i shpejtë para vakteve (NovoRapid)');
  await page.locator('#cp-regimen .dose-link').click();
  await expect(page.locator('#doses')).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('a medicine group is followed once by a known example',async({page})=>{
  await visit(page);
  await branch(page,'dual');
  await page.locator('#cp-dual .face').press('Enter');
  await expect(page.locator('#cp-dual .text')).toContainText('ACEi (enalapril) ose ARB (losartan)');
  await expect(page.locator('#cp-dual .text')).toContainText('CCB (amlodipinë) ose diuretik tiazidik a i ngjashëm (indapamid)');
  await page.locator('#cp-dual [data-term=ACEi]').click();
  await expect(page.locator('#term-dialog')).toContainText('Enalapril, ramipril, lisinopril, perindopril');
  await page.locator('#term-dialog .substance').click();
  await expect(page.locator('#term-dialog')).toContainText('Ramipril · C09AA05');
  await page.keyboard.press('Escape');
  await page.goto('http://localhost/clinical-pathways.html?icd=I10&source=nice');
  await open(page,'ras');
  // ACEi and ARB come twice in the text, the examples only once.
  await expect(page.locator('#cp-ras .text .eg')).toHaveText([' (enalapril)',' (losartan)']);
});

test('medicines step by step: an example, what to check and what to add',async({page})=>{
  for (const [query,first,added,last] of [['',['Losartan50 mg, 1 herë në ditë','Amlodipinë5 mg, 1 herë në ditë'],'Indapamid1,5 mg, 1 herë në ditë','Spironolakton'],
    ['&source=nice',['Losartan50 mg, 1 herë në ditë','Amlodipinë5 mg, 1 herë në ditë'],'Indapamid1,5 mg, 1 herë në ditë','Doksazosin']]) {
    await page.goto('http://localhost/clinical-pathways.html?icd=I10'+query);
    const steps=page.locator('.rung');
    await expect(steps.first().locator('.drug')).toHaveText(first);
    await expect(steps.first()).toContainText('enalapril (ACEi), por kurrë të dyja bashkë');
    await expect(steps.first().locator('.works')).toContainText('Vazhdo njësoj');
    await expect(steps.first().locator('.fails')).toContainText('Shto barin');
    const third=steps.filter({hasText:'Shto barin e tretë'}).filter({has:page.locator('.before')});
    await expect(third.locator('.drug:not(.before)')).toHaveText([added]);
    await expect(third.locator('.before')).toHaveText(['Losartanvazhdon','Amlodipinëvazhdon']);
    await expect(steps.last()).toContainText(last);
    for (const card of await page.locator('.rung-card').all()) {
      await card.click();
      await expect(page.locator('#term-dialog .explain .text p').first()).toBeVisible();
      await expect(page.locator('#term-dialog .refs a').first()).toHaveAttribute('href',/^https:/);
      await page.keyboard.press('Escape');
      await expect(card).toBeFocused();
    }
  }
});

const libraryUrl='http://localhost/clinical-pathways.html';
for (const width of [320,768,1366]) test('light default and collapsible chapters at '+width,async({page})=>{
  await page.setViewportSize({width,height:830});
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto(libraryUrl);
  const toggle=page.getByRole('button',{name:'Kapitujt klinikë',exact:true});
  const control=page.locator(width>980?'#chapters':'#category');
  const theme=page.locator('#theme');
  await expect(control).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('#catalog .item').first()).toHaveCSS('background-color','rgb(255, 255, 255)');
  await expect(theme).toHaveAttribute('aria-pressed','false');
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  if (width>980) await page.locator('#chapters [data-category=Kardiologji]').click();
  else await control.selectOption('Kardiologji');
  await page.locator('[data-show=diagram]').click();
  await page.fill('#search','I10');
  const results=page.locator('#catalog');
  const before=await results.boundingBox();
  await toggle.press('Enter');
  await expect(control).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  const after=await results.boundingBox();
  if (width>980) expect(after.width).toBeGreaterThan(before.width);
  else expect(after.y).toBeLessThan(before.y);
  await expect(page.locator('#diseaseHeading')).toHaveText('Kardiologji');
  await results.locator('a').click();
  await expect(page.locator('#path-title')).toHaveText('Hipertensioni arterial');
  await page.goBack();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(page.locator('#search')).toHaveValue('I10');
  await expect(page.locator('[data-show=diagram]')).toHaveAttribute('aria-pressed','true');
  await toggle.press('Space');
  await expect(control).toBeVisible();
  await expect(page.locator('#category')).toHaveValue('Kardiologji');
  await toggle.click();
  await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(theme).toHaveAttribute('aria-pressed','true');
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await toggle.click();
  await expect(control).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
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

// Mind map: what is on screen, measured from the page itself.
const overlaps = page => page.evaluate(()=>{
  const parts=[...document.querySelectorAll('.flow :is(.node,.hub,.pill)')].map(el=>({id:el.id || el.className,r:el.getBoundingClientRect()}));
  const hit=[];
  parts.forEach((a,i)=>parts.slice(i+1).forEach(b=>{
    if (a.r.left<b.r.right-1 && b.r.left<a.r.right-1 && a.r.top<b.r.bottom-1 && b.r.top<a.r.bottom-1) hit.push(a.id+' × '+b.id);
  }));
  return hit;
});
const maps={esc:'?icd=I10',nice:'?icd=I10&source=nice',e10:'?icd=E10'};
for (const [name,query] of Object.entries(maps)) test('the whole '+name+' map is visible, balanced and free of overlaps',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1440,height:900});
  await page.goto(libraryUrl+query);
  await expect(page.locator('.wires .trunk').first()).toBeAttached();
  // Short view: every branch says what to do, at reading size, inside the window.
  await expect(page.locator('.cell:visible')).toHaveCount(0);
  expect(await overlaps(page)).toEqual([]);
  const brief=await page.evaluate(()=>{
    const map=document.querySelector('.map').getBoundingClientRect(), pills=[...document.querySelectorAll('.pill')];
    return {inside:pills.map(p=>p.getBoundingClientRect()).every(r=>r.left>=map.left && r.right<=map.right && r.top>=map.top && r.bottom<=map.bottom),
      size:16*pills[0].getBoundingClientRect().width/pills[0].offsetWidth,bottom:Math.max(...pills.map(p=>p.getBoundingClientRect().bottom))};
  });
  expect(brief.inside).toBe(true);
  expect(brief.size).toBeGreaterThan(14);
  expect(brief.bottom).toBeLessThan(1040);
  // One branch opens beside its card, the others stay short.
  const second=page.locator('.pill').nth(1);
  await second.locator('.face').click({position:{x:30,y:20}});
  await expect(page.locator('.branch').nth(1).locator('.cell:visible').first()).toBeInViewport();
  await expect(page.locator('.branch').nth(0).locator('.cell:visible')).toHaveCount(0);
  expect(await overlaps(page)).toEqual([]);
  await second.locator('.face').click({position:{x:30,y:20}});
  await expect(page.locator('.cell:visible')).toHaveCount(0);
  await whole(page);
  expect(await overlaps(page)).toEqual([]);
  const seen=await page.evaluate(()=>{
    const map=document.querySelector('.map').getBoundingClientRect(), hub=document.querySelector('.hub').getBoundingClientRect();
    const cards=[...document.querySelectorAll('.node')].map(n=>n.getBoundingClientRect());
    const box={left:Math.min(...cards.map(r=>r.left)),right:Math.max(...cards.map(r=>r.right)),top:Math.min(...cards.map(r=>r.top)),bottom:Math.max(...cards.map(r=>r.bottom))};
    return {inside:cards.every(r=>r.left>=map.left && r.right<=map.right && r.top>=map.top && r.bottom<=map.bottom),
      left:cards.filter(r=>r.right<hub.left).length,right:cards.filter(r=>r.left>hub.right).length,
      ratio:(box.right-box.left)/(box.bottom-box.top),title:Math.min(...[...document.querySelectorAll('.node h3')].map(h=>parseFloat(getComputedStyle(h).fontSize)))*(cards[0].width/document.querySelector('.node').offsetWidth)};
  });
  expect(seen.inside).toBe(true);
  expect(seen.left).toBeGreaterThan(6);
  expect(seen.right).toBeGreaterThan(6);
  expect(seen.ratio).toBeGreaterThan(1);
  expect(seen.ratio).toBeLessThan(2.4);
  expect(seen.title).toBeGreaterThan(8.5);
  await page.locator('.tool.texts').click();
  await expect(page.locator('.cell.open')).toHaveCount(await page.locator('.node').count());
  expect(await overlaps(page)).toEqual([]);
  await page.locator('.tool.whole').click();
  await expect(page.locator('.cell:visible')).toHaveCount(0);
});
test('a card opens with the steps that lead to it; drag, keys and full screen move the map only',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1440,height:800});
  await page.goto(libraryUrl+'?icd=E10');
  await branch(page,'rescue');
  await page.locator('#cp-rescue .face').click();
  await expect(page.locator('.cell.open')).toHaveCount(3);
  for (const id of ['triage','swallow','rescue']) await expect(page.locator('#cp-'+id+' .text')).toBeInViewport({ratio:1});
  await expect(page.locator('#sectionPicker')).toHaveValue('cp-triage');
  expect(await overlaps(page)).toEqual([]);
  const at=()=>page.locator('.map').evaluate(m=>[m.scrollLeft,m.scrollTop]);
  const from=await at(), empty=await page.locator('.map').boundingBox();
  const spot=await page.locator('#cp-hospital .face').boundingBox();
  await page.mouse.move(spot.x+40,spot.y+20);
  await page.mouse.down();
  await page.mouse.move(spot.x+140,spot.y-30,{steps:5});
  await page.mouse.up();
  const to=await at();
  expect(from[0]-to[0]).toBeGreaterThan(60);
  await expect(page.locator('#cp-hospital .face')).toHaveAttribute('aria-expanded','false');
  expect(empty.width).toBeGreaterThan(600);
  await page.locator('.map').focus();
  await page.keyboard.press('0');
  await expect(page.locator('.cell:visible')).toHaveCount(0);
  const zoom=await page.locator('.percent').textContent();
  await page.keyboard.press('+');
  await expect(page.locator('.percent')).not.toHaveText(zoom);
  await page.locator('.tool.wide').click();
  await expect(page.locator('.flow')).toHaveClass(/full/);
  expect((await page.locator('.flow').boundingBox()).width).toBe(1440);
  await page.keyboard.press('Escape');
  await expect(page.locator('.flow')).not.toHaveClass(/full/);
  await expect(page.locator('.tool.wide')).toBeFocused();
});
test('links between branches are named on both cards and drawn on demand',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1440,height:800});
  await page.goto(libraryUrl+'?icd=E10');
  await expect(page.locator('.bridges path')).toHaveCount(0);
  await branch(page,'goals');
  await page.locator('#cp-goals .face').click();
  await expect(page.locator('.bridges path')).toHaveCount(1);
  await page.locator('#cp-goals .cross').click();
  await expect(page.locator('#cp-response')).toBeFocused();
  await expect(page.locator('#cp-response .from')).toContainText('Vjen nga');
  await page.locator('#cp-response .origin-link').click();
  await expect(page.locator('#cp-goals')).toBeFocused();
});
