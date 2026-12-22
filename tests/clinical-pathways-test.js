'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const core = require('../clinical-pathways-core');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve('../clinical-pathways-data'),'utf8'),context);
const data = context.window.DRxPathwayData;
const nice = data.pathways.nice = require('../clinical-pathways-ng136');
const esc = data.pathways.esc;
const entry = data.catalog.find(i=>i.id==='htn');

for (const [g,count] of [[esc,50],[nice,209]]) test(g.id+' all paths terminate with references',()=>{
  const nodes = core.compile(data,g), seen = new Set();
  function visit(id) {
    const n = nodes.get(id);
    seen.add(n.id);
    assert.ok(n.refs.every(r=>core.reference(g,r).startsWith('https://')));
    if (n.kind==='urgent') assert.equal(n.next.length,0);
    if (g.id==='nice') for (const r of n.refs) {
      const [,section,num] = r.split('.').map(Number);
      assert.ok(num>=1 && num<=[0,8,13,3,52,3][section]);
    }
    return n.next.length ? n.next.reduce((sum,e)=>sum+visit(e.to),0) : 1;
  }
  assert.equal(visit(g.root),count);
  assert.equal(seen.size,g.nodes.length);
  assert.equal(core.approved(entry,g),false);
  assert.throws(()=>core.compile(data,{...g,edges:[...g.edges,{from:g.root,to:g.root,label:'loop'}]}));
  assert.throws(()=>core.compile(data,{...g,edges:g.edges.slice(1)}));
});
test('NICE and ESC thresholds and out-of-office methods remain separate',()=>{
  const n=core.compile(data,nice), e=core.compile(data,esc);
  assert.match(e.get('start').body,/≥110/);
  assert.match(n.get('severe').body,/≥120/);
  assert.match(core.term(data,nice,'HBPM').body,/Përjashtoni ditën e parë/);
  assert.match(core.term(data,esc,'HBPM').body,/të gjitha matjeve/);
  assert.equal(n.get('organs').next.find(x=>x.label==='Pa rezultat').to,'pending');
  assert.equal(n.get('pending').next.length,0);
  assert.equal(e.get('labs').next.length,0);
  assert.equal(n.get('potassium').next.find(x=>x.label.startsWith('>')).to,'blocker');
  assert.equal(n.get('potassium').next.find(x=>x.label.startsWith('≤')).to,'spirono');
  assert.equal(core.match(entry,'I10','Kardiologji'),true);
  assert.equal(core.match(entry,'I10','Pediatri'),false);
});
test('no approval inherited by a draft or stale version',()=>{
  const stamp={status:'approved',reviewedAt:'2026-12-23',reviewedBy:'fixture'};
  const g={...nice,...stamp,reviewUntil:'2027-01-31',reviewedVersion:nice.source.version};
  assert.ok(core.approved(stamp,g,'2026-12-24'));
  assert.ok(!core.approved(entry,g,'2026-12-24'));
  assert.ok(!core.approved(stamp,g,'2027-02-01'));
  assert.ok(!core.approved(stamp,{...g,reviewedVersion:'old'},'2026-12-24'));
});
test('drug references and exact formulation evidence',async()=>{
  assert.equal(Object.keys(data.meds).length,7);
  for (const m of Object.values(data.meds)) {
    assert.match(m.url,/^https:\/\/www\.medicines\.org\.uk\/emc\/product\/\d+\/smpc$/);
    for (const k of ['start','max','contra','interactions','frequency','duration','monitor','renal','hepatic','pediatric','form','date']) assert.ok(m[k]?.trim());
  }
  assert.doesNotMatch(data.meds.C03DA01.start,/mg/);
  const atc='C03BA11', row={atc,activeSubstance:'Indapamide',pdid:'4436',tradeName:'RAWEL® SR',strength:'1.5 mg',form:'Prolonged-release tablet',qualityStatus:'published'};
  assert.equal(await core.verifiedRow(data,atc,row),1911);
  for (const patch of [{form:'Tablet'},{atc:'C09AA05'},{strength:'5 mg'},{tradeName:'Other'},{qualityStatus:'draft'},{pdid:'0'},{activeSubstance:'Indapamide + Other'}])
    assert.equal(await core.verifiedRow(data,atc,{...row,...patch}),null);
});
