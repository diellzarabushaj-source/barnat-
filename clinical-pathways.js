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
  if (!data || !core || !window.DRxSheets || !data.pathways?.nice || !data.pathways.esc) {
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
        children.push(el('p','',exampleScope(key,m)),sample(m),open,field('Si vepron',t.body),
          field('Kufizimet për '+m.name,m.contra),field('Monitorimi',m.monitor));
      } else children.push(el('p','',t.body));
      children.push(link(t.atc ? 'Burimi · SmPC' : 'Burimi zyrtar',t.url));
      openPanel(t.title,...children);
    });
    b.dataset.term = key;
    return annotate(b, m ? {title:t.title,body:exampleScope(key,m)+' '+exampleText(m)+' · '+(m.example || m.study).note} : t);
  }
  // Abbreviations can recur in a heading, caption or expanded note. Preserve
  // the source wording and reuse the same class card at every occurrence.
  function rich(text,tag='p') {
    const p = el(tag);
    for (const t of core.tokens(text)) {
      if (t.key) {
        p.append(termButton(t.key,t.label));
        continue;
      }
      for (const word of t.label.split(/\b(ACEi|ARB|CCB|MRA|TZD|ARNI|beta-bllokues(?:i|in)?)\b/g)) {
        if (!word) continue;
        const key = word.startsWith('beta-bllokues') ? 'beta' : word;
        p.append(Object.hasOwn(graph.classes || data.classes,key) ? termButton(key,word) : word);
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
  function exampleSheet(layout) {
    const group = el('section','examples');
    group.id = 'doses';
    group.tabIndex = -1;
    group.append(el('h2','',layout.title || 'Barnat për hipertensionin'),
      el('p','muted',layout.intro || 'Shembuj për të rriturit. Dozat fillestare sipas SmPC ose doza e studiuar kur shënohet. Prek barin për kufizimet dhe përshtatjet.'));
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
    group.append(rows);
    if (layout.note) {
      const note = el('aside','warning',layout.note);
      note.append(link(layout.noteSource,core.reference(graph,layout.noteSource)));
      group.append(note);
    }
    if (entry.id!=='htn') return group;
    // Different indication. Never add this example to a hypertension decision.
    const aside = el('aside','hf');
    const m = data.meds.C09DX04;
    const title = el('h3','','Insuficiencë kardiake · HFrEF');
    aside.append(title,el('p','',m.indication));
    const line = el('div','hf-line');
    line.append(termButton('ARNI','ARNI'),btn('substance',exampleText(m),()=>drug(m)));
    aside.append(line,el('p','',m.example.note),
      el('p','','Objektivi sipas tolerancës pas 2–4 javësh nga 49/51 mg është 97/103 mg dy herë në ditë.'),
      el('strong','','Pa ACEi ose ARB shtesë. Të paktën 36 orë ndërmjet ACEi dhe ARNI në të dy drejtimet.'),
      el('p','','Mos e nis me sistolik <100 mmHg ose K⁺ >5,4 mmol/L. Shih kufizimet renale dhe hepatike.'),
      link('EMA · Entresto §§4.1–4.5',m.ema));
    group.append(aside);
    return group;
  }

  function jump(target) {
    hideTip();
    target.focus({preventScroll:true});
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
    const items = [rich(n.body)];
    if (n.details) items.push(rich(n.details));
    const refs = el('div','refs');
    for (const r of n.refs) refs.append(link(r,core.reference(graph,r)));
    if (n.id==='add' && graph.id==='esc') items.push(sample(data.meds.C03DA01));
    openPanel(n.title,...items,refs);
  }

  function diagram(layout) {
    const canvas = el('section','flow');
    canvas.setAttribute('aria-label',entry.title+' · '+graph.source.version);
    const order = layout.rows.flat(), pos = new Map();
    if (order.length!==nodes.size || new Set(order).size!==nodes.size) throw Error('Incomplete sheet');
    layout.rows.forEach((ids,i) => ids.forEach(id => pos.set(id,i)));
    // Keep a split feeding a multi-parent join unambiguous with a numbered jump.
    const wired = e => pos.get(e.to)===pos.get(e.from)+1 &&
      !(nodes.get(e.from).next.length>1 && graph.edges.some(other=>
        other.from!==e.from && other.to===e.to && pos.get(other.from)===pos.get(e.from)));
    const number = id => String(order.indexOf(id)+1).padStart(2,'0');
    const go = (edge,cls,text) => {
      const b = btn(cls,text,()=>jump($('cp-'+edge.to)));
      b.dataset.to = edge.to;
      b.dataset.from = edge.from;
      b.setAttribute('aria-label',nodes.get(edge.from).title+' · '+edge.label+' → '+nodes.get(edge.to).title);
      return b;
    };
    for (const [i,ids] of layout.rows.entries()) {
      const row = el('div','cp-row count-'+ids.length);
      for (const id of ids) {
        const n = nodes.get(id);
        const cell = el('div','cell '+n.kind);
        const incoming = graph.edges.filter(e=>e.to===id);
        const adjacent = incoming.filter(wired);
        if (i) {
          const lane = el('div','lane');
          for (const edge of adjacent) {
            const multi = adjacent.length > 1 || nodes.get(edge.from).next.some(e=>!wired(e));
            const label = multi && edge.label==='Vlerëso konfirmimin' ? 'Konfirmo' : edge.label;
            const b = go(edge,multi ? 'label multi' : 'label',label);
            b.prepend(el('span','origin',number(edge.from)+' → '));
            lane.append(b);
          }
          if (!adjacent.length) {
            for (const e of incoming) lane.append(btn('origin-link','Nga '+number(e.from)+' · '+e.label,()=>jump($('cp-'+e.from))));
          }
          cell.append(lane);
        }
        const card = el('article','node');
        card.tabIndex = -1;
        card.dataset.node = id;
        card.id = 'cp-'+id;
        const heading = el('header','node-heading');
        const seq = el('span','seq',number(id));
        const more = btn('info','i',()=>inspect(n));
        more.setAttribute('aria-label','Detajet · '+n.title);
        const plain = core.tokens(n.details || n.body).map(t=>t.label).join('');
        annotate(more,{title:n.title,body:plain});
        const h=el('h3');
        h.append(icon(n.kind),rich(n.title,'span'));
        heading.append(seq,h,more);
        card.append(heading,rich(layout.caption[id]));
        const exits = el('div','exits');
        for (const edge of n.next.filter(e=>!wired(e))) {
          const b=go(edge,'cross',edge.label+' → '+number(edge.to));
          b.title = nodes.get(edge.to).title;
          exits.append(b);
        }
        if (exits.childElementCount) card.append(exits);
        cell.append(card);
        row.append(cell);
      }
      canvas.append(row);
    }
    const ns='http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('class','wires');
    svg.setAttribute('aria-hidden','true');
    canvas.prepend(svg);
    // A short connector only spans neighbouring rows. Longer jumps use
    // numbered references so no wire crosses another decision or its text.
    function connect() {
      svg.replaceChildren();
      if (canvas.querySelector('.cp-row').clientWidth < 690) return;
      const box=canvas.getBoundingClientRect();
      for (const b of canvas.querySelectorAll('.label')) {
        const a=$('cp-'+b.dataset.from).getBoundingClientRect();
        const z=$('cp-'+b.dataset.to).getBoundingClientRect();
        const x=a.left+a.width/2-box.left, y=a.bottom-box.top;
        const u=z.left+z.width/2-box.left, v=z.top-box.top-3;
        const path=document.createElementNS(ns,'path');
        path.setAttribute('d','M'+x+' '+y+' V'+(y+14)+' H'+u+' V'+v+' m-4 -5 l4 5 4 -5');
        svg.append(path);
      }
    }
    observer = new ResizeObserver(connect);
    observer.observe(canvas);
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
      for (const option of picker.options) {
        const target=$(option.value);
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
  dialog.addEventListener('close',() => { readController?.abort(); panel.replaceChildren(); });
  document.addEventListener('keydown',e => { if (e.key==='Escape') hideTip(); });
  window.addEventListener('scroll',hideTip,true);
  window.addEventListener('resize',hideTip);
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
