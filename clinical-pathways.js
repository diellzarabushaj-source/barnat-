(() => {
  'use strict';
  const data = window.DRxPathwayData, core = window.DRxPathwayCore;
  const $ = id => document.getElementById(id);
  const detail = $('detail'), dialog = $('term-dialog'), panel = $('term-content'), tip = $('tooltip');
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const btn = (cls, label, act) => {
    const b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', act);
    return b;
  };
  function link(label, href) {
    const a = el('a','link',label);
    a.href = href;
    if (a.origin !== location.origin) a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  const icons = {
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    heart:'M20.8 4.9a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8zM5 12h4l2-3 2 6 2-3h4',
    wind:'M3 7h11a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 17h8a3 3 0 1 1-3 3',
    shield:'M12 22s8-3 8-10V5l-8-3-8 3v7c0 7 8 10 8 10ZM9 12h6M12 9v6',
    brain:'M12 6a4 4 0 0 0-7-2 4 4 0 0 0-2 6 4 4 0 0 0 0 7 4 4 0 0 0 7 3l2-2M12 6a4 4 0 0 1 7-2 4 4 0 0 1 2 6 4 4 0 0 1 0 7 4 4 0 0 1-7 3l-2-2M12 6v12M7 10l2 2M17 10l-2 2',
    mind:'M18 21v-4a8 8 0 1 0-13-7l-2 4h3v4h4v3M10 9a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
    layers:'M12 3 2 9l10 6 10-6-10-6ZM2 14l10 6 10-6',
    drop:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z',
    baby:'M12 3a9 9 0 1 0 .01 0M9 15a4 4 0 0 0 6 0M9 10h.01M15 10h.01M12 3a3 3 0 0 1 3 3',
    file:'M6 2h8l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM14 2v6h5M8 13h8M8 17h6',
    search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    moon:'M21 13a9 9 0 0 1-10-10 9.5 9.5 0 1 0 10 10Z',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    close:'M6 6l12 12M18 6 6 18', next:'M4 12h16m-6-6 6 6-6 6',
    back:'M20 12H4m6-6-6 6 6 6', reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    decision:'M12 2 22 12 12 22 2 12Z M10 10a2 2 0 1 1 3 1.7L12 13m0 2.8v.2',
    urgent:'M12 2 1 21h22L12 2Zm0 7v5m0 3v.2',
    action:'M4 12h4l3-8 3 16 3-8h4', end:'M4 12l5 5L20 6',
    therapy:'M5 12l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7Zm3.5-3.5 7 7',
    book:'M12 6C8 4 6 4 2 4v14c4 0 6 0 10 2 4-2 6-2 10-2V4c-4 0-6 0-10 2Zm0 0v14',
    minus:'M5 12h14', plus:'M5 12h14M12 5v14', text:'M4 6h16M4 12h16M4 18h10',
    fit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9 9h6v6H9z', expand:'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
    path:'M12 3v7M5 15v-5h14v5M2 15h6v6H2zM16 15h6v6h-6zM9 2h6v4H9z'
  };
  function icon(key) {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const p = document.createElementNS(ns,'path');
    p.setAttribute('d',icons[key] || icons.urgent);
    svg.append(p);
    return svg;
  }
  function field(title, value) {
    const section = el('div','field');
    section.append(el('strong','',title),el('p','',value));
    return section;
  }
  const date = value => value ? value.split('-').reverse().join('.') : 'Në pritje';
  if (!data || !core || !window.DRxSheets || !window.DRxPathwayMap || !data.pathways?.nice || !data.pathways.esc) {
    detail.textContent = 'Algoritmet nuk u ngarkuan plotësisht. Rifresko me internet.';
    return;
  }
  let entry,graph,nodes,offline=false;
  const formulary = () => graph.meds || data.meds;
  let readController, verifiedSession = false;
  const active = () => !!graph && core.approved(entry, graph);
  const blocked = () => !verifiedSession || ((offline || !navigator.onLine) && !active());
  const draft = 'Draft · Pa miratim klinik';
  const status = () => active() ? 'I verifikuar' : draft;
  let tipOwner;
  function hideTip() {
    tip.hidden = true;
    tipOwner?.removeAttribute('aria-describedby');
    tipOwner = null;
  }
  function preview(b,t) {
    if (dialog.open || !matchMedia('(hover:hover)').matches) return;
    hideTip();
    tipOwner = b;
    b.setAttribute('aria-describedby',tip.id);
    const message = t.body;
    tip.textContent = t.title + ' — ' + message;
    tip.hidden = false;
    const r = b.getBoundingClientRect();
    tip.style.left = Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+'px';
    tip.style.top = (r.bottom+tip.offsetHeight+12 < innerHeight ? r.bottom+6 : Math.max(8,r.top-tip.offsetHeight-6))+'px';
  }
  function openPanel(title,...children) {
    hideTip();
    readController?.abort();
    $('term-title').textContent = title;
    panel.replaceChildren(el('small','status',status()), ...children);
    if (!dialog.open) dialog.showModal();
    panel.scrollTop = 0;
    $('close').focus({preventScroll:true});
  }
  function sources() {
    const s = graph.source;
    const refs = el('div','refs');
    for (const [title,url] of Object.entries(graph.links || {})) refs.append(link(title,url));
    openPanel('Burimi dhe verifikimi', link(s.title,s.url), refs,
      field('Popullata',graph.population), field('Seksionet',s.sections),
      field('Publikimi',date(s.published)+(s.updated ? ' · Përditësuar më '+date(s.updated) : '')),
      field('Kontrolli i burimit',date(graph.sourceCheckedAt)),
      field('Verifikimi klinik',date(graph.reviewedAt)),field('Kosovë',graph.localAlignment));
  }
  async function products(m, box) {
    if (!data.ks.index[m.atc]) {
      box.textContent = 'Disponueshmëria në Kosovë nuk u konfirmua nga lista e çmimeve.';
      return;
    }
    const controller = new AbortController();
    readController = controller;
    box.textContent = 'Po krahasohen produktet me regjistrin e DRx…';
    const timer = setTimeout(() => controller.abort(),10000);
    try {
      const params = new URLSearchParams({view:'registry-page',atc:m.atc,pageSize:'50',includeTotal:'1'});
      const res = await fetch('/api/drug-search?'+params,{credentials:'same-origin',signal:controller.signal});
      if (!res.ok) throw Error();
      const json = await res.json();
      if (!json.ok || json.query?.atc !== m.atc || !Array.isArray(json.rows)) throw Error();
      const matches = await Promise.all(json.rows.map(async row => [row,await core.verifiedRow(data,m.atc,row)]));
      if (!box.isConnected || controller !== readController) return;
      box.replaceChildren();
      for (const [row, sourceRow] of matches) {
        if (!sourceRow) continue;
        const a = link(row.tradeName+' · '+row.strength,'/index.html?'+new URLSearchParams({atc:m.atc,q:row.tradeName}));
        a.append(el('small','',row.form+' · PDID '+row.pdid+' · rreshti '+sourceRow));
        box.append(a);
      }
      if (!box.childElementCount) box.textContent = 'Nuk u konfirmua përputhje e saktë me listën e çmimeve.';
      if (json.pagination?.hasNext) box.append(el('p','','U kontrollua faqja e parë. Shih regjistrin për të gjitha format.'));
    } catch {
      box.textContent = 'Krahasimi me regjistrin nuk është i disponueshëm.';
    } finally { clearTimeout(timer); }
  }
  function drug(m) {
    const ks = data.ks.source, box = el('div','products');
    box.setAttribute('role','status');
    const local = el('section','local');
    local.append(el('h3','','Produktet në Kosovë'),link('Lista e çmimeve · MSh '+date(ks.published),ks.url),
      el('p','muted','Përputhje me DRx sipas produktit, formës dhe fortësisë. Autorizimi aktual, indikacioni vendor dhe stoku mbeten të pakonfirmuara.'),box,
      link('Të gjitha format në DRx','/index.html?atc='+m.atc),link('Kontrollo AKPPM',ks.akppm));
    const child = el('details');
    child.append(el('summary','','Pediatria · jashtë algoritmit'),el('p','',m.pediatric));
    openPanel(m.name+' · '+m.atc,
      ...(m.indication ? [el('strong','',m.indication)] : []),
      ...(m.ema ? [link('EMA · Entresto',m.ema)] : []),
      ...(m.study ? [sample(m)] : []),
      el('h3','',m.form),link(m.source+' · '+date(m.date),m.url),
      el('p','warning','Vetëm për formulimin e cituar. Doza nuk transferohet te produktet vendore. Signatura është e bllokuar në draft.'),
      field(m.ema ? 'Fillimi për HFrEF' : m.indication ? 'Doza për të rritur' : 'Fillimi për hipertension te të rriturit',m.start),
      field(m.atc==='H04AA01' ? 'Në mungesë përgjigjeje' : m.ema ? 'Objektivi' : 'Maksimumi',m.max),
      field('Shpeshtësia',m.frequency),field('Kohëzgjatja',m.duration),
      field('Funksioni renal',m.renal),field('Funksioni hepatik',m.hepatic),
      field('Kundërindikacionet kryesore',m.contra),field('Ndërveprimet',m.interactions),
      field('Monitorimi',m.monitor),child,local);
    products(m,box);
  }
  function exampleScope(key,m) {
    if (m.indication) return m.indication;
    if (m.study) return 'Dozë e studiuar në hipertension rezistent. Kërkohet vlerësim specialistik.';
    const avoid = key==='ACEi' || key==='ARB' ? 'Shmang në shtatzëni. Mos kombino ACEi me ARB. ' : '';
    return avoid+'Shembull i dozës fillestare individuale për hipertension te të rriturit. Doza në kombinim mund të ndryshojë.';
  }
  function termButton(key,label) {
    const t = core.term(data,graph,key);
    const m = formulary()[t.atc];
    const b = btn('term',label,() => {
      const children = [];
      if (m) {
        const open = btn('primary',m.name+' · SmPC dhe produktet',() => drug(m));
        open.append(icon('next'));
        if (t.group) children.push(field('Barnat e këtij grupi',t.group));
        children.push(el('p','',exampleScope(key,m)),sample(m),open);
        const other = formulary()[t.also];
        if (other) children.push(sample(other),btn('substance',other.name+' · SmPC dhe produktet',()=>drug(other)));
        children.push(field('Si vepron',t.body),
          field('Kufizimet për '+m.name,m.contra),field('Monitorimi',m.monitor));
      } else children.push(el('p','',t.body));
      children.push(link(t.atc ? 'Burimi · SmPC' : 'Burimi zyrtar',t.url));
      openPanel(t.title,...children);
    });
    b.dataset.term = key;
    return annotate(b, m ? {title:t.title,body:exampleScope(key,m)+' '+exampleText(m)+' · '+(m.example || m.study).note} : t);
  }
  // Values with a comparison or a unit, for example ≥140/90 mmHg or 10–15 minutash.
  const amount = /((?:[≥≤<>]\s?\d+(?:[.,]\d+)?(?:[–/]\d+(?:[.,]\d+)?)?\+?|\d+(?:[.,]\d+)?(?:[–/]\d+(?:[.,]\d+)?)?(?=\s?(?:njësi|mmol|mmHg|mg|mL|%|minuta|orë|jav|muaj|vjeç|vjet|herë|ditë)))(?:\s?(?:njësi\/kg\/ditë|njësi\/kg|njësi|mmol\/mol|mmol\/L|mmHg|mg|mL\/min\/1,73 m²|%|minutash|minuta|orë|jave|javë|muajsh|muaji|muaj|vjeç|vjet|herë në ditë|ditëve|ditë)(?![\p{L}]))?)/u;
  // Abbreviations can recur in a heading, caption or expanded note. Preserve
  // the source wording and reuse the same class card at every occurrence.
  // A group name is followed once by a medicine everybody knows: ARB (losartan).
  function named(p,key,label,seen) {
    p.append(termButton(key,label));
    const eg = core.term(data,graph,key)?.eg;
    if (!eg || !seen || seen.has(key) || core.same(label,eg)) return;
    seen.add(key);
    p.append(el('span','eg',' ('+eg+')'));
  }
  function rich(text,tag='p',seen=new Set()) {
    const p = el(tag);
    for (const t of core.tokens(text)) {
      if (t.key) {
        named(p,t.key,t.label,seen);
        continue;
      }
      for (const word of t.label.split(/\b(ACEi|ARB|CCB|MRA|TZD|ARNI|beta-bllokues(?:i|in)?)\b/g)) {
        if (!word) continue;
        const key = word.startsWith('beta-bllokues') ? 'beta' : word;
        if (Object.hasOwn(graph.classes || data.classes,key)) named(p,key,word,seen);
        else word.split(amount).forEach((part,i)=>{ if (part) p.append(i%2 ? el('b','num',part) : part); });
      }
    }
    return p;
  }
  // Each stage has one permanent place on the sheet. A branch scrolls to it.
  let observer;
  const classNames = {thiazide:'Si tiazidet',TZD:'Si tiazidet',alpha:'Alfa-bllokues',beta:'Beta-bllokues'};
  function exampleText(m) {
    const ex = m.example || m.study;
    return m.name+' · '+ex.amount+' · '+(ex.schedule || ex.times+' herë në ditë');
  }
  function sample(m) {
    const ex = m.example || m.study;
    const frag = el('div','sample');
    frag.append(el('strong','',exampleText(m)),el('p','',ex.note));
    if (m.study) frag.append(link('Doza e studiuar · '+m.study.source,m.study.url));
    return frag;
  }
  // How a dose is worked out: short rows here, the whole explanation in the dialog.
  function explain(item) {
    const seen = new Set(), body = el('div','explain');
    if (item.lead) body.append(el('p','lead',item.lead));
    for (const [head,text] of item.more) body.append(el('h3','',head),prose(text,seen));
    const refs = el('div','refs');
    for (const r of item.refs) refs.append(link(/^\d/.test(r) ? 'NICE '+r : r,core.reference(graph,r)));
    // The medicines of the step with their dose, one tap away from the monograph.
    const meds = (item.give || []).map(key=>formulary()[core.term(data,graph,key).atc]).map(m=>{
      const box = sample(m);
      box.append(btn('substance',m.name+' · SmPC dhe produktet',()=>drug(m)));
      return box;
    });
    openPanel(item.title,...meds,body,el('p','muted','Burimet'),refs);
  }
  function opener(item,cls,...parts) {
    const b = btn(cls,'',()=>explain(item));
    b.dataset.dose = item.id;
    b.setAttribute('aria-haspopup','dialog');
    b.append(...parts);
    return b;
  }
  function doseRow(item) {
    const text = el('span','what');
    if (item.tag) text.append(el('span','tag',item.tag));
    text.append(el('strong','',item.title),el('span','short',item.short));
    const b = opener(item,'dose-row',text);
    if (item.eg) b.append(el('span','brand',item.eg));
    b.append(icon('next'));
    return b;
  }
  const HOUR = h => (h-6)/24*100;
  // One day, 6:00 to 6:00: the basal dose is the even band, each meal dose is a wave of 3–5 hours.
  function dayChart(doses) {
    const box = el('div','day-chart'), ns = 'http://www.w3.org/2000/svg';
    box.setAttribute('role','img');
    box.setAttribute('aria-label','Një ditë: '+doses.meal+' njësi të shpejta para mëngjesit, drekës dhe darkës, '+doses.basal+' njësi bazale një herë, që veprojnë gjithë ditën dhe natën.');
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 240 100');
    svg.setAttribute('preserveAspectRatio','none');
    const shape = (cls,d) => {
      const p = document.createElementNS(ns,'path');
      p.setAttribute('class',cls);
      p.setAttribute('d',d);
      svg.append(p);
    };
    const mark = (cls,hour,...text) => {
      const m = el('span',cls);
      m.append(...text);
      m.style.left = HOUR(hour)+'%';
      box.append(m);
    };
    box.append(svg);
    [['Mëngjes',8],['Drekë',13],['Darkë',19]].forEach(([name,h],i)=>{
      const x = HOUR(h)*2.4;
      shape('wave w'+i,'M'+x+' 74 C'+(x+6)+' 74 '+(x+8)+' 22 '+(x+16)+' 22 C'+(x+27)+' 22 '+(x+32)+' 74 '+(x+50)+' 74Z');
      mark('meal-mark',h+1.6,el('b','',String(doses.meal)),' ',name);
      mark('hour',h,h+':00');
    });
    shape('band','M0 74H240V100H0Z');
    box.append(el('span','band-mark',doses.basal+' njësi bazale, ditë e natë'));
    mark('hour basal',22,'22:00');
    return box;
  }
  // Give this. Works: go on. Does not work: add that.
  function ladder(l) {
    const box = el('ol','ladder');
    l.steps.forEach((step,i)=>{
      const li = el('li','rung'), item = step.open ? doses().get(step.open) : {id:step.node,title:step.title,more:step.more,give:step.give.flat(),
        refs:[...new Set([step.node,...step.refs || []].flatMap(id=>nodes.get(id).refs))]};
      const b = opener(item,'rung-card',el('span','rung-no',String(i+1)),el('strong','',step.title));
      step.give.forEach((group,g)=>{
        const row = el('span','give');
        if (step.who) row.append(el('span','who',step.who[g]+':'));
        group.forEach((key,k)=>{
          const c = core.term(data,graph,key), m = formulary()[c.atc], ex = m.example || m.study;
          const kept = step.added && step.added!==key, drug = el('span','drug'+(kept ? ' before' : ''));
          const often = ex.schedule || ex.times+' herë në ditë';
          drug.append(el('b','',c.eg[0].toUpperCase()+c.eg.slice(1)),el('small','',kept ? 'vazhdon' : /\d/.test(ex.amount) ? ex.amount+', '+often : often));
          // The sign stays with its medicine when the row wraps.
          const pair = el('span','pair');
          if (k) pair.append(el('i','',step.either ? 'ose' : '+'));
          pair.append(drug);
          row.append(pair);
        });
        b.append(row);
      });
      b.append(el('span','say',step.say),icon('next'));
      li.append(b);
      if (step.ask) {
        const then = el('div','then');
        const answer = (cls,label,text) => {
          const p = el('p',cls);
          p.append(el('b','',label),' ',text);
          return p;
        };
        const yes = answer('works',step.flow ? 'Po:' : 'Funksionon:',step.yes), no = answer('fails',step.flow ? 'Jo:' : 'Nuk funksionon:',step.no);
        if (step.flow) { yes.className = 'on'; no.className = 'off'; }
        then.append(el('p','ask',step.ask),...(step.flow ? [no,yes] : [yes,no]));
        li.append(then);
      }
      if (step.end) li.append(el('p','rung-end',step.end));
      box.append(li);
    });
    return [el('h2','',l.title),el('p','muted',l.intro),box];
  }
  const doses = () => {
    const d = graph.sheet.dosing;
    return new Map([...d.lines.items,d.adjust.item].map(i=>[i.id,i]));
  };
  function dosing(d) {
    const figure = f => opener(f,'figure '+f.id,el('b','',f.value),el('strong','',f.unit),el('span','short',f.short));
    const day = el('div','matrix day'), sum = el('div','figures');
    const [total,...rest] = d.day.figures.map(figure);
    sum.append(total,el('i','','='),rest[0],el('i','','+'),rest[1]);
    day.append(sum,dayChart(d.day.doses));
    const list = el('div','matrix'), items = doses();
    list.append(...[items.get('emergency'),d.meal.item,...d.cases.items,items.get('third')].map(doseRow));
    return [el('h3','',d.day.title),el('p','muted',d.day.say),day,el('p','muted dose-note',d.note),el('h3','',d.cases.title),list];
  }
  function exampleSheet(layout) {
    const group = el('section','examples');
    group.id = 'doses';
    group.tabIndex = -1;
    group.append(...ladder(layout.ladder));
    if (layout.dosing) group.append(...dosing(layout.dosing));
    // The full table is a reference. It opens on request.
    const table = el('details','all-meds'), title = el('summary','',layout.medsTitle || 'Të gjitha barnat dhe dozat');
    title.append(icon('next'));
    table.append(title,el('p','muted',layout.medsIntro || 'Shembuj për të rriturit. Dozat fillestare sipas SmPC ose doza e studiuar kur shënohet. Prek barin për kufizimet dhe përshtatjet.'));
    group.append(table);
    const rows = el('div','matrix');
    for (const k of layout.examples) {
      const cls = core.term(data,graph,k);
      const m = formulary()[cls.atc], ex = m.example || m.study;
      const row = el('div','med-row');
      row.dataset.atc = m.atc;
      row.append(termButton(k,cls.label || classNames[k] || k));
      const b = btn('open-drug','',()=>drug(m));
      b.append(el('strong','',m.name),el('b','',ex.amount),el('span','',ex.schedule || ex.times+' herë/ditë'),icon('next'));
      const note = el('small','',ex.note);
      if (m.study) {
        note.prepend(link('Doza e studiuar · PATHWAY-2',m.study.url),' ');
        if (graph.id==='esc') note.append(' ESC §9.13.3 kërkon eGFR ≥30 mL/min/1,73 m² dhe K⁺ ≤4,5 mmol/L.');
        else note.append(' NICE 1.4.49 përmend dozë të ulët, pa përcaktuar mg.');
      }
      row.append(b,note);
      rows.append(row);
    }
    table.append(rows);
    if (layout.note) {
      const note = el('aside','warning',layout.note);
      note.append(link(layout.noteSource,core.reference(graph,layout.noteSource)));
      table.append(note);
    }
    if (entry.id!=='htn') return group;
    // Different indication. Never add this example to a hypertension decision.
    const aside = el('aside','hf');
    const m = data.meds.C09DX04;
    const name = el('h3','','Insuficiencë kardiake · HFrEF');
    aside.append(name,el('p','',m.indication));
    const line = el('div','hf-line');
    line.append(termButton('ARNI','ARNI'),btn('substance',exampleText(m),()=>drug(m)));
    aside.append(line,el('p','',m.example.note),
      el('p','','Objektivi sipas tolerancës pas 2–4 javësh nga 49/51 mg është 97/103 mg dy herë në ditë.'),
      el('strong','','Pa ACEi ose ARB shtesë. Të paktën 36 orë ndërmjet ACEi dhe ARNI në të dy drejtimet.'),
      el('p','','Mos e nis me sistolik <100 mmHg ose K⁺ >5,4 mmol/L. Shih kufizimet renale dhe hepatike.'),
      link('EMA · Entresto §§4.1–4.5',m.ema));
    table.append(aside);
    return group;
  }

  function jump(target) {
    hideTip();
    if (mind?.has(target)) {
      mind.choose(target.dataset.node);
      target.focus({preventScroll:true});
      if (!mind.outline()) return;
    } else {
      if (mind?.canvas.classList.contains('full')) mind.fill(false);
      target.focus({preventScroll:true});
    }
    target.scrollIntoView({block:'center',behavior:'instant'});
  }
  function annotate(b,t) {
    b.setAttribute('aria-haspopup','dialog');
    b.onmouseenter = () => preview(b,t);
    b.onmouseleave = hideTip;
    b.onfocus = () => { if (b.matches(':focus-visible')) preview(b,t); };
    b.onblur = hideTip;
    return b;
  }
  function inspect(n) {
    const seen = new Set(), items = [rich(n.body,'p',seen)];
    if (n.details) items.push(rich(n.details,'p',seen));
    const refs = el('div','refs');
    for (const r of n.refs) refs.append(link(r,core.reference(graph,r)));
    if (n.id==='add' && graph.id==='esc') items.push(sample(data.meds.C03DA01));
    openPanel(n.title,...items,refs);
  }

  // The mind map: the disease in the middle, one coloured branch per subject.
  // Titles are always visible. A chosen step opens its text together with the
  // steps that lead to it. On narrow screens the same tree is an outline.
  const shape = window.DRxPathwayMap;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const NARROW = 690;
  let mind;
  function prose(text,seen=new Set()) {
    const box = el('div','text');
    for (const line of core.lines(text)) {
      const p = rich(line.text,'p',seen);
      if (line.item) p.className = 'point';
      box.append(p);
    }
    return box;
  }
  const flat = text => core.tokens(text).map(t=>t.label).join('');

  function diagram(layout) {
    const canvas = el('section','flow');
    canvas.setAttribute('aria-label',entry.title+' · '+graph.source.version);
    const branches = layout.branches || graph.chapters.map(c=>({id:c.id,title:c.label,
      nodes:layout.rows.flat().filter(id=>nodes.get(id).chapter===c.id)}));
    const listed = branches.flatMap(b=>b.nodes);
    if (listed.length!==nodes.size || new Set(listed).size!==nodes.size || listed.some(id=>!nodes.has(id))) throw Error('Incomplete sheet');
    const parts = branches.map(b=>shape.structure(b,graph.edges));
    const drawn = new Set(parts.flatMap(p=>p.inner));
    const head = n => layout.heads?.[n.id] || n.title, said = edge => layout.labels?.[edge.label] || edge.label;
    // The branch carries 2, its steps 2.1, 2.2 …
    const home = new Map(), number = new Map(), cells = new Map(), pills = new Map();
    parts.forEach((part,i)=>{
      part.order.forEach((id,k)=>{
        home.set(id,part);
        number.set(id,(i+1)+'.'+(k+1));
      });
      part.number = String(i+1);
      part.hue = part.branch.id==='alarm' ? 'alarm' : 'hue-'+(branches.slice(0,i).filter(b=>b.id!=='alarm').length%6+1);
    });
    const place = id => number.get(id)+' '+head(nodes.get(id));
    const go = (edge,cls,text) => {
      const b = btn(cls,text,()=>jump($('cp-'+edge.to)));
      b.dataset.to = edge.to;
      b.dataset.from = edge.from;
      b.setAttribute('aria-label',head(nodes.get(edge.from))+' · '+said(edge)+' → '+head(nodes.get(edge.to)));
      return b;
    };

    const frame = el('div','map-frame'), port = el('div','map'), room = el('div','map-room');
    const stage = el('div','stage'), world = el('div','world');
    port.tabIndex = 0;
    port.setAttribute('role','group');
    port.setAttribute('aria-label','Harta e '+entry.title+'. Lëviz me shigjeta, zmadho me + dhe −, 0 kthehet te pamja e shkurtër.');
    const ns = 'http://www.w3.org/2000/svg';
    const layer = cls => {
      const svg = document.createElementNS(ns,'svg');
      svg.setAttribute('class',cls);
      svg.setAttribute('aria-hidden','true');
      return svg;
    };
    const wires = layer('wires'), bridges = layer('bridges');
    const hub = btn('hub','',()=>overview());
    hub.title = 'Kthehu te pamja e shkurtër';
    hub.append(el('small','',entry.icd),el('strong','',entry.title));
    world.append(wires,bridges,hub);

    function build(id,part) {
      const n = nodes.get(id), title = head(n);
      const cell = el('div','cell '+n.kind+' '+part.hue);
      cell.dataset.id = id;
      const lane = el('div','lane'), named = new Set();
      const incoming = graph.edges.filter(e=>e.to===id);
      const direct = incoming.filter(e=>drawn.has(e));
      for (const edge of direct) {
        const b = go(edge,'label'+(named.has(said(edge))?' again':''),said(edge));
        named.add(said(edge));
        if (direct.length>1) b.prepend(el('span','origin',number.get(edge.from)+' → '));
        lane.append(b);
      }
      if (lane.childElementCount) cell.append(lane);
      const node = el('article','node');
      node.tabIndex = -1;
      node.dataset.node = id;
      node.id = 'cp-'+id;
      const face = btn('face','',()=>toggle(id));
      face.setAttribute('aria-label',title);
      face.setAttribute('aria-controls','cp-text-'+id);
      face.setAttribute('aria-expanded','false');
      const message = {title,body:core.lines(layout.caption[id]).map(l=>flat(l.text)).join(' ')};
      face.onmouseenter = () => { if (!cell.classList.contains('open')) preview(face,message); };
      face.onmouseleave = face.onblur = hideTip;
      const heading = el('header','node-heading');
      const h = el('h3');
      h.append(el('span','seq',number.get(id)));
      if (['urgent','caution','therapy','end'].includes(n.kind)) h.append(icon(n.kind));
      h.append(rich(title,'span'));
      const more = btn('info','i',()=>inspect(n));
      more.setAttribute('aria-label','Detajet · '+title);
      annotate(more,{title,body:flat(n.details || n.body)});
      heading.append(h,more);
      const text = prose(layout.caption[id]);
      text.id = 'cp-text-'+id;
      if (layout.doseStep===id) text.append(btn('dose-link','Shiko hapat dhe dozat ↓',()=>jump($('doses'))));
      const far = incoming.filter(e=>!drawn.has(e));
      if (far.length) {
        const from = el('p','from','Vjen nga ');
        for (const e of far) {
          const b = btn('origin-link',number.get(e.from),()=>jump($('cp-'+e.from)));
          b.title = head(nodes.get(e.from))+' · '+said(e);
          b.setAttribute('aria-label','Vjen nga '+b.title);
          from.append(b);
        }
        text.append(from);
      }
      node.append(face,heading,text);
      const exits = el('div','exits');
      for (const edge of n.next.filter(e=>!drawn.has(e))) {
        const b = go(edge,'cross','');
        b.append(el('span','why',said(edge)+' '),'→ ',el('b','',number.get(edge.to)),el('span','where',' '+place(edge.to).replace(/^\S+ /,'')));
        b.title = place(edge.to);
        b.classList.add(home.get(edge.to).hue);
        exits.append(b);
      }
      if (exits.childElementCount>1) exits.classList.add('many');
      if (exits.childElementCount) node.append(exits);
      cell.append(node);
      cell.addEventListener('mouseenter',()=>light(id));
      cell.addEventListener('mouseleave',()=>light(chosen));
      cell.addEventListener('focusin',()=>light(id));
      cells.set(id,cell);
      return cell;
    }
    for (const part of parts) {
      const group = el('section','branch');
      group.setAttribute('aria-label',part.branch.title);
      // What to do, in full sentences. The steps open on request.
      const pill = el('div','pill '+part.hue), name = el('h3');
      const face = btn('face','',()=>unfold(part));
      face.setAttribute('aria-label',part.branch.title+' · '+part.order.length+' hapa');
      face.setAttribute('aria-expanded','false');
      name.append(el('span','seq',part.number),part.branch.title);
      const more = el('span','more');
      more.append(el('span','','Shiko '+part.order.length+' hapat'),icon('next'));
      const seen = new Set(), brief = el('div','text');
      brief.append(...part.branch.brief.split('\n').map(line=>rich(line,'p',seen)));
      pill.append(face,name,brief,more);
      pill.id = 'cp-branch-'+part.branch.id;
      pills.set(part.branch.id,pill);
      group.append(pill);
      for (const id of part.order) {
        const cell = build(id,part);
        cell.style.setProperty('--level',Math.min(3,part.level[id]+1));
        group.append(cell);
      }
      world.append(group);
    }
    stage.append(world);
    room.append(stage);
    port.append(room);

    // Toolbar
    const tools = el('div','map-tools');
    const tool = (cls,label,key,act) => {
      const b = btn('tool '+cls,'',act);
      if (key) b.append(icon(key));
      if (label.text) b.append(el('span','',label.text));
      b.title = label.title;
      b.setAttribute('aria-label',label.title);
      return b;
    };
    const percent = tool('percent',{title:'Madhësia reale'},'',()=>zoom(1));
    const texts = tool('texts',{title:'Hap tekstin e çdo kutie',text:'Hap tekstet'},'text',()=>showAll(!every));
    const whole = tool('whole',{title:'Shfaq çdo hap',text:'Shiko krejt hapat'},'fit',()=>{
      if (full || opening) return overview();
      full = true;
      show(all,true);
    });
    const wide = tool('wide',{title:'Ekran i plotë',text:'Ekran i plotë'},'expand',()=>fill(!canvas.classList.contains('full')));
    tools.append(tool('zoom',{title:'Zvogëlo'},'minus',()=>zoom(at.s/1.25)),percent,
      tool('zoom',{title:'Zmadho'},'plus',()=>zoom(at.s*1.25)),whole,texts,wide);
    const hint = el('p','map-hint');
    const bar = el('div','map-bar');
    bar.append(hint,tools);
    frame.append(bar,port);
    canvas.append(frame);

    // State. `at` is what is on screen now: scale, centre and every position.
    let chosen = null, opening = null, full = false, every = false, outline = false, printing = false, split, plan, at = {s:1,cx:0,cy:0}, frameId = 0, seen = '';
    const trail = id => {
      const out = [];
      for (let step=id; step; step=home.get(step).parent[step]) out.unshift(step);
      return out;
    };
    const pieces = new Map([...cells,...[...pills].map(([id,pill])=>['pill '+id,pill])]);
    const isOpen = part => full || every || printing || opening===part;
    const current = () => chosen ? around(chosen) : opening && !full ? beside(opening) : all;
    // Shows the steps of the open branches only and says what the next click does.
    let shown = '';
    function fold() {
      const simple = !parts.some(isOpen);
      for (const part of parts) {
        const on = isOpen(part), pill = pills.get(part.branch.id);
        for (const id of part.order) cells.get(id).hidden = !on;
        pill.classList.toggle('unfolded',on);
        pill.querySelector('.face').setAttribute('aria-expanded',String(on));
        pill.querySelector('.more span').textContent = on ? 'Mbyll hapat' : 'Shiko '+part.order.length+' hapat';
      }
      canvas.classList.toggle('steps',full || every || printing);
      whole.lastChild.textContent = simple ? 'Shiko krejt hapat' : 'Pamja e shkurtër';
      whole.title = simple ? 'Shfaq çdo hap' : 'Kthehu te pamja e shkurtër';
      whole.setAttribute('aria-label',whole.title);
      texts.hidden = !(full || every);
      hint.textContent = simple ? (outline ? 'Prek' : 'Kliko')+' një kuti për t’i parë hapat.' : outline ? 'Prek një hap për ta lexuar.' : 'Kliko një hap për ta lexuar. Tërhiq për të lëvizur.';
      const now = parts.map(p=>isOpen(p) ? 1 : 0).join('')+canvas.classList.contains('full');
      const changed = now!==shown;
      shown = now;
      return changed;
    }
    function opened(ids) {
      for (const [id,cell] of cells) {
        const on = every || ids.includes(id);
        cell.classList.toggle('open',on);
        cell.querySelector('.face').setAttribute('aria-expanded',String(on));
      }
    }
    function light(id) {
      const steps = id ? trail(id) : [];
      canvas.classList.toggle('lit',!!id);
      for (const [key,cell] of cells) cell.classList.toggle('on',steps.includes(key));
      for (const p of wires.children) {
        const {start:from,end:to,branch} = p.dataset;
        p.classList.toggle('on',!!id && (branch ? home.get(id).branch.id===branch && (!to || steps.includes(to)) : (steps.includes(to) && steps.includes(from)) || from===id));
      }
      bridges.replaceChildren();
      if (!id || outline || !plan) return;
      for (const e of graph.edges.filter(e=>!drawn.has(e) && (e.from===id || e.to===id))) {
        const p = document.createElementNS(ns,'path');
        const spot = step => plan.boxes[step] || plan.pills[home.get(step).branch.id];
        p.setAttribute('d',shape.bridge(spot(e.from),spot(e.to)));
        p.setAttribute('class',home.get(e.to).hue);
        bridges.append(p);
      }
    }
    const portSize = () => ({w:port.clientWidth,h:port.clientHeight});
    // Where the sheet starts inside the scrolled area: centred when it is small, with free room around it while reading.
    const start = (v,box) => ({x:Math.max(v.mx,(box.w-v.w*v.s)/2),y:Math.max(v.my,(box.h-v.h*v.s)/2)});
    const margin = box => ({mx:box.w*.4,my:box.h*.55});
    // Moves the page of paper under the window: scale, room to scroll and position.
    function apply(v) {
      const box = portSize(), w = v.w*v.s, h = v.h*v.s, o = start(v,box);
      stage.style.width = v.w+'px';
      stage.style.height = v.h+'px';
      stage.style.transform = 'scale('+v.s+')';
      world.style.transform = 'translate('+v.dx+'px,'+v.dy+'px)';
      stage.style.left = o.x+'px';
      stage.style.top = o.y+'px';
      room.style.width = Math.max(box.w,w+2*v.mx)+'px';
      room.style.height = Math.max(box.h,h+2*v.my)+'px';
      for (const key in v.pos) pieces.get(key).style.transform = 'translate('+v.pos[key][0]+'px,'+v.pos[key][1]+'px)';
      for (const p of wires.children) p.setAttribute('d',v.lines[p.dataset.key]);
      port.scrollLeft = o.x+(v.dx+v.cx)*v.s-box.w/2;
      port.scrollTop = o.y+(v.dy+v.cy)*v.s-box.h/2;
      percent.textContent = Math.round(v.s*100)+'%';
      frame.classList.toggle('small',v.s<.8);
      at = v;
    }
    const mix = (a,b,k) => a+(b-a)*k;
    function mixLine(a,b,k) {
      if (!a || a.replace(/-?[\d.]+/g,'')!==b.replace(/-?[\d.]+/g,'')) return b;
      const from = a.match(/-?[\d.]+/g);
      let i = 0;
      return b.replace(/-?[\d.]+/g,v=>String(Math.round(mix(+from[i++],+v,k)*10)/10));
    }
    function move(to,animate) {
      cancelAnimationFrame(frameId);
      hideTip();
      const from = at;
      if (!animate || calm.matches || document.hidden || !from.pos) { apply(to); return light(chosen); }
      bridges.replaceChildren();
      const began = performance.now();
      const step = now => {
        const t = Math.min(1,Math.max(0,(now-began)/420)), k = 1-(1-t)**3;
        if (t===1) { apply(to); return light(chosen); }
        const v = {};
        for (const key of ['w','h','dx','dy','cx','cy','s','mx','my']) v[key] = mix(from[key],to[key],k);
        v.pos = {};
        for (const id in to.pos) {
          // A step comes out of the card of its branch.
          const old = from.pos[id] || from.pos['pill '+home.get(id)?.branch.id] || to.pos[id];
          v.pos[id] = [mix(old[0],to.pos[id][0],k),mix(old[1],to.pos[id][1],k)];
        }
        v.lines = {};
        for (const key in to.lines) v.lines[key] = mixLine(from.lines[key],to.lines[key],k);
        apply(v);
        frameId = requestAnimationFrame(step);
      };
      frameId = requestAnimationFrame(step);
    }
    // Measures the cards, asks for the shape and returns it with the wanted view.
    function solve(want) {
      const sizes = new Map();
      for (const [id,cell] of cells) sizes.set(id,{w:cell.offsetWidth,h:cell.offsetHeight});
      for (const [id,pill] of pills) sizes.set('pill '+id,{w:pill.offsetWidth,h:pill.offsetHeight});
      const middle = {w:hub.offsetWidth,h:hub.offsetHeight}, box = portSize();
      plan = shape.arrange(parts.map(p=>isOpen(p) ? shape.unfolded(p) : shape.folded(p)),middle,(id,pill)=>sizes.get(pill?'pill '+id:id),canvas.classList.contains('full') ? box : {w:box.w,h:screenful()*1.2},split);
      split ??= plan.right;
      hub.style.transform = 'translate('+plan.hub.x+'px,'+plan.hub.y+'px)';
      const to = {w:plan.w,h:plan.h,dx:plan.dx,dy:plan.dy,pos:{},lines:{}};
      for (const id in plan.boxes) {
        to.pos[id] = [plan.boxes[id].x,plan.boxes[id].y];
        cells.get(id).classList.toggle('west',plan.boxes[id].dir<0);
      }
      for (const id in plan.pills) to.pos['pill '+id] = [plan.pills[id].x,plan.pills[id].y];
      const old = new Map([...wires.children].map(p=>[p.dataset.key,p]));
      wires.replaceChildren(...plan.wires.map(w=>{
        const key = (w.trunk?'hub':w.from || 'pill '+w.pill)+'>'+(w.to || 'pill '+w.pill);
        const p = old.get(key) || document.createElementNS(ns,'path');
        p.dataset.key = key;
        if (w.from) p.dataset.start = w.from;
        if (w.to) p.dataset.end = w.to;
        if (w.pill) p.dataset.branch = w.pill;
        const part = w.to ? home.get(w.to) : parts.find(x=>x.branch.id===w.pill);
        p.setAttribute('class',part.hue+(w.trunk?' trunk':''));
        to.lines[key] = w.d;
        return p;
      }));
      return Object.assign(to,want(box));
    }
    // On a phone the whole map would be too small to read, so it opens around the disease.
    const all = box => {
      const s = Math.min(parts.some(isOpen) ? 1.1 : 1,box.w/plan.w,box.h/plan.h);
      if (box.w>=NARROW || s>=.45) return {s,mx:0,my:0,cx:plan.w/2-plan.dx,cy:0};
      return {s:.45,mx:0,my:0,cx:plan.right===parts.length ? box.w/.9-plan.hub.w/2-20 : 0,cy:0};
    };
    // The part of the map that is on screen. Reading needs room, so the page moves the map up when little of it shows.
    const bars = () => (document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0)+(detail.querySelector('.notice')?.offsetHeight || 0);
    function visible(box) {
      if (canvas.classList.contains('full')) return {top:0,h:box.h};
      const roof = bars(), foot = innerHeight, r = port.getBoundingClientRect(), up = frame.getBoundingClientRect().top;
      const seen = by => { const top = Math.max(0,roof+r.top-up-(r.top-by)); return {top,h:Math.min(box.h,foot-(r.top-by))-top}; };
      if (seen(0).h>=Math.min(box.h,540)) return seen(0);
      const most = document.documentElement.scrollHeight-innerHeight-scrollY;
      const by = Math.min(most,up-roof);
      if (seen(by).h<=seen(0).h) return seen(0);
      window.scrollBy({top:by,behavior:calm.matches || document.hidden ? 'instant' : 'smooth'});
      return seen(by);
    }
    // An open branch with its first steps, large enough to read.
    const beside = part => port => {
      const spots = [plan.pills[part.branch.id],...part.order.map(id=>plan.boxes[id])], view = visible(port);
      const x = Math.min(...spots.map(b=>b.x)), y = Math.min(...spots.map(b=>b.y));
      const w = Math.max(...spots.map(b=>b.x+b.w))-x, h = Math.max(...spots.map(b=>b.y+b.h))-y;
      const s = Math.max(.8,Math.min(1,(port.w-40)/w,(view.h-40)/h));
      // Too wide for the window: start at the card of the branch.
      const west = spots[0].dir<0, free = port.w/s-40, tall = h*s>view.h-40;
      return {s,...margin(port),cx:w<=free ? x+w/2 : west ? x+w-free/2 : x+free/2,cy:(tall ? spots[0].y+spots[0].h/2 : y+h/2)+(port.h/2-view.top-view.h/2)/s};
    };
    // The chosen step with its path and its answers, as large as reading needs.
    const around = id => port => {
      const view = visible(port), box = {w:port.w,h:view.h};
      const next = graph.edges.filter(e=>e.from===id && drawn.has(e)).map(e=>e.to);
      const bounds = ids => {
        const r = ids.map(i=>plan.boxes[i]);
        const x = Math.min(...r.map(b=>b.x)), y = Math.min(...r.map(b=>b.y));
        return {x,y,w:Math.max(...r.map(b=>b.x+b.w))-x,h:Math.max(...r.map(b=>b.y+b.h))-y};
      };
      let area, s = 0;
      for (const ids of [[...trail(id),...next],[id,...next],[id]]) {
        area = bounds(ids);
        s = Math.min(1,(box.w-56)/area.w,(box.h-76)/area.h);
        if (s>=.9) break;
      }
      s = Math.max(.9,s);
      const own = plan.boxes[id], tall = own.h*s>box.h-60;
      const lift = (port.h/2-view.top-view.h/2)/s;
      return {s,...margin(port),cx:area.x+area.w/2,cy:(tall ? own.y+(box.h/2-34)/s : area.y+area.h/2)+lift};
    };
    function outlineWires() {
      const box = world.getBoundingClientRect(), lines = [];
      const spot = e => { const r=e.getBoundingClientRect(); return {x:r.left-box.left,y:r.top-box.top,w:r.width,h:r.height}; };
      const bend = (x,y,X,Y) => 'M'+x+' '+y+'V'+(Y-12)+'Q'+x+' '+Y+' '+(x+12)+' '+Y+'H'+X;
      const top = spot(hub);
      for (const part of parts) {
        const lead = pills.get(part.branch.id), r = spot(lead);
        lines.push(['trunk '+part.hue,bend(9,top.y+top.h-4,r.x,r.y+22),'','',part.branch.id]);
        if (isOpen(part)) for (const id of part.order) {
          const up = part.parent[id];
          const a = spot(up ? cells.get(up).lastChild : lead), b = spot(cells.get(id).lastChild);
          if (up && b.x-a.x<8) lines.push([part.hue,'M'+(a.x+9)+' '+(a.y+a.h)+'V'+b.y,up,id]);
          else lines.push([part.hue,bend(a.x+9,a.y+a.h-2,b.x,b.y+20),up || '',id]);
        }
      }
      wires.replaceChildren(...lines.reverse().map(([cls,d,from,to,branch])=>{
        const p = document.createElementNS(ns,'path');
        p.setAttribute('class',cls);
        p.setAttribute('d',d);
        if (from) p.dataset.start = from;
        if (to) p.dataset.end = to;
        if (branch || !from) p.dataset.branch = branch || home.get(to).branch.id;
        return p;
      }));
    }
    // The whole map fits the window when its titles stay readable, otherwise it is taller and the page scrolls as usual.
    const screenful = () => Math.max(560,innerHeight-150);
    function height() {
      if (canvas.classList.contains('full')) { port.style.height = ''; return; }
      const free = innerHeight-(port.getBoundingClientRect().top+scrollY)-14;
      const simple = !parts.some(isOpen);
      const wanted = plan ? plan.h*Math.min(simple ? 1 : 9,port.clientWidth/plan.w,Math.max(simple ? .9 : .62,screenful()/plan.h)) : 0;
      // The short view takes only the room it needs, so that the medicines below it are in sight.
      port.style.height = Math.round(simple ? Math.max(360,wanted) : Math.max(420,free,wanted))+'px';
    }
    // One entry point for every change of size, text or view.
    function show(want,animate) {
      const small = printing || (canvas.clientWidth<NARROW && !canvas.classList.contains('full'));
      if (small!==outline) {
        outline = small;
        canvas.classList.toggle('outline',small);
        shown = '';
        for (const n of [stage,world,room,port,hub,...cells.values(),...pills.values()]) n.removeAttribute('style');
        parts.forEach(part=>part.order.forEach(id=>cells.get(id).style.setProperty('--level',Math.min(3,part.level[id]+1))));
        wires.replaceChildren();
        at = {s:1,cx:0,cy:0};
      }
      const changed = fold();
      canvas.classList.toggle('over',!outline && full && !every && !chosen);
      if (outline) { outlineWires(); return light(chosen); }
      if (changed || !port.style.height) {
        // The short view and the full one are balanced on their own. Opening one branch keeps the sides.
        if (full || !opening) split = undefined;
        solve(all);
        height();
      }
      move(solve(want),animate);
    }
    function overview() {
      chosen = opening = null;
      full = every = false;
      mark();
      opened([]);
      show(all,true);
      trackSection();
    }
    function unfold(part) {
      if (dragged) return;
      const close = opening===part || full;
      if (close) { overview(); }
      else {
        opening = part;
        chosen = null;
        opened([]);
        show(beside(part),true);
        trackSection();
      }
      if (outline) pills.get(part.branch.id).scrollIntoView({block:close ? 'nearest' : 'start'});
    }
    function choose(id) {
      chosen = id;
      opening = home.get(id);
      opened(trail(id));
      show(around(id),true);
      trackSection();
    }
    function toggle(id) {
      if (dragged) return;
      const cell = cells.get(id);
      if (!cell.classList.contains('open') || (chosen!==id && !every)) {
        choose(id);
        if (outline) cell.scrollIntoView({block:'nearest'});
        return;
      }
      if (every) return choose(id);
      chosen = home.get(id).parent[id];
      if (chosen) return choose(chosen);
      opened([]);
      show(current(),true);
      trackSection();
    }
    function mark() {
      texts.lastChild.textContent = every ? 'Mbyll tekstet' : 'Hap tekstet';
      texts.title = every ? 'Shfaq vetëm titujt' : 'Hap tekstin e çdo kutie';
      texts.setAttribute('aria-pressed',String(every));
    }
    function showAll(on) {
      every = on;
      full = true;
      mark();
      opened([]);
      show(on ? around(chosen || parts[0].order[0]) : all,true);
    }
    function zoom(s,x,y,animate=true) {
      if (outline) return;
      const box = portSize();
      x ??= box.w/2;
      y ??= box.h/2;
      const low = Math.min(.3,all(box).s), next = Math.min(1.8,Math.max(low,s)), o = start(at,box);
      // The point below the pointer stays where it is.
      const px = (port.scrollLeft+x-o.x)/at.s-at.dx, py = (port.scrollTop+y-o.y)/at.s-at.dy;
      move({...at,...margin(box),s:next,cx:px-(x-box.w/2)/next,cy:py-(y-box.h/2)/next},animate);
    }
    function fill(on) {
      canvas.classList.toggle('full',on);
      document.documentElement.classList.toggle('cp-map-full',on);
      wide.lastChild.textContent = on ? 'Mbyll' : 'Ekran i plotë';
      wide.title = on ? 'Dil nga ekrani i plotë' : 'Ekran i plotë';
      wide.setAttribute('aria-label',wide.title);
      port.style.height = '';
      split = undefined;
      seen = '';
      fit();
      if (!on) wide.focus({preventScroll:true});
    }
    function fit() {
      const key = canvas.clientWidth+'x'+innerHeight;
      if (key===seen) return;
      seen = key;
      split = undefined;
      port.style.height = '';
      show(current(),false);
      if (outline) return;
      height();
      split = undefined;
      show(current(),false);
    }

    // Drag with the mouse, pinch with two fingers, Ctrl + wheel. One finger and the wheel scroll natively.
    let dragged = false;
    port.addEventListener('pointerdown',e=>{
      dragged = false;
      if (outline || e.pointerType!=='mouse' || e.button || e.target.closest('.text,.exits,.lane,.info,.term')) return;
      const x = e.clientX, y = e.clientY, left = port.scrollLeft, top = port.scrollTop;
      const slide = m => {
        if (!dragged && Math.hypot(m.clientX-x,m.clientY-y)<5) return;
        if (!dragged) { cancelAnimationFrame(frameId); hideTip(); }
        dragged = true;
        port.classList.add('dragging');
        port.scrollLeft = left-(m.clientX-x);
        port.scrollTop = top-(m.clientY-y);
      };
      const drop = () => {
        removeEventListener('pointermove',slide);
        removeEventListener('pointerup',drop);
        removeEventListener('pointercancel',drop);
        port.classList.remove('dragging');
        // The click that ends a drag must not open the card below the pointer.
        setTimeout(()=>{ dragged = false; });
      };
      addEventListener('pointermove',slide);
      addEventListener('pointerup',drop);
      addEventListener('pointercancel',drop);
    });
    port.addEventListener('wheel',e=>{
      if (outline || !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const r = port.getBoundingClientRect();
      zoom(at.s*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.006),e.clientX-r.left,e.clientY-r.top,false);
    },{passive:false});
    let pinch;
    port.addEventListener('touchstart',e=>{ if (e.touches.length===2) pinch = null; },{passive:true});
    port.addEventListener('touchmove',e=>{
      if (outline || e.touches.length!==2) return;
      e.preventDefault();
      const [a,b] = e.touches, r = port.getBoundingClientRect();
      const wideNow = Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      if (pinch) zoom(at.s*wideNow/pinch,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top,false);
      pinch = wideNow;
    },{passive:false});
    port.addEventListener('keydown',e=>{
      if (outline || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key==='+' || e.key==='=') zoom(at.s*1.25);
      else if (e.key==='-') zoom(at.s/1.25);
      else if (e.key==='0') overview();
      else return;
      e.preventDefault();
    });
    observer = new ResizeObserver(fit);
    observer.observe(canvas);
    document.fonts?.ready.then(()=>{ if (canvas.isConnected) { seen = ''; fit(); } });
    mind = {canvas,frame,fill,
      has:target=>!!target?.dataset?.node && cells.has(target.dataset.node),
      choose, outline:()=>outline,
      chapter:()=>(chosen || opening) && nodes.get(chosen || opening.order[0]).chapter,
      resize:fit,
      print(on) { printing = every = on; opened([]); seen = ''; fit(); }};
    mark();
    return canvas;
  }
  function readerNav() {
    const nav=el('nav','reader-nav');
    nav.setAttribute('aria-label','Pozicioni në udhëzues');
    const libraryButton=btn('library-button','Kapitujt',()=>openLibrary('all'));
    libraryButton.prepend(icon('grid'));
    const chapter=btn('chapter-button',entry.category,()=>openLibrary('chapter'));
    const current=el('strong','current-disease',entry.title);
    current.setAttribute('aria-current','page');
    nav.append(libraryButton,icon('next'),chapter,icon('next'),current);
    return nav;
  }
  function sectionPicker() {
    const picker=el('select');
    picker.id='sectionPicker';
    picker.setAttribute('aria-label','Shko te pjesa e udhëzuesit');
    for (const section of graph.chapters) picker.add(new Option(section.label,'cp-'+section.id));
    picker.add(new Option('Barnat dhe dozat','doses'));
    picker.onchange=()=>{
      const target=$(picker.value);
      jump(target);
      trackSection();
    };
    return picker;
  }
  // Keep the section name visible without filtering the continuous diagram.
  let scheduled=false;
  function trackSection() {
    if (scheduled || !$('sectionPicker')) return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      const picker=$('sectionPicker');
      if (!picker || picker===document.activeElement) return;
      let current=0;
      const map=mind && !mind.outline();
      if (map) current=Math.max(0,graph.chapters.findIndex(c=>c.id===mind.chapter()));
      const folded=new Set();
      for (const option of picker.options) {
        if (map && option.value!=='doses') continue;
        let target=$(option.value);
        const card=target?.closest('.cell[hidden]')?.closest('.branch').querySelector('.pill');
        if (card) {
          // The steps are folded: the card of the branch stands for them.
          if (folded.has(card)) continue;
          folded.add(card);
          target=card;
        }
        if (!target || scrollY===0) continue;
        // scrollIntoView centers the box including its sticky-header allowance.
        const offset=parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        if (target.getBoundingClientRect().top<=Math.max(190,(innerHeight+offset)/2)) current=option.index;
      }
      picker.selectedIndex=current;
    });
  }
  window.addEventListener('scroll',trackSection,{passive:true});
  window.addEventListener('resize',trackSection);
  function render(focus = false) {
    observer?.disconnect();
    if (mind?.canvas.classList.contains('full')) mind.fill(false);
    mind=null;
    hideTip();
    if (dialog.open) dialog.close();
    detail.replaceChildren();
    const banner = el('header','pl-feature');
    const head = el('div','pl-feature-content'), copy = el('div','diagnosis');
    const title = el('h1','',entry.title);
    title.tabIndex = -1;
    title.id = 'path-title';
    copy.append(el('span','eyebrow',entry.category+'  /  '+entry.icd),title);
    head.append(copy);
    banner.append(head);
    detail.append(readerNav(),banner);
    if (!graph) {
      detail.append(el('p','empty',entry.guides ? 'Udhëzuesi nuk u ngarkua. Rifresko faqen.' : 'Ky udhëzues është në përgatitje.'),
        btn('primary','Zgjidh udhëzuesin',()=>$('toggleCatalog').click()));
      return;
    }
    const source = el('select');
    source.id = 'guideline';
    source.setAttribute('aria-label','Udhëzuesi');
    for (const id of entry.guides.filter(loaded)) source.add(new Option(data.pathways[id].source.version,id,false,id===graph.id));
    source.onchange = () => {
      history.replaceState(history.state,'',locationFor(entry,source.value));
      select(entry,source.value);
    };
    copy.append(el('p','population',graph.population));
    const right = el('div','guide-actions');
    right.append(source);
    if (entry.guides.length===1) {
      const badge=btn('meds',graph.source.version,()=>sources());
      badge.prepend(icon('book'));
      right.replaceChildren(badge);
    }
    head.append(right);
    const bar = el('div','notice');
    const ref = btn('source','Burimi',()=>sources());
    ref.prepend(icon('book'));
    bar.append(el('strong','',active() ? status() : 'Draft · Jo për vendimmarrje klinike'),ref);
    detail.append(bar);
    if (blocked()) {
      detail.append(el('p','empty','Pa internet hapen vetëm udhëzuesit e verifikuar. Ky draft kërkon lidhje.'));
      return;
    }
    bar.append(sectionPicker());
    const layout = window.DRxSheets[graph.id];
    const doses = btn('meds','Barnat dhe dozat',()=>jump($('doses')));
    doses.prepend(icon('therapy'));
    right.append(doses);
    const sheet = diagram(layout);
    sheet.append(exampleSheet(layout));
    detail.append(sheet,btn('to-top','↑ Në krye',()=>jump(title)));
    trackSection();
    if (focus) {
      title.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
  }
  // The library and reader share one shell. Only the diagnosis and the source
  // belong in the URL. Search text stays in this document.
  const library = $('directory'), search = $('search'), category = $('category');
  const categories = [...new Set(data.catalog.map(i=>i.category))].sort((a,b)=>a.localeCompare(b,'sq'));
  const chapterIcons = {
    'Kardiologji':'heart','Endokrinologji':'action','Pulmologji':'wind','Hematologji':'drop',
    'Infektologji':'shield','Neurologji':'brain','Psikiatri':'mind','Gastroenterologji':'layers',
    'Urgjencë':'urgent','Pediatri':'baby'
  };
  let filter = 'all', lastOpened;
  const loaded = id => data.pathways[id] && window.DRxSheets?.[id];
  const hasDiagram = item => !!item.guides?.some(loaded);
  const route = () => new URL(location.href);
  function locationFor(item,guide) {
    const url = route();
    url.hash = '';
    url.searchParams.delete('icd');
    url.searchParams.delete('source');
    if (item) {
      url.searchParams.set('icd',item.icd);
      if (guide && guide!==item.guides[0]) url.searchParams.set('source',guide);
    }
    return url;
  }
  function select(item,id=item.guides?.find(loaded),focus=true) {
    if (!verifiedSession) return;
    entry=item;
    graph=loaded(id) ? data.pathways[id] : null;
    library.hidden=true;
    detail.hidden=false;
    $('routeTitle').textContent=entry.title;
    document.title=entry.title+' · Udhëzuesit klinikë | DRx';
    try {
      nodes=graph ? core.compile(data,graph) : null;
      render(focus);
    } catch (error) {
      graph=nodes=null;
      observer?.disconnect();
      detail.replaceChildren(el('p','empty','Diagrami nuk e kaloi kontrollin e strukturës. Rifresko faqen.'),
        btn('primary','Të gjithë kapitujt',()=>openLibrary('all')));
      console.error(error);
    }
  }
  function openGuide(item) {
    if (!verifiedSession || !hasDiagram(item)) return;
    lastOpened=item.id;
    history.pushState(null,'',locationFor(item,item.guides.find(loaded)));
    select(item);
  }
  function renderCatalog() {
    const items=core.directory(data.catalog,search.value,category.value,filter,hasDiagram);
    $('diseaseHeading').textContent=category.value || 'Sëmundjet';
    $('count').textContent=items.length+' nga '+data.catalog.length+' diagnoza';
    $('clearSearch').hidden=!search.value;
    for (const b of $('chapters').children) {
      const current=b.dataset.category===category.value;
      b.setAttribute('aria-pressed',String(current));
      b.classList.toggle('is-selected',current);
    }
    for (const b of $('filters').children) {
      b.setAttribute('aria-pressed',String(filter===b.dataset.show));
      b.classList.toggle('is-selected',filter===b.dataset.show);
    }
    const results=$('catalog');
    results.replaceChildren();
    if (!items.length) {
      const empty=el('div','cp-no-results');
      empty.append(icon('search'),el('strong','','Nuk u gjet asnjë sëmundje.'),
        btn('pl-filter','Pastro filtrat',()=>{resetFilters();renderCatalog();search.focus();}));
      results.append(empty);
      return;
    }
    for (const i of items) {
      const available=hasDiagram(i);
      const row=el(available?'a':'div','pl-doc item');
      row.dataset.disease=i.id;
      const mark=el('span','pl-doc-mark');
      mark.append(icon(available?'path':'file'));
      const main=el('span','pl-doc-main'), labels=el('span','pl-doc-top');
      labels.append(el('span','pl-tag is-protocol',i.icd),el('span','cp-specialty',i.category));
      main.append(labels,el('strong','pl-doc-title',i.title));
      row.append(mark,main);
      if (available) {
        const guides=i.guides.filter(loaded);
        const approved=guides.every(id=>core.approved(i,data.pathways[id]));
        row.href=locationFor(i,guides[0]);
        row.addEventListener('click',e=>{
          if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button!==0) return;
          e.preventDefault();
          openGuide(i);
        });
        main.append(el('span','pl-doc-meta',guides.map(id=>data.pathways[id].source.version).join('  ·  ')));
        labels.append(el('span','cp-review'+(approved?' approved':''),approved?'Verifikuar':'Draft'));
        const action=el('span','cp-read','Hap diagramin');
        action.append(icon('next'));
        row.append(action);
      } else {
        row.classList.add('cp-pending');
        row.append(el('span','cp-progress',i.guides?.length?'Nuk u ngarkua':'Në përgatitje'));
      }
      results.append(row);
    }
  }
  function resetFilters(value='') {
    filter='all';
    category.value=value;
    search.value='';
  }
  function openLibrary(mode='restore',push=true) {
    if (!verifiedSession) return;
    if (push && (route().searchParams.has('icd') || route().searchParams.has('source'))) history.pushState(null,'',locationFor(null));
    if (mode==='chapter') resetFilters(entry.category);
    if (mode==='all' || (mode==='search' && library.hidden)) resetFilters();
    observer?.disconnect();
    if (mind?.canvas.classList.contains('full')) mind.fill(false);
    mind=null;
    hideTip();
    if (dialog.open) dialog.close();
    detail.replaceChildren();
    detail.hidden=true;
    library.hidden=false;
    graph=nodes=entry=null;
    $('routeTitle').textContent='Udhëzuesit klinikë';
    document.title='DRx | Udhëzuesit klinikë · Clinical Pathways';
    renderCatalog();
    if (mode==='initial') return;
    const previous=mode==='restore' && Array.from($('catalog').children).find(b=>b.dataset.disease===lastOpened && b.href);
    if (previous) {
      previous.focus({preventScroll:true});
      previous.scrollIntoView({block:'nearest'});
    } else {
      window.scrollTo({top:0,behavior:'instant'});
      (mode==='search'?search:$('catalog-title')).focus({preventScroll:true});
    }
  }
  function readLocation(first=false) {
    if (!verifiedSession) return;
    const params=route().searchParams, code=params.get('icd')?.trim().toUpperCase();
    const item=data.catalog.find(i=>i.icd===code);
    if (!item?.guides?.length) {
      if (code) {
        resetFilters();
        search.value=code;
      }
      openLibrary(first?'initial':'restore',false);
      return;
    }
    const source=params.get('source');
    select(item,item.guides.includes(source)?source:item.guides[0],!first);
  }
  function chooseChapter(value) {
    category.value=value;
    renderCatalog();
    if ($('diseaseHeading').getBoundingClientRect().top<80) {
      $('diseaseHeading').scrollIntoView({block:'start'});
    }
  }
  function initDirectory() {
    const toggle=$('toggleChapters');
    const key='drx.pathways.chaptersCollapsed';
    function foldChapters(collapsed) {
      $('chapters').hidden=category.hidden=collapsed;
      toggle.setAttribute('aria-expanded',String(!collapsed));
      toggle.title=collapsed?'Shfaq kapitujt klinikë':'Minimizo kapitujt klinikë';
    }
    let folded=false;
    try { folded=sessionStorage.getItem(key)==='true'; } catch {}
    foldChapters(folded);
    toggle.onclick=()=>{
      const collapsed=!category.hidden;
      foldChapters(collapsed);
      try { sessionStorage.setItem(key,String(collapsed)); } catch {}
    };
    $('chapterTotal').textContent=categories.length;
    $('diseaseTotal').textContent=data.catalog.length;
    $('guideTotal').textContent=data.catalog.filter(hasDiagram).length;
    for (const name of ['',...categories]) {
      const title=name || 'Të gjithë kapitujt';
      const count=data.catalog.filter(i=>!name || i.category===name).length;
      category.add(new Option(title+' ('+count+')',name));
      const b=btn('pl-system','',()=>chooseChapter(name));
      b.dataset.category=name;
      b.setAttribute('aria-controls','catalog');
      const mark=el('span','pl-system-icon');
      mark.append(icon(name?chapterIcons[name] || 'book':'grid'));
      b.append(mark,el('span','pl-system-name',title),el('span','pl-system-count',count));
      $('chapters').append(b);
    }
    document.querySelector('#directory .pl-searchbar').prepend(icon('search'));
    category.onchange=()=>chooseChapter(category.value);
    search.oninput=renderCatalog;
    $('clearSearch').onclick=()=>{search.value='';renderCatalog();search.focus();};
    for (const b of $('filters').children) b.onclick=()=>{filter=b.dataset.show;renderCatalog();};
    $('toggleCatalog').prepend(icon('search'));
    $('toggleCatalog').onclick=()=>openLibrary('search');
    document.addEventListener('keydown',event=>{
      if (dialog.open || !verifiedSession || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase()!=='k') return;
      event.preventDefault();
      openLibrary('search');
      search.select();
    });
    window.addEventListener('popstate',()=>readLocation());
  }

  function setTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('theme').setAttribute('aria-pressed',String(dark));
    $('theme').title=dark?'Aktivizo temën e çelët':'Aktivizo temën e errët';
    $('theme').replaceChildren(icon(dark?'sun':'moon'));
  }
  setTheme(false);
  $('theme').onclick = () => setTheme(document.documentElement.dataset.theme !== 'dark');
  initDirectory();
  $('menuButton').onclick=()=>$('sidebar').classList.add('is-open');
  $('sidebarClose').onclick=$('sidebarBackdrop').onclick=()=>$('sidebar').classList.remove('is-open');
  $('logoutButton').onclick=async()=>{
    try {
      const res=await fetch('/api/auth',{method:'DELETE',credentials:'same-origin'});
      if(res.ok) return location.assign('/landing.html');
    } catch {}
    $('logoutButton').textContent='Riprovo daljen';
  };
  $('close').append(icon('close'));
  $('close').onclick = () => dialog.close();
  // Safari does not focus a clicked button, so a closed explanation would lose the reader's place.
  document.addEventListener('click',e => {
    const b = e.target.closest?.('.cp button');
    if (b && document.activeElement!==b) b.focus({preventScroll:true});
  },true);
  dialog.addEventListener('close',() => { readController?.abort(); panel.replaceChildren(); });
  document.addEventListener('keydown',e => {
    if (e.key!=='Escape') return;
    if (tip.hidden && !dialog.open && mind?.canvas.classList.contains('full')) mind.fill(false);
    hideTip();
  });
  window.addEventListener('beforeprint',()=>{ document.querySelectorAll('.all-meds').forEach(d=>{ d.open = true; }); mind?.print(true); });
  window.addEventListener('afterprint',()=>mind?.print(false));
  window.addEventListener('scroll',hideTip,true);
  window.addEventListener('resize',()=>{ hideTip(); mind?.resize(); });
  async function load() {
    try {
      const response = await fetch('/api/auth',{credentials:'same-origin',cache:'no-store'});
      if ([401,403].includes(response.status)) return location.replace('/login-v2.html?return='+encodeURIComponent(location.pathname+location.search));
      const session = await response.json();
      if (!response.ok || session.authenticated!==true) throw Error();
      verifiedSession = true;
      offline = session.offline===true || response.headers.get('X-MedIndex-Cache')==='auth-offline';
      $('toggleCatalog').disabled=false;
      if (graph && nodes) render();
      else readLocation(true);
      $('appShell').setAttribute('aria-busy','false');
      $('syncText').textContent = offline ? 'Pa lidhje' : 'Sesioni aktiv';
      if (!document.querySelector('[data-cp-profile]')) {
        const script=el('script');
        script.dataset.cpProfile='1';
        script.src='/medindex-brand-runtime.js?v=drx-brand-v8-profileguard1';
        script.onload=()=>{
          window.MedIndexProfile?.adoptAccount?.(session);
          window.dispatchEvent(new CustomEvent('medindex:auth-ready',{detail:session}));
        };
        document.head.append(script);
      }
    } catch {
      verifiedSession = false;
      $('toggleCatalog').disabled=true;
      library.hidden=true;
      detail.hidden=false;
      observer?.disconnect();
      if (dialog.open) dialog.close();
      detail.textContent = 'Sesioni nuk u verifikua. Rilidhu dhe rifresko faqen.';
    }
  }
  window.addEventListener('offline',() => { offline=true; if (graph && nodes) render(); });
  window.addEventListener('online',load);
  load();
})();
