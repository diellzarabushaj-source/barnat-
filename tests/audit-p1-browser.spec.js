'use strict';
const { test, expect } = require('@playwright/test');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let server, baseURL;
const drugs = [
  {id:'11111111-1111-4111-8111-111111111111',registryNumber:1,tradeName:'PARACETAMOL TEST',activeSubstance:'Paracetamol',strength:'500 mg',form:'Tabletë',atc:'N02BE01',approvedPopulation:'Pediatric only'},
  {id:'22222222-2222-4222-8222-222222222222',registryNumber:2,tradeName:'AMOXICILLIN TEST',activeSubstance:'Amoxicillin',strength:'500 mg',form:'Kapsulë',atc:'J01CA04',approvedPopulation:'Pediatric and adult both'},
];
test.use({serviceWorkers:'block'});
test.beforeAll(async () => {
  server = http.createServer((req,res) => {
    const url = new URL(req.url,'http://localhost');
    const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404);return res.end();}
    res.writeHead(200,{'content-type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)] || 'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  baseURL = `http://127.0.0.1:${server.address().port}`;
});


test.afterAll(async () => {await new Promise(resolve => server.close(resolve));});
async function api(page, identity = {id:'doctor-a',email:'a@example.test'}) {
  await page.route('**/api/**',async route => {
    const url = new URL(route.request().url());
    let payload = {ok:true,items:[],adult:[],pediatric:[],cards:[],forms:[]};
    if (url.pathname === '/api/auth') payload = url.searchParams.get('scope') === 'ui-preferences'
      ? {ok:true,userId:identity.id,registryColumns:Object.keys(require('../registry-column-model.js').fields)}
      : {authenticated:true,user:{...identity,name:'Test Doctor'}};
    if (url.pathname === '/api/user-library') payload = {ok:true,user:identity,prescriptions:[],favorites:[],drugs:[],notes:{},tombstones:{prescriptions:[],favorites:[],drugs:[]}};
    if (url.pathname === '/api/drug-search') {
      if (url.searchParams.get('view') === 'registry-detail') payload = {ok:true,row:drugs.find(drug => drug.id === url.searchParams.get('id'))};
      else payload = {ok:true,rows:drugs,results:drugs,pagination:{page:1,pageSize:50,total:2,totalPages:1,hasNext:false},query:{},meta:{source:'fixture'}};
    }
    await route.fulfill({json:payload});
  });
}
async function compose(page) {
  await page.goto(`${baseURL}/recetat.html`);
  await expect(page.locator('#appShell')).toHaveAttribute('aria-busy','false');
  await page.locator('#rxTabBtnCompose').click();
}
for (const width of [390,1440]) {
  test(`Recetat clinical context is legible and contained at ${width}px`,async ({page}) => {
    await page.setViewportSize({width,height:900});
    await api(page);
    const errors=[];page.on('pageerror',error => errors.push(error.message));
    await compose(page);
    const icons = await page.locator('#rxClinicalContext svg').evaluateAll(nodes => nodes.map(node => ({width:node.getBoundingClientRect().width,height:node.getBoundingClientRect().height,fill:getComputedStyle(node).fill})));
    await expect(page.locator('#rxPediatricToggle')).toBeVisible();
    await expect(page.locator('#rxClinicalContext [data-context-category]')).toHaveCount(0);
    expect((await page.locator('#rxClinicalContext').boundingBox()).height).toBeLessThan(80);
    expect(icons.every(icon => icon.width <= 24 && icon.height <= 24 && icon.fill === 'none')).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path:`../../outputs/p1-recetat-${width}.png`,fullPage:false});
    expect(errors).toEqual([]);
  });
}
test('Complete draft survives reload, resets review and stays with its account',async ({page}) => {
  const identity={id:'doctor-a',email:'a@example.test'};
  await api(page,identity);
  await page.addInitScript(drug => {
    if (!sessionStorage.getItem('fixture-seeded')) {
      sessionStorage.setItem('fixture-seeded','true');
      sessionStorage.setItem('medindexPrescriptionSelection',JSON.stringify([drug]));
    }
  }, {...drugs[0],substance:'Paracetamol',route:'PO',doseInstruction:'1 tabletë',frequency:'çdo 8 orë',duration:'3 ditë',dispense:'Scat. No I',signatura:'Nga 1 tabletë çdo 8 orë.',sourceUrl:'https://example.test/source'});
  await compose(page);
  await expect(page.locator('.rx-order-card')).toHaveCount(1);
  await page.locator('#rxDiagnosis').fill('Diagnozë test për draftin');
  await page.locator('[data-order-field="duration"]').fill('5 ditë');
  await expect(page.locator('#rxDraftPersistence')).toContainText('u ruajt');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('medindex_rx_workspace_v2:doctor-a')));
  expect(saved.diagnosis).toBe('Diagnozë test për draftin');
  expect(saved.selectedDrugs[0].duration).toBe('5 ditë');
  expect(saved.selectedDrugs[0].sourceUrl).toBe('https://example.test/source');
  expect(saved.clinicalContext).toBeTruthy();
  // Seed obsolete approval flags: restoration must never accept them.
  await page.evaluate(() => {
    const key='medindex_rx_workspace_v2:doctor-a';const draft=JSON.parse(localStorage.getItem(key));
    draft.clinicalReviewConfirmed=true;draft.dosageReviewConfirmed=true;draft.generatedReviewConfirmed=true;
    localStorage.setItem(key,JSON.stringify(draft));
  });
  await page.reload();
  await expect(page.locator('#appShell')).toHaveAttribute('aria-busy','false');
  await expect(page.locator('#rxDiagnosis')).toHaveValue(saved.diagnosis);
  await expect(page.locator('.rx-order-card')).toHaveCount(1);
  await expect(page.locator('[data-order-field="duration"]')).toHaveValue('5 ditë');
  await expect(page.locator('#rxClinicalReview input')).not.toBeChecked();
  await expect(page.locator('#rxSave')).toBeDisabled();
  await expect.poll(()=>page.evaluate(()=>Boolean(window.MedIndexPrescriptionIcdContext))).toBe(true);
  await page.evaluate(()=>window.MedIndexPrescriptionIcdContext.apply({version:2,code:'J18.9',level:'subcategory',titleSq:'Pneumoni test',selectedAt:Date.now()}));
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('medindex_rx_workspace_v2:doctor-a'))?.diagnosisCoding?.code)).toBe('J18.9');
  await page.reload();
  await expect(page.locator('#appShell')).toHaveAttribute('aria-busy','false');
  await expect.poll(()=>page.evaluate(()=>window.MedIndexPrescriptionIcdContext?.current?.()?.code)).toBe('J18.9');
  identity.id='doctor-b';identity.email='b@example.test';
  await page.reload();
  await expect(page.locator('#appShell')).toHaveAttribute('aria-busy','false');
  await expect(page.locator('#rxDiagnosis')).toHaveValue('');
  await expect(page.locator('#rxComposer')).toHaveValue('');
  await expect(page.locator('.rx-order-card')).toHaveCount(0);
});
test('Drawer ignores late responses and keeps keyboard focus inside',async ({page}) => {
  await api(page);
  let resolveA;
  const pendingA = new Promise(resolve => {resolveA=resolve;});
  await page.route('**/api/drug-search?view=registry-detail**',async route => {
    const drug=drugs.find(item => item.id === new URL(route.request().url()).searchParams.get('id'));
    if (drug.id===drugs[0].id) await pendingA;
    await route.fulfill({json:{ok:true,row:drug}}).catch(() => {});
  });
  await page.goto(`${baseURL}/index.html`);
  const a=page.locator(`[data-open-row="${drugs[0].id}"]`),b=page.locator(`[data-open-row="${drugs[1].id}"]`);
  await a.click();
  await expect(page.locator('#drawerPrescriptionButton')).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(a).toBeFocused();
  await b.click();
  await expect(page.locator('#drawerBody')).toContainText('Amoxicillin');
  resolveA();
  await expect(page.locator('#drawerBody')).not.toContainText('Paracetamol');
  await expect(page.locator('#drawerPrescriptionButton')).toBeEnabled();
  for (let i=0;i<18;i++) {
    await page.keyboard.press(i%2 ? 'Shift+Tab' : 'Tab');
    expect(await page.evaluate(() => document.querySelector('#detailDrawer').contains(document.activeElement))).toBe(true);
  }
  expect(await page.locator('#appShell').evaluate(node => node.inert)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(b).toBeFocused();
  expect(await page.locator('#appShell').evaluate(node => node.inert)).toBe(false);
});
test('Note dialog traps focus and restores its trigger; registry calculators are absent',async ({page}) => {
  await api(page);
  await page.goto(`${baseURL}/index.html`);
  const menu=page.locator(`[data-row-menu-key="${drugs[0].id}"] summary`);
  await menu.click();
  const note=page.locator(`[data-row-note="${drugs[0].id}"]`);
  await note.click();
  await expect(page.locator('#registryNoteText')).toBeFocused();
  for (let i=0;i<12;i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.querySelector('#registryNoteDialog').contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#registryNoteDialog')).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await expect(page.locator('[data-dose-calculator-open]')).toHaveCount(0);
  await expect(page.locator('.drx-dose-dialog')).toHaveCount(0);
});
test('Search advances to page two and retains population information',async ({page}) => {
  await api(page);
  const requests=[];
  await page.route('**/api/drug-search**',async route => {
    const url=new URL(route.request().url());
    const view=url.searchParams.get('view');
    if (view!=='registry-page' && view!=='registry-search') return route.fallback();
    const searching=url.searchParams.get('q')==='amox';
    const roster=searching ? Array.from({length:87},(_,i)=>({...drugs[1],id:`00000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`,registryNumber:i+1,tradeName:`AMOX TEST ${i+1}`})) : drugs;
    const number=Number(url.searchParams.get('page')||1),size=Number(url.searchParams.get('pageSize')||50);
    if (searching) requests.push({number,sort:url.searchParams.get('sort')});
    await route.fulfill({json:{ok:true,rows:roster.slice((number-1)*size,number*size),pagination:{page:number,pageSize:size,total:roster.length,totalPages:Math.ceil(roster.length/size),hasPrevious:number>1,hasNext:number*size<roster.length},query:{q:url.searchParams.get('q')||''},meta:{source:'fixture'}}});
  });
  await page.goto(`${baseURL}/index.html`);
  await expect(page.locator('[data-open-row]')).toHaveCount(2);
  await page.locator('#searchInput').fill('amox');
  await expect(page.locator('#nextPageButton')).toBeEnabled();
  await page.locator('#nextPageButton').click();
  await expect(page.locator('#registryRows')).toContainText('AMOX TEST 87');
  await expect(page.locator('#nextPageButton')).toBeDisabled();
  expect(requests.some(request=>request.number===2)).toBe(true);
  await expect(page.locator('#registryRows')).toContainText('Të rritur');
});
test('Prescription regimen chooser owns keyboard focus without applying a dose',async ({page}) => {
  await api(page);
  const regimen={regimenId:'fixture-amoxicillin',substance:'Amoxicillin',atc:'J01CA04',form:'Kapsulë',referenceStrength:'500 mg',population:'Të rritur',route:'PO',status:'VERIFIKUAR',indication:'Indikacion test',frequency:'çdo 8 orë',duration:'7 ditë',sourceUrl:'https://example.test/source'};
  await page.route('**/api/prescription-dosage-context**',route=>route.fulfill({json:{ok:true,adult:[regimen],pediatric:[],cards:[],forms:[],meta:{clinicalAutoFillEnabled:true}}}));
  await compose(page);
  await page.locator('#rxAddDrugButton').click();
  await page.locator('#rxDrugSearch').fill('amox');
  await page.locator('#rxDrugResults [data-drug-result]').filter({hasText:'AMOXICILLIN TEST'}).click();
  await page.locator('[data-review-regimen]').click();
  await expect(page.locator('#rxDosageChooser')).toBeVisible();
  for (let i=0;i<12;i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(()=>document.querySelector('#rxDosageChooser').contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#rxDosageChooser')).toBeHidden();
  await expect(page.locator('.rx-order-card')).toHaveCount(1);
  await expect(page.locator('[data-order-field="doseInstruction"]')).toHaveValue('');
  await expect(page.locator('[data-review-regimen]')).toBeFocused();
});

// P2 regressions: first-visit phone layout, reversible filters and note recovery.
for (const width of [390,1440]) test(`Registry first visit and explicit preference at ${width}px`,async ({page}) => {
  await page.setViewportSize({width,height:844}); await api(page);
  await page.goto(`${baseURL}/index.html`);
  await expect(page.locator('[data-open-row]')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (width === 390) {
    const cards=page.locator('.registry-list-card'); await expect(cards).toHaveCount(2);
    for (const field of ['substance','strength','form','population']) await expect(cards.first().locator(`[data-col="${field}"]`)).toBeVisible();
    expect((await cards.nth(1).locator('.drug-name').boundingBox()).y).toBeLessThan(844);
    await expect(page.locator('.metrics-row')).toBeHidden();
    await page.screenshot({path:`../../outputs/p2-registry-${width}.png`,fullPage:false});
    await expect(cards.first().locator('.registry-list-details')).not.toHaveAttribute('open','');
    await cards.first().locator('.registry-list-details summary').click();
    await expect(page.locator('#detailDrawer')).toHaveAttribute('aria-hidden','true');
    await expect(cards.first().locator('[data-col="adultDose"]')).toBeVisible();
    await page.locator('[data-view="table"]').click();
    await page.reload(); await expect(page.locator('#registryRows tr')).toHaveCount(2);
  } else {
    await expect(page.locator('#registryRows tr')).toHaveCount(2);
    await page.locator('[data-sort="name"]').click();
    await expect(page.locator('th[data-col="name"]')).toHaveAttribute('aria-sort','ascending');
    await page.locator('[data-sort="name"]').click();
    await expect(page.locator('th[data-col="name"]')).toHaveAttribute('aria-sort','descending');
  }
  if (width === 1440) await page.screenshot({path:`../../outputs/p2-registry-${width}.png`,fullPage:false});
});

test('URL restores page, form, sort and filters; removing a column preserves other criteria',async ({page}) => {
  await api(page);
  const seen=[];
  await page.route('**/api/drug-search**',async route => {
    const u=new URL(route.request().url()); if (u.searchParams.get('view') !== 'registry-page') return route.fallback();
    seen.push(Object.fromEntries(u.searchParams));
    const number=Number(u.searchParams.get('page') || 1),size=Number(u.searchParams.get('pageSize') || 50);
    await route.fulfill({json:{ok:true,rows:drugs,pagination:{page:number,pageSize:size,total:100,totalPages:4,hasNext:number<4},query:{}}});
  });
  const params=new URLSearchParams({q:'amox',page:'2',pageSize:'25',sort:'name',columnSort:'1',direction:'desc',formType:'form',formValue:'Kapsulë',atc:'J01',columnFilters:JSON.stringify({form:{mode:'include',values:['Kapsulë']},price:{op:'between',text:'2',text2:'8'}})});
  await page.goto(`${baseURL}/index.html?${params}`);
  await expect(page.locator('#registryActiveFilters')).toContainText('Çmimi: mes 2 – 8');
  await expect(page.locator('#searchInput')).toHaveValue('amox');
  await page.locator('[data-remove-filter="column:form"]').click();
  await expect(page.locator('[data-remove-filter="form-scope"]')).toBeVisible();
  const saved=page.url(); await page.reload(); await expect(page.locator('#registryRows tr')).toHaveCount(2);
  expect(new URL(page.url()).searchParams.get('formValue')).toBe('Kapsulë');
  expect(seen.at(-1).formExact).toBe('Kapsulë'); expect(seen.at(-1).sort).toBe('name'); expect(seen.at(-1).direction).toBe('desc');
  await page.locator('[data-select-row]').first().check();
  await page.locator('#openPrescriptionButton').click();
  await expect(page).toHaveURL(/recetat\.html/);
  const back=page.locator(`a[href="${new URL(saved).pathname + new URL(saved).search}"]`).first();
  await expect(back).toHaveCount(1); await back.click();
  await expect(page.locator('#searchInput')).toHaveValue('amox');
  expect(new URL(page.url()).searchParams.get('formValue')).toBe('Kapsulë');
});

for (const mode of ['restore','conflict','failure','account change']) test(`Note delete and undo: ${mode}`,async ({page}) => {
  await api(page);
  const original='  Shënim i saktë\nMe rresht të dytë dhe ë.  ';
  let content=original,version=1; const writes=[]; let switched=false;
  await page.route('**/api/user-library**',async route => {
    const body=route.request().postDataJSON();
    const operation=body?.entityNotes?.[0] || body?.tombstones?.entityNotes?.[0];
    if(operation && body.noteOwner!==(switched ? 'doctor-b' : 'doctor-a')) return route.fulfill({status:409,json:{code:'NOTE_OWNER_CHANGED',error:'Llogaria ka ndryshuar.'}});
    if(operation && operation.expectedVersion!==version) return route.fulfill({status:409,json:{code:'NOTE_VERSION_CONFLICT',error:'Shënimi ka ndryshuar; rikthimi nuk e mbishkruan.'}});
    if (body?.tombstones?.entityNotes?.length) {
      if (mode === 'failure') return route.fulfill({status:503,json:{error:'Ruajtja dështoi'}});
      content=''; version++;
    }
    if (body?.entityNotes?.length) { content=body.entityNotes[0].content; writes.push(content); version++; }
    const identity={entityType:'product',entityKey:drugs[0].id,rowVersion:version};
    await route.fulfill({json:{ok:true,user:switched ? {id:'doctor-b',email:'b@example.test'} : {id:'doctor-a',email:'a@example.test'},favorites:[],entityNotes:content ? [{...identity,content}] : [],tombstones:{entityNotes:content ? [] : [{...identity,deletedAt:new Date().toISOString()}]},noteVersions:[{...identity,deleted:!content}],noteOperations:operation ? [{...identity,operationId:operation.operationId,deleted:!content}] : [],prescriptions:[],drugs:[],notes:{}}});
  });
  await page.goto(`${baseURL}/index.html`);
  await page.locator(`[data-row-menu-key="${drugs[0].id}"] summary`).click();
  await page.locator(`[data-row-note="${drugs[0].id}"]`).click();
  await expect(page.locator('#registryNoteText')).toHaveValue(original);
  await page.locator('[data-note-delete]').click();
  if (mode === 'failure') {
    await expect(page.locator('#registryNoteText')).toHaveValue(original);
    await expect(page.locator('#registryNoteUndo')).toHaveCount(0); expect(content).toBe(original); return;
  }
  await expect(page.locator('#registryNoteUndo button')).toBeVisible();
  if (mode === 'conflict') { content='Shënimi nga një pajisje tjetër'; version++; }
  if (mode === 'account change') switched=true;
  await page.locator('#registryNoteUndo button').click();
  if (mode === 'conflict') {
    await expect(page.locator('#registryNoteUndo')).toContainText('nuk e mbishkruan'); expect(writes).toEqual([]);
  } else if (mode === 'account change') {
    await expect(page.locator('#registryNoteUndo button')).toHaveCount(0); expect(writes).toEqual([]);
  } else { await expect(page.locator('#toast')).toContainText('u rikthye'); expect(content).toBe(original); expect(writes).toEqual([original]); }
});

for (const width of [390,1440]) test(`Medical Hub source details, review and print stay accessible at ${width}px`,async ({page}) => {
  const {medicalHubFixtureResponse}=require('./medical-hub-browser-fixture.js');
  await api(page); await page.setViewportSize({width,height:844});
  await page.route('**/api/medical-hub**',route => {
    const response=medicalHubFixtureResponse(new URL(route.request().url()));
    if (response.payload.item) {
      const text=value=>({_type:'block',style:'normal',children:[{_type:'span',text:value,marks:[]}]});
      const cell=(value,columnIndex,extra={})=>({_type:'medicalTableCell',columnIndex,content:[text(value)],...extra});
      const table={_type:'medicalTable',title:'Tabelë provuese',columns:['Kolona e parë','Kolona e dytë','Kolona e tretë'],rows:[{richCells:[cell('Përmbajtja e parë e gjatë për të provuar tabelën',0),cell('Qelizë e bashkuar',1,{rowSpan:2}),cell('Përmbajtja e tretë e gjatë',2)]},{richCells:[cell('Rreshti tjetër',0),cell('Vlera tjetër',2)]}]};
      Object.assign(response.payload.item,{_type:'medicalTopic',version:'source-faithful-google-doc-test',sections:[{_key:'reading',title:'Përmbajtja provuese',sectionType:'general',content:[table]},{_key:'rx',title:'Rx provuese',sectionType:'prescription',content:[text('1. Hapi provues'),text('OSE alternativa provuese'),table,text('2. Hapi tjetër provues')]}]});
    }
    return route.fulfill({status:response.status,json:response.payload});
  });
  await page.goto(`${baseURL}/medical-hub.html`);
  const source=page.locator('.ck-source-disclosure').first(); await expect(source).toBeVisible();
  await expect(source).not.toHaveAttribute('open','');
  await expect(page.locator('.ck-detail-head .ck-review-badge').first()).toBeVisible();
  await source.locator('summary').first().click(); await expect(source.locator('.ck-source-publication')).toContainText('Doctor on Duty');
  await source.locator('summary').first().click();
  await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint'))); await expect(source).toHaveAttribute('open','');
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint'))); await expect(source).not.toHaveAttribute('open','');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.ck-medical-table')).toHaveCount(2);
  await expect(page.locator('.ck-medical-table [rowspan="2"]')).toHaveCount(2);
  await expect(page.locator('.is-source-rx-section')).toContainText('OSE alternativa provuese');
  expect(await page.locator('.ck-medical-table-wrap').evaluateAll(nodes=>nodes.every(node=>getComputedStyle(node).overflowX==='auto' && node.getBoundingClientRect().width<=innerWidth))).toBe(true);
  await page.screenshot({path:`../../outputs/p2-medical-hub-${width}.png`,fullPage:false});
});

const pediatricReference=require('../lib/pediatric-market-catalog').withMarket({...require('../data/pediatric-common-drugs-reference.json'),weightAgeDefaults:require('../data/pediatric-weight-age-defaults.json'),clinicalAudit:require('../data/pediatric-clinical-audit-v1.json')},require('./fixtures/pediatric-market-products-20261015.js'));
const marketVariant=(name,predicate)=>pediatricReference.marketCatalog.drugs.find(d=>d.name===name).forms.flatMap(f=>f.variants).find(predicate);
for(const width of [320,390,1440])test(`AKKPM easy next actions, search cancellation and patient reset at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await api(page);let calls=0;
 await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{calls++;const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});
 await page.goto(`${baseURL}/dozologjia.html`);
 await expect(page.locator('#pediatricReset')).toBeHidden();
 await page.getByRole('button',{name:'Zgjidh barin',exact:true}).click();
 const search=page.locator('#pediatricDrugSearch');await expect(search).toBeFocused();await expect(search).toHaveAttribute('aria-expanded','true');
 await search.fill('zzznothing');await expect(page.locator('#pediatricDrugOptions')).toContainText('Nuk u gjet');
 await page.getByRole('button',{name:'Pastro kërkimin për Bari',exact:true}).click();await expect(search).toHaveValue('');await expect(page.locator('#pediatricDrug')).toHaveValue('');
 await page.getByRole('button',{name:'Hap zgjedhjet për Bari',exact:true}).click();await expect(search).toHaveAttribute('aria-expanded','false');
 await search.fill('loratidine');await expect(page.locator('#pediatricDrugSearchStatus')).toContainText('1 rezultat');await search.press('Enter');
 await expect(page.locator('#pediatricDrug')).toHaveValue('Loratadine');await expect(search).toHaveAttribute('aria-expanded','false');
 await page.getByRole('button',{name:'Zgjidh formën',exact:true}).click();await expect(page.locator('#pediatricFormSearch')).toBeFocused();
 await page.locator('#pediatricFormOptions').getByRole('option',{name:'Shurup / suspension oral',exact:true}).click();
 const lora=marketVariant('Loratadine',v=>v.form.key==='oral-liquid'&&v.schemes.length);await page.locator('#pediatricStrength').selectOption(lora.id);
 await page.getByRole('button',{name:'Shkruaj peshën',exact:true}).click();await expect(page.locator('#pediatricWeight')).toBeFocused();await page.locator('#pediatricWeight').fill('12');await page.locator('#pediatricWeight').press('Enter');await expect(page.locator('#pediatricWeight')).not.toBeFocused();
 await page.getByRole('button',{name:'Kontrollo moshën',exact:true}).click();await expect(page.locator('#pediatricAgeConfirmed')).toBeFocused();await expect(page.locator('#pediatricAgeConfirmed')).not.toBeChecked();expect(calls).toBe(0);
 await page.locator('#pediatricAgeConfirmed').check();await page.getByRole('button',{name:'Kontrollo kushtet',exact:true}).click();await expect(page.locator('#pediatricSafetyConfirmed')).toBeFocused();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();expect(calls).toBe(0);
 await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('5 mL');
 await search.fill('loratidine');await expect(page.locator('.dz-market-measure')).toHaveCount(0);await search.press('Enter');
 await expect(page.locator('#pediatricAgeConfirmed')).toBeChecked();await expect(page.locator('#pediatricSafetyConfirmed')).toBeChecked();await expect(page.locator('.dz-market-measure')).toHaveText('5 mL');
 const reset=await page.locator('#pediatricReset').boundingBox(),weight=await page.locator('#pediatricWeight').boundingBox();expect(reset.y).toBeLessThan(weight.y);
 if(width<=520){const age=await page.locator('#pediatricAge').boundingBox(),unit=await page.locator('#pediatricAgeUnit').boundingBox();expect(age.y).toBeGreaterThan(weight.y+weight.height);expect(unit.width).toBeGreaterThanOrEqual(100);expect(age.width).toBeGreaterThan(100);}
 await page.locator('#pediatricReset').click();await expect(page.locator('#pediatricWeight')).toHaveValue('');await expect(page.locator('#pediatricWeight')).toBeFocused();await expect(page.locator('#pediatricAge')).toHaveValue('');await expect(page.locator('#pediatricAgeConfirmed')).not.toBeChecked();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();await expect(page.locator('#pediatricDrug')).toHaveValue('Loratadine');await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('#pediatricReset')).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('AKKPM only unambiguous choices advance; an unverified sole product never calculates',async({page})=>{
 await api(page);let calls=0;await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));await page.route('**/api/dosage?view=pediatric-common-calculate',route=>{calls++;return route.fulfill({json:{error:'Unexpected calculation'}});});
 await page.goto(`${baseURL}/dozologjia.html`);await page.locator('#pediatricDrugSearch').fill('Fexofenadine');await page.locator('#pediatricDrugSearch').press('Enter');
 await expect(page.locator('#pediatricForm')).toHaveValue('tablet');await expect(page.locator('#pediatricStrength')).not.toHaveValue('');await expect(page.locator('#pediatricScheme')).toHaveValue('');await expect(page.locator('#pediatricSchemeField')).toBeVisible();
 await page.getByRole('button',{name:'Zgjidh skemën',exact:true}).click();await expect(page.locator('#pediatricSchemeSearch')).toBeFocused();
 await page.locator('#pediatricDrugSearch').fill('Vitamin K1');await page.locator('#pediatricDrugSearch').press('Enter');await expect(page.locator('#pediatricForm')).toHaveValue('injection');await expect(page.locator('#pediatricStrength')).not.toHaveValue('');await expect(page.locator('#pediatricPatient')).toBeHidden();await expect(page.locator('.dz-variant-review')).toBeVisible();expect(calls).toBe(0);
});
for(const width of [320,390,1440])test(`Pediatric AKKPM drug-form-strength-weight flow at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});await api(page);
  await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
  await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{
    const result=require('../lib/pediatric-common-calculate-handler.js').calculate(pediatricReference,route.request().postDataJSON());
    await route.fulfill({status:result.error?422:200,json:result});
  });
  await page.goto(`${baseURL}/dozologjia.html`);
  await expect(page.locator('#pediatricDrug option')).toHaveCount(70);
  await expect(page.locator('#pediatricWeight')).toBeHidden();
  await page.locator('#pediatricDrug').selectOption('Amoxicillin');
  await page.locator('#pediatricForm').selectOption('oral-liquid');
  const amox=marketVariant('Amoxicillin',v=>v.form.key==='oral-liquid'&&v.concentration.value/v.concentration.perML===50&&v.schemes.length);
  await page.locator('#pediatricStrength').selectOption(amox.id);
  await page.locator('#pediatricScheme').selectOption('0');
  await page.locator('#pediatricWeight').fill('12');
  await expect(page.locator('#pediatricAge')).toHaveValue('24');
  await expect(page.locator('.dz-common-result-dose')).toHaveText('300 mg');
  await expect(page.locator('.dz-market-measure')).toHaveText('6 mL');
  await page.locator('#pediatricWeight').fill('20');await page.locator('#pediatricWeight').fill('10');
  await expect(page.locator('.dz-common-result-dose')).toHaveText('250 mg');
  await expect(page.locator('.dz-market-measure')).toHaveText('5 mL');
  await page.locator('#pediatricDrug').selectOption('Paracetamol');
  await expect(page.locator('.dz-common-result-dose')).toHaveCount(0);
  await page.locator('#pediatricForm').selectOption('oral-liquid');
  const para=marketVariant('Paracetamol',v=>v.form.key==='oral-liquid'&&v.concentration.value/v.concentration.perML===24&&v.schemes.length);
  await page.locator('#pediatricStrength').selectOption(para.id);
  await expect(page.locator('#pediatricWeight')).toHaveValue('10');
  await expect(page.locator('#pediatricAnswer')).toContainText('Konfirmo ose ndrysho');
  await page.locator('#pediatricAgeConfirmed').check();
  await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();
  await expect(page.locator('.dz-market-measure')).toHaveCount(0);
  await page.locator('#pediatricSafetyConfirmed').check();
  await expect(page.locator('.dz-common-result-dose')).toHaveText('150 mg');
  await expect(page.locator('.dz-market-measure')).toHaveText('6,25 mL');
  await page.locator('#pediatricAge').fill('0.5');
  await expect(page.locator('.dz-common-result-dose')).toHaveCount(0);
  await page.locator('#pediatricAgeConfirmed').check();
  await expect(page.locator('#pediatricAnswer')).toContainText('në ditë');
  await page.locator('#pediatricAgeUnit').selectOption('day');
  await page.locator('#pediatricAge').fill('15');
  await page.locator('#pediatricAgeConfirmed').check();
  await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();
  await page.locator('#pediatricSafetyConfirmed').check();
  await expect(page.locator('.dz-common-result-dose')).toHaveText('100 mg');
  await page.locator('#pediatricWeight').fill('');
  await expect(page.locator('#pediatricAge')).toHaveValue('');
  await expect(page.locator('.dz-common-result-dose')).toHaveCount(0);
  await page.locator('#pediatricWeight').fill('12');
  await expect(page.locator('#pediatricAge')).toHaveValue('24');
  await expect(page.locator('#pediatricAgeConfirmed')).not.toBeChecked();
  await page.locator('#pediatricReset').click();
  await expect(page.locator('#pediatricWeight')).toHaveValue('');
  await expect(page.locator('.dz-common-result-dose')).toHaveCount(0);
  const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
  expect(geometry.scroll).toBeLessThanOrEqual(geometry.width+1);
});

