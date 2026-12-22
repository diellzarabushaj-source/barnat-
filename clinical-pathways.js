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
    search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    moon:'M21 13a9 9 0 0 1-10-10 9.5 9.5 0 1 0 10 10Z',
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
  const requested = new URLSearchParams(location.search).get('icd')?.toUpperCase();
  let entry = data.catalog.find(i=>i.guides && i.icd===requested) || data.catalog[0];
  let graph = data.pathways[entry.guides[0]], nodes, offline = false;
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
    target.scrollIntoView({block:'center'});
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
    detail.append(banner);
    if (!graph) {
      detail.append(el('p','empty',entry.guides ? 'Udhëzuesi nuk u ngarkua. Rifresko faqen.' : 'Ky udhëzues është në përgatitje.'),
        btn('primary','Zgjidh udhëzuesin',()=>$('toggleCatalog').click()));
      return;
    }
    const source = el('select');
    source.id = 'guideline';
    source.setAttribute('aria-label','Udhëzuesi');
    for (const id of entry.guides) source.add(new Option(data.pathways[id].source.version,id,false,id===graph.id));
    source.onchange = () => select(entry,source.value);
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
    const layout = window.DRxSheets[graph.id];
    const doses = btn('meds','Barnat dhe dozat',()=>jump($('doses')));
    doses.prepend(icon('therapy'));
    right.append(doses);
    const sheet = diagram(layout);
    sheet.append(exampleSheet(layout));
    detail.append(sheet,btn('to-top','↑ Në krye',()=>jump(title)));
    if (focus) {
      title.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  function select(item, id = item.guides?.[0], focus = true) {
    entry = item;
    graph = data.pathways[id];
    $('directory').close();
    if (focus) {
      const url = new URL(location.href);
      if (entry.guides && entry!==data.catalog[0]) url.searchParams.set('icd',entry.icd);
      else url.searchParams.delete('icd');
      history.replaceState(history.state,'',url);
    }
    list();
    try {
      nodes = graph ? core.compile(data,graph) : null;
      render(focus);
    } catch (error) {
      graph = null;
      detail.textContent = 'Diagrami nuk e kaloi kontrollin e strukturës. Rifresko faqen.';
      console.error(error);
    }
  }
  function list() {
    const items = data.catalog.filter(i => core.match(i,$('search').value,$('category').value))
      .sort((a,b)=>Number(!!b.guides)-Number(!!a.guides));
    $('count').textContent = items.length+' diagnoza';
    const c = $('catalog');
    c.replaceChildren();
    if (!items.length) c.append(el('p','muted','Nuk u gjet asnjë diagnozë.'));
    for (const i of items) {
      const b = btn('item','',() => select(i));
      if (entry===i) b.setAttribute('aria-current','true');
      b.append(el('strong','',i.title),el('small','',i.icd+' · '+(i.guides ? i.guides.some(id => core.approved(i,data.pathways[id])) ? 'Verifikuar' : 'Draft' : 'Në përgatitje')));
      c.append(b);
    }
  }
  function setTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('theme').setAttribute('aria-pressed',String(dark));
  }
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  setTheme(scheme.matches);
  $('theme').append(icon('moon'));
  $('theme').onclick = () => setTheme(document.documentElement.dataset.theme !== 'dark');
  $('toggleCatalog').prepend(icon('search'));
  $('toggleCatalog').onclick = () => {
    $('search').value = '';
    $('category').value = '';
    list();
    $('directory').showModal();
    $('search').focus();
  };
  $('closeDirectory').append(icon('close'));
  $('closeDirectory').onclick=()=>$('directory').close();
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
      if (!nodes) select(entry,undefined,false);
      else render();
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
      if (dialog.open) dialog.close();
      detail.textContent = 'Sesioni nuk u verifikua. Rilidhu dhe rifresko faqen.';
    }
  }
  for (const category of [...new Set(data.catalog.map(i => i.category))].sort()) $('category').add(new Option(category,category));
  $('search').oninput = list;
  $('category').onchange = list;
  window.addEventListener('offline',() => { offline=true; render(); });
  window.addEventListener('online',load);
  load();
})();
