/* Shared graph contract. No patient inputs, computed recommendations or prescription actions. */
(function (root, build) {
  const core = build();
  if (typeof module === 'object') module.exports = core;
  else root.DRxPathwayCore = core;
})(globalThis, () => {
  'use strict';
  const normalize = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const tokens = text => String(text || '').split(/(\{\w+(?:\|[^{}]+)?\})/g).filter(Boolean).map(part => {
    const match = /^\{(\w+)(?:\|([^{}]+))?\}$/.exec(part);
    return match ? {key:match[1], label:match[2] || match[1]} : {label:part};
  });
  // One thought per line. A question stays with its answer, and a list item stays whole.
  const lines = text => String(text || '').split('\n').flatMap(s => s.startsWith('• ') ? [s] : s.split(/(?<=[.!])(?<!p\.sh\.)\s+(?=[\p{Lu}{≥≤<>])/u))
    .map(s => s.trim()).filter(Boolean)
    .map(s => s.startsWith('• ') ? {item:true, text:s.slice(2)} : {text:s});
  // The label already names the medicine: spironolakton, spironolaktonin.
  const same = (label,eg) => normalize(label).includes(normalize(eg).slice(0,-1));
  const date = d => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
  function approved(entry, graph, now = new Date().toISOString().slice(0,10)) {
    return [entry,graph].every(x => x?.status === 'approved' && date(x.reviewedAt) &&
      x.reviewedAt <= now && typeof x.reviewedBy === 'string' && !!x.reviewedBy.trim()) &&
      graph.reviewedAt >= graph.sourceCheckedAt && graph.reviewedVersion === graph.source.version &&
      date(graph.reviewUntil) && graph.reviewUntil >= now;
  }
  function match(item, query, category) {
    const name = normalize([item.title, item.icd, item.category, item.id, item.aliases].join(' '));
    return (!category || item.category === category) && normalize(query).split(/\s+/).every(part => name.includes(part));
  }
  function directory(catalog, query='', category='', filter='all', available=i=>!!i.guides?.length) {
    const items=catalog.filter(i=>match(i,query,category) &&
      (filter==='all' || (filter==='diagram')===available(i)));
    return items.sort((a,b)=>Number(available(b))-Number(available(a)) ||
      a.title.localeCompare(b.title,'sq'));
  }
  function term(data,graph,key) {
    // A pathway with its own formulary never inherits classes from hypertension.
    return (graph.classes || data.classes)[key] || (graph.id === 'nice' ? data.terms : graph.terms)?.[key];
  }
  // Words that name a group of medicines: the word, its card in the open guide, and a medicine everybody knows.
  const groups = [
    ['GIP/GLP-1 RA','tirze','Mounjaro'],
    ['GLP-1 RA','glp1','Ozempic'],
    ['SGLT2i','sglt2','empagliflozinë'],
    ['DPP-4i','dpp4','sitagliptinë'],
    ['sulfonilure(?:ja|në|s|të)?','sulf','gliklazid'],
    ['glitazon(?:i|in|it)?','pio','pioglitazon'],
    ['insulin(?:ë|a|ën|ës) bazale','basal','Semglee'],
    ['insulin(?:ë|a|ën|ës) (?:e|të|së) shpejt(?:ë|ës)','bolus','NovoRapid'],
    ['ACEi','ACEi','enalapril'],
    ['ARB','ARB','losartan'],
    ['CCB','CCB','amlodipinë'],
    ['MRA','MRA','spironolakton'],
    ['ARNI','ARNI','sakubitril/valsartan'],
    ['alfa/beta-bllokues(?:i|in|it)?','','labetalol'],
    ['beta-bllokues(?:i|in|it)?','beta','bisoprolol'],
    ['alfa-bllokues(?:i|in|it)?','alpha','doksazosin'],
    ['NSAID','','ibuprofen'],
    ['ICS/formoterol','icsform','Symbicort'],
    ['LABA/LAMA/ICS','triple','Trimbow'],
    ['LABA/LAMA','dual','Ultibro'],
    ['LABA/ICS','labaics','Symbicort'],
    ['SABA','saba','salbutamol'],
    ['SAMA','','ipratropium'],
    ['LAMA','lama','tiotropium'],
    ['LABA','','formoterol'],
    ['ICS','','budezonid'],
    ['LTRA','ltra','montelukast'],
    ['bar(?:i|in|it)? biologjik','biologic','omalizumab'],
    ['kortikosteroid(?:i|in|it|e|et)?','ocs','prednizolon'],
    ['mukolitik(?:u|un|ut)?','muco','karbocisteinë'],
    ['penicilin(?:ë|a|ën|ës)','penicillin','amoksicilinë'],
    ['tetraciklin(?:ë|a|ën|ës)','tetra','doksiciklinë'],
    ['makrolid(?:i|in|it)?','macro','azitromicinë'],
    ['cefalosporin(?:ë|a|ën|ës)','ceph','cefaleksinë'],
    ['kinolon(?:i|in|it)?','quin','ciprofloksacinë'],
    ['aminoglikozid(?:i|in|it)?','','gentamicinë'],
    ['sulfonamid(?:i|in|it)?','sulfa','ko-trimoksazol'],
    ['estrogjen(?:i|in|it)? vaginal','estro','estriol']
  ];
  const words = new RegExp('(?<![\\p{L}/-])('+groups.map(g=>'('+g[0]+')').join('|')+')(?![\\p{L}/-])','iu');
  const written = /^ \(([^()]+)\)/;
  // A text in pieces. Every group carries its example, each time it is named: ARB (losartan).
  // An example written in the text itself comes first, so another medicine of the group can stand there.
  function parts(data, graph, text) {
    const list = [];
    const push = (label,key,eg) => {
      const last = list.at(-1), own = last?.group && written.exec(label);
      if (own) {
        last.eg = own[1];
        // A card shows the dose of its own example, so another medicine of the group stands without it.
        if (last.key && own[1] !== term(data,graph,last.key).eg) delete last.key;
        label = label.slice(own[0].length);
      }
      if (label) list.push({label, ...(key ? {key} : {}), ...(eg !== undefined ? {group:true,eg} : {})});
    };
    for (const t of tokens(text)) {
      if (t.key) {
        const eg = term(data,graph,t.key)?.eg;
        if (eg && !same(t.label,eg)) push(t.label,t.key,eg);
        else push(t.label,t.key);
        continue;
      }
      for (let rest = t.label; rest;) {
        const m = words.exec(rest);
        if (!m) { push(rest); break; }
        if (m.index) push(rest.slice(0,m.index));
        const [,key,eg] = groups[m.slice(2).findIndex(x => x !== undefined)];
        push(m[0],(graph.classes || data.classes)[key] ? key : '',eg);
        rest = rest.slice(m.index+m[0].length);
      }
    }
    return list;
  }
  const say = (data, graph, text) => parts(data,graph,text).map(p => p.label+(p.eg ? ' ('+p.eg+')' : '')).join('');
  function reference(graph, ref) {
    if (graph.links) {
      if (Object.hasOwn(graph.links,ref)) return graph.links[ref];
      if (!/^1\.\d+\.\d+$/.test(ref)) return null;
      // A guideline with one page per chapter tells where a recommendation stands.
      return graph.recommendation ? graph.recommendation(ref) : graph.source.url+'#'+graph.id+'-'+ref.replaceAll('.','_');
    }
    return graph.id === 'nice' ? graph.source.url + '#ng136-' + ref.replaceAll('.','_') : graph.source.url;
  }
  const urlOK = value => /^https:\/\/[a-z0-9.-]+\//i.test(value || '');
  function compile(data, graph) {
    const fail = msg => { throw new Error('Invalid clinical graph: ' + msg); };
    if (!graph || !graph.population || !graph.source?.version || !urlOK(graph.source.url) ||
        !date(graph.source.published) || !date(graph.sourceCheckedAt) ||
        graph.sourceCheckedAt < (graph.source.updated || graph.source.published)) fail('source');
    const nodes = new Map();
    const chapters = new Set(graph.chapters.map(c => c.id));
    for (const n of graph.nodes) {
      if (!n.id || nodes.has(n.id) || !n.title || !n.body || !chapters.has(n.chapter) ||
        !['urgent','caution','action','decision','therapy','end'].includes(n.kind)) fail(n.id);
      if (!n.refs?.length || n.refs.some(r => !r || !urlOK(reference(graph,r)) || (graph.id === 'nice' && !/^1\.[1-5]\.\d+$/.test(r)))) fail('source '+n.id);
      for (const t of tokens(n.body + (n.details || ''))) {
        if (!t.key) { if (/[{}]/.test(t.label)) fail(n.id); continue; }
        const def = term(data,graph,t.key);
        if (!def?.title || !def.body || !urlOK(def.url) || (def.atc && !(graph.meds || data.meds)[def.atc])) fail(t.key);
      }
      nodes.set(n.id, {...n, next:[]});
    }
    for (const e of graph.edges) {
      const n = nodes.get(e.from);
      if (!n || !nodes.has(e.to) || !e.label?.trim() || n.kind === 'urgent' || n.kind === 'end' ||
          n.next.some(a => a.label === e.label)) fail(e.from);
      n.next.push(e);
    }
    const seen = new Set(), visiting = new Set();
    function walk(id) {
      if (visiting.has(id) || !nodes.has(id)) fail(id);
      if (seen.has(id)) return;
      const n = nodes.get(id);
      if (n.kind === 'decision' && n.next.length < 2) fail('decision '+id);
      visiting.add(id);
      for (const e of n.next) walk(e.to);
      visiting.delete(id);
      seen.add(id);
    }
    walk(graph.root);
    if (nodes.size !== seen.size || [...chapters].some(id => nodes.get(id)?.chapter !== id)) fail('unreachable');
    return nodes;
  }
  // Compare to official price-list evidence without shipping a second drug register.
  // The whole combination, in any order. One part of it, or one more substance, is another medicine.
  const combinations = {
    C09DX04:['sacubitril','valsartan'], R03AK07:['budesonide','formoterol'], R03AL04:['indacaterol','glycopyrronium'],
    R03AL09:['beclometasone','formoterol','glycopyrronium'], J01EE01:['sulfamethoxazole','trimethoprim']
  };
  function whole(atc, substance) {
    const parts = normalize(substance).split(/[+;&/]/).map(s => s.trim()).filter(Boolean), names = combinations[atc];
    return names ? parts.length === names.length && names.every(n => parts.some(p => p.startsWith(n))) : parts.length === 1;
  }
  async function verifiedRow(data, atc, row, subtle = globalThis.crypto?.subtle) {
    // A few rows of the list have no PDID. They are found by their strength.
    const stamp = data.ks.index[atc]?.[row.pdid || row.strength];
    const insulin = {A10AB05:'insulin aspart',A10AE04:'insulin glargine',A10AE06:'insulin degludec'}[atc];
    if (insulin && normalize(row.activeSubstance)!==insulin) return null;
    if (!subtle || !stamp || row.atc !== atc || row.qualityStatus !== 'published' ||
        !row.tradeName || !row.form || !row.strength || !row.activeSubstance ||
        !whole(atc,row.activeSubstance.replace(/^(amlodipine besilate);\s*equivalent to amlodipine$/i,'$1')) || /withdrawn|revoked|suspend|anuluar|pezull/i.test(row.productStatus)) return null;
    const value = [atc,row.pdid,row.tradeName,row.strength,row.form].map(x =>
      normalize(x).replace(/[^a-z0-9.,]/g,'').replaceAll(',','.')).join('|');
    const digest = await subtle.digest('SHA-256', new TextEncoder().encode(value));
    const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2,'0')).join('');
    return stamp[1] === hex ? stamp[0] : null;
  }
  return {tokens, lines, same, approved, match, directory, term, groups, parts, say, reference, compile, verifiedRow};
});