test('AKKPM ampoule workflow requires actual age and IV safety, and clears stale results',async({page})=>{
  await page.setViewportSize({width:390,height:900});await api(page);
  await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
  await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});
  await page.goto(`${baseURL}/dozologjia.html`);
  await page.locator('#pediatricDrug').selectOption('Ondansetron');
  const amp=marketVariant('Ondansetron',v=>v.form.route==='injectable'&&v.concentration.containerML===2&&v.schemes.length);
  await page.locator('#pediatricForm').selectOption(amp.form.key);
  await page.locator('#pediatricStrength').selectOption(amp.id);
  await page.locator('#pediatricWeight').fill('20');
  await expect(page.locator('.dz-market-measure')).toHaveCount(0);
  await page.locator('#pediatricSafetyConfirmed').check();
  await expect(page.locator('#pediatricAnswer')).toContainText('Konfirmo ose ndrysho');
  await page.locator('#pediatricAgeConfirmed').check();
  await expect(page.locator('.dz-market-measure')).toHaveText('1 mL');
  await expect(page.locator('.dz-common-result-dose')).toHaveText('2 mg');
  await expect(page.locator('#pediatricAnswer')).toContainText('≥30 sekonda');
  await page.locator('#pediatricForm').selectOption('oral-liquid');
  await expect(page.locator('.dz-market-measure')).toHaveCount(0);
  const liquid=marketVariant('Ondansetron',v=>v.form.key==='oral-liquid'&&v.schemes.length);
  await page.locator('#pediatricStrength').selectOption(liquid.id);
  if(liquid.schemes.length>1)await page.locator('#pediatricScheme').selectOption(String(liquid.schemes[0].index));
  await page.locator('#pediatricAgeConfirmed').check();
  await expect(page.locator('.dz-market-measure')).toBeVisible();
  await page.locator('#pediatricWeight').fill('');
  await expect(page.locator('.dz-market-measure')).toHaveCount(0);
});

