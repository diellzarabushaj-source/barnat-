'use strict';
const {test,expect} = require('@playwright/test');
const path = require('node:path');
const {phase5AuthenticatedSession} = require('./phase5-browser-fixture');
const core = require('../clinical-pathways-core');
test.use({serviceWorkers:'block'});
test.beforeEach(async ({page}) => {
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth') return route.fulfill({json:phase5AuthenticatedSession()});
    if (url.pathname === '/api/drug-search') {
      const atc=url.searchParams.get('atc');
      const row=atc==='A10AE04'
        ? {atc,activeSubstance:'Insulin Glargine',pdid:'7020',tradeName:'Semglee',strength:'100 Units/ml',form:'Solution for injection',qualityStatus:'published'}
        : atc==='A10BA02'
        ? {atc,activeSubstance:'metformin hydrochloride',pdid:'751',tradeName:'GLUCOPHAGE XR',strength:'500 mg',form:'Prolonged-release tablet',qualityStatus:'published'}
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
// One box of the flowchart by its title, and the text that a click on it opens.
const exact = title => new RegExp('^\\d?'+title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$');
const box = (page,title,part='.flow') => page.locator(part+' .box').filter({has:page.locator('h3',{hasText:exact(title)})}).first();
// The words inside a box open their own card, so the click on the box itself lands on its title.
const press = b => b.locator('.open').click({position:{x:24,y:16}});
const read = async (page,title,part) => {
  await press(box(page,title,part));
  await expect(page.locator('#term-dialog h2')).toHaveText(title);
  return page.locator('#term-dialog');
};
// The whole text of every step, folded under the flowchart.
const steps = async page => {
  await page.locator('#steps > summary').click();
  await expect(page.locator('#steps .step-row').first()).toBeVisible();
};
const fitsWidth = async page => expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
for (const width of [320,390,841,1280]) test('flowchart, glossary and source isolation at '+width,async ({page})=>{
  await page.setViewportSize({width,height:855});
  await visit(page);
  const click = selector=>page.locator(selector).first().click();
  await fitsWidth(page);
  // First view: questions with their answers, in full sentences, without a click.
  await expect(page.locator('.lanes > .col > h2')).toHaveText(['Diagnoza','Barnat hap pas hapi']);
  await expect(page.locator('.lanes .box')).toHaveCount(32);
  await expect(page.locator('.lanes .box.ask')).toHaveCount(11);
  await expect(page.locator('.lanes .box').first()).toHaveText('Tensioni del i lartë');
  await expect(box(page,'A është 140/90 ose më shumë?').locator('.text')).toContainText('Mate 3 herë, ulur, pas 5 minutash pushim.');
  await expect(page.locator('#sidebar a[href="/clinical-pathways.html"].is-active')).toHaveCount(1);
  if (width<800) {
    await click('#menuButton');
    await expect(page.locator('#sidebar')).toHaveClass(/is-open/);
    await click('#sidebarClose');
  }
  await expect(page.locator('#detail .pl-feature #path-title')).toHaveCount(1);
  await expect(page.locator('#detail .flow')).toHaveCount(1);
  await expect(page.locator('.anchors,.back,.reset,.preview,[role=tab],.map,.pill,.rung')).toHaveCount(0);
  await expect(page.locator('.flow #doses')).toHaveCount(1);
  // The emergency answer leads to the treatment in order, not away from the page.
  const urgent=box(page,'Trajto urgjencën tani');
  await expect(urgent.locator('.go')).toHaveText('Hapat me doza');
  await press(urgent);
  await expect(page.locator('#acute')).toBeFocused();
  await expect(page.locator('#acute .organs .box')).toHaveCount(9);
  await expect(page.locator('#acute')).toContainText('Tensioni 180/110 ose më shumë');
  await expect(page.locator('.flow')).not.toContainText(/dërgoje|thirr urgjencën|refero/i);
  await expect(page).toHaveURL('http://localhost/clinical-pathways.html?icd=I10');
  // A box opens its explanation with the sources. The words inside stay explained.
  const dialog=await read(page,'A është 140/90 ose më shumë?');
  await expect(dialog.locator('.refs a').first()).toHaveAttribute('href',/^https:/);
  await expect(dialog).toContainText('1–2 minuta');
  await page.keyboard.press('Escape');
  await expect(box(page,'A është 140/90 ose më shumë?').locator('.open')).toBeFocused();
  await steps(page);
  await expect(page.locator('.step-row')).toHaveCount(32);
  await expect(page.locator('.step-row').first()).toContainText('≥110');
  if (width>1000) {
    // Any movement of the page closes the short explanation, so wait until it stands still.
    await expect(async()=>{
      await page.mouse.move(2,2);
      await page.locator('#steps [data-term=measure]').hover();
      await expect(page.locator('#tooltip')).toBeVisible({timeout:400});
    }).toPass({timeout:8000});
    await page.keyboard.press('Escape');
    await expect(page.locator('#tooltip')).toBeHidden();
  }
  await click('#steps [data-node=office]');
  await expect(page.locator('#term-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#steps [data-node=office]')).toBeFocused();
  await click('.meds');
  await expect(page.locator('#doses')).toBeFocused();
  await expect(page).toHaveURL('http://localhost/clinical-pathways.html?icd=I10');
  // Without a dosing part the button opens the table of medicines itself.
  await expect(page.locator('.all-meds .med-row').first()).toBeVisible();
  await click('.all-meds [data-term=TZD]');
  await click('dialog .primary');
  await expect(page.locator('.products .link')).toHaveCount(1);
  await expect(page.locator('.products')).toContainText('RAWEL');
  await page.keyboard.press('Escape');
  await expect(page.locator('.all-meds [data-term=TZD]')).toBeFocused();
  await expect(page.locator('.hf')).toContainText('36 orë');
  await click('.hf [data-term=ARNI]');
  await expect(page.locator('#term-dialog')).toContainText('HFrEF');
  await expect(page.locator('#term-dialog')).toContainText('49/51 mg · 2 herë në ditë');
  await click('dialog .primary');
  await expect(page.locator('#term-dialog')).toContainText('36 orë');
  await page.keyboard.press('Escape');
  // The other source brings its own questions, limits and steps.
  await page.selectOption('#guideline','nice');
  await expect(page.locator('.lanes .box')).toHaveCount(29);
  await expect(box(page,'A është 180/120 ose më shumë?')).toBeVisible();
  await expect(page.locator('#acute')).toContainText('Tensioni 180/120 ose më shumë');
  await expect(page.locator('#acute')).not.toContainText('180/110 ose më shumë');
  await steps(page);
  await expect(page.locator('.step-row')).toHaveCount(40);
  await click('#theme');
  await fitsWidth(page);
  await click('#toggleCatalog');
  await page.fill('#search','I10');
  await expect(page.locator('.item')).toHaveCount(1);
  await page.fill('#search','dislipidemi');
  await expect(page.locator('.item')).toContainText('Në përgatitje');
  await expect(page.locator('a.item,.box')).toHaveCount(0);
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
    for (const button of await page.locator('.all-meds .term').all()) {
      const key=await button.getAttribute('data-term');
      names.add(key);
      const expected=await button.evaluate(el=>{
        const d=window.DRxPathwayData;
        const m=d.meds[d.classes[el.dataset.term].atc], ex=m.example || m.study;
        const c=d.classes[el.dataset.term];
        return c.label+' ('+c.eg+') · '+ex.amount+' · '+ex.times+' herë në ditë';
      });
      await button.click();
      await expect(page.locator('#term-dialog .sample strong').first()).toHaveText(expected);
      await expect(page.locator('#term-dialog .sample')).toHaveCount(key==='ACEi' ? 2 : 1);
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
  }
  expect([...names].sort()).toEqual(['ACEi','ARB','ARNI','CCB','MRA','TZD','alpha','beta','thiazide']);
  await steps(page);
  const row=id=>page.locator('.step-row').filter({has:page.locator('[data-node='+id+']')});
  await expect(row('addRas').locator('[data-term=ACEi]')).toHaveCount(1);
  await expect(row('addCcb').locator('[data-term=CCB]')).toHaveCount(1);
  await row('ras').locator('[data-term=ARB]').last().click();
  await expect(page.locator('#term-dialog')).toContainText('ARB (losartan) · 50 mg · 1 herë në ditë');
  await expect(page.locator('#term-dialog')).toContainText('Jo në shtatzëni. Jo bashkë me ACEi (enalapril).');
  await expect(page).toHaveURL('http://localhost/clinical-pathways.html?icd=I10&source=nice');
});
for (const width of [320,1280]) test('adult E10 flowchart, emergency treatment and isolated formulary at '+width,async({page,context})=>{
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
  await expect(page.locator('.lanes .box')).toHaveCount(26);
  await expect(page.locator('#detail')).not.toContainText(/hipertension|ARNI|HFrEF|Ramipril/i);
  await expect(page.locator('.flow #doses .med-row')).toHaveCount(4);
  await expect(page.locator('.acute-lanes > .col')).toHaveCount(3);
  // Raised ketones lead to their own lane. On a phone it is folded and opens by itself.
  const sick=page.locator('#acute-sick');
  await press(box(page,'Jep insulinë shtesë'));
  await expect(width<760 ? sick.locator('> summary') : sick).toBeFocused();
  await expect(sick.locator('.box').first()).toBeVisible();
  await expect(sick).toContainText('35 njësi në ditë: jep 3–4 njësi.');
  if (width<760) {
    await expect(page.locator('#acute-dka .box').first()).toBeHidden();
    for (const id of ['hypo','dka']) await page.locator('#acute-'+id+' > summary').click();
  }
  const dialog=await read(page,'Jep glukozë në venë','#acute-hypo');
  await expect(dialog).toContainText('glukozë 20%: 100 ml në 15 minuta');
  await page.keyboard.press('Escape');
  // An answer without a text of its own opens the explanation of its question.
  await read(page,'Mbi 5,0: mos shto','#acute-dka');
  await expect(dialog).toContainText('Synimi është 4–5 mmol/L');
  await page.keyboard.press('Escape');
  await steps(page);
  await expect(page.locator('.step-row')).toHaveCount(28);
  await page.locator('#steps [data-term=glucagon]').first().click();
  await expect(dialog.locator('.sample')).toContainText('1 mg në muskul');
  await dialog.locator('.primary').click();
  await expect(page.locator('.products')).toContainText('nuk u konfirmua');
  await page.keyboard.press('Escape');
  await page.locator('#steps [data-term=basal]').first().click();
  await expect(page.locator('.sample strong')).toHaveText('Insulinë bazale (Semglee) · Dozë individuale · 1 herë në ditë');
  await dialog.locator('.primary').click();
  await expect(dialog).not.toContainText(/Entresto|hipertension|HFrEF/);
  await expect(page.locator('.products a')).toHaveCount(1);
  await expect(page.locator('.products')).toContainText('Semglee');
  await page.keyboard.press('Escape');
  await page.locator('.meds').last().click();
  await expect(page.locator('#doses')).toBeFocused();
  await expect(page.locator('#doses')).toContainText('për të gjitha insulinat së bashku');
  await fitsWidth(page);
  await page.locator('.all-meds summary').click();
  await page.locator('#doses .med-row [data-term=bolus]').click();
  await expect(page.locator('.sample strong')).toContainText('para vakteve');
  await context.setOffline(true);
  await expect(page.locator('dialog[open],.flow,#doses')).toHaveCount(0);
  await expect(page.locator('.empty')).toContainText('Pa internet');
});

for (const width of [320,1280]) test('insulin dosing: short rows, full explanation on click at '+width,async({page})=>{
  await page.setViewportSize({width,height:820});
  await page.goto('http://localhost/clinical-pathways.html?icd=E10');
  const rows=page.locator('#doses [data-dose]');
  await expect(rows).toHaveCount(7);
  await expect(page.locator('#cp-treatment .step-no')).toHaveText(['1','2','3','4']);
  await expect(box(page,'Fillo me dy insulina').locator('.drug')).toHaveText(['Insulinë bazale (Semglee)1 herë në ditë','Insulinë e shpejtë (NovoRapid)para vakteve']);
  await expect(box(page,'Rregullo dozën').locator('.text')).toContainText('Ndrysho 1–4 njësi njëherësh.');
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
  // The box of a step opens the same explanation, with a fixed example.
  await expect(await read(page,'Fillo me dy insulina')).toContainText('Shembull për 70 kg: 0,5 × 70 = 35 njësi në ditë.');
  await page.keyboard.press('Escape');
  await steps(page);
  await expect(page.locator('.step-row').filter({has:page.locator('[data-node=regimen]')})).toContainText('Insulinë e shpejtë (NovoRapid) para çdo vakti.');
  await fitsWidth(page);
});
for (const width of [320,1280]) test('type 2 diabetes: own flowchart, medicines step by step and special cases at '+width,async({page,context})=>{
  await page.setViewportSize({width,height:820});
  await visit(page);
  await page.locator('#toggleCatalog').click();
  await page.fill('#search','T2DM');
  await expect(page.locator('.item')).toHaveCount(1);
  await page.locator('.item').click();
  await expect(page).toHaveURL(/\?icd=E11$/);
  await expect(page.locator('#path-title')).toHaveText('Diabeti mellitus tip 2');
  await expect(page.locator('.notice')).toContainText('Draft');
  await expect(page.locator('.lanes .box')).toHaveCount(32);
  const numbered=page.locator('#cp-treatment .box').filter({has:page.locator('.step-no')});
  await expect(numbered).toHaveCount(6);
  await expect(numbered.nth(0).locator('.drug')).toHaveText(['Biguanid (metforminë)500 mg, 1 herë në ditë me darkën']);
  await expect(numbered.nth(1).locator('.drug')).toHaveText(['Biguanid (metforminë)vazhdon','SGLT2i (empagliflozinë)10 mg, 1 herë në ditë']);
  await expect(numbered.nth(2).locator('.drug:not(.before)')).toHaveText(['DPP-4i (sitagliptinë)100 mg, 1 herë në ditë']);
  await expect(numbered.nth(3).locator('.drug')).toHaveText(['Sulfonilure (gliklazid)30 mg, 1 herë në ditë me mëngjes','Glitazon (pioglitazon)15 mg, 1 herë në ditë']);
  await expect(numbered.nth(4).locator('.drug')).toHaveText(['Biguanid (metforminë)vazhdon','Insulinë bazale (Semglee)10 njësi, 1 herë në ditë']);
  await expect(numbered.nth(5).locator('.drug')).toHaveText(['Insulinë e shpejtë (NovoRapid)4 njësi, para vaktit më të madh']);
  const rows=page.locator('#doses [data-dose]');
  await expect(rows).toHaveCount(6);
  await expect(page.locator('.day-chart')).toHaveCount(0);
  for (const row of await rows.all()) {
    await row.click();
    await expect(page.locator('#term-dialog .explain .text p').first()).toBeVisible();
    await expect(page.locator('#term-dialog .refs a').first()).toHaveAttribute('href',/^https:/);
    await page.keyboard.press('Escape');
    await expect(row).toBeFocused();
  }
  // The question and its answer share a line, a list item stays whole.
  await page.locator('[data-dose=raise]').click();
  await expect(page.locator('#term-dialog .explain p').filter({hasText:'mbi 7,2 mmol/L'})).toHaveText('Është mbi 7,2 mmol/L? Rrite dozën me 2 njësi, 1–2 herë në javë.');
  await page.keyboard.press('Escape');
  // Another disease changes the first medicines. Its box opens the doses.
  const dialog=await read(page,'Infarkt ose insult');
  await expect(dialog).toContainText('4 javët e para: 0,25 mg, 1 herë në javë');
  await page.keyboard.press('Escape');
  await expect(await read(page,'Veshka të dobëta')).toContainText('metforminë deri në 1000 mg në ditë');
  await page.keyboard.press('Escape');
  await expect(box(page,'Fillo insulinën sot').locator('a.go')).toHaveAttribute('href','/clinical-pathways.html?icd=E10');
  await expect(page.locator('.acute-lanes .lane-title')).toHaveText(['Hipoglikemi','Ketoacidozë','Gjendje hiperosmolare']);
  await steps(page);
  await expect(page.locator('.step-row')).toHaveCount(31);
  await page.locator('#steps [data-term=glp1]').first().click();
  await expect(dialog.locator('.sample')).toContainText('GLP-1 RA (Ozempic) · 0,25 mg · 1 herë në javë');
  await page.keyboard.press('Escape');
  await page.locator('.all-meds summary').click();
  await expect(page.locator('.med-row')).toHaveCount(9);
  await page.locator('[data-atc=A10BA02] .open-drug').click();
  await expect(page.locator('.products a')).toHaveCount(1);
  await expect(page.locator('.products')).toContainText('GLUCOPHAGE XR');
  await expect(dialog).not.toContainText(/hipertension|HFrEF|Entresto/);
  await page.keyboard.press('Escape');
  await fitsWidth(page);
  await context.setOffline(true);
  await expect(page.locator('dialog[open],.flow,#doses')).toHaveCount(0);
});
// The three guides for primary care: what the numbered steps give, what a special case opens and how the emergency is treated.
const primary=[
  {name:'asthma',search:'fishkëllimë',icd:'J45',title:'Astma',boxes:30,graph:23,meds:6,rows:9,lanes:[],
    drugs:[
      ['ICS/formoterol (Symbicort)1 inhalim, kur ka simptoma'],
      ['ICS/formoterol (Symbicort)1 inhalim, 2 herë në ditë'],
      ['ICS/formoterol (Symbicort)2 inhalime, 2 herë në ditë'],
      ['ICS/formoterol (Symbicort)2 inhalime, 2 herë në ditë','LTRA (montelukast)10 mg në mbrëmje'],
      ['LABA/LAMA/ICS (Trimbow)2 inhalime, 2 herë në ditë']],
    cases:[['Përdorte vetëm SABA (salbutamol)?',/ICS\/formoterol \(Symbicort\)/]],
    acute:[['Jep oksigjen','SpO₂ të mbetet 94–98%'],['Jep kortikosteroid (prednizolon)','40 mg ÷ 5 mg = 8 tableta'],['PEF ende nën 50%? Jep magnez','ampulë 50%: 2 g = 4 ml']],
    atc:'R03DC03',row:'LTRA (montelukast)10 mg1 herë në ditë në mbrëmje'},
  {name:'COPD',search:'SPOK',icd:'J44',title:'COPD',boxes:24,graph:20,meds:11,rows:7,lanes:[],
    drugs:[
      ['SABA (salbutamol)1–2 inhalime, kur merr frymë keq'],
      ['SABA (salbutamol)vazhdon','LABA/LAMA (Ultibro)1 kapsulë, 1 herë në ditë, në të njëjtën orë'],
      ['LABA/LAMA/ICS (Trimbow)2 inhalime, 2 herë në ditë'],
      ['Makrolid (azitromicinë)250 mg, 3 herë në javë']],
    cases:[['Ndihmoje ta lërë duhanin',/nikotinë/i],['SpO₂ 92% ose më pak?',/15 orë/]],
    acute:[['Jep oksigjen me kujdes','SpO₂ 88–92%'],['Hapi bronket','Oksigjeni i fortë e rrit PaCO₂'],['Jep kortikosteroid (prednizolon)','30 mg ÷ 5 mg = 6 tableta']],
    atc:'H02AB06',row:'Kortikosteroid (prednizolon)30 mg1 herë në ditë në mëngjes'},
  {name:'urinary infection',search:'cistit',icd:'N39.0',title:'Infeksionet urinare',boxes:23,graph:21,meds:6,rows:7,lanes:['Pielonefrit','Prostatit akut'],
    drugs:[
      ['Nitrofuran (nitrofurantoinë)50 mg, 4 herë në ditë, me ushqim'],
      ['Fosfonik (fosfomicinë)3 g, vetëm një herë, para gjumit'],
      ['Cefalosporinë (cefaleksinë)500 mg, 2 herë në ditë','Sulfonamid (ko-trimoksazol)160/800 mg, 2 herë në ditë']],
    cases:[['Shtatzënë?',/50 mg, 4 herë në ditë, 7 ditë/],['Burrë?',/160\/800 mg, 2 herë në ditë, 7 ditë/],['Mbi 65 vjeç?',/shirit/i],['Me kateter?',/kateter/i]],
    acute:[['Trajto sepsën brenda 1 ore','5 mg × 80 kg = 400 mg'],['Jep cefalosporinë (cefaleksinë)','500 mg, 2 ose 3 herë në ditë, 7–10 ditë'],['Jep kinolon (ciprofloksacinë)','500 mg, 2 herë në ditë, 14 ditë']],
    atc:'J01XX01',row:'Fosfonik (fosfomicinë)3 gvetëm një herë, para gjumit'}
];
for (const g of primary) for (const width of [320,1280]) test(g.name+': own flowchart, medicines step by step, special cases and emergency at '+width,async({page,context})=>{
  await page.setViewportSize({width,height:820});
  await visit(page);
  await page.locator('#toggleCatalog').click();
  await page.fill('#search',g.search);
  await expect(page.locator('.item')).toHaveCount(1);
  await page.locator('.item').click();
  await expect(page).toHaveURL(new RegExp('\\?icd='+g.icd.replace('.','\\.')+'$'));
  await expect(page.locator('#path-title')).toHaveText(g.title);
  await expect(page.locator('.notice')).toContainText('Draft');
  await expect(page.locator('.lanes .box')).toHaveCount(g.boxes);
  await fitsWidth(page);
  // The numbered steps give a medicine as group, example, dose and frequency.
  const numbered=page.locator('#cp-treatment .box').filter({has:page.locator('.step-no')});
  await expect(numbered).toHaveCount(g.drugs.length);
  for (const [i,drugs] of g.drugs.entries()) await expect(numbered.nth(i).locator('.drug')).toHaveText(drugs);
  // Every medicine is followed by the question whether it works.
  await expect(numbered.last()).toBeVisible();
  const dialog=page.locator('#term-dialog');
  for (const [title,text] of g.cases) {
    await expect(await read(page,title)).toContainText(text);
    await expect(dialog.locator('.refs a').first()).toHaveAttribute('href',/^https:/);
    await page.keyboard.press('Escape');
  }
  const rows=page.locator('#doses [data-dose]');
  await expect(rows).toHaveCount(g.rows);
  for (const row of await rows.all()) {
    await row.click();
    await expect(dialog.locator('.explain .text p').first()).toBeVisible();
    await expect(dialog.locator('.refs a').first()).toHaveAttribute('href',/^https:/);
    await page.keyboard.press('Escape');
    await expect(row).toBeFocused();
  }
  // The emergency stands on the same page, with its doses worked out. Only two or more emergencies need a name each.
  if (width<700) for (const s of await page.locator('.acute-lanes details > summary').all()) await s.click();
  await expect(page.locator('.acute-lanes .lane-title')).toHaveText(g.lanes);
  for (const [title,text] of g.acute) {
    await press(box(page,title,'#acute'));
    await expect(dialog.locator('h2')).toHaveText(title);
    await expect(dialog).toContainText(text);
    await page.keyboard.press('Escape');
  }
  await steps(page);
  await expect(page.locator('.step-row')).toHaveCount(g.graph);
  await page.locator('.all-meds summary').click();
  await expect(page.locator('.med-row')).toHaveCount(g.meds);
  await expect(page.locator('.med-row[data-atc='+g.atc+']')).toContainText(g.row);
  await fitsWidth(page);
  await context.setOffline(true);
  await expect(page.locator('dialog[open],.flow,#doses')).toHaveCount(0);
});
test('a medicine group is followed by a known example, every time',async({page})=>{
  await visit(page);
  await expect(box(page,'Fillo me dy barna bashkë').locator('.text')).toHaveText('Në vend të ARB (losartan) mund të japësh ACEi (enalapril).Kurrë të dyja bashkë.');
  const dialog=await read(page,'Fillo me dy barna bashkë');
  await expect(dialog).toContainText('ACEi (enalapril) ose ARB (losartan)');
  await expect(dialog).toContainText('CCB (amlodipinë)');
  // Named again further down, the group has its example again.
  expect(await dialog.locator('.explain .eg').filter({hasText:'losartan'}).count()).toBeGreaterThan(1);
  await dialog.locator('.explain [data-term=ACEi]').first().click();
  await expect(dialog).toContainText('Enalapril, ramipril, lisinopril, perindopril');
  await dialog.locator('.substance').click();
  await expect(dialog).toContainText('ACEi (ramipril) · C09AA05');
  await page.keyboard.press('Escape');
  // A group named in the box itself is explained there, above the click on the whole box.
  await box(page,'Fillo me dy barna bashkë').locator('[data-term=ARB]').click();
  await expect(dialog.locator('h2')).toHaveText('ARB (losartan)');
  await expect(dialog).toContainText('ARB (losartan) · 50 mg · 1 herë në ditë');
  await page.keyboard.press('Escape');
  await page.goto('http://localhost/clinical-pathways.html?icd=I10&source=nice');
  await steps(page);
  // ACEi and ARB come twice in the text, each time with the example.
  await expect(page.locator('.step-row').filter({has:page.locator('[data-node=ras]')}).locator('.text .eg')).toHaveText([' (enalapril)',' (losartan)',' (enalapril)',' (losartan)']);
});
// A group of medicines without its example behind it.
const unnamed=new RegExp('(?<![\\p{L}/-])(?:'+core.groups.map(g=>g[0]).join('|')+')(?![\\p{L}/-])(?! \\()','giu');
for (const [name,query] of [['esc','?icd=I10'],['nice','?icd=I10&source=nice'],['e10','?icd=E10'],['e11','?icd=E11'],['asthma','?icd=J45'],['copd','?icd=J44'],['uti','?icd=N39.0']]) test('every medicine group of '+name+' stands with its example: page, explanations, short explanations and monographs',async({page})=>{
  expect('Jep ARB ose CCB (amlodipinë), kurrë ACEi.'.match(unnamed)).toEqual(['ARB','ACEi']);
  await page.goto('http://localhost/clinical-pathways.html'+query);
  await expect(page.locator('.flow .box').first()).toBeVisible();
  const read=await page.evaluate(()=>{
    const all=(s,root=document)=>[...root.querySelectorAll(s)], dialog=document.getElementById('term-dialog'), tip=document.getElementById('tooltip');
    const found=[], done=new Set(), detail=document.getElementById('detail');
    // Everything folded is opened, so all of the page has a text.
    for (const d of all('details',detail)) d.open=true;
    found.push(['page',detail.innerText],...all('[aria-label]',detail).map(e=>['label',e.getAttribute('aria-label')]),...all('option',detail).map(o=>['option',o.textContent]));
    const terms=root=>{
      for (const b of all('.term',root)) {
        const key=b.dataset.term+b.textContent;
        if (done.has(key)) continue;
        done.add(key);
        if (!dialog.open) {
          b.onmouseenter();
          found.push(['short '+key,tip.innerText]);
          b.onmouseleave();
        }
        b.click();
        found.push(['term '+key,dialog.innerText]);
        // The monographs behind the term: its example and a second medicine of the group.
        for (const s of ['.primary','.substance']) {
          b.click();
          const drug=all(s,dialog).at(-1);
          if (!drug) continue;
          drug.click();
          found.push(['monograph '+key,dialog.innerText]);
        }
      }
    };
    terms(detail);
    dialog.close();
    for (const b of all('.open[aria-haspopup],[data-dose],.open-drug',detail)) {
      b.click();
      const inside=dialog.cloneNode(true);
      found.push([b.getAttribute('aria-label') || b.innerText,dialog.innerText],...all('[aria-label]',inside).map(e=>['label',e.getAttribute('aria-label')]));
      dialog.close();
    }
    return found;
  });
  // Page, short explanations, terms, monographs and boxes are all among them.
  expect(read.length).toBeGreaterThan(80);
  expect(read.filter(([,text])=>!text).map(([where])=>where)).toEqual([]);
  expect(read.flatMap(([where,text])=>(text.replace(/\s+/g,' ').match(unnamed) || []).map(word=>where+': '+word))).toEqual([]);
});
test('the table of medicines names each one once, with its dose beside it',async({page})=>{
  await page.goto('http://localhost/clinical-pathways.html?icd=E11');
  await page.locator('.all-meds summary').click();
  const row=atc=>page.locator('.med-row[data-atc='+atc+']');
  await expect(row('A10BH01')).toHaveText('DPP-4i (sitagliptinë)100 mg1 herë në ditëeGFR 30–44: 50 mg. eGFR <30: 25 mg.');
  // Behind a brand stands the substance.
  await expect(row('A10AE04')).toContainText('Insulinë bazale (Semglee)10 njësi1 herë në ditëInsulinë glargine. Semglee 100 njësi/mL');
  await row('A10AE04').getByRole('button',{name:'Insulinë bazale (Semglee), 10 njësi, 1 herë në ditë'}).click();
  await expect(page.locator('#term-dialog h2')).toHaveText('Insulinë bazale (Semglee) · A10AE04');
});
test('the short explanation names the medicine with its dose and leaves the text free',async({page})=>{
  await page.setViewportSize({width:1280,height:820});
  await visit(page);
  const tip=page.locator('#tooltip'), sentence=box(page,'Fillo me dy barna bashkë').locator('.text p').first();
  await expect(async()=>{
    await page.mouse.move(2,2);
    await sentence.locator('[data-term=ARB]').hover();
    await expect(tip).toBeVisible({timeout:400});
  }).toPass({timeout:8000});
  await expect(tip.locator('strong')).toHaveText('ARB (losartan)');
  await expect(tip).toContainText('50 mg, 1 herë në ditë');
  await expect(tip).toContainText('Jo në shtatzëni. Jo bashkë me ACEi (enalapril).');
  await expect(tip).toContainText('Kliko për më shumë.');
  // A long explanation shows its first sentences. The click shows it all.
  const long=page.locator('#steps [data-term=measure]').first();
  await steps(page);
  await expect(async()=>{
    await page.mouse.move(2,2);
    await long.hover();
    await expect(tip).toBeVisible({timeout:400});
  }).toPass({timeout:8000});
  await expect(tip.locator('span')).toHaveText('Pas 5 minutash pushim ulur, përdor aparat të validuar dhe manshetë të përshtatshme. …');
  await long.click();
  await expect(page.locator('#term-content')).toContainText('Në vizitën e parë mat të dy krahët.');
  // Wherever the word stands in the window, the whole text around it stays readable.
  for (const query of ['?icd=I10','?icd=I10&source=nice','?icd=E10','?icd=E11','?icd=J45','?icd=J44','?icd=N39.0']) {
    await page.goto('http://localhost/clinical-pathways.html'+query);
    await expect(page.locator('.flow .box').first()).toBeVisible();
    const seen=await page.evaluate(()=>{
      const tip=document.getElementById('tooltip'), wrong=[];
      let shown=0;
      for (const d of document.querySelectorAll('#detail details')) d.open=true;
      for (const b of document.querySelectorAll('#detail .term')) for (const block of ['start','center','end']) {
        b.scrollIntoView({block,behavior:'instant'});
        b.onmouseenter();
        const t=tip.getBoundingClientRect(), s=(b.closest('.text') || b.closest('p') || b).getBoundingClientRect();
        shown++;
        if (tip.hidden || t.left<0 || t.right>innerWidth || t.top<0 || t.bottom>innerHeight) wrong.push(['outside',block,b.dataset.term,s.top,t.top,t.bottom]);
        if (t.left<s.right && t.right>s.left && t.top<s.bottom && t.bottom>s.top) wrong.push(['covers',block,b.dataset.term,s.top,s.bottom,t.top,t.bottom]);
        if (tip.innerText.length>320) wrong.push(['long',b.dataset.term,tip.innerText.length]);
        b.onmouseleave();
      }
      return {shown,wrong};
    });
    expect(seen.shown).toBeGreaterThan(20);
    expect(seen.wrong.slice(0,6)).toEqual([]);
  }
  // On the dark page it has an edge that stands out from the boxes behind it.
  const contrast=await page.evaluate(()=>{
    document.documentElement.dataset.theme='dark';
    const light=color=>{const [r,g,b]=color.match(/[\d.]+/g).map(n=>{const v=n/255;return v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
    const tip=getComputedStyle(document.getElementById('tooltip')), behind=getComputedStyle(document.querySelector('.flow .box'));
    if (tip.borderTopStyle!=='solid') return 0;
    const [a,b]=[light(tip.borderTopColor),light(behind.backgroundColor)].sort((x,y)=>y-x);
    return (a+.05)/(b+.05);
  });
  expect(contrast).toBeGreaterThan(3);
});

for (const width of [320,1280,1440]) test('the medicines of a step stand in line under each other at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  for (const query of ['?icd=I10','?icd=I10&source=nice','?icd=E10','?icd=E11','?icd=J45','?icd=J44','?icd=N39.0']) {
    await page.goto('http://localhost/clinical-pathways.html'+query);
    await expect(page.locator('.flow .drug').first()).toBeVisible();
    const seen=await page.evaluate(()=>{
      const wrong=[];
      for (const d of document.querySelectorAll('.flow details')) d.open=true;
      for (const row of document.querySelectorAll('.flow .give')) {
        const all=[...row.querySelectorAll('.drug')].map(d=>d.getBoundingClientRect()), edge=row.getBoundingClientRect(), text=row.innerText.replace(/\s+/g,' ');
        all.forEach((d,i)=>{
          if (i && d.top>=all[i-1].bottom-1 && Math.abs(d.left-edge.left)>1) wrong.push('shifted '+Math.round(d.left-edge.left)+': '+text);
          if (d.right>edge.right+1) wrong.push('too wide: '+text);
        });
        // The group and its example are each kept whole.
        for (const part of row.querySelectorAll('.drug b span')) if (part.getClientRects().length>1) wrong.push('broken: '+part.textContent);
      }
      return wrong;
    });
    expect(seen).toEqual([]);
  }
});
for (const width of [320,540,1280]) test('a range of numbers is never broken over two lines at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  for (const query of ['?icd=I10','?icd=I10&source=nice','?icd=E10','?icd=E11','?icd=J45','?icd=J44','?icd=N39.0']) {
    await page.goto('http://localhost/clinical-pathways.html'+query);
    await expect(page.locator('.flow .box').first()).toBeVisible();
    expect(await page.evaluate(()=>{
      for (const d of document.querySelectorAll('.flow details')) d.open=true;
      const broken=[], walk=document.createTreeWalker(document.querySelector('.flow'),NodeFilter.SHOW_TEXT);
      for (let n; n=walk.nextNode();) for (const m of n.data.matchAll(/\d+(?:,\d+)?–\d+(?:,\d+)?/g)) {
        const r=document.createRange();
        r.setStart(n,m.index);
        r.setEnd(n,m.index+m[0].length);
        if (new Set([...r.getClientRects()].filter(b=>b.width).map(b=>Math.round(b.top))).size>1) broken.push(m[0]+' in '+n.parentElement.closest('.box')?.querySelector('h3')?.textContent);
      }
      return broken;
    }),query).toEqual([]);
  }
});
test('litres per minute stay together with their number',async({page})=>{
  await visit(page);
  await page.goto('http://localhost/clinical-pathways.html?icd=J44');
  for (const width of [340,500,1280]) {
    await page.setViewportSize({width,height:820});
    if (width<700) for (const s of await page.locator('.acute-lanes details:not([open]) > summary').all()) await s.click();
    const flow=page.locator('#acute .num').filter({hasText:'1–2 L/min'});
    await expect(flow).toHaveCount(1);
    expect(await flow.evaluate(e=>e.getClientRects().length)).toBe(1);
  }
});
test('medicines step by step: an example, whether it works and what to add',async({page})=>{
  const pair=['ARB (losartan)50 mg, 1 herë në ditë','CCB (amlodipinë)5 mg, 1 herë në ditë'];
  for (const [query,first,last] of [['',5,'doksazosin'],['&source=nice',4,'shkaqet dytësore']]) {
    await page.goto('http://localhost/clinical-pathways.html?icd=I10'+query);
    const part=page.locator('#cp-treatment'), numbered=part.locator('.box').filter({has:page.locator('.step-no')});
    await expect(numbered).toHaveCount(first);
    await expect(numbered.first().locator('.drug')).toHaveText(pair);
    await expect(numbered.first()).toContainText('Në vend të ARB (losartan) mund të japësh ACEi (enalapril).');
    await expect(numbered.first()).toContainText('Kurrë të dyja bashkë.');
    const third=box(page,'Shto barin e tretë');
    await expect(third.locator('.drug:not(.before)')).toHaveText(['Diuretik (indapamid)1,5 mg, 1 herë në ditë']);
    await expect(third.locator('.before')).toHaveText(['ARB (losartan)vazhdon','CCB (amlodipinë)vazhdon']);
    await expect(part.locator('.lane > .step').last()).toContainText(last);
    // Every "does it work" goes on with yes and leads to the next medicine with no.
    for (const step of await part.locator('.step').filter({has:page.locator('.spine > .ask h3').getByText(/^A ra /)}).all()) {
      await expect(step.locator('.side').first()).toContainText('Po');
      await expect(step.locator('.side .box').first()).toContainText('Vazhdo njësoj');
      await expect(step.locator('.down .answer')).toHaveText('Jo');
    }
  }
  // The ESC sections share one address and all stay. Two names of one paragraph are named once.
  const sources=async(icd,title)=>{
    await page.goto('http://localhost/clinical-pathways.html?icd='+icd);
    return (await read(page,title)).locator('.refs a').allTextContents();
  };
  expect(await sources('I10','A ra sistoliku në 120–129?')).toEqual(['ESC §8.3.5','ESC §8.5.2','ESC §9.5','ESC Fig. 18','ESC Fig. 20']);
  expect((await sources('E10','Humbje e papritur e shikimit')).filter(x=>x.includes('Retinopatia'))).toHaveLength(1);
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
  await expect(page.locator('#catalog a')).toHaveCount(6);
  const category='Endokrinologji';
  if (width>980) {
    await page.locator('#chapters [data-category="'+category+'"]').click();
    await expect(page.locator('#chapters [aria-pressed=true]')).toContainText(category);
  } else await page.selectOption('#category',category);
  await expect(page.locator('#catalog .item')).toHaveCount(4);
  await expect(page.locator('#diseaseHeading')).toHaveText(category);
  await page.locator('[data-show=diagram]').click();
  await expect(page.locator('.item')).toHaveCount(2);
  await page.locator('a[data-disease=dm1]').click();
  await expect(page).toHaveURL(libraryUrl+'?icd=E10');
  await expect(page.locator('#directory')).toBeHidden();
  await expect(page.locator('#routeTitle')).toHaveText('Diabeti mellitus tip 1');
  await expect(page.locator('.chapter-button')).toHaveText(category);
  await expect(page.locator('#sectionPicker option')).toHaveText(['Diagnoza','Insulina hap pas hapi','Urgjenca','Dozimi me shembuj','Krejt hapat me burime']);
  await page.selectOption('#sectionPicker','acute');
  await expect(page.locator('#acute')).toBeFocused();
  await expect(page.locator('#acute')).toBeInViewport();
  await expect(page.locator('#sectionPicker')).toHaveValue('acute');
  await page.selectOption('#sectionPicker','cp-treatment');
  await expect(page.locator('#cp-treatment')).toBeFocused();
  await expect(page.locator('#cp-treatment')).toBeInViewport();
  await expect(page.locator('.step-row')).toHaveCount(28);
  await page.selectOption('#sectionPicker','doses');
  await expect(page.locator('#doses')).toBeFocused();
  await expect(page.locator('#sectionPicker')).toHaveValue('doses');
  await page.goBack();
  await expect(page.locator('#directory')).toBeVisible();
  await expect(page.locator('#category')).toHaveValue(category);
  await expect(page.locator('.item')).toHaveCount(2);
  await page.goForward();
  await expect(page.locator('#path-title')).toHaveText('Diabeti mellitus tip 1');
  await page.locator('.chapter-button').click();
  await expect(page.locator('.item')).toHaveCount(4);
  await page.locator('[data-show=pending]').click();
  await expect(page.locator('.item')).toHaveCount(2);
  await expect(page.locator('#catalog a,.flow')).toHaveCount(0);
  await page.fill('#search','I10');
  await page.locator('.cp-no-results button').click();
  await expect(page.locator('#catalog .item')).toHaveCount(27);
  await page.fill('#search','hipertension');
  await page.locator('a.item').click();
  await expect(page.locator('#sectionPicker')).toHaveValue('cp-diagnosis');
  await expect(page.locator('.step-row')).toHaveCount(32);
  await page.selectOption('#guideline','nice');
  await page.reload();
  await expect(page.locator('#guideline')).toHaveValue('nice');
  await expect(page.locator('#sectionPicker')).toHaveValue('cp-diagnosis');
  await expect(page.locator('.step-row')).toHaveCount(40);
  await page.locator('.library-button').click();
  await expect(page.locator('#category')).toHaveValue('');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('unsupported or missing diagnosis never displays a different clinical diagram',async({page})=>{
  await page.goto(libraryUrl+'?icd=E78');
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

// Flowchart: what is on screen, measured from the page itself.
const measure = page => page.evaluate(()=>{
  const R=e=>e.getBoundingClientRect(), shown=s=>[...document.querySelectorAll(s)].filter(e=>e.checkVisibility()), name=e=>(e.querySelector('h3') || e).textContent;
  const meet=(a,b)=>a.left<b.right-1 && b.left<a.right-1 && a.top<b.bottom-1 && b.top<a.bottom-1;
  const boxes=shown('.flow .box'), answers=shown('.flow .answer'), hits=[];
  boxes.forEach((a,i)=>boxes.slice(i+1).forEach(b=>{ if (meet(R(a),R(b))) hits.push(name(a)+' × '+name(b)); }));
  answers.forEach(a=>boxes.forEach(b=>{ if (meet(R(a),R(b))) hits.push('['+a.textContent+'] × '+name(b)); }));
  // From top to bottom: the next step always stands lower.
  const order=shown('.flow .lane').flatMap(lane=>{
    const spine=[...lane.children].map(s=>s.querySelector(':scope > .spine > .box'));
    return spine.slice(1).filter((b,i)=>R(b).top<R(spine[i]).bottom).map(name);
  });
  const text=shown('.flow .box :is(h3,p,.drug,.who,.go)');
  return {boxes:boxes.length,hits,order,
    cut:text.filter(e=>e.scrollWidth>e.clientWidth+1 && getComputedStyle(e).display!=='inline').map(e=>e.textContent),
    small:text.filter(e=>parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.textContent),
    columns:shown('.lanes > .col').map(c=>[Math.round(R(c).left),Math.round(R(c).right),Math.round(R(c).height)]),
    beside:shown('.lanes .step.branch').every(s=>{
      const q=R(s.querySelector(':scope > .spine > .box'));
      return [...s.querySelectorAll(':scope > .sides .box')].map(R).every(b=>b.left>=q.right-1 || b.right<=q.left+1);
    })};
});
const guides={esc:['?icd=I10',46],nice:['?icd=I10&source=nice',43],e10:['?icd=E10',52],e11:['?icd=E11',60],asthma:['?icd=J45',43],copd:['?icd=J44',35],uti:['?icd=N39.0',44]};
for (const [name,[query,count]] of Object.entries(guides)) test('the '+name+' flowchart reads from top to bottom, with every answer beside its question',async({page})=>{
  for (const width of [1920,1440,1366]) {
    await page.setViewportSize({width,height:900});
    await page.goto(libraryUrl+query);
    await expect(page.locator('.lanes .box').first()).toBeVisible();
    const seen=await measure(page);
    expect(seen.boxes).toBe(count);
    expect([seen.hits,seen.order,seen.cut,seen.small]).toEqual([[],[],[],[]]);
    // Diagnosis and medicines side by side, in a shape that is neither a ribbon nor a tower.
    const [left,right]=seen.columns;
    expect(right[0]).toBeGreaterThanOrEqual(left[1]);
    expect(seen.beside).toBe(true);
    const ratio=Math.max(left[2],right[2])/(right[1]-left[0]);
    expect(ratio).toBeGreaterThan(.6);
    expect(ratio).toBeLessThan(2.8);
    await fitsWidth(page);
  }
});
for (const [width,columns] of [[1024,true],[768,true],[390,false],[320,false]]) test('one column that keeps the order at '+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  for (const [query] of Object.values(guides)) {
    await page.goto(libraryUrl+query);
    await expect(page.locator('.lanes .box').first()).toBeVisible();
    const seen=await measure(page);
    expect([seen.hits,seen.order,seen.cut,seen.small]).toEqual([[],[],[],[]]);
    expect(seen.columns[0][0]).toBe(seen.columns[1][0]);
    expect(seen.beside).toBe(columns);
    await fitsWidth(page);
  }
});
for (const [name,[query]] of Object.entries(guides)) test('every box of the '+name+' flowchart explains itself with a source and gives the focus back',async({page})=>{
  await page.goto(libraryUrl+query);
  const dialog=page.locator('#term-dialog'), open=page.locator('.flow .box .open[aria-haspopup]');
  await expect(open.first()).toBeAttached();
  // Only a starting point, the choice of the organ and a jump on this page have no text of their own.
  expect(await page.locator('.flow .box:not(:has(.open[aria-haspopup]))').evaluateAll(all=>all.filter(b=>!b.matches('.start') && !b.querySelector('.go')).map(b=>b.querySelector('h3').textContent)))
    .toEqual(query.includes('I10') ? ['Cili organ është prekur?'] : []);
  for (const button of await open.all()) {
    await button.press('Enter');
    await expect(dialog.locator('.explain .text p').first()).toBeVisible();
    await expect(dialog.locator('.refs a').first()).toHaveAttribute('href',/^https:/);
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  }
});
test('a window opened right after another one closes keeps its text and its products',async({page})=>{
  await page.goto(libraryUrl+'?icd=I10');
  await expect(page.locator('.flow .box').first()).toBeVisible();
  // The browser reports a closed window a moment later, when the next one may be open already.
  const reopen=(first,second)=>page.evaluate(async([a,b])=>{
    const dialog=document.getElementById('term-dialog'), find=t=>document.querySelector('.flow .box .open[aria-label="'+t+'"]');
    find(a).click();
    dialog.close();
    find(b).click();
    await new Promise(done=>setTimeout(done,60));
    return dialog.querySelector('.explain')?.textContent || '';
  },[first,second]);
  expect(await reopen('A ka shenja urgjence?','Shto barin e tretë')).toContain('diuretik');
  await page.locator('#term-dialog .substance',{hasText:'Indapamid'}).click();
  await expect(page.locator('#term-dialog .products .link').first()).toBeVisible();
});
test('paper shows every step, the emergencies and all doses, and the page folds again',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(libraryUrl+'?icd=E10');
  await expect(page.locator('#acute-dka .box').first()).toBeHidden();
  await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('#detail details:not([open])')).toHaveCount(0);
  await expect(page.locator('#acute-dka .box').first()).toBeVisible();
  await page.evaluate(()=>dispatchEvent(new Event('afterprint')));
  await expect(page.locator('#detail details[open]')).toHaveCount(0);
});
