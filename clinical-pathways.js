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
    section.append(el('strong','',named(title)),el('p','',named(value)));
    return section;
  }
  const date = value => value ? value.split('-').reverse().join('.') : 'Në pritje';
  if (!data || !core || !window.DRxSheets || !window.DRxAcute || !data.pathways?.nice || !data.pathways.esc) {
    detail.textContent = 'Algoritmet nuk u ngarkuan plotësisht. Rifresko me internet.';
    return;
  }
  let entry,graph,nodes,offline=false;
  const formulary = () => graph.meds || data.meds;
  // A plain text of the guide as the page writes it, with an example behind every group: ARB (losartan).
  const named = text => core.say(data,graph,text);
  const groupName = c => c.label+' ('+c.eg+')';
  // The group comes first on the card of a medicine too: ARB (losartan), ACEi (ramipril).
  function medicine(m) {
    const c = Object.values(graph.classes || data.classes).find(c=>[c.atc,c.also].includes(m.atc));
    return c.atc===m.atc ? groupName(c) : c.label+' ('+m.name.toLowerCase()+')';
  }
  const often = ex => ex.schedule || ex.times+' herë në ditë';
  // An individual dose has no amount to show, only how often it is given.
  const dose = ex => /\d/.test(ex.amount) ? ex.amount+', '+often(ex) : often(ex);
  let readController, verifiedSession = false;
  const active = () => !!graph && core.approved(entry, graph);
  const blocked = () => !verifiedSession || ((offline || !navigator.onLine) && !active());
  const draft = 'Draft · Pa miratim klinik';
  const status = () => active() ? 'I verifikuar' : draft;
  // The short explanation holds the first sentences. The click shows them all.
  function brief(text) {
    const all = core.lines(text).map(l=>l.text);
    let n = 1;
    while (n<all.length && all.slice(0,n+1).join(' ').length<=200) n++;
    return all.slice(0,n).join(' ')+(n<all.length ? ' …' : '');
  }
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
    tip.replaceChildren(el('strong','',t.title),...t.lines.map(([cls,line])=>el('span',cls,named(line))),el('small','','Kliko për më shumë.'));
    tip.hidden = false;
    // It stands under the whole text around the word, or above it, so the text can still be read.
    const r = b.getBoundingClientRect(), text = (b.closest('.text') || b.closest('p') || b).getBoundingClientRect();
    tip.style.left = Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+'px';
    tip.style.top = (text.bottom+tip.offsetHeight+14 < innerHeight ? text.bottom+7 : Math.max(7,text.top-tip.offsetHeight-7))+'px';
  }
  function openPanel(title,...children) {
    hideTip();
    readController?.abort();
    $('term-title').textContent = named(title);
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
        a.append(el('small','',row.form+(row.pdid ? ' · PDID '+row.pdid : ' · Pa PDID në listë')+' · rreshti '+sourceRow));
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
    child.append(el('summary','','Pediatria · jashtë algoritmit'),el('p','',named(m.pediatric)));
    openPanel(medicine(m)+' · '+m.atc,
      ...(m.indication ? [el('p','indication',named(m.indication))] : []),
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
  function exampleScope(t,m) {
    if (m.indication) return m.indication;
    if (m.study) return 'Dozë e studiuar në hipertension rezistent. Kërkohet vlerësim specialistik.';
    return (t.care ? t.care+' ' : '')+'Shembull i dozës fillestare individuale për hipertension te të rriturit. Doza në kombinim mund të ndryshojë.';
  }
  function termButton(key,label) {
    const t = core.term(data,graph,key);
    const m = formulary()[t.atc];
    const b = btn('term',label,() => {
      const children = [];
      if (m) {
        const open = btn('primary',m.name+' · SmPC dhe produktet',() => drug(m));
        open.append(icon('next'));
        children.push(el('p','muted',t.title));
        if (t.group) children.push(field('Barnat e këtij grupi',t.group));
        children.push(el('p','',named(exampleScope(t,m))),sample(m),open);
        const other = formulary()[t.also];
        if (other) children.push(sample(other),btn('substance',other.name+' · SmPC dhe produktet',()=>drug(other)));
        children.push(field('Si vepron',t.body),
          field('Kufizimet për '+m.name,m.contra),field('Monitorimi',m.monitor));
      } else children.push(el('p','',named(t.body)));
      children.push(link(t.atc ? 'Burimi · SmPC' : 'Burimi zyrtar',t.url));
      openPanel(m ? groupName(t) : t.title,...children);
    });
    b.dataset.term = key;
    if (!m) return annotate(b,{title:named(t.title),lines:[['',brief(named(t.body))]]});
    const ex = m.example || m.study;
    return annotate(b,{title:groupName(t),lines:[['long',t.title],['dose',dose(ex)],['',ex.note],...t.care ? [['',t.care]] : []]});
  }
  // Values with a comparison or a unit, for example ≥140/90 mmHg or 10–15 minutash.
  const amount = /((?:[≥≤<>]\s?\d+(?:[.,]\d+)?(?:[–/]\d+(?:[.,]\d+)?)?\+?|\d+(?:[.,]\d+)?(?:[–/]\d+(?:[.,]\d+)?)?(?=\s?(?:njësi|mmol|mmHg|mg|mL|L\/min|%|minuta|orë|jav|muaj|vjeç|vjet|herë|ditë)))(?:\s?(?:njësi\/kg\/ditë|njësi\/kg|njësi|mmol\/mol|mmol\/L|mmHg|mg|mL\/min\/1,73 m²|L\/min|%|minutash|minuta|orë|jave|javë|muajsh|muaji|muaj|vjeç|vjet|herë në ditë|ditëve|ditë)(?![\p{L}]))?)/u;
  // A range such as 10–15 stays on one line, otherwise only half of the dose is read.
  const whole = text => text.split(/(\d+(?:,\d+)?–\d+(?:,\d+)?)/).map((part,i)=>i%2 ? el('span','whole',part) : part).filter(Boolean);
  // The same text with its words to click. A group opens its card wherever it is named,
  // and a medicine everybody knows stands behind it each time: ARB (losartan).
  function rich(text,tag='p') {
    const p = el(tag);
    for (const {key,label,eg} of core.parts(data,graph,text)) {
      if (key) p.append(termButton(key,label));
      else label.split(amount).forEach((part,i)=>p.append(...i%2 ? [el('b','num',part)] : whole(part)));
      if (eg) p.append(el('span','eg',' ('+eg+')'));
    }
    return p;
  }
  function exampleText(m) {
    const ex = m.example || m.study;
    return medicine(m)+' · '+ex.amount+' · '+often(ex);
  }
  function sample(m) {
    const ex = m.example || m.study;
    const frag = el('div','sample');
    frag.append(el('strong','',exampleText(m)),el('p','',named(ex.note)));
    if (m.study) frag.append(link('Doza e studiuar · '+m.study.source,m.study.url));
    return frag;
  }
  // A source is a recommendation of the open guide, or a name with its own address.
  const source = r => Array.isArray(r) ? link(...r)
    : link((/^\d/.test(r) ? 'NICE ' : /^(?:§|Fig|Tab)/.test(r) ? 'ESC ' : '')+r,core.reference(graph,r));
  // How a dose is worked out: short rows here, the whole explanation in the dialog.
  function explain(item) {
    const body = el('div','explain');
    if (item.lead) body.append(el('p','lead',named(item.lead)));
    for (const [head,text] of item.more) body.append(...(head ? [el('h3','',named(head))] : []),prose(text));
    // Two names of one paragraph are one source. The ESC sections share one address and stay apart.
    const refs = el('div','refs'), seenRefs = new Set();
    for (const a of item.refs.map(source)) {
      const key = a.hash ? a.href : a.href+a.textContent.replace(/^NICE /,'');
      if (!seenRefs.has(key)) { seenRefs.add(key); refs.append(a); }
    }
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
    text.append(el('strong','',named(item.title)),el('span','short',named(item.short)));
    const b = opener(item,'dose-row',text);
    if (item.eg) b.append(el('span','brand',named(item.eg)));
    b.append(icon('next'));
    return b;
  }
  const HOUR = h => (h-6)/24*100;
  // One day, 6:00 to 6:00: the basal dose is the even band, each meal dose is a wave of 3–5 hours.
  function dayChart(doses) {
    const box = el('div','day-chart'), ns = 'http://www.w3.org/2000/svg';
    box.setAttribute('role','img');
    box.setAttribute('aria-label',named('Një ditë: '+doses.meal+' njësi insulinë e shpejtë para mëngjesit, drekës dhe darkës, '+doses.basal+' njësi insulinë bazale një herë, që veprojnë gjithë ditën dhe natën.'));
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
    box.append(el('span','band-mark',doses.basal+' njësi bazale ('+core.term(data,graph,'basal').eg+'), ditë e natë'));
    mark('hour basal',22,'22:00');
    return box;
  }
  // One flowchart: a column of steps, and beside a question the answer that leaves the column.
  // The same boxes draw the diagnosis, the medicines and the emergencies.
  function chip(name,dose='',cls='drug') {
    const c = el('span',cls), b = el('b');
    // A long name breaks only between the group and its example.
    name.split(/ (?=\()/).forEach((part,i)=>b.append(i ? ' ' : '',el('span','',part)));
    const small = el('small');
    small.append(...whole(dose));
    c.append(b,small);
    return c;
  }
  function chips(b) {
    const given = key => {
      const c = core.term(data,graph,key), m = formulary()[c.atc], kept = b.added && b.added!==key;
      return chip(groupName(c),kept ? 'vazhdon' : dose(m.example || m.study),kept ? 'drug before' : 'drug');
    };
    return (b.chips ? [b.chips.map(c=>chip(...c))] : (b.give || []).map(group=>group.map(given))).map((group,g)=>{
      const row = el('div','give');
      if (b.who) row.append(el('span','who',b.who[g]+':'));
      // The sign follows its medicine, so the medicines stand in line under each other when the row wraps.
      group.forEach((c,k)=>{
        const pair = el('span','pair');
        pair.append(c);
        if (k<group.length-1 && (b.either || b.give)) pair.append(el('i','',b.either ? 'ose' : '+'));
        row.append(pair);
      });
      return row;
    });
  }
  function reasons(b) {
    const item = b.open ? doses().get(b.open) : b.item ? window.DRxAcute.items[b.item] : b;
    const ids = b.nodes || [], {caption,heads} = graph.sheet || window.DRxSheets[graph.id];
    const more = item.more || ids.map(id=>{
      const n = nodes.get(id), head = heads[id] || n.title;
      return [head===b.title ? '' : head,caption[id]+(n.details ? '\n'+n.details : '')];
    });
    if (!more.length) return null;
    const refs = [...item.refs || [],...(item===b ? [] : b.refs || []),...ids.flatMap(id=>nodes.get(id).refs)];
    return {title:b.title,lead:item===b ? undefined : item.lead,more,give:b.give?.flat(),refs};
  }
  function box(b,no,question) {
    // An answer without its own explanation opens the one of its question.
    const card = el('div','box '+b.type), title = el('h3'), of = question && reasons(question);
    const why = b.go ? null : reasons(b) || of && {...of,title:b.title};
    card.dataset.nodes = (b.nodes || []).join(' ');
    if (b.type==='ask') card.append(el('span','shape'));
    if (no) title.append(el('span','step-no',String(no)));
    title.append(...whole(named(b.title)));
    card.append(title);
    if (b.go || why) {
      // The button covers the box, so the whole box answers a click.
      const open = btn('open','',()=>b.go ? jump($(b.go)) : explain(why));
      open.setAttribute('aria-label',named(b.title));
      if (why) open.setAttribute('aria-haspopup','dialog');
      card.append(open);
    }
    if (b.aim) card.append(el('p','aim',named(b.aim)));
    card.append(...chips(b));
    if (b.say) card.append(prose(b.say));
    if (b.guide) {
      const other = el('a','go',b.guide[0]);
      other.href = '/clinical-pathways.html?icd='+b.guide[1];
      other.append(icon('next'));
      card.append(other);
    }
    if (b.go) {
      const down = el('span','go','Hapat me doza');
      down.append(icon('next'));
      card.append(down);
    }
    return card;
  }
  const answer = text => el('span','answer '+(text==='Po' ? 'yes' : 'no'),text);
  function lane(steps,out) {
    const column = el('ol','lane');
    let no = 0;
    steps.forEach((b,i)=>{
      const goesOn = out || i<steps.length-1;
      const step = el('li','step'+(b.side ? ' branch' : '')+(goesOn ? '' : ' last')), spine = el('div','spine');
      spine.append(box(b,b.step && ++no));
      step.append(spine);
      if (b.side) {
        const sides = el('ul','sides');
        // One answer that opens several choices is written once.
        const shared = b.side.length>1 && b.side.every(s=>s.when && s.when===b.side[0].when);
        if (shared) {
          step.append(answer(b.side[0].when));
          step.lastChild.classList.add('shared');
        }
        for (const s of b.side) {
          // Beside a question every box is an outcome. Beside a step it is a remark.
          const side = el('li',s.when || b.type==='ask' ? 'side' : 'side note');
          if (s.when && !shared) side.append(answer(s.when));
          side.append(box(s,0,b));
          sides.append(side);
        }
        step.append(sides);
      }
      if (goesOn) {
        const down = el('div','down'+(b.down ? ' said' : '')+(i<steps.length-1 ? '' : ' out'));
        if (b.down) down.append(answer(b.down));
        step.append(down);
      }
      column.append(step);
    });
    return column;
  }
  function flowchart(layout) {
    const frame = el('div','flow'), lanes = el('div','lanes');
    layout.flow.forEach((part,i,all)=>{
      const col = el('section','col');
      col.id = 'cp-'+part.id;
      col.tabIndex = -1;
      col.append(el('h2','',part.title),lane(part.steps,i<all.length-1));
      lanes.append(col);
    });
    frame.append(el('p','flow-hint','Ndiq shigjetat. Kliko një kuti për shpjegimin dhe burimin.'),lanes,emergency(window.DRxAcute[graph.id]));
    return frame;
  }
  // What the treating physician does first. One column for each emergency.
  function emergency(part) {
    const section = el('section','acute'), row = el('div','acute-lanes');
    section.id = 'acute';
    section.tabIndex = -1;
    // A phone shows the names of the emergencies first. The chosen one opens.
    const fold = part.lanes.length>1 && innerWidth<=760;
    for (const l of part.lanes) {
      const col = el(fold ? 'details' : 'article','col'), title = el('h3','lane-title',l.title);
      col.id = 'acute-'+l.id;
      if (fold) {
        const head = el('summary');
        head.append(title,icon('next'));
        col.append(head);
      } else {
        col.tabIndex = -1;
        if (part.lanes.length>1) col.append(title);
      }
      col.append(lane(l.organs ? [...l.steps,{type:'ask',title:l.organs.title,say:'Zgjidh kutinë e tij poshtë.'}] : l.steps,!!l.organs));
      row.append(col);
      if (l.organs) {
        const organs = el('div','organs');
        organs.append(...l.organs.items.map(o=>box({...o,type:'med'})));
        col.append(organs);
      }
    }
    if (part.lanes.length===1) row.classList.add('single');
    section.append(el('h2','',part.title),el('p','muted',part.intro),row);
    return section;
  }
  // Every step of the guide with its text. Closed on the page, open on paper.
  function allSteps(layout) {
    const list = el('details','all-steps'), title = el('summary','','Krejt hapat e udhëzuesit, me burime');
    list.id = 'steps';
    title.append(icon('next'));
    list.append(title);
    for (const chapter of graph.chapters) {
      const group = el('div','matrix');
      for (const n of graph.nodes.filter(n=>n.chapter===chapter.id)) {
        const row = el('div','step-row'), open = btn('open',named(layout.heads[n.id] || n.title),()=>inspect(nodes.get(n.id)));
        open.dataset.node = n.id;
        open.setAttribute('aria-haspopup','dialog');
        const head = el('h4');
        head.append(open);
        row.append(head,prose(layout.caption[n.id]));
        group.append(row);
      }
      list.append(el('h3','',chapter.label),group);
    }
    return list;
  }
  const doses = () => {
    const d = graph.sheet.dosing;
    return new Map([...d.lines?.items || [],d.adjust?.item,d.meal?.item,...d.cases.items].filter(Boolean).map(i=>[i.id,i]));
  };
  function dosing(d) {
    const figure = f => opener(f,'figure '+f.id,el('b','',f.value),el('strong','',named(f.unit)),el('span','short',named(f.short)));
    const day = el('div','matrix day'), sum = el('div','figures');
    d.day.figures.forEach((f,i)=>sum.append(...(i ? [el('i','',(d.day.signs || ['=','+'])[i-1])] : []),figure(f)));
    day.append(sum);
    if (d.day.doses) day.append(dayChart(d.day.doses));
    const list = el('div','matrix'), items = doses();
    list.append(...d.list.map(id=>doseRow(items.get(id))));
    const example = [el('h3','',named(d.day.title)),el('p','muted',named(d.day.say)),day,el('p','muted dose-note',d.note)];
    const cases = [el('h3','',d.cases.title),list];
    return d.first==='cases' ? [...cases,...example] : [...example,...cases];
  }
  function exampleSheet(layout) {
    const group = el('section','examples');
    group.id = 'doses';
    group.tabIndex = -1;
    if (layout.dosing) group.append(...dosing(layout.dosing));
    // The full table is a reference. It opens on request.
    const table = el('details','all-meds'+(layout.dosing ? '' : ' first')), title = el('summary','',layout.medsTitle || 'Të gjitha barnat dhe dozat');
    title.append(icon('next'));
    table.append(title,el('p','muted',layout.medsIntro || 'Shembuj për të rriturit. Dozat fillestare sipas SmPC ose doza e studiuar kur shënohet. Prek barin për kufizimet dhe përshtatjet.'));
    group.append(table);
    const rows = el('div','matrix');
    for (const k of layout.examples) {
      const cls = core.term(data,graph,k);
      const m = formulary()[cls.atc], ex = m.example || m.study;
      const row = el('div','med-row');
      row.dataset.atc = m.atc;
      row.append(rich('{'+k+'|'+cls.label+'}'));
      const b = btn('open-drug','',()=>drug(m));
      b.setAttribute('aria-label',[groupName(cls),ex.amount,often(ex)].join(', '));
      b.append(el('b','',ex.amount),el('span','',often(ex)),icon('next'));
      // The name stands in the first column. Only behind a brand the substance is told too.
      const note = el('small','',(m.name.toLowerCase()===cls.eg ? '' : m.name+'. ')+named(ex.note));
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
      const note = el('aside','warning',named(layout.note));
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
    line.append(rich('{ARNI}'),btn('substance',dose(m.example),()=>drug(m)));
    aside.append(line,el('p','',named(m.example.note)),
      el('p','','Objektivi sipas tolerancës pas 2–4 javësh nga 49/51 mg është 97/103 mg dy herë në ditë.'),
      el('strong','',named('Pa ACEi ose ARB shtesë. Të paktën 36 orë ndërmjet ACEi dhe ARNI në të dy drejtimet.')),
      el('p','','Mos e nis me sistolik <100 mmHg ose K⁺ >5,4 mmol/L. Shih kufizimet renale dhe hepatike.'),
      link('EMA · Entresto §§4.1–4.5',m.ema));
    table.append(aside);
    return group;
  }

  function jump(target) {
    hideTip();
    const closed = target.closest('details:not([open])') || target.querySelector('.all-meds.first:not([open])');
    if (closed) closed.open = true;
    // A folded emergency takes the focus on its name.
    (target.matches('details') ? target.firstElementChild : target).focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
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
    // Text that is already one thought per line keeps its lines.
    const items = [n.body.includes('\n') ? prose(n.body) : rich(n.body)];
    if (n.details) items.push(rich(n.details));
    const refs = el('div','refs');
    for (const r of n.refs) refs.append(source(r));
    if (n.id==='add' && graph.id==='esc') items.push(sample(data.meds.C03DA01));
    openPanel(n.title,...items,refs);
  }

  function prose(text) {
    const box = el('div','text');
    for (const line of core.lines(text)) {
      const p = rich(line.text);
      if (line.item) p.className = 'point';
      box.append(p);
    }
    return box;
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
    const layout = window.DRxSheets[graph.id];
    for (const part of layout.flow) picker.add(new Option(part.title,'cp-'+part.id));
    picker.add(new Option('Urgjenca','acute'));
    picker.add(new Option(layout.dosing ? 'Dozimi me shembuj' : 'Të gjitha barnat','doses'));
    picker.add(new Option('Krejt hapat me burime','steps'));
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
      // The section that begins last under the fixed bar is the one being read.
      const line=detail.querySelector('.notice').getBoundingClientRect().bottom+60;
      let current=0, start=-Infinity;
      for (const option of picker.options) {
        const target=$(option.value);
        if (!target || scrollY===0) continue;
        const top=target.getBoundingClientRect().top;
        // Columns side by side begin together: the chosen one stays, otherwise the first.
        if (top<=line && (top>start+1 || option.selected)) {
          current=option.index;
          start=top;
        }
      }
      picker.selectedIndex=current;
    });
  }
  window.addEventListener('scroll',trackSection,{passive:true});
  window.addEventListener('resize',trackSection);
  function render(focus = false) {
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
    const sheet = flowchart(layout), examples = exampleSheet(layout);
    examples.append(allSteps(layout));
    sheet.append(examples);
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
  dialog.addEventListener('close',() => {
    // This event comes a moment later, when the next window may be open already.
    if (dialog.open) return;
    readController?.abort();
    panel.replaceChildren();
  });
  document.addEventListener('keydown',e => {
    if (e.key!=='Escape') return;
    hideTip();
  });
  // Paper shows everything. What was closed on the screen closes again.
  let opened = [];
  window.addEventListener('beforeprint',()=>{
    opened = [...document.querySelectorAll('#detail details:not([open])')];
    for (const d of opened) d.open = true;
  });
  window.addEventListener('afterprint',()=>{ for (const d of opened) d.open = false; });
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
      if (dialog.open) dialog.close();
      detail.textContent = 'Sesioni nuk u verifikua. Rilidhu dhe rifresko faqen.';
    }
  }
  window.addEventListener('offline',() => { offline=true; if (graph && nodes) render(); });
  window.addEventListener('online',load);
  load();
})();
