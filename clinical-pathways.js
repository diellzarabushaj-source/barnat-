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
    a.target = '_blank';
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
  if (!data || !core || !data.pathways?.nice || !data.pathways.esc) {
    detail.textContent = 'Algoritmet nuk u ngarkuan plotësisht. Rifresko me internet.';
    return;
  }
  let entry = data.catalog[0], graph = data.pathways.esc, nodes, trail = [], offline = false;
  let readController, verifiedSession = false;
  const active = () => !!graph && core.approved(entry, graph);
  const blocked = () => !verifiedSession || ((offline || !navigator.onLine) && !active());
  const draft = 'Draft · Pa miratim klinik';
  const status = () => active() ? 'I verifikuar' : draft;
  function hideTip() { tip.hidden = true; }
  function preview(b,t) {
    if (dialog.open || !matchMedia('(hover:hover)').matches) return;
    tip.textContent = t.title + ' — ' + t.body;
    tip.hidden = false;
    const r = b.getBoundingClientRect();
    tip.style.left = Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+'px';
    tip.style.top = (r.bottom+tip.offsetHeight+12 < innerHeight ? r.bottom+6 : Math.max(8,r.top-tip.offsetHeight-6))+'px';
  }
  function openPanel(title,...children) {
    hideTip();
    readController?.abort();
    $('term-title').textContent = title;
    panel.replaceChildren(el('small','status',graph.source.version+' · '+status()), ...children);
    if (!dialog.open) dialog.showModal();
    panel.scrollTop = 0;
    $('close').focus({preventScroll:true});
  }
  function sources(n) {
    const s = graph.source;
    const refs = el('div','refs');
    for (const r of n?.refs || []) refs.append(link(r,core.reference(graph,r)));
    openPanel('Burimi dhe verifikimi', link(s.title,s.url), refs,
      field('Popullata',graph.population), field('Seksionet',s.sections),
      field('Publikimi',date(s.published)+(s.updated ? ' · Përditësuar më '+date(s.updated) : '')),
      field('Kontrolli i burimit',date(graph.sourceCheckedAt)),
      field('Verifikimi klinik',date(graph.reviewedAt)),field('Kosovë',graph.localAlignment));
  }
  async function products(m, box) {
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
      el('h3','',m.form),link(m.source+' · '+date(m.date),m.url),
      el('p','warning','Vetëm për formulimin e cituar. Doza nuk transferohet te produktet vendore. Signatura është e bllokuar në draft.'),
      field('Fillimi për hipertension te të rriturit',m.start),field('Maksimumi',m.max),
      field('Shpeshtësia',m.frequency),field('Kohëzgjatja',m.duration),
      field('Funksioni renal',m.renal),field('Funksioni hepatik',m.hepatic),
      field('Kundërindikacionet kryesore',m.contra),field('Ndërveprimet',m.interactions),
      field('Monitorimi',m.monitor),child,local);
    products(m,box);
  }
  function termButton(key,label) {
    const t = core.term(data,graph,key);
    const b = btn('term',label,() => {
      const children = [el('p','',t.body)];
      if (t.atc) {
        const m = data.meds[t.atc];
        const open = btn('primary',m.name+' · SmPC dhe produktet',() => drug(m));
        open.append(icon('next'));
        children.push(field('Përdorimi',key==='MRA' ? 'Hipertension rezistent me vlerësim specialistik. Jashtë indikacionit të SmPC-së së cituar.' : 'Hipertension te të rriturit. Shembulli i klasës është '+m.name+'.'),
          open,field('Kufizimet për '+m.name,m.contra),field('Monitorimi',m.monitor));
      }
      children.push(link(t.atc ? 'Burimi · SmPC' : 'Burimi zyrtar',t.url));
      openPanel(t.title,...children);
    });
    b.dataset.term = key;
    b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-label',label+' · '+t.title);
    b.onmouseenter = () => preview(b,t);
    b.onmouseleave = hideTip;
    b.onblur = hideTip;
    return b;
  }
  function rich(text) {
    const p = el('p');
    for (const t of core.tokens(text)) p.append(t.key ? termButton(t.key,t.label) : t.label);
    return p;
  }
  const kinds = {decision:'Vendim',action:'Vlerësim',urgent:'Urgjencë',therapy:'Terapi',caution:'Kujdes',end:'Ndjekje'};
  function move(id, reset = false) {
    if (reset) trail = [];
    if (id) trail.push(id);
    render(true);
  }
  function diagram(n) {
    const canvas = el('section','flow');
    canvas.setAttribute('aria-label','Diagrami · '+graph.source.version);
    const card = el('article','node '+n.kind);
    card.dataset.node = n.id;
    const cap = el('div','cap',kinds[n.kind]);
    cap.prepend(icon(n.kind));
    const title = el('h3','focus',n.title);
    title.tabIndex = -1;
    card.append(cap,title,rich(n.body));
    if (n.details) {
      const details = el('details');
      details.append(el('summary','','Më shumë'),rich(n.details));
      card.append(details);
    }
    const ref = btn('cite',graph.source.version+' · '+n.refs.join(' · '),() => sources(n));
    ref.prepend(icon('book'));
    card.append(ref);
    canvas.append(card);
    if (n.next.length) {
      const branches = el('div','branches n'+n.next.length);
      for (const e of n.next) {
        const next = nodes.get(e.to), wrap = el('div','branch '+next.kind);
        const b = btn('choice','',() => move(e.to));
        b.dataset.to = e.to;
        const tag = el('span','tag',e.label);
        const heading = el('strong','',next.title);
        heading.prepend(icon(next.kind));
        b.append(tag,heading,icon('next'));
        wrap.append(b);
        branches.append(wrap);
      }
      canvas.append(branches);
    } else canvas.append(btn('again','Rikthehu në fillim',() => move(graph.root,true)));
    return canvas;
  }
  function render(focus = false) {
    hideTip();
    if (dialog.open) dialog.close();
    detail.replaceChildren();
    const head = el('div','heading'), copy = el('div');
    const title = el('h2','',entry.title);
    title.tabIndex = -1;
    title.id = 'path-title';
    copy.append(el('span','eyebrow',entry.category+'  /  '+entry.icd),title);
    head.append(copy);
    detail.append(head);
    if (!graph) {
      detail.append(el('p','empty','Ky algoritëm është në përgatitje. Nuk ka udhëzim aktiv.'));
      if (focus) title.focus();
      return;
    }
    const source = el('select');
    source.id = 'guideline';
    source.setAttribute('aria-label','Udhëzuesi');
    for (const id of entry.guides) source.add(new Option(data.pathways[id].source.version,id,false,id===graph.id));
    source.onchange = () => select(entry,source.value);
    head.append(source);
    const banner = el('div','notice');
    banner.append(el('strong','',active() ? status() : 'Draft · Jo për vendimmarrje klinike'),btn('source','Burimi',() => sources()));
    detail.append(banner,el('p','population',graph.population));
    if (blocked()) {
      detail.append(el('p','empty','Pa internet hapen vetëm algoritmet e verifikuara klinikisht. Ky draft kërkon lidhje.'));
      return;
    }
    const current = nodes.get(trail.at(-1));
    const menu = el('nav','chapters');
    menu.setAttribute('aria-label','Pjesët e algoritmit');
    graph.chapters.forEach((c,i) => {
      const b = btn('chapter',c.label,() => move(c.id,true));
      b.prepend(el('span','',String(i+1)));
      if (c.id===current?.chapter) b.setAttribute('aria-current','step');
      menu.append(b);
    });
    if (!current) {
      const intro = el('section','intro');
      const badge = el('div','symbol');
      badge.append(icon('path'));
      const open = btn('primary preview',active() ? 'Hap algoritmin' : 'Shfleto draftin',() => move(graph.root,true));
      open.append(icon('next'));
      intro.append(badge,el('h3','','Nga vlerësimi te ndjekja'),el('p','muted','Zgjidh një pjesë të diagramit ose fillo nga vlerësimi i urgjencës.'),menu,open);
      detail.append(intro);
    } else {
      const back = btn('back','Prapa',() => { trail.pop(); move(); });
      back.prepend(icon('back'));
      const reset = btn('reset','Rinis',() => move(graph.root,true));
      reset.prepend(icon('reset'));
      const bar = el('div','bar');
      bar.append(back,el('span','',graph.source.version+'  ·  '+status()),reset);
      detail.append(menu,bar,diagram(current));
    }
    const shelf = el('div','shelf');
    const meds = btn('meds','Barnat dhe klasat',() => {
      const list = el('div','class-list');
      for (const key of new Set(graph.nodes.flatMap(n => core.tokens(n.body+' '+(n.details || '')).map(t => t.key).filter(k => data.classes[k])))) {
        const t = data.classes[key], m = data.meds[t.atc];
        list.append(termButton(key,({thiazide:'Të ngjashëm me tiazidet',TZD:'Diuretikë tiazidikë',alpha:'Alfa-bllokues',beta:'Beta-bllokues'})[key] || key),btn('substance',m.name+' →',() => drug(m)));
      }
      openPanel('Barnat dhe klasat',el('p','muted','Shembuj për shqyrtim. Zgjidh klasën për shpjegim ose substancën për monografinë.'),list);
    });
    meds.prepend(icon('therapy'));
    shelf.append(meds,el('small','',graph.source.version+' · '+nodes.size+' nyje · '+graph.edges.length+' lidhje'));
    detail.append(shelf);
    if (focus) {
      const target = detail.querySelector('.focus') || title;
      target.focus({preventScroll:true});
      if (current && innerWidth < 841) menu.scrollIntoView({block:'start'});
      else $('main').scrollIntoView({block:'start'});
    }
  }
  function select(item, id = item.guides?.[0]) {
    entry = item;
    graph = data.pathways[id];
    trail = [];
    $('toggleCatalog').setAttribute('aria-expanded','false');
    list();
    try {
      if (graph) nodes = core.compile(data,graph);
      render(true);
    } catch (error) {
      graph = null;
      detail.textContent = 'Diagrami nuk e kaloi kontrollin e strukturës. Rifresko faqen.';
      console.error(error);
    }
  }
  function list() {
    const items = data.catalog.filter(i => core.match(i,$('search').value,$('category').value));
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
  $('searchIcon').append(icon('search'));
  $('toggleCatalog').prepend(icon('search'));
  $('toggleCatalog').onclick = e => {
    const open = e.currentTarget.getAttribute('aria-expanded') !== 'true';
    e.currentTarget.setAttribute('aria-expanded',String(open));
    if (open) $('search').focus();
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
      if ([401,403].includes(response.status)) return location.replace('/login-v2.html?return=%2Fclinical-pathways.html');
      const session = await response.json();
      if (!response.ok || session.authenticated!==true) throw Error();
      verifiedSession = true;
      offline = session.offline===true || response.headers.get('X-MedIndex-Cache')==='auth-offline';
      if (!nodes) select(entry);
      else render();
      if ('serviceWorker' in navigator && navigator.onLine) {
        navigator.serviceWorker.register('/sw.js?v=drx-workspace-v9-app-cache')
          .then(() => navigator.serviceWorker.ready)
          .then(r => r.active?.postMessage({type:'SAVE_WORKSPACE'})).catch(() => {});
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
  window.addEventListener('offline',() => { offline=true; if (!active()) trail=[]; render(); });
  window.addEventListener('online',load);
  load();
})();