test('AKKPM concise indications follow actual age and verified oral product',async({page})=>{
 await page.setViewportSize({width:390,height:900});await api(page);
 await page.route('**/api/dosage?view=pediatric-common-reference*',route=>{expect(route.request().url()).toMatch(/build=\d+-market-/);expect(route.request().headers()['cache-control']).toBe('no-cache');return route.fulfill({json:pediatricReference});});
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});
 await page.goto(`${baseURL}/dozologjia.html`);
 await page.locator('#pediatricDrug').selectOption('Cetirizine');
 const cet=marketVariant('Cetirizine',v=>v.form.key==='oral-liquid'&&v.concentration.value/v.concentration.perML===1&&v.schemes.length);
 await page.locator('#pediatricForm').selectOption(cet.form.key);await page.locator('#pediatricStrength').selectOption(cet.id);
 await page.locator('#pediatricScheme').selectOption({label:'Alergji · dozë standarde'});
 await page.locator('#pediatricWeight').fill('12');await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill('4');await page.locator('#pediatricAgeConfirmed').check();
 await expect(page.locator('.dz-market-measure')).toHaveText('2,5 mL');await expect(page.locator('#pediatricAnswer')).not.toContainText('12–23');
 await page.locator('#pediatricWeight').fill('');await expect(page.locator('#pediatricAge')).toHaveValue('');await expect(page.locator('.dz-market-measure')).toHaveCount(0);
 await page.locator('#pediatricWeight').fill('20');await expect(page.locator('#pediatricAge')).toHaveValue('66');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('.dz-common-result-dose')).toHaveText('2,5 mg');
 await page.locator('#pediatricAge').fill('72');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('.dz-common-result-dose')).toHaveText('5–10 mg');
 await page.locator('#pediatricDrug').selectOption('Pantoprazole');
 const panto=marketVariant('Pantoprazole',v=>v.label.includes('NORMON')&&v.concentration.value===20);
 await page.locator('#pediatricForm').selectOption(panto.form.key);await page.locator('#pediatricStrength').selectOption(panto.id);
 await page.locator('#pediatricScheme').selectOption({label:'Refluks gastroezofageal'});
 await page.locator('#pediatricWeight').fill('40');await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill('12');await page.locator('#pediatricAgeConfirmed').check();await page.locator('#pediatricSafetyConfirmed').check();
 await expect(page.locator('.dz-market-measure')).toHaveText('1 tabletë');await expect(page.locator('#pediatricAnswer')).toContainText('Nga goja');await expect(page.locator('#pediatricAnswer')).toContainText('mos e ndaj');
 await page.locator('#pediatricAge').fill('11');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('#pediatricAnswer')).toContainText('Nuk ka skemë');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [390,1440])test(`AKKPM polished result copy, retry, age suggestion and layout at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await api(page);
 await page.addInitScript(()=>{window.__copiedDosing=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.__copiedDosing.push(text);}}});});
 let calls=0;
 await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{
  calls++;if(calls===1)return route.fulfill({status:503,json:{error:'Temporary fixture failure'}});
  const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});
 });
 await page.goto(`${baseURL}/dozologjia.html`);
 const cet=marketVariant('Cetirizine',v=>v.form.key==='oral-liquid'&&v.concentration.value/v.concentration.perML===1&&v.schemes.length);
 await page.locator('#pediatricDrug').selectOption('Cetirizine');await page.locator('#pediatricForm').selectOption(cet.form.key);await page.locator('#pediatricStrength').selectOption(cet.id);await page.locator('#pediatricScheme').selectOption({label:'Alergji · dozë standarde'});
 await page.locator('#pediatricWeight').fill('abc');await expect(page.locator('#pediatricAnswer')).toContainText('0,4 dhe 150');
 await page.locator('#pediatricWeight').fill('12');await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill('4');
 await expect(page.locator('#pediatricAnswer')).toContainText('Konfirmo ose ndrysho');expect(calls).toBe(0);
 await page.locator('#pediatricAgeConfirmed').check();await expect(page.getByRole('button',{name:'Provo përsëri',exact:true})).toBeVisible();await expect(page.locator('#pediatricAnswer')).toHaveAttribute('aria-busy','false');
 await page.getByRole('button',{name:'Provo përsëri',exact:true}).click();await expect(page.locator('.dz-market-measure')).toHaveText('2,5 mL');
 await expect(page.locator('.dz-result-context')).toContainText('Cetirizine');await expect(page.locator('.dz-result-context')).toContainText('1 mg/1 ml');
 const patient=await page.locator('#pediatricPatient').boundingBox(),answer=await page.locator('#pediatricAnswer').boundingBox();
 if(width>1100){expect(answer.x).toBeGreaterThan(patient.x+patient.width);expect(Math.abs(answer.y-patient.y)).toBeLessThan(2);}else expect(answer.y).toBeGreaterThan(patient.y+patient.height);
 await page.getByRole('button',{name:'Kopjo rezultatin e llogaritur'}).click();await expect(page.locator('.dz-result-copy')).toHaveText('Kopjuar');
 const copied=await page.evaluate(()=>window.__copiedDosing[0]);for(const text of ['Cetirizine','Shurup / suspension oral','1 mg/1 ml','2,5 mL','Pesha: 12 kg','Mosha: 4 vjeç'])expect(copied).toContain(text);expect(copied).not.toContain('Kopjo');expect(calls).toBe(2);
 await page.locator('#pediatricWeight').fill('');await expect(page.locator('.dz-result-copy')).toHaveCount(0);await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('#pediatricAge')).toHaveValue('');
 await page.locator('#pediatricWeight').fill('20');await page.locator('#pediatricAge').fill('4');await page.locator('#pediatricAgeUnit').selectOption('year');await expect(page.locator('#pediatricAgeSuggest')).toBeVisible();
 await page.getByRole('button',{name:'Sugjero përsëri moshën nga pesha'}).click();await expect(page.locator('#pediatricAge')).toHaveValue('66');await expect(page.locator('#pediatricAgeUnit')).toHaveValue('month');await expect(page.locator('#pediatricAgeConfirmed')).not.toBeChecked();await expect(page.locator('#pediatricAgeSuggest')).toBeHidden();
 await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('2,5 mL');expect(calls).toBe(3);
 await page.locator('#pediatricForm').selectOption('tablet');await expect(page.locator('.dz-result-copy')).toHaveCount(0);await expect(page.locator('.dz-market-measure')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('AKKPM powder result gives prominent mass and retains reconstitution limit',async({page})=>{
 await api(page);await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});
 await page.goto(`${baseURL}/dozologjia.html`);const vial=marketVariant('Amoxicillin',v=>v.form.route==='injectable'&&v.schemes.length);
 await page.locator('#pediatricDrug').selectOption('Amoxicillin');await page.locator('#pediatricForm').selectOption(vial.form.key);await page.locator('#pediatricStrength').selectOption(vial.id);await page.locator('#pediatricWeight').fill('20');await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill('5');await page.locator('#pediatricAgeConfirmed').check();await page.locator('#pediatricSafetyConfirmed').check();
 await expect(page.locator('.dz-market-measure')).toHaveText('100–1000 mg');await expect(page.locator('#pediatricAnswer')).toContainText('nuk hamendësohet');await expect(page.locator('.dz-common-result-dose')).toHaveCount(1);
});

for(const width of [390,1440])test(`AKKPM diclofenac keeps sachets, pediatric indications and eligibility distinct at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await api(page);
 await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});
 await page.goto(`${baseURL}/dozologjia.html`);await page.locator('#pediatricDrug').selectOption('Diclofenac');
 const supp=marketVariant('Diclofenac',v=>v.products.some(p=>p.id==='210dc4c9-c4d2-4de1-9c0b-75eddc2d9587'));
 await page.locator('#pediatricForm').selectOption(supp.form.key);await page.locator('#pediatricStrength').selectOption(supp.id);await page.locator('#pediatricScheme').selectOption({label:'Dhimbje pas operacionit · rektal'});
 await expect(page.locator('#pediatricSchemeNote')).toContainText('6–12 vjeç');await page.locator('#pediatricWeight').fill('12');await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill('2');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('#pediatricAnswer')).toContainText('6–12 vjeç');await expect(page.locator('.dz-market-measure')).toHaveCount(0);
 await page.locator('#pediatricScheme').selectOption({label:'Dhimbje me inflamacion · Voltaren · 2–5 vjeç'});await expect(page.locator('#pediatricSchemeNote')).toContainText('13 deri nën 20 kg');await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('#pediatricAnswer')).toContainText('13 deri nën 20 kg');
 await page.locator('#pediatricWeight').fill('13');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('1 supozitor');await expect(page.locator('#pediatricAnswer')).toContainText('12,5 mg');await expect(page.locator('#pediatricAnswer')).toContainText('2 herë/ditë');
 const sachet=marketVariant('Diclofenac',v=>v.products.some(p=>p.id==='23bc3fce-378b-4f56-969b-c1ffd88e2af6'));
 await page.locator('#pediatricForm').selectOption(sachet.form.key);await page.locator('#pediatricStrength').selectOption(sachet.id);await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('#pediatricForm option:checked')).toHaveText('Pluhur për tretje · qese');await expect(page.locator('#pediatricSchemeNote')).toContainText('14 deri në 18 vjeç');
 await page.locator('#pediatricWeight').fill('50');await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill('14');await page.locator('#pediatricAgeConfirmed').check();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('1 qese');await expect(page.locator('#pediatricAnswer')).toContainText('50 mg');await expect(page.locator('#pediatricAnswer')).toContainText('100 mg/24 orë');await expect(page.locator('.dz-market-measure')).not.toContainText('mL');
 await page.locator('#pediatricAge').fill('13');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('#pediatricAnswer')).toContainText('14 deri në 18 vjeç');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [390,1440])test(`AKKPM searchable choices commit explicitly and reset dependent fields at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await api(page);await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});await page.goto(`${baseURL}/dozologjia.html`);
 const drug=page.getByRole('combobox',{name:'Bari',exact:true});await expect(drug).toBeEnabled();await expect(page.locator('#pediatricFormSearch')).toBeDisabled();
 await drug.fill('CETIRIZINE');await expect(page.locator('#pediatricDrug')).toHaveValue('');await expect(page.locator('#pediatricDrugOptions')).toBeVisible();await drug.press('ArrowDown');await drug.press('Enter');await expect(drug).toHaveValue('Cetirizine');await expect(page.locator('#pediatricDrug')).toHaveValue('Cetirizine');
 await page.locator('#pediatricFormSearch').fill('shurup');await page.locator('#pediatricFormOptions').getByRole('option',{name:'Shurup / suspension oral',exact:true}).click();await page.locator('#pediatricStrengthSearch').fill('1 mg/1');await page.locator('#pediatricStrengthSearch').press('ArrowDown');await page.locator('#pediatricStrengthSearch').press('Enter');
 await expect(page.locator('#pediatricSchemeSearch')).toBeEnabled();await page.locator('#pediatricSchemeSearch').fill('rritur');await page.locator('#pediatricSchemeOptions').getByRole('option',{name:'Alergji · dozë e rritur',exact:true}).click();const selected=await page.locator('#pediatricScheme').inputValue();
 await page.locator('#pediatricWeight').fill('12');await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill('4');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('.dz-market-measure')).toBeVisible();
 await page.locator('#pediatricSchemeSearch').fill('asnje-rezultat-test');await expect(page.locator('#pediatricSchemeOptions')).toContainText('Nuk u gjet');await expect(page.locator('#pediatricScheme')).toHaveValue(selected);await expect(page.locator('.dz-market-measure')).toHaveCount(0);await page.locator('#pediatricSchemeSearch').press('Escape');await expect(page.locator('#pediatricSchemeSearch')).toHaveValue('Alergji · dozë e rritur');await expect(page.locator('#pediatricSchemeSearch')).toHaveAttribute('aria-expanded','false');await expect(page.locator('.dz-market-measure')).toBeVisible();
 await drug.fill('amoxicillin');await page.locator('#pediatricDrugOptions').getByRole('option',{name:'Amoxicillin',exact:true}).click();await expect(page.locator('#pediatricFormSearch')).toHaveValue('Zgjidh formën…');await expect(page.locator('#pediatricStrengthSearch')).toBeDisabled();await expect(page.locator('#pediatricStrengthSearch')).toHaveValue('Zgjidh formën më parë');await expect(page.locator('.dz-market-measure')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [390,1440])test(`AKKPM reviewed formulations keep ratios, whole suppositories and source limitations at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await api(page);
 await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});
 await page.goto(`${baseURL}/dozologjia.html`);
 const choose=async(name,v)=>{await page.locator('#pediatricDrug').selectOption(name);await page.locator('#pediatricForm').selectOption(v.form.key);await page.locator('#pediatricStrength').selectOption(v.id);if(v.schemes.length>1)await page.locator('#pediatricScheme').selectOption(String(v.schemes[0].index));};
 const patient=async(weight,age)=>{await page.locator('#pediatricWeight').fill(String(weight));await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill(String(age));await page.locator('#pediatricAgeConfirmed').check();if(await page.locator('#pediatricSafetyConfirmed').isVisible())await page.locator('#pediatricSafetyConfirmed').check();};
 const co4=marketVariant('Amoxicillin + Clavulanic',v=>v.concentration.value===125&&v.concentration.basis==='amoxicillin|ratio:4'&&v.schemes.length);
 await choose('Amoxicillin + Clavulanic',co4);await patient(12,1);await expect(page.locator('.dz-market-measure')).toHaveText('3,2–6,4 mL');await expect(page.locator('#pediatricAnswer')).toContainText('amoksicilin');await expect(page.locator('#pediatricAnswer')).toContainText('3 herë/ditë');
 const es=marketVariant('Amoxicillin + Clavulanic',v=>v.concentration.value===600&&v.concentration.perML===5&&v.schemes.length);
 await choose('Amoxicillin + Clavulanic',es);await patient(12,2);await expect(page.locator('.dz-market-measure')).toHaveText('4,5 mL');await expect(page.locator('#pediatricAnswer')).toContainText('10 ditë');
 await page.locator('#pediatricWeight').fill('');await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('#pediatricAge')).toHaveValue('');await page.locator('#pediatricWeight').fill('20');await expect(page.locator('#pediatricAge')).toHaveValue('66');await page.locator('#pediatricAgeConfirmed').check();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('7,5 mL');
 const supp=marketVariant('Paracetamol',v=>v.products.some(p=>p.id==='fa21a4b2-38c2-4b3c-96a2-81ce3e95672e'));
 await choose('Paracetamol',supp);await patient(8,1);await expect(page.locator('.dz-market-measure')).toHaveText('1 supozitor');await expect(page.locator('#pediatricAnswer')).toContainText('450 mg/24 orë');
 await page.locator('#pediatricWeight').fill('10');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('#pediatricAnswer')).toContainText('600 mg/24 orë');
 const restricted=marketVariant('Levofloxacin',v=>!v.schemes.length&&v.form.route==='oral');await choose('Levofloxacin',restricted);await expect(page.locator('#pediatricPatient')).toBeHidden();await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('#pediatricAnswer')).toContainText('kundërindikon');await page.locator('.dz-variant-review summary').click();await expect(page.locator('.dz-variant-review a').first()).toHaveAttribute('href','https://www.medicines.org.uk/emc/product/12130/smpc');await expect(page.locator('.dz-variant-review')).toContainText('nuk zëvendëson');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [390,1440])test(`AKKPM inhaler products and modified-release tablets retain their own limits at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await api(page);
 await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:result.error?422:200,json:result});});
 await page.goto(`${baseURL}/dozologjia.html`);
 const choose=async(name,v)=>{await page.locator('#pediatricDrug').selectOption(name);await page.locator('#pediatricForm').selectOption(v.form.key);await page.locator('#pediatricStrength').selectOption(v.id);if(v.schemes.length>1)await page.locator('#pediatricScheme').selectOption(String(v.schemes[0].index));};
 const patient=async(weight,age)=>{await page.locator('#pediatricWeight').fill(String(weight));await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill(String(age));await page.locator('#pediatricAgeConfirmed').check();await page.locator('#pediatricSafetyConfirmed').check();};
 const oral=marketVariant('Salbutamol',v=>v.form.key==='oral-liquid'&&v.schemes.length);await choose('Salbutamol',oral);await patient(12,2);await expect(page.locator('.dz-market-measure')).toHaveText('2,5 mL');
 const aldo=marketVariant('Salbutamol',v=>v.products.some(p=>p.id==='4d8871a6-bf43-420a-95b8-85eb06125879'));await choose('Salbutamol',aldo);await patient(20,4);await expect(page.locator('.dz-market-measure')).toHaveText('1 inhalim');await expect(page.locator('.dz-common-result-dose')).toHaveText('100 mcg');await expect(page.locator('#pediatricAnswer')).toContainText('400 mcg/24 orë');await expect(page.locator('#pediatricAnswer')).not.toContainText('mL');
 const salres=marketVariant('Salbutamol',v=>v.products.some(p=>p.id==='0c0a36c0-9167-43c5-aac1-b6e5451a05bf'));await choose('Salbutamol',salres);await patient(12,2);await expect(page.locator('.dz-market-measure')).toHaveText('1–2 inhalime');await expect(page.locator('#pediatricAnswer')).toContainText('800 mcg/24 orë');
 const klacid=marketVariant('Clarithromycin',v=>v.products.some(p=>p.id==='151d0b8c-b23e-456f-a6f5-52582972f42b'));await choose('Clarithromycin',klacid);await patient(45,13);await expect(page.locator('.dz-market-measure')).toHaveText('1 tabletë');await expect(page.locator('#pediatricAnswer')).toContainText('1 herë/ditë');await page.locator('#pediatricScheme').selectOption(String(klacid.schemes[1].index));await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('2 tableta');await expect(page.locator('#pediatricAnswer')).toContainText('1 herë/ditë');await page.locator('#pediatricAge').fill('12');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [390,1440])test(`AKKPM six new medicines have distinct groups, searchable aliases and safe route-specific schemes at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});await api(page);
 await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
 await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const r=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:r.error?422:200,json:r});});
 await page.goto(`${baseURL}/dozologjia.html`);
 await expect(page.locator('#pediatricDrug option')).toHaveCount(70);
 const groups=await page.locator('#pediatricDrug option').evaluateAll(options=>Object.fromEntries(options.filter(o=>['Loratadine','Dexamethasone','Methylprednisolone','Chloropyramine hydrochloride','Ketoprofen','Ketorolac'].includes(o.value)).map(o=>[o.value,o.parentElement.label])));
 expect(groups.Loratadine).toBe(groups['Chloropyramine hydrochloride']);expect(groups.Dexamethasone).toBe(groups.Methylprednisolone);expect(groups.Ketoprofen).toBe(groups.Ketorolac);expect(new Set(Object.values(groups)).size).toBe(3);expect(Object.keys(groups)).toHaveLength(6);
 const search=page.locator('#pediatricDrugSearch');await search.fill('loratidine');await page.locator('#pediatricDrugOptions').getByRole('option',{name:'Loratadine',exact:true}).click();await expect(search).toHaveValue('Loratadine');await expect(search).toHaveAttribute('aria-expanded','false');
 const choose=async(name,v)=>{await page.locator('#pediatricDrug').selectOption(name);await page.locator('#pediatricForm').selectOption(v.form.key);await page.locator('#pediatricStrength').selectOption(v.id);if(v.schemes.length>1)await page.locator('#pediatricScheme').selectOption(String(v.schemes[0].index));};
 const patient=async(weight,age)=>{await page.locator('#pediatricWeight').fill(String(weight));await page.locator('#pediatricAgeUnit').selectOption('year');await page.locator('#pediatricAge').fill(String(age));await page.locator('#pediatricAgeConfirmed').check();await page.locator('#pediatricSafetyConfirmed').check();};
 const lora=marketVariant('Loratadine',v=>v.form.key==='oral-liquid'&&v.schemes.length);await choose('Loratadine',lora);await patient(12,2);await expect(page.locator('.dz-market-measure')).toHaveText('5 mL');
 const dex=marketVariant('Dexamethasone',v=>v.products.some(p=>p.id==='eb0ca769-5f0f-479c-aad0-bb2390e43eee'));await choose('Dexamethasone',dex);await patient(12,2);await expect(page.locator('.dz-market-measure')).toHaveText('2,162 mL');await expect(page.locator('#pediatricAnswer')).toContainText('3,33 mg bazë/mL');await expect(page.locator('#pediatricAnswer')).toContainText('deksametazon bazë');
 const methyl=marketVariant('Methylprednisolone',v=>v.products.some(p=>p.id==='9a674997-e803-426a-8fbf-7da99a6c4ba9'));await choose('Methylprednisolone',methyl);await patient(20,5);await expect(page.locator('.dz-market-measure')).toHaveText('20–40 mg');await expect(page.locator('#pediatricAnswer')).toContainText('Vëllimi pas rikonstituimit');
 const supra=marketVariant('Chloropyramine hydrochloride',v=>v.products.some(p=>p.id==='a4bf5af7-068c-494a-a759-a3dc6ae0f8fa'));await choose('Chloropyramine hydrochloride',supra);await patient(10,2);await expect(page.locator('.dz-market-measure')).toHaveText('0,5 mL');await expect(page.locator('#pediatricAnswer')).toContainText('fillestare IM');
 const ketoprofen=marketVariant('Ketoprofen',v=>v.schemes.length);await choose('Ketoprofen',ketoprofen);await patient(50,17);await expect(page.locator('.dz-market-measure')).toHaveCount(0);await page.locator('#pediatricAge').fill('18');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('#pediatricSafetyConfirmed')).not.toBeChecked();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('1 tabletë');
 const ketorolac=marketVariant('Ketorolac',v=>v.products.some(p=>p.id==='dff0e543-8db2-4d0a-9120-0772b3163af2'));await choose('Ketorolac',ketorolac);await patient(50,16);await expect(page.locator('.dz-market-measure')).toHaveText('0,3333 mL');await expect(page.locator('#pediatricAnswer')).toContainText('Dozë fillestare');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [390,1440])test(`AKKPM all registry vitamin entries are grouped and calibrated drops cannot transfer at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});await api(page);await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{const r=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());await route.fulfill({status:r.error?422:200,json:r});});
 await page.goto(`${baseURL}/dozologjia.html`);
 await expect(page.locator('#pediatricDrug option')).toHaveCount(70);
 const vitaminNames=require('../data/pediatric-market-additions-v1.json').drugs.filter(d=>d.section==='Miscellaneous').map(d=>d.name);const displayed=await page.locator('#pediatricDrug optgroup[label="Të tjerat"] option').allTextContents();expect(vitaminNames).toHaveLength(13);expect(displayed).toEqual(expect.arrayContaining(vitaminNames));
 await page.locator('#pediatricDrugSearch').fill('vitamin');await expect(page.locator('#pediatricDrugOptions .dz-select-group')).toContainText('Të tjerat');
 const appearance=await page.locator('#pediatricDrugOptions .dz-select-group').evaluate(el=>({color:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor,weight:Number(getComputedStyle(el).fontWeight)}));
 const luminance=rgb=>rgb.match(/\d+/g).slice(0,3).map(Number).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);const lum=[luminance(appearance.color),luminance(appearance.background)].sort((a,b)=>a-b);expect((lum[1]+.05)/(lum[0]+.05)).toBeGreaterThan(7);expect(appearance.weight).toBeGreaterThanOrEqual(700);
 await page.locator('#pediatricDrugSearch').fill('oleovit');await page.locator('#pediatricDrugOptions').getByRole('option',{name:'Vitamin D3 · Cholecalciferol',exact:true}).click();await expect(page.locator('#pediatricDrugSearch')).toHaveAttribute('aria-expanded','false');
 const vitamin=marketVariant('Vitamin D3 · Cholecalciferol',v=>v.schemes.length);await page.locator('#pediatricForm').selectOption(vitamin.form.key);await page.locator('#pediatricStrength').selectOption(vitamin.id);await page.locator('#pediatricWeight').fill('5');await page.locator('#pediatricAgeUnit').selectOption('day');await page.locator('#pediatricAge').fill('7');await page.locator('#pediatricAgeConfirmed').check();await page.locator('#pediatricSafetyConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveText('1–2 pika');await expect(page.locator('.dz-common-result-dose')).toHaveText('400–800 IU');await expect(page.locator('#pediatricAnswer')).toContainText('400 IU/pikë');
 await page.locator('#pediatricAge').fill('6');await page.locator('#pediatricAgeConfirmed').check();await expect(page.locator('.dz-market-measure')).toHaveCount(0);
 const other=marketVariant('Vitamin D3 · Cholecalciferol',v=>v.form.key==='oral-drops'&&!v.schemes.length);await page.locator('#pediatricStrength').selectOption(other.id);await expect(page.locator('#pediatricPatient')).toBeHidden();await expect(page.locator('.dz-market-measure')).toHaveCount(0);await expect(page.locator('.dz-variant-review')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('AKKPM quick selection, upper dose bound, conversion and stale response rejection',async({page})=>{
  await page.setViewportSize({width:320,height:744});
  await api(page);
  await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
  let mismatch=false;
  await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{
    const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());
    if(mismatch)result.variantId='another-variant';
    await route.fulfill({status:result.error?422:200,json:result});
  });
  await page.goto(`${baseURL}/dozologjia.html`);
  await expect(page.locator('#pediatricFormSearch')).toBeHidden();
  await page.locator('#pediatricShortcuts').getByRole('button',{name:'Paracetamol'}).click();
  await page.locator('#pediatricForm').selectOption('oral-liquid');
  const syrup=marketVariant('Paracetamol',v=>v.form.key==='oral-liquid'&&v.concentration.value/v.concentration.perML===24&&v.schemes.length);
  await page.locator('#pediatricStrength').selectOption(syrup.id);
  const weight=page.locator('#pediatricWeight');
  const age=page.locator('#pediatricAgeConfirmed');
  const safety=page.locator('#pediatricSafetyConfirmed');
  await weight.fill('90');
  await page.locator('#pediatricAgeUnit').selectOption('year');
  await page.locator('#pediatricAge').fill('14');
  await age.check();
  await safety.check();
  await expect(page.locator('.dz-result-limit')).toHaveText('Maksimumi 4000 mg/24 orë');
  await expect(page.locator('.dz-market-measure')).toHaveText('41,66 mL');
  await expect(page.locator('.dz-market-kicker')).toContainText('PËRAFËRT');
  await page.locator('.dz-math summary').click();
  await expect(page.locator('.dz-math')).toContainText('1000 mg × 5 mL ÷ 120 mg ≈ 41,66 mL');
  await expect(page.locator('.dz-result-source')).toHaveAttribute('href',/paracetamol-acetaminophen-oral-16684400/);
  await weight.fill('12,');
  await expect(page.locator('.dz-market-measure')).toHaveCount(0);
  await expect(safety).not.toBeChecked();
  await expect(age).not.toBeChecked();
  await weight.fill('12,5');
  await age.check();
  mismatch=true;
  await safety.check();
  await expect(page.locator('#pediatricAnswer')).toContainText('nuk përputhet');
  await expect(page.locator('.dz-result-copy')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('AKKPM reference picker separates restricted brands and never reuses a combination dose',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  await api(page);
  await page.route('**/api/dosage?view=pediatric-common-reference*',route=>route.fulfill({json:pediatricReference}));
  await page.route('**/api/dosage?view=pediatric-common-calculate',async route=>{
    const result=require('../lib/pediatric-common-calculate-handler').calculate(pediatricReference,route.request().postDataJSON());
    await route.fulfill({status:result.error?422:200,json:result});
  });
  await page.goto(`${baseURL}/dozologjia.html`);
  const search=page.locator('#pediatricDrugSearch');
  const options=page.locator('#pediatricDrugOptions');
  const name='Vitamins B1 + B6 + B12';
  await search.click();
  await expect(page.getByRole('button',{name:/^Me skemë ·/})).toHaveAttribute('aria-pressed','true');
  await expect(options.getByRole('option',{name:'Vitamin K1 · Phytomenadione'})).toHaveCount(0);
  await page.getByRole('button',{name:/^Referenca ·/}).click();
  await expect(options.getByRole('option',{name:'Vitamin K1 · Phytomenadione'})).toContainText('Kërkon protokoll');
  await expect(options).not.toContainText('Pa llogaritje');
  await search.fill('VITAGOBENS');
  await options.getByRole('option',{name,exact:true}).click();
  const v=marketVariant(name,v=>v.schemes.length);
  await page.locator('#pediatricForm').selectOption(v.form.key);
  await page.locator('#pediatricStrength').selectOption(v.id);
  await page.locator('#pediatricWeight').fill('55');
  await page.locator('#pediatricAgeUnit').selectOption('year');
  await page.locator('#pediatricAge').fill('15');
  await page.locator('#pediatricAgeConfirmed').check();
  await page.locator('#pediatricSafetyConfirmed').check();
  await expect(page.locator('.dz-market-measure')).toHaveText('1 tabletë');
  await search.fill('3BE');
  const option=options.getByRole('option',{name,exact:true});
  await expect(option).toContainText('Skema vlen për produkt tjetër');
  await option.click();
  await expect(page.locator('#pediatricPatient')).toBeHidden();
  await expect(page.locator('.dz-review-heading')).toContainText('3BE · Vetëm për të rritur');
  await expect(page.locator('.dz-market-measure')).toHaveCount(0);
  await expect(page.locator('.dz-result-copy')).toHaveCount(0);
  await page.locator('#pediatricAnswer .dz-result-next').click();
  await expect(page.locator('#pediatricStrengthOptions')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
