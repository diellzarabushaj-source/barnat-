'use strict';
// Real browser geometry and navigation checks; clinical datasets are read-only.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit, expect } = require('@playwright/test');
const master = require('../lib/dozologjia-master');
const emergencyFixture = require('./urgjencat-browser-fixture');
const { TEST_USER } = require('./phase5-browser-fixture');
const pediatricReference = require('../lib/pediatric-market-catalog').withMarket({
 ...require('../data/pediatric-common-drugs-reference.json'),
 weightAgeDefaults:require('../data/pediatric-weight-age-defaults.json'),
 clinicalAudit:require('../data/pediatric-clinical-audit-v1.json'),
},require('./fixtures/pediatric-akkpm-products-20261014.json'));
// Synthetic interface data only; no medical recommendation or live API access.
const labFixture = {ok:true,data:{source:'QA fixture',
 categories:[{id:'qa-category',title:'Kategori testuese'}],
 tests:[{id:'qa-test',categoryId:'qa-category',formName:'Analizë testuese',albanianName:'Vetëm kontroll i ndërfaqes'}],
 indications:[{id:'qa-diagnosis',slug:'qa-diagnosis',title:'Diagnozë testuese me emër të gjatë për kontrollin e pamjes',summary:'Përshkrim i gjatë testues që duhet të lexohet i plotë në telefon.',icdCodes:[],tests:[],catalogGaps:[]}],
}};
const ROOT = path.resolve(__dirname, '..');
const pages = ['index','klasifikimi','icd','medlex','librat-mjekesore','dozologjia','antibiotiket','analizat','recetat','protokollet','medical-hub','urgjencat','sistemi'];
const output = process.env.PREMIUM_AUDIT_OUTPUT;
const atcDrug = {id:'22222222-2222-4222-8222-222222222222',atc:'B01AA03',tradeName:'BAR TESTUES B01',activeSubstance:'Substancë testuese',strength:'5 mg',form:'Tabletë'};
const atcOther = {id:'33333333-3333-4333-8333-333333333333',atc:'B02AA01',tradeName:'BAR TESTUES B02',activeSubstance:'Substancë testuese'};
const rows = [{id:'11111111-1111-4111-8111-111111111111',registryNumber:1,pdid:'1001',tradeName:'PRODUKT TESTUES ME EMËR TË GJATË PËR KONTROLLIN E PAMJES',activeSubstance:'Substancë testuese',atc:'N02BE01',strength:'500 mg',form:'Tabletë',drugClass:'Produkt testues',use:'Vetëm testim i ndërfaqes',productStatus:'Gjenerik',prescriptionNotation:'Produkt testues',retailPrice:2.45}];
(async () => {
 const server = spawn(process.execPath, ['tests/clinical-smoke-server.js'], {cwd:ROOT,env:{...process.env,PORT:'4196'},stdio:['ignore','pipe','pipe']});
 let browser;
 try {
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(([code])=>{throw new Error(`Preview exited: ${code}`);})]);
  const engine = process.env.PREMIUM_BROWSER || 'chromium';
  assert.ok(['chromium','webkit'].includes(engine), 'Supported browser engine');
  browser = await ({chromium,webkit})[engine].launch({headless:true});
  let checked = 0;
  for (const width of [320,390,768,1024,1440,1920]) {
   const context = await browser.newContext({viewport:{width,height:900},serviceWorkers:'block',isMobile:width<761,hasTouch:width<1024});
   // Match the synthetic registry row. Empty card batches trigger three retries
   // and can outlive navigation to the books page in WebKit.
   await context.route('**/api/dosage?view=cards&nrs=1',route=>route.fulfill({json:{ok:true,cards:[{
    registryNumber:'1',drugId:rows[0].id,adultDose:'Doza testuese',pediatricDose:'Referencë testuese'
   }]}}));
   await context.route('**/api/dosage?view=master-catalog', route => route.fulfill({json:master.catalog()}));
   await context.route('**/api/dosage?view=pediatric-common-reference*', route => route.fulfill({json:pediatricReference}));
   await context.route('**/api/icd?dataset=labs**', route => route.fulfill({json:labFixture}));
   await context.addInitScript(data=>{
    // Exercise the explicit table preference, including its mobile row actions.
    localStorage.setItem('drx_registry_v2_row_view','table');
    const nativeFetch=window.fetch.bind(window);
    window.fetch=(input,init)=>{
     const url=new URL(input instanceof Request?input.url:String(input),location.href);
     if(url.hostname==='4wdtp8cz.apicdn.sanity.io'&&url.pathname.includes('/data/query/production')){
      return Promise.resolve(new Response(JSON.stringify({result:data}),{status:200,headers:{'Content-Type':'application/json'}}));
     }
     return nativeFetch(input,init);
    };
   },emergencyFixture);
   await context.route('**/api/dosage?view=card&id='+atcDrug.id, route => route.fulfill({json:{
    ok:true,drugId:atcDrug.id,adult:{dose:'Të dhëna për provën e ndërfaqes',route:'Rrugë testuese'},
    profile:{warnings:'Paralajmërim testues'},sources:['https://example.test/b01'],
   }}));
   await context.route('**/api/drug-search**', route => {
    const url = new URL(route.request().url());
    if (url.searchParams.get('id') === atcDrug.id) {
     return route.fulfill({json:{ok:true,row:{...atcDrug,manufacturer:'Prodhues testues',sourceFields:[{label:'Referencë e regjistrit',value:'Tekst testues'}]}}});
    }
    if (url.searchParams.has('atc')) {
     const atc = url.searchParams.get('atc');
     const matches = [atcDrug, atcOther].filter(drug => drug.atc.startsWith(atc));
     if (url.searchParams.get('view') === 'registry-facets') {
      const {facets} = require('../lib/registry-column-data.js');
      return route.fulfill({json:{ok:true,column:'substance',meta:{completeRegistry:true},...facets(matches, 'substance', '', 0, true)}});
     }
     return route.fulfill({json:{ok:true,rows:matches,pagination:{total:matches.length,totalPages:1,hasNext:false}}});
    }
    if (url.searchParams.get('view') === 'registry-detail') return route.fulfill({json:{ok:true,row:{...rows[0],packaging:'20 tableta',manufacturer:'Test'}}});
    const q=(url.searchParams.get('q')||'').toLowerCase();
    const found=rows.filter(row=>`${row.tradeName} ${row.activeSubstance}`.toLowerCase().includes(q));
    return route.fulfill({json:{ok:true,rows:found,results:[],pagination:{page:1,pageSize:25,total:found.length,totalPages:1,hasPrevious:false,hasNext:false}}});
   });
   for (const name of pages) {
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(`http://127.0.0.1:4196/${name}.html`);
    await expect(page.locator('html')).toHaveAttribute('data-drx-sidebar-structure','taxonomy-v5');
    await page.waitForTimeout(180);
    if (['index','klasifikimi','icd','recetat','librat-mjekesore'].includes(name)) {
     const profile = page.locator('.topbar .drx-profile-chip');
     await expect(profile.locator('.drx-profile-copy strong')).toHaveText(TEST_USER.name);
     await expect(profile.locator('.drx-profile-copy small')).toHaveText(TEST_USER.email);
     await expect(page.locator('.sidebar .drx-user-copy strong')).toHaveText(TEST_USER.name);
    }
    if (name === 'icd') {
     const position = await page.locator('.topbar').evaluate(async topbar => {
      const spacer = document.createElement('div');
      spacer.style.height = '100vh';
      topbar.parentElement.append(spacer);
      window.scrollTo({ top: 320, behavior: 'instant' });
      await new Promise(requestAnimationFrame);
      const result = { scroll: window.scrollY, top: topbar.getBoundingClientRect().top };
      window.scrollTo({ top: 0, behavior: 'instant' });
      spacer.remove();
      return result;
     });
     assert.ok(position.scroll > 100, 'ICD-10 document has scrolled');
     assert.ok(Math.abs(position.top) <= 1, 'ICD-10 top bar stays at the viewport edge');
    }
    const topbar = page.locator('.main-shell > .topbar');
    const status = topbar.locator('#drxDeviceStatus');
    const profile = topbar.locator('#profileButton');
    await expect(topbar.locator('.breadcrumbs strong')).toBeVisible();
    await expect(status).toBeVisible();
    await expect(profile).toBeVisible();
    await expect(topbar.locator('.sync-pill, #miOfflineStatus')).toHaveCount(0);
    assert.equal((await topbar.boundingBox()).height, 58, `${name}/${width}: consistent top bar height`);
    assert.equal((await status.boundingBox()).height, (await profile.boundingBox()).height, `${name}/${width}: matching header controls`);
    if (width === 320 || width === 1440) {
     const panel = page.locator('#drxDevicePanel');
     const statusLabel = status.locator('.drx-device-status-label');
     await expect(status).toHaveAttribute('data-state', 'online');
     await expect(status).toHaveAccessibleName('Me internet · Hap statusin e ruajtjes');
     if (width === 320) await expect(statusLabel).toBeHidden();
     else await expect(statusLabel).toBeVisible();
     await status.click();
     await expect(panel).toBeVisible();
     await expect(panel.locator('[data-device-count]')).toContainText('Me internet');
     await expect(panel.locator('[data-device-close]')).toBeFocused();
     if (await page.locator('#syncText').count()) await expect(panel.locator('#syncText')).toBeVisible();
     await page.keyboard.press('Escape');
     await expect(panel).toBeHidden();
     await expect(status).toBeFocused();
     await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
     await expect(topbar).toHaveCSS('background-color', 'rgb(33, 30, 52)');
     await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    }
    if (name === 'klasifikimi' && (width === 390 || width === 1440)) {
     await page.goto('http://127.0.0.1:4196/klasifikimi.html#B');
     const group = page.getByRole('button', {name:'Grupi anatomik',exact:true});
     await expect(page.locator('#atcGroupCode')).toHaveText('B');
     const changeGroup = async code => {
      await group.click();
      await expect(page.locator('[data-group-choice]')).toHaveCount(14);
      await page.locator('[data-group-choice="' + code + '"]').click();
     };
     const medicines = page.locator('#atcMedicineList');
     await expect(medicines).toContainText(atcDrug.tradeName);
     await expect(medicines).toContainText(atcOther.tradeName);
     await changeGroup('A');
     await expect(page).toHaveURL(/#A$/);
     await expect(medicines).not.toContainText(atcDrug.tradeName);
     await changeGroup('B');
     await expect(medicines).toContainText(atcDrug.tradeName);
     const picker = page.getByRole('button', {name:'Kategoritë',exact:true});
     await picker.click();
     await expect(page.locator('#categoryPanelTitle')).toBeFocused();
     await page.locator('[data-category-code="B01"]').click();
     await expect(page).toHaveURL(/klasifikimi\.html#B01$/);
     await expect(medicines).toContainText(atcDrug.tradeName);
     await expect(medicines).not.toContainText(atcOther.tradeName);
     await picker.click();
     await expect(page.locator('[data-expand-category="B01"]')).toHaveAttribute('aria-expanded','true');
     await page.locator('[data-subdivision-code="B01A"]').click();
     await expect(page).toHaveURL(/klasifikimi\.html#B01A$/);
     await expect(medicines).toContainText(atcDrug.tradeName);
     const medicine = medicines.getByRole('button', {name:new RegExp(atcDrug.tradeName)});
     await medicine.click();
     const drawer = page.getByRole('dialog', {name:atcDrug.tradeName});
     await expect(drawer).toBeVisible();
     await expect(drawer).toContainText('Prodhues testues');
     await expect(drawer).toContainText('Paralajmërim testues');
     await drawer.getByRole('button', {name:'Dozologjia',exact:true}).click();
     await expect(drawer.getByRole('heading', {name:'Dozologjia për të rritur'})).toBeFocused();
     await drawer.getByRole('button', {name:'Burimet',exact:true}).click();
     await expect(drawer.getByRole('heading', {name:'Burimet',exact:true})).toBeFocused();
     await expect(drawer.getByRole('link', {name:'https://example.test/b01'})).toBeVisible();
     await drawer.getByText('Fushat burimore të regjistrit').click();
     await expect(drawer.getByText('Tekst testues')).toBeVisible();
     const box = await drawer.boundingBox();
     assert.ok(Math.abs(box.x + box.width - width) < 2, 'Drug drawer aligns to the right of the viewport');
     await page.keyboard.press('Escape');
     await expect(drawer).toBeHidden();
     await expect(medicine).toBeFocused();
    }
    if(name==='dozologjia'){
     await expect(page.locator('#pediatricCommonCount')).not.toContainText('Nuk u ngarkua');
     await expect(page.locator('#pediatricDrug')).toContainText('Paracetamol');
    }
    if(name==='urgjencat')await expect(page.locator('#emergencyDetail .ec-detail-inner')).toBeVisible();
    if(name==='analizat')await expect(page.locator('#labTestTotal')).toHaveText('1');
    if(name==='medical-hub'){
     await expect(page.locator('.hub-document')).toBeVisible();
     for(const content of await page.locator('.hub-document,.ck-source-paragraph,.ck-source-panel,.ck-detail-head h2').all()){
      if(!await content.isVisible())continue;
      const box=await content.boundingBox();
      assert.ok(box.x>=-1&&box.x+box.width<=width+1,'Book text and provenance remain inside the viewport');
     }
    }
    const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.innerText.trim().length}));
    if(geometry.scroll>geometry.width+1){
     const offenders=await page.locator('body,body *').evaluateAll(nodes=>nodes.map(el=>{
      const box=el.getBoundingClientRect(),style=getComputedStyle(el);
      return {tag:el.tagName,id:el.id,class:el.className,x:box.x,right:box.right,width:box.width,min:style.minWidth,overflow:style.overflowX};
     }).filter(el=>el.width>0&&el.right>innerWidth+1).slice(0,30));
     console.error(`${name}/${width} overflow diagnostics: ${JSON.stringify(offenders)}`);
     console.error('Layout containers:',await page.locator('html,body,.main-shell,.topbar,.page-wrap,.hub-document').evaluateAll(nodes=>nodes.map(el=>({class:el.className,tag:el.tagName,scroll:el.scrollWidth,client:el.clientWidth,rect:el.getBoundingClientRect().toJSON()}))));
    }
    assert.ok(geometry.body>40,`${name}/${width}: meaningful content`);
    assert.ok(geometry.scroll<=geometry.width+1,`${name}/${width}: page overflow ${geometry.scroll}`);
    const dock=page.locator('#drxMobileNav');
    await expect(dock).toHaveCount(1);
    if(width<761){
     await expect(dock).toBeVisible();
     await expect(dock.locator('a')).toHaveCount(4);
     assert.equal(await dock.locator('a[aria-current="page"]').count(),['index','icd','dozologjia','recetat'].includes(name)?1:0);
     for(const item of await dock.locator('a,button').all()){
      const box=await item.boundingBox();assert.ok(box.width>=44&&box.height>=44,`${name}/${width}: dock target`);
     }
     await dock.locator('button').click();
     await expect(page.locator('#menuButton')).toHaveAttribute('aria-expanded','true');
     assert.equal(await page.locator('.main-shell').evaluate(el=>el.inert),true);
     await page.keyboard.press('Escape');
     assert.equal(await page.locator('.main-shell').evaluate(el=>el.inert),false);
     await expect.poll(()=>page.evaluate(()=>document.activeElement.closest('#drxMobileNav')?.id)).toBe('drxMobileNav');
    }else await expect(dock).not.toBeVisible();
    if(name==='index'&&width===320){
     const search=page.locator('#searchInput');
     await search.focus();
     await expect(dock).toBeVisible();
     await page.evaluate(()=>{
      const viewport=window.visualViewport;
      Object.defineProperty(viewport,'height',{configurable:true,value:window.innerHeight-280});
      viewport.dispatchEvent(new Event('resize'));
     });
     await expect(dock).toBeHidden();
     await expect(search).toBeFocused();
     await page.evaluate(()=>{
      const viewport=window.visualViewport;
      delete viewport.height;
      viewport.dispatchEvent(new Event('resize'));
     });
     await expect(dock).toBeVisible();
     await expect(search).toBeFocused();
     await search.blur();
     await page.setViewportSize({width:667,height:375});
     await expect(dock).toBeHidden();
     const menu=page.locator('#menuButton');
     await menu.click();
     await expect(menu).toHaveAttribute('aria-expanded','true');
     await page.keyboard.press('Escape');
     await expect(menu).toBeFocused();
     await page.setViewportSize({width,height:900});
     await expect(dock).toBeVisible();
    }
    if(name==='index'){
     await expect(page.locator('#registryRows')).toContainText('PRODUKT TESTUES');
     const action=page.locator('#registryRows [data-open-row]').first();
     await expect(action).toBeVisible();
     if(width<761){
      const selection=page.locator('#registryRows [data-select-row]').first();
      await selection.check();
      await expect(page.locator('#selectedCount')).toHaveText('1');
      await expect(page.locator('#openPrescriptionButton')).toBeEnabled();
      await expect(dock).toBeVisible();
      await selection.uncheck();
      await expect(page.locator('#selectedCount')).toHaveText('0');
      const box=await action.boundingBox();assert.ok(box.x+box.width<=width+1,`registry/${width}: reachable row actions ${JSON.stringify(box)}`);
      await action.click();await expect(page.locator('#detailDrawer')).toHaveClass(/is-open/);
      await page.locator('#drawerClose').click();await expect(page.locator('#detailDrawer')).not.toHaveClass(/is-open/);
      const more=page.locator('#registryRows .registry-more-trigger').first();await more.click();
      const menu=page.locator('#registryRows .registry-more[open] .registry-more-menu');
      await expect(menu).toBeVisible();const menuBox=await menu.boundingBox();const dockBox=await dock.boundingBox();
      assert.ok(menuBox.y+menuBox.height<=dockBox.y,`registry/${width}: row menu clears navigation`);await more.click();
     }
     await page.locator('#searchInput').fill('nuk-ekziston');
     await expect(page.locator('#registryRows')).not.toContainText('PRODUKT TESTUES');
     if(width<761)await expect(dock).toBeVisible();
     await page.locator('#searchInput').fill('');
     await page.locator('#searchInput').blur();
     await expect(page.locator('#registryRows')).toContainText('PRODUKT TESTUES');
     if (width === 390) {
      const query = /\/api\/drug-search\?.*\bq=testues\b/;
      let failOnce = true;
      await page.route(query, route => {
       if (!failOnce) return route.fallback();
       failOnce = false;
       return route.fulfill({status:503,json:{error:'Gabim i përkohshëm i lidhjes.'}});
      });
      const input = page.locator('#searchInput');
      await input.fill('testues');
      const retry = page.getByRole('button', {name:'Provo përsëri',exact:true});
      await expect(retry).toBeVisible();
      await expect(page.locator('#emptyClearButton')).toBeHidden();
      await retry.click();
      await expect(input).toHaveValue('testues');
      await expect(page.locator('#registryRows')).toContainText('PRODUKT TESTUES');
     }
    }
    if(name==='protokollet'&&width<761){
      // V3 has a compact 3-stat clinical hero and system-chip navigation,
      // replacing the legacy 4-card protocol-metric grid.
      const metrics=await page.locator('.pl-stat').all();
      assert.equal(metrics.length,3);
      const boxes=await Promise.all(metrics.map(metric=>metric.boundingBox()));
      assert.equal(Math.round(boxes[0].y),Math.round(boxes[1].y),'Single compact summary row');
      assert.equal(Math.round(boxes[1].y),Math.round(boxes[2].y),'Third metric shares summary row');
      assert.ok(boxes[2].x+boxes[2].width<=width+1,'All summary metrics remain in viewport');
      const search=await page.locator('#protocolSearch').boundingBox();
      const dockBox=await dock.boundingBox();
      assert.ok(search.x>=0&&search.x+search.width<=width+1,'Protocol search remains inside phone viewport');
      assert.ok(search.y+search.height<dockBox.y,'Protocol search above phone navigation');
     const overview=await page.locator('.pl-feature').boundingBox();
     assert.ok(search.y+search.height<overview.y,'Protocol search comes before the catalog overview on phones');
      for(const control of await page.locator('#protocolSearch,.pl-system.is-selected,.pl-filter').all()){
       if(!await control.isVisible())continue;
       const box=await control.boundingBox();
       assert.ok(box.height>=44&&box.x>=-1&&box.x+box.width<=width+1,'Clinical filter touch bounds');
      }
    }
    if(name==='analizat'&&width<761){
     await page.locator('#labDiseaseTrigger').click();
     const option=page.locator('#labDiseaseList [data-disease-id]').first();
     await expect(option).toBeVisible();
     const box=await option.boundingBox();
     assert.ok(box.height>=44&&box.x>=0&&box.x+box.width<=width+1,'Diagnosis picker stays reachable');
     await option.click();
     await expect(option).toHaveAttribute('aria-selected','true');
     await page.keyboard.press('Escape');
     await expect(page.locator('#labDiseasePopover')).not.toBeVisible();
     const selected=page.locator('#labSelectedDiseases .lab-disease-chip').first();
     await expect(selected).toContainText('Diagnozë testuese');
     const text=await selected.locator('span').first().evaluate(el=>({font:parseFloat(getComputedStyle(el).fontSize),height:el.clientHeight,scroll:el.scrollHeight}));
     assert.ok(text.font>=14&&text.scroll<=text.height+1,'Selected diagnosis is readable without clipping');
     const chipBox=await selected.boundingBox();
     assert.ok(chipBox.x>=0&&chipBox.x+chipBox.width<=width+1,'Selected diagnosis stays inside the viewport');
     const removeBox=await selected.getByRole('button').boundingBox();
     assert.ok(removeBox.height>=44&&removeBox.width>=44,'Removing the selected diagnosis has a full touch target');
     const triggerBox=await page.locator('#labDiseaseTrigger').boundingBox();
     const titleBox=await page.locator('#labDiseaseTrigger .lab-trigger-copy strong').boundingBox();
     const manualBox=await page.locator('#labManualSearch').boundingBox();
     assert.ok(titleBox.y+titleBox.height<=triggerBox.y+triggerBox.height-6,'Diagnosis action fits inside its button');
     assert.ok(triggerBox.y+triggerBox.height<=manualBox.y,'Diagnosis button clears manual search');
     const resetBox=await page.locator('#labClearPlan').boundingBox();
     assert.ok(resetBox.y>=manualBox.y+manualBox.height,'Reset sits below both inputs');
    }
    if(name==='urgjencat'&&width<761){
     const search=await page.locator('#emergencySearch').boundingBox();
     const chapter=await page.locator('#emergencyChapterSelect').boundingBox();
     assert.ok(search.y+search.height<=chapter.y,'Emergency search comes before the chapter selectors');
    }
    if(output&&['index','recetat','dozologjia','urgjencat'].includes(name)&&[390,1440].includes(width)){
     fs.mkdirSync(output,{recursive:true});await page.screenshot({path:path.join(output,`premium-${name}-${width}.png`)});
    }
    if(name==='index'&&(width===320||width===1440)){
     await expect(page.locator('#registryRows [data-dose-adult="1"]')).toContainText('Doza testuese');
     if (width===320) await dock.getByRole('button').click();
     const search = page.getByRole('searchbox', {name:'Kërko seksionet'});
     const results = page.locator('#drxSectionResults');
     await expect(search).toBeVisible();
     assert.ok((await search.boundingBox()).height>=44,'Section search is a full touch target');
     await search.fill('semundje');
     const icd = results.getByRole('link');
     await expect(icd).toHaveAttribute('href','/icd.html');
     await search.press('ArrowDown');
     await expect(icd).toBeFocused();
     await search.fill('xxx pa rezultat');
     await expect(results).toHaveText('Nuk u gjet asnjë seksion.');
     await page.getByRole('button',{name:'Pastro kërkimin e seksioneve'}).click();
     await expect(results).toBeHidden();
     await expect(search).toBeFocused();
     await search.fill('libra');
     await expect(results.getByRole('link')).toHaveAttribute('href','/librat-mjekesore.html');
     if (width===320) await results.getByRole('link').click();
     else await search.press('Enter');
     await expect(page).toHaveURL(/librat-mjekesore\.html$/);
     await expect(page.locator('#booksTitle')).toBeVisible();
    }
    assert.deepEqual(errors,[],`${name}/${width}: runtime errors`);
    checked++;await page.close();
   }
   await context.close();
  }
  for(const width of [320,390,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
   await context.route(/\/api\/auth(?:\?(?:session_probe|entry)=1)?$/, route=>route.fulfill({status:401,json:{authenticated:false}}));
   await context.route('https://accounts.google.com/**',route=>route.fulfill({body:'',contentType:'text/javascript'}));
   for(const name of ['landing','login','regjistrimi','admin-login','blog','kontakt','rreth-nesh','admin']){
    const page=await context.newPage();await page.goto(`http://127.0.0.1:4196/${name}.html`,{waitUntil:'domcontentloaded'});await page.waitForTimeout(100);
    await expect.poll(async()=>{
     try{return await page.evaluate(()=>(document.body?.innerText||'').trim().length>40&&document.documentElement.scrollWidth<=innerWidth+1);}
     catch(error){if(/Execution context was destroyed/.test(error.message))return false;throw error;}
    },{message:`${name}/${width}: stable populated page without overflow`}).toBe(true);
    checked++;await page.close();
   }
   await context.close();
  }
  console.log(`PASS (${engine}): ${checked} route/viewport checks (320–1920px), populated registry, selection navigation, search, protocol controls, touch targets, drawer inert/Escape/focus and public pages.`);
 }finally{await browser?.close();server.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
