(() => {
  'use strict';

  /* ICD-10 — një shtresë e vetme mbi `/api/icd`.
     Faqja e vjetër ndante gjendjen mes dhjetë skedarëve runtime dhe
     nëntëmbëdhjetë fletëve stili. Këtu ka një gjendje, një kërkesë për hap, dhe
     të njëjtën guaskë si Barnat e Klasifikimi. */

  const API = '/api/icd';
  let Lexical = window.DRxIcdLexical;
  let workspaceReady = false;
  async function ensureLexical(){
    if(Lexical)return;
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const timer=setTimeout(()=>reject(new Error('Kërkimi nuk u ngarkua. Rifresko faqen.')),8000);
      script.src='/icd-search-lexical.js?v=icd-resilience-20261103';
      script.onload=()=>{clearTimeout(timer);resolve();};
      script.onerror=()=>{clearTimeout(timer);reject(new Error('Kërkimi nuk u ngarkua. Rifresko faqen.'));};
      document.head.appendChild(script);
    });
    Lexical=window.DRxIcdLexical;
    if(!Lexical)throw new Error('Kërkimi nuk u ngarkua. Rifresko faqen.');
  }
  const LEVELS = Object.freeze({ chapter:'Kapitull', block:'Bllok', category:'Kategori', subcategory:'Nënkategori' });
  const ICON = body => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const CHEVRON_RIGHT = ICON('<path d="M9.5 5.5 16 12l-6.5 6.5"/>');
  const INFO_GLYPH = ICON('<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/>');
  const SEARCH_GLYPH = ICON('<circle cx="11" cy="11" r="6.6"/><path d="m16 16 4.4 4.4"/>');
  const CLINICAL_GROUPS = Object.freeze([
    { id:'core', label:'Kryesore' },
    { id:'urgent', label:'Urgjencat QKMF' },
    { id:'all', label:'Të gjitha' },
    { id:'general', label:'Të përgjithshme' },
    { id:'cardio', label:'Kardio / DM' },
    { id:'resp', label:'Respiratore / ORL' },
    { id:'gastro', label:'Gastro' },
    { id:'neuro', label:'Neuro / MSK' },
    { id:'uro', label:'Uro / Nefro' },
    { id:'derm', label:'Dermatologji' },
    { id:'endo', label:'Endokrin / Hemato' },
    { id:'mental', label:'Shëndet mendor' },
    { id:'peds', label:'Pediatri' },
    { id:'gyn', label:'Gjinekologji' },
  ]);
  const CLINICAL_CORE_CODES = new Set(['I10','E11','J06','R05','R50','R51','R10.4','R42','N39.0','M54']);
  const CLINICAL_GROUP_BY_CODE = Object.freeze({
    R50:'general', R53:'general', R55:'general', R57:'general', 'T50.9':'general',
    I10:'cardio', E11:'cardio', 'R00.2':'cardio', R60:'cardio', I20:'cardio', I21:'cardio', I26:'cardio', I47:'cardio', I48:'cardio', I50:'cardio', J81:'cardio', 'R07.4':'cardio',
    J00:'resp', J06:'resp', R05:'resp', J02:'resp', J01:'resp', J20:'resp', J30:'resp', J45:'resp', J44:'resp', J46:'resp', H66:'resp', 'H92.0':'resp', H10:'resp', 'R06.0':'resp',
    'R19.7':'gastro', R11:'gastro', 'R10.4':'gastro', 'R10.0':'gastro', R12:'gastro', R14:'gastro', K21:'gastro', K29:'gastro', 'K59.0':'gastro', 'K92.2':'gastro', A09:'gastro',
    R51:'neuro', R42:'neuro', G43:'neuro', I63:'neuro', G45:'neuro', 'R56.8':'neuro', 'S06.0':'neuro', M54:'neuro', 'M54.5':'neuro', 'M54.2':'neuro', 'M54.3':'neuro', M47:'neuro', M51:'neuro', 'M25.5':'neuro', M19:'neuro', 'M79.1':'neuro',
    'N39.0':'uro', N23:'uro',
    L30:'derm', B35:'derm',
    D50:'endo', E03:'endo', 'E16.2':'endo', 'E10.1':'endo',
    F41:'mental', F32:'mental', 'G47.0':'mental',
    J18:'resp', J03:'resp', J10:'resp', J11:'resp', H60:'resp', 'H81.1':'neuro',
    J21:'peds', 'B08.4':'peds',
    K30:'gastro', K52:'gastro', K64:'gastro',
    N30:'uro', R31:'uro', N40:'uro',
    N76:'gyn',
    L50:'derm', L03:'derm', L02:'derm', L20:'derm',
    E78:'endo', E66:'endo', R73:'endo',
    I95:'cardio', I83:'cardio', 'I87.2':'cardio',
    M17:'neuro', M75:'neuro', M77:'neuro',
    B37:'derm', L70:'derm', L01:'derm', B00:'derm', B02:'derm',
    J32:'resp', J04:'resp', H00:'resp', H01:'resp', 'H61.2':'resp',
    K58:'gastro', K80:'gastro', 'K76.0':'gastro',
    N20:'uro', N45:'uro',
    N92:'gyn', 'N94.6':'gyn',
    D64:'endo', E05:'endo', E04:'endo',
    M10:'neuro', M06:'neuro', 'M79.7':'neuro',
    'R00.0':'cardio', 'R00.1':'cardio',
    'T78.2':'general',
    'R04.0':'resp',
  });

  const clean = value => String(value ?? '').trim();
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const formatNumber = value => Number(value || 0).toLocaleString('sq-XK');
  const levelLabel = level => LEVELS[clean(level)] || clean(level) || '—';

  const el = {};
  let terminologyAliases = [], terminologyCsrf = '', terminologyOwner = '';
  let terminologyLoadedAt = 0, terminologyEpoch = 0, terminologyLoading = null;
  let descriptionConversation = null;
  const state = {
    chapters: [],
    blocks: [],
    meta: null,
    chapter: '',
    filterChapter:'', filterBlock:'', filterLevel:'',
    path: [],          // nyjet e hapura nën kapitull
    rows: [],
    query: '',
    searching: false,
    suggestions: [],
    suggestionMeta: null,
    suggestionLoading: false,
    suggestionError: '',
    suggestionOpen: false,
    activeSuggestion: -1,
    keyboardCode: '',
    searchSeed: [],
    hotQuick: [],
    hotSymptoms: [],
    hotSearchReady: false,
    clinicalGuidance: null,
    clinicalGuidanceCode: '',
    clinicalGuidanceLoading: false,
    clinicalGuidanceError: '',
    clinicalIndex: [],
    clinicalIndexLoading: false,
    clinicalIndexError: '',
    clinicalGroup: 'core',
    requestId: 0,
    loading: false,
    reveal: false,     // sill panelin e nyjeve në pamje pasi të mbërrijnë fëmijët (vetëm në celular)
  };

  function loadProfileChrome() {
    if (window.MedIndexProfile) return Promise.resolve(window.MedIndexProfile);
    const existing = document.querySelector('script[data-drx-profile-runtime]');
    if (existing) {
      return new Promise(resolve => {
        if (window.MedIndexProfile) return resolve(window.MedIndexProfile);
        existing.addEventListener('load', () => resolve(window.MedIndexProfile || null), { once:true });
        setTimeout(() => resolve(window.MedIndexProfile || null), 1800);
      });
    }
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = '/medindex-brand-runtime.js?v=drx-brand-v8-profileguard1';
      script.defer = true;
      script.dataset.drxProfileRuntime = '1';
      script.addEventListener('load', () => resolve(window.MedIndexProfile || null), { once:true });
      script.addEventListener('error', () => resolve(null), { once:true });
      document.head.appendChild(script);
    });
  }

  async function syncProfileChrome(payload) {
    await loadProfileChrome();
    window.MedIndexProfile?.adoptAccount?.(payload);
    window.dispatchEvent(new CustomEvent('medindex:auth-ready', { detail:payload }));
  }

  function loadSharedSidebarTaxonomy() {
    if (document.querySelector('script[data-drx-sidebar-taxonomy]')) return;
    const script = document.createElement('script');
    script.src = '/sidebar-taxonomy-v3.js?v=sidebar-taxonomy-v4';
    script.defer = true;
    script.dataset.drxSidebarTaxonomy = '1';
    document.head.appendChild(script);
  }

  function bindElements() {
    [
      'appShell','sidebar','sidebarBackdrop','menuButton','sidebarClose','logoutButton','avatarInitials','sourceStatus','syncText',
      'metricNodes','metricChapters','metricCategories','metricCoverage','metricCoverageNote',
      'icdPath','icdPathItems','icdPathReset','icdSearch','icdSearchBox','icdSearchClear','icdSuggestions','icdStatusText',
      'icdChapterBrowser','chapterQuery','chapterEmpty','chapterTotal',
      'icdRetryButton','icdFilterChapter','icdFilterBlock','icdFilterLevel','icdFilterReset','chapterList','chapterCount','clinicalQuickHub','nodeHero','clinicalActionPanel','nodeList','nodeSectionTitle','nodeCount','icdWithin','icdLanguages','toast',
    ].forEach(id => { el[id] = document.getElementById(id); });
  }

  // --- rrjeti ---------------------------------------------------------------

  async function fetchJson(url, timeoutMs = 13000, externalSignal = null, cacheMode = 'no-store', headers = {}) {
    const controller = new AbortController();
    const abortFromExternal = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener('abort', abortFromExternal, { once:true });
    }
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
    try {
      const response = await fetch(url, {
        credentials:'same-origin', cache:cacheMode, signal:controller.signal,
        headers:{ Accept:'application/json', ...headers },
      });
      if (response.status === 401 || response.status === 403) { redirectToLogin(); throw new Error('Sesioni nuk është aktiv.'); }
      const payload = await response.json().catch(() => null);
      if (!response.ok || payload?.ok === false) throw new Error(payload?.error || payload?.detail || `Gabim ${response.status}`);
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Përgjigjja e shërbimit është e paplotë. Provo përsëri.');
      return { payload, response };
    } catch (error) {
      if (timedOut && !externalSignal?.aborted) throw new Error('Lidhja po vonon. Provo përsëri.');
      throw error;
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener?.('abort', abortFromExternal);
    }
  }

  function endpoint(view, values = {}) {
    const params = new URLSearchParams({ view, sv:'clinical-workspace-v25-resilient' });
    if (view === 'suggest' || view === 'seed' || view === 'hot' || view === 'guidance' || view === 'guidance-list') params.set('advanced', '1');
    if (view==='suggest') Object.assign(values,{chapter:state.filterChapter,block:state.filterBlock,levels:state.filterLevel});
    Object.entries(values).forEach(([key, value]) => { if (clean(value)) params.set(key, clean(value)); });
    return `${API}?${params}`;
  }

  function redirectToLogin() {
    const target = new URL('/landing.html', location.origin);
    target.searchParams.set('return', location.pathname + location.search + location.hash);
    location.replace(target.pathname + target.search);
  }

  async function ensureAuth() {
    const { payload } = await fetchJson('/api/auth', 18000, null, 'no-store', {'X-DRx-Workspace-Auth':'1'});
    if (!payload.authenticated) {
      redirectToLogin();
      throw new Error('Sesioni nuk është aktiv.');
    }
    const name = clean(payload.user?.fullName || payload.user?.name || payload.user?.email || 'DR');
    el.avatarInitials.textContent = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2)
      .map(part => part[0]?.toUpperCase()).join('') || 'DR';
    terminologyCsrf = clean(payload.csrfToken);
    const owner=clean(payload.authUser?.id||payload.user?.id||payload.user?.email);
    if(owner!==terminologyOwner){
      terminologyOwner=owner;terminologyEpoch++;terminologyAliases=[];terminologyLoadedAt=0;terminologyLoading=null;resetDescriptionConversation();
      suggestionCache.clear();
    }
    return payload;
  }

  // --- paraqitja ------------------------------------------------------------

  function nodeTitle(node) {
    return clean(node?.displayTitle) || clean(node?.albanianDraft) || clean(node?.englishTitle) || clean(node?.code) || '—';
  }

  /* Titujt e kapitujve vijnë si «Neoplazitë (C00-D48)». Intervali është e vetmja
     gjë që i dallon te lista e ngushtë; kur titulli pritej me elips, pikërisht ai
     humbte, dhe poshtë të tetë rreshtave rrinte e njëjta fjalë «Kapitull». */
  const CODE_RANGE = /\s*[(\[]\s*([A-Z]\d{2}(?:\.\d+)?\s*[–—-]\s*[A-Z]?\d{2}(?:\.\d+)?)\s*[)\]]\s*$/;

  function splitRange(node) {
    const title = nodeTitle(node);
    const match = title.match(CODE_RANGE);
    // The SQ chapter titles often omit the range present in the source title.
    if (!match) {
      const source = node?.level === 'chapter' && clean(node.englishTitle).match(CODE_RANGE);
      return { title, range:source ? source[1].replace(/\s+/g, '') : '' };
    }
    const stripped = title.slice(0, match.index).trim();
    return stripped ? { title:stripped, range:match[1].replace(/\s+/g, '') } : { title, range:'' };
  }

  function nodeSubtitle(node) {
    const shown = nodeTitle(node);
    const english = clean(node?.englishTitle);
    const latin = clean(node?.latinTitle);
    return [
      english && english !== shown ? `EN · ${english}` : '',
      latin && latin !== shown && latin !== english ? `LA · ${latin}` : '',
    ].filter(Boolean).join(' · ');
  }

  function renderMetrics() {
    const meta = state.meta || {};
    el.metricNodes.textContent = meta.total ? formatNumber(meta.total) : formatNumber(state.chapters.length + state.blocks.length);
    el.metricChapters.textContent = formatNumber(state.chapters.length);
    el.metricCategories.textContent = meta.categories ? formatNumber(meta.categories) : '—';
    const translated = Number(meta.translated || 0);
    const total = Number(meta.total || 0);
    if (total > 0) {
      el.metricCoverage.textContent = `${Math.round((translated / total) * 100)}%`;
      el.metricCoverageNote.textContent = `${formatNumber(translated)} nyje në shqip`;
    } else {
      el.metricCoverage.textContent = '—';
      el.metricCoverageNote.textContent = 'Mbulimi i përkthimit';
    }
  }

  function chapterIllustration(code) {
    return `<span class="icd-art" data-art="${escapeHtml(code)}" aria-hidden="true"></span>`;
  }

  function renderChapters() {
    renderFilterOptions();
    el.chapterCount.textContent = formatNumber(state.chapters.length);
    if (el.chapterTotal) el.chapterTotal.textContent = el.chapterCount.textContent;
    if (!state.chapters.length) {
      el.chapterList.innerHTML = '<div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div>';
      return;
    }
    el.chapterList.innerHTML = state.chapters.map(node => {
      const code = clean(node.code);
      const active = code === state.chapter;
      const { title, range } = splitRange(node);
      return `<button class="chapter-row ${active ? 'is-active' : ''}" type="button" role="option" aria-selected="${active}" data-chapter="${escapeHtml(code)}">
        ${chapterIllustration(code)}
        <span class="chapter-copy"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(code)}${range ? ' · '+escapeHtml(range) : ''}</small></span>
      </button>`;
    }).join('');
    if (el.chapterQuery?.value) filterChapters();
  }

  // Limit this filter to the already loaded directory. Matching a range
  // locates the chapter only and never selects or validates a diagnosis.
  function filterChapters() {
    const query = searchNormalize(el.chapterQuery.value);
    const words = query.split(' ');
    const roman = /^[ivx]+$/.test(query);
    const code = query.match(/^([a-z]\d{2})(?: ?\d{1,2})?$/)?.[1].toUpperCase();
    let count = 0;
    const rows = el.chapterList.children;
    state.chapters.forEach((node, index) => {
      const { title, range } = splitRange(node);
      const [start, end] = range.split(/[–—-]/);
      const label = searchNormalize([title, range, node.englishTitle, node.latinTitle].join(' '));
      const inRange = code && start && end && code >= start && code <= end;
      const matches = roman ? node.code === query.toUpperCase()
        : inRange || words.every(word => label.includes(word));
      rows[index].hidden = !matches;
      if (matches) count++;
    });
    el.chapterEmpty.hidden = !state.chapters.length || count > 0;
    el.chapterList.scrollTop = 0;
  }

  function bindChapterBrowser(compact) {
    const browser = el.icdChapterBrowser;
    if (!browser || !el.chapterQuery) return;
    const summary = browser.querySelector('summary');
    el.chapterQuery.addEventListener('input', filterChapters);
    const resetQuery = () => {
      if (!el.chapterQuery.value) return;
      el.chapterQuery.value = '';
      filterChapters();
    };
    compact.addEventListener('change', resetQuery);
    browser.addEventListener('toggle', () => {
      if (!browser.open) { resetQuery(); return; }
      if (!compact.matches) return;
      const list = el.chapterList;
      const selected = list.querySelector('[aria-selected=true]');
      if (selected) {
        const offset = selected.getBoundingClientRect().top - list.getBoundingClientRect().top;
        list.scrollTop += offset - Math.max(0, (list.clientHeight - selected.offsetHeight) / 2);
      }
      // Keep the toggle reachable, including on short landscape screens.
      if (browser.getBoundingClientRect().bottom > window.innerHeight - 76) {
        summary.scrollIntoView({block:'start', behavior:'instant'});
      }
    });
    browser.addEventListener('keydown', event => {
      if (!browser.open) return;
      if (event.key === 'Escape' && compact.matches) {
        event.preventDefault();
        browser.open = false;
        summary.focus({preventScroll:true});
        return;
      }
      if (!['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
      if (event.target === el.chapterQuery && event.key !== 'ArrowDown') return;
      const rows = Array.from(el.chapterList.querySelectorAll('[data-chapter]:not([hidden])'));
      if (!rows.length) return;
      event.preventDefault();
      const index = rows.indexOf(event.target);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1
        : index + (event.key === 'ArrowUp' ? -1 : 1);
      rows[Math.max(0, Math.min(next, rows.length - 1))].focus();
    });
  }

  function renderFilterOptions() {
    if(!el.icdFilterChapter)return;
    el.icdFilterChapter.innerHTML='<option value="">Të gjithë kapitujt</option>'+state.chapters.map(item=>`<option value="${escapeHtml(item.code)}">${escapeHtml(item.code+' · '+splitRange(item).title)}</option>`).join('');
    el.icdFilterChapter.value=state.filterChapter;
    const blocks=state.blocks.filter(item=>!state.filterChapter || clean(item.chapter)===state.filterChapter);
    el.icdFilterBlock.innerHTML='<option value="">Të gjithë blloqet</option>'+blocks.map(item=>`<option value="${escapeHtml(item.code)}">${escapeHtml(item.code+' · '+nodeTitle(item))}</option>`).join('');
    el.icdFilterBlock.value=state.filterBlock;
  }

  function currentNode() {
    return state.path.length ? state.path[state.path.length - 1] : (state.chapters.find(c => clean(c.code) === state.chapter) || null);
  }

  function withRememberedLatin(node) {
    if(!node||node.latinTitle)return node;
    const term=terminologyAliases.find(row=>row.kind==='latin'&&row.code===node.code&&row.verification==='verified');
    return term?{...node,latinTitle:term.expression,latinVerification:'reviewed-memory'}:node;
  }

  function renderHero() {
    const node = withRememberedLatin(currentNode());
    if (!node) { el.nodeHero.hidden = true; return; }
    el.nodeHero.hidden = false;
    const code = clean(node.code);
    const { title, range } = splitRange(node);
    const chapter = node.level === 'chapter';
    const detail = ['category','subcategory'].includes(node.level);
    const subtitle = chapter ? '' : nodeSubtitle(node);
    el.nodeHero.innerHTML = `
      ${detail?'<button type="button" class="icd-back-to-search" id="icdBackToSearch">Kërko diagnozë tjetër</button>':''}
      ${chapter ? chapterIllustration(code) : `<span class="hero-code">${escapeHtml(code)}</span>`}
      <span class="hero-copy">
        <span class="hero-kicker">${escapeHtml(levelLabel(node.level))}${chapter?' '+escapeHtml(code):''}${range ? ` · <b>${escapeHtml(range)}</b>` : ''}</span>
        <h2>${escapeHtml(title)}</h2>
        ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
      </span>
      <span class="hero-actions">
        ${detail ? '<button class="button button-secondary" type="button" id="icdCopyDiagnosis">Kopjo diagnozën</button>' : ''}
        ${detail ? '<button class="button button-secondary" type="button" id="icdUseInPrescription">Vendos në recetë</button>' : ''}
        ${detail && !state.loading && state.rows.length ? `<button type="button" class="button button-secondary" data-show-children>${state.rows.length} nënkode ↓</button>` : ''}
        <a class="button button-secondary" href="/index.html?q=${encodeURIComponent(code)}">Kërko në barna</a>
      </span>`;
    const memoryCode=document.getElementById('icdMemoryCode');
    if(memoryCode&&['category','subcategory'].includes(node.level))memoryCode.value=code;
  }

  function clinicalGroupForCode(code) {
    return CLINICAL_GROUP_BY_CODE[clean(code).toUpperCase()] || 'general';
  }

  function renderClinicalQuickHub() {
    if (!el.clinicalQuickHub) return;
    const activeCode = clean(state.clinicalGuidanceCode).toUpperCase();
    const selectedGroup = clean(state.clinicalGroup) || 'core';
    const groupsHtml = CLINICAL_GROUPS.map(group =>
      '<button type="button" class="clinical-filter-chip' + (selectedGroup === group.id ? ' is-active' : '') + '" data-clinical-group="' + escapeHtml(group.id) + '" aria-pressed="' + (selectedGroup === group.id ? 'true' : 'false') + '">' + escapeHtml(group.label) + '</button>'
    ).join('');

    if (state.clinicalIndexLoading && !state.clinicalIndex.length) {
      el.clinicalQuickHub.innerHTML = '<div class="clinical-hub-head"><div><span class="clinical-hub-kicker">QKMF · ICD praktik</span><h3>Diagnozat klinike të shpeshta</h3><p>Zgjidh diagnozën dhe hap dokumentimin klinik pa përdorur search bar-in.</p></div></div><div class="clinical-hub-loading"><span></span><span></span><span></span><span></span></div>';
      return;
    }

    if (state.clinicalIndexError && !state.clinicalIndex.length) {
      el.clinicalQuickHub.innerHTML = '<div class="clinical-hub-head"><div><span class="clinical-hub-kicker">QKMF · ICD praktik</span><h3>Diagnozat klinike të shpeshta</h3><p class="clinical-hub-error">Lista klinike nuk u ngarkua. Hierarkia ICD mbetet e përdorshme.</p></div></div>';
      return;
    }

    const visible = state.clinicalIndex.filter(item => {
      const code = clean(item.code).toUpperCase();
      if (selectedGroup === 'all') return true;
      if (selectedGroup === 'core') return CLINICAL_CORE_CODES.has(code);
      if (selectedGroup === 'urgent') return Boolean(item.urgent);
      return clinicalGroupForCode(code) === selectedGroup;
    });
    const cardsHtml = visible.map(item => {
      const code = clean(item.code).toUpperCase();
      const isActive = activeCode === code;
      const isUrgent = Boolean(item.urgent);
      const specialist = clean(item.specialist) || 'Sipas tablosë klinike';
      const meta = isUrgent ? 'URGJENCË · ' + specialist : specialist;
      return '<button type="button" class="clinical-quick-card' + (isActive ? ' is-active' : '') + (isUrgent ? ' is-urgent' : '') + '" data-clinical-quick-code="' + escapeHtml(code) + '" aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
        '<span class="clinical-quick-code">' + escapeHtml(code) + '</span>' +
        '<span class="clinical-quick-copy"><strong>' + escapeHtml(clean(item.title_sq)) + '</strong><small>' + escapeHtml(meta) + '</small></span>' +
        '<span class="clinical-quick-arrow" aria-hidden="true">›</span></button>';
    }).join('');

    el.clinicalQuickHub.innerHTML = '<div class="clinical-hub-head"><div><span class="clinical-hub-kicker">QKMF · ICD praktik</span><h3>Diagnozat klinike të shpeshta</h3><p>Kliko diagnozën → hap hapat praktikë, terapinë, red flags, ekzaminimet dhe referimin në një panel.</p></div><span class="clinical-hub-count">' + formatNumber(state.clinicalIndex.length) + ' diagnoza</span></div>' +
      '<div class="clinical-filter-rail" role="group" aria-label="Filtro diagnozat klinike">' + groupsHtml + '</div>' +
      '<div class="clinical-quick-grid">' + (cardsHtml || '<div class="clinical-hub-empty">Nuk ka diagnoza në këtë grup.</div>') + '</div>';
  }

  async function loadClinicalIndex() {
    if (state.clinicalIndexLoading || state.clinicalIndex.length) return;
    state.clinicalIndexLoading = true;
    state.clinicalIndexError = '';
    renderClinicalQuickHub();
    try {
      const { payload } = await fetchJson(endpoint('guidance-list'), 5000, null, 'default');
      const data = payload.data || {};
      state.clinicalIndex = Array.isArray(data.items) ? data.items : [];
    } catch (error) {
      state.clinicalIndexError = clean(error?.message) || 'Lista klinike nuk u ngarkua.';
    } finally {
      state.clinicalIndexLoading = false;
      renderClinicalQuickHub();
    }
  }
  function listHtml(items) {
    return (Array.isArray(items) ? items : []).filter(Boolean)
      .map(item => `<li>${escapeHtml(item)}</li>`).join('');
  }

  function clinicalCopyText(kind, guidance) {
    if (!guidance) return '';
    if (kind === 'diagnosis') return `Diagnoza e punës: ${clean(guidance.working_diagnosis)}`;
    if (kind === 'anamnesis') return `Anamneza: ${(guidance.anamnesis || []).join('; ')}`;
    if (kind === 'exams') return `Ekzaminimet: ${(guidance.exams || []).join('; ')}`;
    if (kind === 'management') return `Menaxhimi: ${clean(guidance.management)}`;
    if (kind === 'medications') {
      const meds = guidance.medications || {};
      return [
        'Barnat / terapia:',
        ...(meds.first_line || []).map(item => `Linja e parë: ${item}`),
        ...(meds.alternatives || []).map(item => `Alternativë: ${item}`),
        ...(meds.avoid || []).map(item => `Shmang: ${item}`),
        clean(meds.note) ? `Shënim: ${clean(meds.note)}` : '',
        clean(meds.evidence) ? `Referencë: ${clean(meds.evidence)}` : '',
      ].filter(Boolean).join('\n');
    }
    if (kind === 'practical') {
      const practical = guidance.practical || {};
      return [
        'Si vepron praktikisht:',
        ...(practical.steps || []),
        clean(practical.reassess) ? `Rivlerëso: ${clean(practical.reassess)}` : '',
      ].filter(Boolean).join('\n');
    }
    if (kind === 'referral') {
      return [
        `Diagnoza e punës: ${clean(guidance.working_diagnosis)}`,
        `Referim te: ${clean(guidance.referral?.specialist)}`,
        `Qëllimi: ${clean(guidance.referral?.goal)}`,
        `Shënim: ${clean(guidance.referral?.note)}`,
      ].filter(Boolean).join('\n');
    }
    if (kind === 'summary') return `Summary: ${clean(guidance.summary)}`;
    return [
      `Diagnoza e punës: ${clean(guidance.working_diagnosis)}`,
      `Referim te: ${clean(guidance.referral?.specialist)}`,
      `Qëllimi i referimit: ${clean(guidance.referral?.goal)}`,
      `Çka të shënohet: ${clean(guidance.referral?.note)}`,
      `Anamneza: ${(guidance.anamnesis || []).join('; ')}`,
      `Ekzaminimet: ${(guidance.exams || []).join('; ')}`,
      `Menaxhimi: ${clean(guidance.management)}`,
      clinicalCopyText('practical', guidance),
      clinicalCopyText('medications', guidance),
      `Summary: ${clean(guidance.summary)}`,
    ].filter(Boolean).join('\n');
  }

  function renderClinicalAction() {
    if (!el.clinicalActionPanel) return;
    const current = currentNode();
    const currentCode = clean(current?.code);

    const requestedCode = clean(state.clinicalGuidanceCode);
    if (!requestedCode && !currentCode) {
      el.clinicalActionPanel.hidden = true;
      el.clinicalActionPanel.classList.remove('is-urgent');
      el.clinicalActionPanel.innerHTML = '';
      return;
    }
    if (!requestedCode && currentCode) {
      el.clinicalActionPanel.hidden = true;
      el.clinicalActionPanel.innerHTML = '';
      return;
    }

    el.clinicalActionPanel.hidden = false;

    if (state.clinicalGuidanceLoading) {
      el.clinicalActionPanel.innerHTML = `
        <div class="clinical-action-loading">
          <span class="clinical-action-spinner" aria-hidden="true"></span>
          <span><strong>Po përgatis panelin klinik…</strong><small>Anamnezë, ekzaminime, referim dhe menaxhim i shkurtër.</small></span>
        </div>`;
      return;
    }

    fillClinicalPanel(el.clinicalActionPanel, state.clinicalGuidance);
  }

  function fillClinicalPanel(panel, payload) {
    const guidance = payload?.guidance;
    if (!payload?.available || !guidance) {
      panel.hidden = true;
      panel.classList.remove('is-urgent');
      panel.innerHTML = '';
      return;
    }

    panel.classList.toggle('is-urgent', Boolean(guidance.urgent));

    const inherited = payload.inherited && payload.inheritedFrom
      ? `<span class="clinical-action-inherited">Udhëzim nga ${escapeHtml(payload.inheritedFrom)}</span>`
      : '';
    const actionKicker = guidance.urgent ? 'URGJENCË QKMF · Stabilizim + transfer' : 'Udhëzim klinik · QKMF';
    const practical = guidance.practical || null;
    const practicalCard = practical && Array.isArray(practical.steps) && practical.steps.length ? `
        <article class="clinical-action-card is-practical" id="clinicalPractical">
          <div class="clinical-card-head">
            <span class="clinical-card-icon">1→</span>
            <div><span class="clinical-card-label">Si vepron praktikisht</span><strong>Hapat në rend</strong></div>
          </div>
          <ol class="clinical-practical-steps">${practical.steps.map(step => '<li>' + escapeHtml(clean(step).replace(/^\d+\.\s*/, '')) + '</li>').join('')}</ol>
          ${clean(practical.reassess) ? `<div class="clinical-reassess"><span>Rivlerëso</span><p>${escapeHtml(clean(practical.reassess))}</p></div>` : ''}
          <button class="clinical-copy-button" type="button" data-clinical-copy="practical">Kopjo hapat</button>
        </article>
      ` : '';

    const meds = guidance.medications || null;
    const medicationCard = meds && (
      (Array.isArray(meds.first_line) && meds.first_line.length) ||
      (Array.isArray(meds.alternatives) && meds.alternatives.length) ||
      (Array.isArray(meds.avoid) && meds.avoid.length)
    ) ? `
        <article class="clinical-action-card is-medications" id="clinicalMedications">
          <div class="clinical-card-head">
            <span class="clinical-card-icon">Rx</span>
            <div><span class="clinical-card-label">Barnat / terapia</span><strong>Çka përdoret konkretisht</strong></div>
          </div>
          ${Array.isArray(meds.first_line) && meds.first_line.length ? `<div class="clinical-medication-block"><span>Linja e parë</span><ul>${listHtml(meds.first_line)}</ul></div>` : ''}
          ${Array.isArray(meds.alternatives) && meds.alternatives.length ? `<div class="clinical-medication-block"><span>Alternativa</span><ul>${listHtml(meds.alternatives)}</ul></div>` : ''}
          ${Array.isArray(meds.avoid) && meds.avoid.length ? `<div class="clinical-medication-block is-avoid"><span>Mos përdor / kujdes</span><ul>${listHtml(meds.avoid)}</ul></div>` : ''}
          ${clean(meds.note) ? `<p class="clinical-medication-note">${escapeHtml(clean(meds.note))}</p>` : ''}
          ${clean(meds.evidence) ? `<small class="clinical-medication-evidence">Burim: ${escapeHtml(clean(meds.evidence))}</small>` : ''}
          <button class="clinical-copy-button" type="button" data-clinical-copy="medications">Kopjo terapinë</button>
        </article>
      ` : '';

    const redFlagCount = Array.isArray(guidance.red_flags) ? guidance.red_flags.filter(Boolean).length : 0;
    const actionNav = [
      practicalCard ? '<a href="#clinicalPractical">Hapat</a>' : '',
      medicationCard ? '<a href="#clinicalMedications">Rx / terapia</a>' : '',
      '<a href="#clinicalManagement">Menaxhimi</a>',
      '<a href="#clinicalHistory">Anamneza</a>',
      '<a href="#clinicalExams">Ekzaminimet</a>',
      '<a href="#clinicalReferral">Referimi</a>',
    ].filter(Boolean).join('');
    const actionStats = [
      practicalCard ? '<span class="is-practical">4 hapa</span>' : '',
      medicationCard ? '<span class="is-rx">Rx</span>' : '',
      redFlagCount ? '<span class="is-danger">' + redFlagCount + ' alarm</span>' : '',
    ].filter(Boolean).join('');

    const redFlags = redFlagCount
      ? `<div class="clinical-red-flags" id="clinicalRedFlags">
          <div class="clinical-card-icon is-danger">!</div>
          <div><span class="clinical-card-label">Shenja alarmi</span><ul>${listHtml(guidance.red_flags)}</ul></div>
        </div>`
      : '';

    panel.innerHTML = `
      <div class="clinical-action-head">
        <div>
          <span class="clinical-action-kicker">${escapeHtml(actionKicker)}</span>
          <h3>${escapeHtml(clean(guidance.title_sq) || 'Orientim praktik klinik')}</h3>
          <p>${escapeHtml(payload.disclaimer || '')}</p>
        </div>
        <div class="clinical-action-head-meta">
          ${inherited}
          <span class="clinical-action-code">${escapeHtml(clean(guidance.code))}</span>
          <button class="clinical-head-button" type="button" data-clinical-copy="all">Kopjo komplet</button>
          <button class="clinical-head-button is-muted" type="button" data-clinical-clear>Mbyll udhëzimin</button>
        </div>
      </div>

      <div class="clinical-working-diagnosis">
        <span class="clinical-working-label">Diagnoza e punës</span>
        <strong>${escapeHtml(clean(guidance.working_diagnosis))}</strong>
      </div>

      <div class="clinical-action-commandbar">
        <nav class="clinical-action-nav" aria-label="Kalo te seksioni">${actionNav}</nav>
        <div class="clinical-action-stats" aria-label="Përmbledhje e panelit">${actionStats}</div>
      </div>

      ${redFlags}

      <div class="clinical-action-grid">
        ${practicalCard}
        ${medicationCard}

        <article class="clinical-action-card is-management" id="clinicalManagement">
          <div class="clinical-card-head">
            <span class="clinical-card-icon">M</span>
            <div><span class="clinical-card-label">Menaxhimi</span><strong>Plan i shkurtër</strong></div>
          </div>
          <p>${escapeHtml(clean(guidance.management))}</p>
        </article>

        <article class="clinical-action-card" id="clinicalHistory">
          <div class="clinical-card-head">
            <span class="clinical-card-icon">A</span>
            <div><span class="clinical-card-label">Anamneza</span><strong>Pikat kryesore</strong></div>
          </div>
          <ul>${listHtml(guidance.anamnesis)}</ul>
        </article>

        <article class="clinical-action-card" id="clinicalExams">
          <div class="clinical-card-head">
            <span class="clinical-card-icon">E</span>
            <div><span class="clinical-card-label">Ekzaminimet</span><strong>Kryesoret</strong></div>
          </div>
          <ul>${listHtml(guidance.exams)}</ul>
        </article>

        <article class="clinical-action-card is-referral" id="clinicalReferral">
          <div class="clinical-card-head">
            <span class="clinical-card-icon">↗</span>
            <div><span class="clinical-card-label">Referimi</span><strong>${escapeHtml(clean(guidance.referral?.specialist) || 'Sipas tablosë klinike')}</strong></div>
          </div>
          <div class="clinical-referral-purpose">
            <span>Qëllimi i referimit</span>
            <p>${escapeHtml(clean(guidance.referral?.goal))}</p>
          </div>
          <div class="clinical-referral-note">
            <span>Çka të shënohet shkurt</span>
            <p>${escapeHtml(clean(guidance.referral?.note))}</p>
          </div>
          <button class="clinical-copy-button" type="button" data-clinical-copy="referral">Kopjo referimin</button>
        </article>

        <article class="clinical-action-card is-summary">
          <div class="clinical-card-head">
            <span class="clinical-card-icon">Σ</span>
            <div><span class="clinical-card-label">Përmbledhja</span><strong>Në një paragraf</strong></div>
          </div>
          <p>${escapeHtml(clean(guidance.summary))}</p>
          <button class="clinical-copy-button" type="button" data-clinical-copy="summary">Kopjo summary</button>
        </article>
      </div>
    `;
  }

  const guidanceCache = new Map();

  async function loadClinicalGuidance(code) {
    const key = clean(code).toUpperCase();
    if (!key || key.length < 3) {
      state.clinicalGuidance = null;
      state.clinicalGuidanceCode = '';
      state.clinicalGuidanceLoading = false;
      state.clinicalGuidanceError = '';
      renderClinicalAction();
      return;
    }

    if (guidanceCache.has(key)) {
      state.clinicalGuidance = guidanceCache.get(key);
      state.clinicalGuidanceCode = key;
      state.clinicalGuidanceLoading = false;
      state.clinicalGuidanceError = '';
      renderClinicalAction();
      renderClinicalQuickHub();
      return;
    }

    state.clinicalGuidanceCode = key;
    state.clinicalGuidanceLoading = true;
    state.clinicalGuidanceError = '';
    renderClinicalAction();
    renderClinicalQuickHub();

    try {
      const { payload } = await fetchJson(endpoint('guidance', { code:key }), 5000, null, 'default');
      if (state.clinicalGuidanceCode !== key) return;
      const data = payload.data || {};
      guidanceCache.set(key, data);
      state.clinicalGuidance = data;
    } catch (error) {
      if (state.clinicalGuidanceCode !== key) return;
      state.clinicalGuidance = null;
      state.clinicalGuidanceError = clean(error?.message) || 'Paneli klinik nuk u ngarkua.';
    } finally {
      if (state.clinicalGuidanceCode === key) {
        state.clinicalGuidanceLoading = false;
        renderClinicalAction();
        renderClinicalQuickHub();
      }
    }
  }

  function clearClinicalGuidance() {
    state.clinicalGuidance = null;
    state.clinicalGuidanceCode = '';
    state.clinicalGuidanceLoading = false;
    state.clinicalGuidanceError = '';
    renderClinicalAction();
    renderClinicalQuickHub();
  }

  function renderPath() {
    const trail = [];
    const chapter = state.chapters.find(c => clean(c.code) === state.chapter);
    if (chapter) trail.push(chapter);
    trail.push(...state.path);
    el.icdPath.hidden = trail.length < 2;
    el.icdPathItems.innerHTML = trail.map((node, index) => {
      const current = index === trail.length - 1;
      const sep = index ? `<span class="icd-path-sep" aria-hidden="true">${CHEVRON_RIGHT}</span>` : '';
      return `${sep}<button class="icd-path-node ${current ? 'is-current' : ''}" type="button" data-path-index="${index}" aria-label="${escapeHtml(node.code+' · '+nodeTitle(node))}" title="${escapeHtml(nodeTitle(node))}"><strong>${escapeHtml(clean(node.code))}</strong><span>${escapeHtml(nodeTitle(node))}</span></button>`;
    }).join('');
  }

  // Every action uses the selected row, even with several diagnoses expanded.
  function renderCodeDetail(details, selected) {
    const node = withRememberedLatin(selected);
    const code = clean(node.code);
    const subtitle = nodeSubtitle(node);
    const guideId = details.id + '-guide';
    details.innerHTML = `
      ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
      <div class="icd-code-actions">
        <button type="button" data-copy-code>Kopjo</button>
        <button type="button" data-prescribe-code>Në recetë</button>
        <a href="/index.html?q=${encodeURIComponent(code)}">Barnat</a>
        <button type="button" data-inline-guide aria-controls="${guideId}" aria-expanded="false">Udhëzimi</button>
      </div>
      <section class="clinical-action-panel" id="${guideId}" aria-live="polite" hidden></section>`;
    details.querySelector('[data-copy-code]').addEventListener('click', () => void copyDiagnosis(node));
    details.querySelector('[data-prescribe-code]').addEventListener('click', () => useInPrescription(node));
    const guide = details.querySelector('[data-inline-guide]');
    const panel = details.querySelector('.clinical-action-panel');
    guide.addEventListener('click', async () => {
      if (!toggleDisclosure(guide, panel) || panel.childElementCount) return;
      panel.innerHTML = '<div class="icd-branch-message">Po ngarkohet udhëzimi…</div>';
      try {
        const data = guidanceCache.get(code) ||
          (await fetchJson(endpoint('guidance', {code}), 5000, null, 'default')).payload.data;
        if (!panel.isConnected) return;
        if (!data?.available || !data.guidance) {
          panel.innerHTML = '<div class="icd-branch-message">Nuk ka udhëzim për këtë kod.</div>';
          return;
        }
        guidanceCache.set(code, data);
        fillClinicalPanel(panel, data);
        // The original guidance and several inline entries may coexist.
        for (const section of panel.querySelectorAll('[id]')) section.id = guideId + '-' + section.id;
        for (const link of panel.querySelectorAll('.clinical-action-nav a')) link.setAttribute('href', '#' + guideId + '-' + link.hash.slice(1));
        panel.addEventListener('click', event => handleClinicalClick(event, data.guidance, () => {
          toggleDisclosure(guide, panel);
          guide.focus({preventScroll:true});
        }));
      } catch {
        panel.innerHTML = '<div class="icd-branch-message">Udhëzimi nuk u ngarkua. <button type="button">Provo përsëri</button></div>';
        panel.querySelector('button').addEventListener('click', () => {
          panel.replaceChildren();
          panel.hidden = true;
          guide.focus({preventScroll:true});
          guide.click();
        });
      }
    });
  }

  // The list owns its disclosures. Searching or opening a chapter is a separate
  // navigation action. Toggling a branch never replaces the parent or its siblings.
  let renderedRows = null;
  let nextBranchId = 0;

  function toggleDisclosure(button, panel) {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    return !panel.hidden;
  }

  async function expandBranch(button, panel, node) {
    if (!toggleDisclosure(button, panel) || panel.childElementCount) return;
    const code = clean(node.code);
    panel.innerHTML = '<div class="icd-branch-message" role="status">Po ngarkohen nënkodet…</div>';
    panel.setAttribute('aria-busy','true');
    try {
      const children = await fetchChildrenRows(code);
      if (!panel.isConnected) return;
      if (!children.length) {
        childrenCache.delete(code);
        throw new Error('Empty branch');
      }
      panel.replaceChildren(buildCodeList(children));
    } catch {
      if (!panel.isConnected) return;
      panel.innerHTML = '<div class="icd-branch-message" role="status">Nënkodet nuk u ngarkuan. <button type="button">Provo përsëri</button></div>';
      panel.querySelector('button').addEventListener('click', () => {
        button.focus({preventScroll:true});
        panel.replaceChildren();
        panel.hidden = true;
        void expandBranch(button, panel, node);
      });
    } finally {
      panel.removeAttribute('aria-busy');
    }
  }

  function buildCodeList(rows) {
    const list = document.createElement('ol');
    list.className = 'icd-branches';
    list.setAttribute('role','list');
    for (const node of rows) {
      const item = document.createElement('li');
      const code = clean(node.code);
      const count = Number(node.childCount || 0);
      const level = node.level === 'block' ? 'block' : node.level === 'category' ? 'category' : 'subcode';
      const id = 'icd-branch-' + (++nextBranchId);
      const subtitle = nodeSubtitle(node);
      const detail = level !== 'block';
      const info = detail && count > 0;
      const unit = level === 'block' ? 'kategori' : count === 1 ? 'nënkod' : 'nënkode';
      item.className = 'icd-branch is-' + level;
      item.innerHTML = `
        <div class="icd-branch-line">
          <button class="node-row" type="button" data-code="${escapeHtml(code)}" aria-expanded="false" aria-controls="${id}">
            <span class="node-code">${escapeHtml(code)}</span>
            <span class="node-copy"><strong>${escapeHtml(nodeTitle(node))}</strong>${subtitle ? `<small ${el.icdLanguages.getAttribute('aria-pressed') === 'true' ? '' : 'hidden'}>${escapeHtml(subtitle)}</small>` : ''}</span>
            <span class="node-meta">
              ${count ? `<span class="node-level" aria-label="${count} ${unit}">${formatNumber(count)}<span class="icd-count-label"> ${unit}</span></span>` : ''}
              <span class="node-open" aria-hidden="true">${count ? CHEVRON_RIGHT : INFO_GLYPH}</span>
            </span>
          </button>
          ${info ? `<button type="button" class="icd-branch-info" title="Detajet e ${escapeHtml(code)}" aria-label="Detajet e ${escapeHtml(code)}" aria-expanded="false" aria-controls="${id}-info">${INFO_GLYPH}</button>` : ''}
        </div>
        ${info ? `<div id="${id}-info" class="icd-code-detail" hidden></div>` : ''}
        <div id="${id}" class="${count ? 'icd-children' : 'icd-code-detail'}" hidden></div>`;
      const row = item.querySelector('.node-row');
      const panel = item.lastElementChild;
      if (count) {
        row.addEventListener('click', () => void expandBranch(row, panel, node));
      }
      if (detail) {
        const trigger = info ? item.querySelector('.icd-branch-info') : row;
        const details = item.querySelector('.icd-code-detail');
        trigger.addEventListener('click', () => {
          if (toggleDisclosure(trigger, details) && !details.childElementCount) renderCodeDetail(details, node);
        });
      }
      list.append(item);
    }
    return list;
  }

  function renderRows() {
    const parent = clean(currentNode()?.code);
    if (el.icdWithin.dataset.parent !== parent) {
      el.icdWithin.value = '';
      el.icdWithin.dataset.parent = parent;
      renderedRows = null;
    }
    const hasRows = !state.loading && state.rows.length > 0;
    el.icdWithin.parentElement.hidden = !hasRows || state.rows.length < 5;
    el.icdLanguages.hidden = !hasRows;
    el.nodeCount.closest('.node-section-head').hidden = !state.loading && !hasRows;
    el.nodeList.hidden = !state.loading && !hasRows;
    if (!hasRows) {
      renderedRows = null;
      el.nodeCount.textContent = state.loading ? '…' : '0';
      el.nodeList.innerHTML = state.loading ? '<div class="skeleton-row"></div>'.repeat(4) : '';
      return;
    }
    if (renderedRows !== state.rows) {
      renderedRows = state.rows;
      el.nodeList.innerHTML = '<div class="icd-empty" hidden>Asnjë përputhje në këtë listë. <button type="button" data-clear-list>Shfaq të gjitha</button></div>';
      el.nodeList.prepend(buildCodeList(state.rows));
    }
    const query = el.icdWithin.parentElement.hidden ? '' : catalogQuery(el.icdWithin.value);
    const tokens = searchNormalize(query).split(' ').filter(Boolean);
    const languages = el.icdLanguages.getAttribute('aria-pressed') === 'true';
    // Filter only the current level. Descendants retain their expansion state
    // while hidden, so clearing the filter restores the exact visible branches.
    const items = el.nodeList.firstElementChild.children;
    let visible = 0;
    state.rows.forEach((node, index) => {
      const item = items[index];
      const text = suggestionHaystack(node);
      item.hidden = !tokens.every(token => text.includes(token));
      if (item.hidden) return;
      visible++;
      const line = item.firstElementChild;
      line.querySelector('.node-code').innerHTML = highlightSearchText(node.code, query);
      line.querySelector('.node-copy strong').innerHTML = highlightSearchText(nodeTitle(node), query);
      const subtitle = line.querySelector('small');
      if (subtitle) {
        const primary = searchNormalize(node.code + ' ' + nodeTitle(node));
        subtitle.hidden = !languages && tokens.every(token => primary.includes(token));
        subtitle.innerHTML = highlightSearchText(nodeSubtitle(node), query);
      }
    });
    el.nodeCount.textContent = tokens.length ? `${visible} / ${items.length}` : formatNumber(visible);
    el.nodeList.lastElementChild.hidden = Boolean(visible);
  }

  function renderSection() {
    const node = currentNode();
    if (!node) {
      el.nodeSectionTitle.textContent = 'Zgjidh një kapitull';
      return;
    }
    /* Koka e listës thoshte fjalë për fjalë titullin e hero-s dy dhjetëra pikselë
       më lart. Tani thotë çfarë përmban lista, jo se ku ndodhemi. */
    el.nodeSectionTitle.textContent = childLevelLabel() || nodeTitle(node);
  }

  const LEVEL_PLURALS = Object.freeze({ chapter:'Kapitujt', block:'Blloqet', category:'Kategoritë', subcategory:'Nënkategoritë' });

  function childLevelLabel() {
    if (state.loading || !state.rows.length) return '';
    const levels = [...new Set(state.rows.map(row => clean(row.level)).filter(Boolean))];
    if (levels.length !== 1) return 'Nënndarjet';
    return LEVEL_PLURALS[levels[0]] || levelLabel(levels[0]);
  }

  // Normalize only entire code-shaped inputs. Free text and AI requests retain the original.
  function catalogQuery(value) {
    const raw = clean(value);
    const parts = raw.match(/^([a-z])\s*(\d{2})(?:\s*[.,]?\s*(\d{1,2}))?$/i);
    return parts ? parts[1].toUpperCase() + parts[2] + (parts[3] ? '.' + parts[3] : '') : raw;
  }

  function searchNormalize(value) {
    return clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function suggestionHaystack(node) {
    return searchNormalize([
      node?.code, node?.displayTitle, node?.albanianDraft, node?.englishTitle, node?.latinTitle,
      node?.searchMatch?.matchedTerm, node?.searchMatch?.expandedTerm,
    ].filter(Boolean).join(' '));
  }

  const suggestionCache = new Map();
  const SUGGESTION_CACHE_LIMIT = 120;
  const SUGGESTION_CACHE_TTL_MS = 5 * 60 * 1000;
  const SEARCH_SEED_STORAGE_KEY = 'medindex.icd.category-seed.v1';
  const SEARCH_SEED_STORAGE_VERSION = 1;
  const HOT_SEARCH_STORAGE_KEY = 'medindex.icd.qkmf-hot.v1';
  const HOT_SEARCH_STORAGE_VERSION = 2;
  const HOT_SEARCH_TTL_MS = 24 * 60 * 60 * 1000;
  const SEARCH_NETWORK_DELAY_MS = 220;

  function cacheSuggestions(query, data) {
    const key = [searchNormalize(query),state.filterChapter,state.filterBlock,state.filterLevel].join('|');
    if (!key) return;
    if (suggestionCache.has(key)) suggestionCache.delete(key);
    suggestionCache.set(key, { data, query:searchNormalize(query),scope:[state.filterChapter,state.filterBlock,state.filterLevel].join('|'), at:Date.now() });
    while (suggestionCache.size > SUGGESTION_CACHE_LIMIT) suggestionCache.delete(suggestionCache.keys().next().value);
  }

  function cachedSuggestions(query, { allowExpired = false } = {}) {
    const key = [searchNormalize(query),state.filterChapter,state.filterBlock,state.filterLevel].join('|');
    if (!key || !suggestionCache.has(key)) return null;
    const entry = suggestionCache.get(key);
    if (!allowExpired && Date.now() - Number(entry?.at || 0) > SUGGESTION_CACHE_TTL_MS) {
      suggestionCache.delete(key);
      return null;
    }
    suggestionCache.delete(key);
    suggestionCache.set(key, entry);
    return entry?.data || null;
  }

  function prepareSeedRows(rows) {
    return rows.map(node => ({
      ...node,
      _fields:[node.displayTitle, node.albanianDraft, node.englishTitle, node.latinTitle].map(searchNormalize).filter(Boolean),
    }));
  }

  function loadStoredSearchSeed() {
    try {
      const stored = JSON.parse(localStorage.getItem(SEARCH_SEED_STORAGE_KEY) || 'null');
      if (stored?.version !== SEARCH_SEED_STORAGE_VERSION || !Array.isArray(stored.rows) || !stored.rows.length) return false;
      state.searchSeed = prepareSeedRows(stored.rows);
      return true;
    } catch {
      return false;
    }
  }

  function storeSearchSeed(rows, revision = '') {
    try {
      localStorage.setItem(SEARCH_SEED_STORAGE_KEY, JSON.stringify({
        version:SEARCH_SEED_STORAGE_VERSION,
        revision:clean(revision),
        savedAt:Date.now(),
        rows,
      }));
    } catch {
      // Search still works from memory/server when storage is unavailable or full.
    }
  }

  function boundedTokenDistance(left, right, maxDistance = 2) {
    if (left === right) return 0;
    if (Math.abs(left.length - right.length) > maxDistance) return maxDistance + 1;
    const rows = Array.from({ length:left.length + 1 }, () => new Array(right.length + 1).fill(0));
    for (let i = 0; i <= left.length; i += 1) rows[i][0] = i;
    for (let j = 0; j <= right.length; j += 1) rows[0][j] = j;
    for (let i = 1; i <= left.length; i += 1) {
      let rowMin = maxDistance + 1;
      for (let j = 1; j <= right.length; j += 1) {
        const cost = left[i - 1] === right[j - 1] ? 0 : 1;
        let value = Math.min(
          rows[i - 1][j] + 1,
          rows[i][j - 1] + 1,
          rows[i - 1][j - 1] + cost,
        );
        if (i > 1 && j > 1 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1]) {
          value = Math.min(value, rows[i - 2][j - 2] + 1);
        }
        rows[i][j] = value;
        rowMin = Math.min(rowMin, value);
      }
      if (rowMin > maxDistance) return maxDistance + 1;
    }
    return rows[left.length][right.length];
  }

  function tokenSimilarity(left,right){return Lexical?.similarity(left,right) ?? 0;}

  function localCategoryPreview(query, limit = 8) {
    const q = searchNormalize(query);
    if (!q || !state.searchSeed.length) return [];
    const lexicalQuery=Lexical?.prepareQuery(q);
    const codeQuery = clean(query).toUpperCase().replace(/\s+/g, '');
    const rows = [];

    for (const node of state.searchSeed) {
      const code = clean(node.code).toUpperCase();
      let score = 0;

      if (code === codeQuery) score = 5000;
      else if (codeQuery.length >= 2 && code.startsWith(codeQuery)) score = 4700 - Math.min(100, code.length - codeQuery.length);
      else if (lexicalQuery) score=Lexical.scoreNode(lexicalQuery,node,node._fields);

      if (!score) continue;
      rows.push({
        ...node,
        searchMatch:{
          type:'local-category',
          field:'local',
          score,
          matchedTerm:node.displayTitle || node.albanianDraft || node.englishTitle || node.code,
          label:'Instant · Kategori',
          group:'suggested',
          groupLabel:'Sugjerime',
        },
      });
    }

    return rows.sort((a, b) => Number(b.searchMatch.score) - Number(a.searchMatch.score)
      || clean(a.code).localeCompare(clean(b.code), 'en', { numeric:true })).slice(0, limit);
  }

  async function warmSearchSeed() {
    try {
      const { payload, response } = await fetchJson(endpoint('seed'), 13000, null, 'default');
      const data = payload.data || {};
      const rows = Array.isArray(data.rows) ? data.rows : [];
      if (!rows.length) return;
      state.searchSeed = prepareSeedRows(rows);
      storeSearchSeed(rows, response.headers.get('X-MedIndex-ICD-Revision') || data?.meta?.source?.revision || '');
    } catch {
      // Non-blocking optimization only; authoritative server search remains available.
    }
  }

  function scheduleSearchSeedWarmup() {
    const start = () => void warmSearchSeed();
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout:1200 });
    else setTimeout(start, 450);
  }

  function prepareHotQuick(rows) {
    return (Array.isArray(rows) ? rows : []).map(item => {
      const aliases = [item.label_sq, ...(item.aliases || [])].map(searchNormalize).filter(Boolean);
      const node = item.node || {};
      const fields = [
        clean(item.code), item.label_sq, ...(item.aliases || []),
        node.displayTitle, node.albanianDraft, node.englishTitle, node.latinTitle,
      ].map(searchNormalize).filter(Boolean);
      return {
        ...item,
        node,
        _aliases:[...new Set(aliases)],
        _search:[...new Set(fields)].join(' '),
        _tokens:[...new Set(fields.join(' ').split(' ').filter(Boolean))],
      };
    });
  }

  function prepareHotSymptoms(rows) {
    return (Array.isArray(rows) ? rows : []).map(item => {
      const aliases = [item.label_sq, ...(item.aliases || [])].map(searchNormalize).filter(Boolean);
      return {
        ...item,
        _aliases:[...new Set(aliases)],
        _tokens:[...new Set(aliases.join(' ').split(' ').filter(Boolean))],
      };
    });
  }

  function bootstrapDomHotQuick() {
    if (state.hotQuick.length) return;
    const rows = [...document.querySelectorAll('.icd-quick-chip[data-search-example]')].map(button => {
      const code = clean(button.dataset.searchExample);
      const label = clean(button.getAttribute('title')) || clean(button.querySelector('span')?.textContent) || code;
      const categoryLike = /^[A-Z]\d{2}$/.test(code);
      return {
        code,
        label_sq:label,
        aliases:[label],
        urgent:button.classList.contains('is-urgent'),
        node:{
          code,
          level:categoryLike ? 'category' : 'subcategory',
          chapter:code.charAt(0),
          block:'',
          parentCode:categoryLike ? '' : code.slice(0, 3),
          englishTitle:'',
          albanianDraft:label,
          latinTitle:'',
          latinParentTitle:'',
          latinParentCode:'',
          displayTitle:label,
          childCount:0,
          breadcrumb:[],
          searchMatch:null,
          symptomRelation:null,
        },
      };
    }).filter(item => item.code);
    if (!rows.length) return;
    state.hotQuick = prepareHotQuick(rows);
    state.hotSearchReady = true;
  }

  function applyHotPayload(data) {
    state.hotQuick = prepareHotQuick(data?.quick);
    state.hotSymptoms = prepareHotSymptoms(data?.symptoms);
    state.hotSearchReady = Boolean(state.hotQuick.length || state.hotSymptoms.length);
  }

  function loadStoredHotSearch() {
    try {
      const stored = JSON.parse(localStorage.getItem(HOT_SEARCH_STORAGE_KEY) || 'null');
      if (stored?.version !== HOT_SEARCH_STORAGE_VERSION || !stored.data) return false;
      if (Date.now() - Number(stored.savedAt || 0) > HOT_SEARCH_TTL_MS) return false;
      applyHotPayload(stored.data);
      return state.hotSearchReady;
    } catch {
      return false;
    }
  }

  function storeHotSearch(data) {
    try {
      localStorage.setItem(HOT_SEARCH_STORAGE_KEY, JSON.stringify({
        version:HOT_SEARCH_STORAGE_VERSION,
        savedAt:Date.now(),
        data,
      }));
    } catch {
      // One-shot hot cache is an optimization; server search remains authoritative.
    }
  }

  async function warmHotSearch() {
    try {
      const { payload } = await fetchJson(endpoint('hot'), 13000, null, 'default');
      const data = payload.data || {};
      if (!Array.isArray(data.quick) && !Array.isArray(data.symptoms)) return;
      applyHotPayload(data);
      storeHotSearch(data);
    } catch {
      // Keep locally stored hot index when refresh is temporarily unavailable.
    }
  }

  function phraseHotScore(query, aliases) {
    if (!query || !aliases?.length) return 0;
    let best = 0;
    for (const alias of aliases) {
      if (alias === query) best = Math.max(best, 1);
      else if (query.length >= 2 && alias.startsWith(query)) best = Math.max(best, .97);
      else if (alias.length >= 3 && query.startsWith(alias)) best = Math.max(best, .93);
      else if (query.length >= 3 && alias.includes(query)) best = Math.max(best, .91);
      else if (alias.length >= 3 && query.includes(alias)) best = Math.max(best, .88);
      else if (Math.abs(alias.length - query.length) <= 3 && Math.max(alias.length, query.length) <= 28) {
        const maxDistance = Math.max(alias.length, query.length) >= 12 ? 3 : 2;
        const distance = boundedTokenDistance(query, alias, maxDistance);
        if (distance <= maxDistance) best = Math.max(best, distance === 1 ? .88 : distance === 2 ? .78 : .70);
      }
    }
    return best;
  }

  function hotSymptomPreview(query) {
    const q = searchNormalize(query);
    if (!q || q.length < 3 || !state.hotSymptoms.length) return null;
    if (/^[a-tv-z][0-9oil]{2}/i.test(clean(query).replace(/\s+/g, ''))) return null;

    const qTokens = q.split(' ').filter(Boolean);
    let best = null;
    for (const concept of state.hotSymptoms) {
      let score = phraseHotScore(q, concept._aliases);
      if (score < .70 && qTokens.length) {
        let sum = 0;
        let matched = 0;
        for (const token of qTokens) {
          let tokenBest = 0;
          for (const candidate of concept._tokens) tokenBest = Math.max(tokenBest, tokenSimilarity(token, candidate));
          if (tokenBest >= .64) matched += 1;
          sum += tokenBest;
        }
        const coverage = matched / qTokens.length;
        if (coverage >= .75) score = Math.max(score, .58 + ((sum / qTokens.length) * .28));
      }
      if (score >= .72 && (!best || score > best.score)) best = { concept, score };
    }
    if (!best) return null;

    const symptom = {
      id:best.concept.id,
      label_sq:best.concept.label_sq,
      symptom_code:best.concept.symptom_code,
      confidence:Number(best.score.toFixed(3)),
      match_type:best.score >= .995 ? 'exact' : best.score >= .90 ? 'prefix' : 'fuzzy-tokens',
      matched_alias:'',
      ambiguous:false,
      alternatives:[],
      diagnosticDecision:false,
      probability:false,
      note_sq:'Këto janë kandidatë për kërkim/diferencial nga një simptomë e vetme; nuk janë diagnozë përfundimtare.',
      localHot:true,
    };
    const rows = (best.concept.candidates || []).map(node => ({
      ...node,
      searchMatch:{
        ...(node.searchMatch || {}),
        type:'symptom-differential',
        field:'symptom',
        label:'Nga simptoma',
        score:Number(node.searchMatch?.score || 980),
        group:'suggested',
        groupLabel:'Sugjerime',
      },
    }));
    if(best.concept.symptomNode)rows.unshift({...best.concept.symptomNode,searchMatch:{type:'symptom-code',field:'symptom',label:'Kodi i simptomës',score:1400}});
    return { symptomIntent:symptom, rows };
  }

  function hotQuickPreview(query, limit = 8) {
    const q = searchNormalize(query);
    if (!q || !state.hotQuick.length) return [];
    const lexicalQuery=Lexical?.prepareQuery(q);
    const qTokens = q.split(' ').filter(Boolean);
    const codeQuery = clean(query).toUpperCase().replace(/\s+/g, '');
    const ranked = [];

    for (const item of state.hotQuick) {
      const node = item.node || {};
      const code = clean(item.code).toUpperCase();
      let score = 0;
      if (code === codeQuery) score = 6000;
      else if (codeQuery.length >= 2 && code.startsWith(codeQuery)) score = 5700 - Math.min(80, code.length - codeQuery.length);
      else {
        const phrase = phraseHotScore(q, item._aliases);
        if (phrase) score = 5000 + Math.round(phrase * 500);
        else if (lexicalQuery) score=Lexical.scoreNode(lexicalQuery,node,item._aliases);
      }
      if (!score) continue;
      ranked.push({
        ...node,
        searchMatch:{
          type:'hot-local',
          field:'hot',
          score,
          matchedTerm:item.label_sq || node.displayTitle || code,
          label:item.urgent ? 'Instant · Urgjencë' : 'Instant · QKMF',
          group:'suggested',
          groupLabel:'Sugjerime',
        },
      });
    }

    return ranked.sort((a, b) => Number(b.searchMatch.score) - Number(a.searchMatch.score)
      || clean(a.code).localeCompare(clean(b.code), 'en', { numeric:true })).slice(0, limit);
  }

  function mergeInstantRows(...lists) {
    const seen = new Set();
    const rows = [];
    for (const list of lists) {
      for (const row of list || []) {
        const code = clean(row?.code);
        if (!code || seen.has(code)) continue;
        seen.add(code);
        rows.push(row);
        if (rows.length >= 18) return rows;
      }
    }
    return rows;
  }

  function immediatePreview(query) {
    const normalized = searchNormalize(query);
    if (!normalized) return { rows:[], meta:null };
    if(state.filterChapter || state.filterBlock || state.filterLevel)return {rows:[],meta:null};
    const direct = cachedSuggestions(query);
    if (direct?.rows?.length) return { rows:direct.rows, meta:direct };

    const remembered=terminologyAliases.filter(row=>row.kind==='alias'&&row.normalized===normalized&&row.node)
      .map(row=>({...row.node,memoryVerification:row.verification,searchMatch:{type:row.verification==='verified'?'verified-query-alias':'personal-query-alias',label:row.verification==='verified'?'Shprehje e verifikuar':'Preferencë personale',field:'alias',score:1350}}));
    if(remembered.length)return {rows:mergeInstantRows(remembered),meta:{semanticMemory:{ambiguous:new Set(remembered.map(node=>node.code)).size>1}}};

    const symptom = hotSymptomPreview(query);
    const hot = hotQuickPreview(query, 8);
    const local = localCategoryPreview(query, 8);
    const lexicalRows=mergeInstantRows(hot,local).sort((a,b)=>Number(b.searchMatch?.score||0)-Number(a.searchMatch?.score||0));
    const instantRows = mergeInstantRows(symptom?.rows || [], lexicalRows);
    if (instantRows.length) {
      return {
        rows:instantRows,
        meta:symptom ? { symptomIntent:symptom.symptomIntent, instantHot:true } : { instantHot:true },
      };
    }

    let best = null;
    for (const [key, entry] of [...suggestionCache.entries()].reverse()) {
      const value = entry?.data;
      if (entry.scope!==[state.filterChapter,state.filterBlock,state.filterLevel].join('|') || !normalized.startsWith(entry.query || '') || !value?.rows?.length) continue;
      best = value.rows;
      break;
    }
    const source = best;
    if (!Array.isArray(source) || !source.length) return { rows:[], meta:null };
    const tokens = normalized.split(' ').filter(Boolean);
    return {
      rows:source.filter(node => {
        const haystack = suggestionHaystack(node);
        return tokens.every(token => haystack.includes(token));
      }).slice(0, 18),
      meta:null,
    };
  }

  function suggestionTranslations(node) {
    // The exact Latin title is shown in the title line. Never reuse a parent's
    // Latin term as the translation of its child.
    const en = clean(node.englishTitle);
    const la = clean(node.latinTitle);
    const primary = nodeTitle(node);
    const items = [];
    if (la && searchNormalize(la) !== searchNormalize(primary)) items.push({ lang:'LA', text:la });
    if (en && searchNormalize(en) !== searchNormalize(primary) && en !== la && (!la || node.searchMatch?.field === 'en')) {
      items.push({ lang:'EN', text:en });
    }
    return items;
  }

  function normalizedCharMap(value) {
    const original = clean(value);
    let normalized = '';
    const map = [];
    for (let index = 0; index < original.length; index += 1) {
      const folded = original[index].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      for (const char of folded) {
        normalized += /[a-z0-9]/.test(char) ? char : ' ';
        map.push(index);
      }
    }
    return { original, normalized, map };
  }

  function highlightSearchText(value, query) {
    const text = clean(value);
    const tokens = searchNormalize(query).split(' ').filter(token => token.length >= 2).slice(0, 4);
    if (!text || !tokens.length) return escapeHtml(text);

    const folded = normalizedCharMap(text);
    const ranges = [];
    for (const token of tokens) {
      let from = 0;
      while (from < folded.normalized.length) {
        const found = folded.normalized.indexOf(token, from);
        if (found < 0) break;
        const start = folded.map[found];
        const endMapIndex = Math.min(folded.map.length - 1, found + token.length - 1);
        const end = folded.map[endMapIndex] + 1;
        if (Number.isInteger(start) && Number.isInteger(end) && end > start) ranges.push([start, end]);
        from = found + token.length;
      }
    }
    if (!ranges.length) return escapeHtml(text);

    ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const merged = [];
    for (const range of ranges) {
      const last = merged[merged.length - 1];
      if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
      else merged.push([...range]);
    }

    let html = '';
    let cursor = 0;
    for (const [start, end] of merged) {
      html += escapeHtml(text.slice(cursor, start));
      html += `<mark>${escapeHtml(text.slice(start, end))}</mark>`;
      cursor = end;
    }
    html += escapeHtml(text.slice(cursor));
    return html;
  }

  function matchSourceLabel(node) {
    const field = clean(node?.searchMatch?.field);
    const type = clean(node?.searchMatch?.type);
    const source = field === 'sq' ? 'SQ'
      : field === 'en' ? 'EN'
        : field === 'la' ? 'LA'
          : field === 'code' ? 'Kodi'
            : field === 'hierarchy' ? 'Hierarki'
              : field === 'local' ? 'Instant'
                : field === 'hot' ? 'QKMF'
                  : field === 'symptom' ? 'Simptomë'
                  : field === 'alias' ? 'Term klinik'
                    : '';
    if (!source) return '';
    return type.startsWith('fuzzy-') || type === 'code-fuzzy' ? `Typo · ${source}` : source;
  }

  function suggestionTranslationHtml(node, query) {
    return suggestionTranslations(node).map(({lang, text}) => {
      const latin = lang === 'LA';
      const verified = latin && ['verified-resource','reviewed-memory'].includes(node.latinVerification);
      return `<span class="icd-suggestion-translation ${latin ? 'icd-suggestion-titleline' : ''}">
        <b${verified ? ' title="Latinisht e verifikuar" aria-label="Latinisht e verifikuar"' : ''}>${lang}</b>
        <strong lang="${lang.toLowerCase()}">${highlightSearchText(text,query)}</strong>
      </span>`;
    }).join('');
  }

  function resetDescriptionConversation(){
    descriptionConversation=null;
    const panel=document.getElementById('icdClarificationPanel'),answer=document.getElementById('icdClarificationAnswer');
    if(panel)panel.hidden=true;if(answer)answer.value='';
  }

  function renderClarification(analysis,visible){
    const panel=document.getElementById('icdClarificationPanel');if(!panel)return;
    const conversation=descriptionConversation;
    panel.hidden=!(visible&&analysis&&conversation?.query===clean(el.icdSearch?.value));
    if(panel.hidden)return;
    const answer=document.getElementById('icdClarificationAnswer'),submit=document.getElementById('icdClarificationSubmit');
    document.getElementById('icdClarificationQuestion').textContent=clean(analysis.clarification)||'Shto shenjat, vendndodhjen ose kohëzgjatjen.';
    document.getElementById('icdClarificationCount').textContent=conversation.turns.length?`${conversation.turns.length} ${conversation.turns.length===1?'sqarim':'sqarime'}`:'';
    const history=document.getElementById('icdClarificationHistory');history.hidden=!conversation.turns.length;
    document.getElementById('icdClarificationTurns').innerHTML=conversation.turns.map(turn=>`<li><span>${escapeHtml(turn.question)}</span><p>${escapeHtml(turn.answer)}</p></li>`).join('');
    const busy=document.getElementById('icdUnderstandTerm')?.getAttribute('aria-busy')==='true';
    const full=conversation.turns.length>=4,used=[conversation.query,...conversation.turns.map(turn=>turn.answer)].join('. ').length;
    answer.maxLength=Math.max(1,Math.min(220,598-used));answer.disabled=busy||full||used>=598;
    if(answer.value!==(conversation.draft||''))answer.value=conversation.draft||'';
    submit.disabled=busy||full||used>=598||!clean(answer.value);submit.setAttribute('aria-busy',String(busy));
    document.getElementById('icdClarificationHint').textContent=full||used>=598?'Për një kërkim të ri, ndrysho përshkrimin më sipër.':'Përgjigju me pak fjalë, pa të dhëna identifikuese.';
  }

  function renderSuggestions() {
    if (!el.icdSuggestions || !el.icdSearchBox) return;
    const query = clean(el.icdSearch?.value);
    const shouldOpen = state.suggestionOpen && query.length >= 2 && (state.suggestionLoading || state.suggestions.length || state.searching || state.suggestionMeta?.descriptionAnalysis);
    renderClarification(state.suggestionMeta?.descriptionAnalysis,shouldOpen);
    document.documentElement.classList.toggle('icd-query-open',Boolean(shouldOpen));
    el.icdSearchBox.setAttribute('aria-expanded', String(Boolean(shouldOpen)));
    if (!shouldOpen) {
      el.icdSuggestions.hidden = true;
      el.icdSearch?.removeAttribute('aria-activedescendant');
      return;
    }

    el.icdSuggestions.hidden = false;
    const ambiguousSymptom = Boolean(state.suggestionMeta?.symptomIntent?.ambiguous);
    const interpreted = ambiguousSymptom ? '' : clean(state.suggestionMeta?.interpretedAs);
    const interpretation = interpreted && searchNormalize(interpreted) !== searchNormalize(query)
      ? ` · kuptuar si <strong>${escapeHtml(interpreted)}</strong>`
      : '';
    const analysis=state.suggestionMeta?.descriptionAnalysis;
    const total = state.suggestions.length;
    const results = total === 1 ? '1 sugjerim' : `${formatNumber(total)} sugjerime`;
    const head = `<div class="icd-suggestion-head"><span>${state.suggestionLoading ? 'Duke rafinuar…' : results}${interpretation}</span><strong>↑ ↓ Enter</strong></div>`;
    // A low-confidence fuzzy intent may be unrelated to a strong catalog hit.
    const symptom = ambiguousSymptom ? null : state.suggestionMeta?.symptomIntent;
    const symptomTypo = symptom && ['fuzzy-phrase','fuzzy-tokens'].includes(clean(symptom.match_type));
    const symptomBanner = symptom
      ? `<div class="icd-symptom-intent" role="note">
          <span class="icd-symptom-intent-copy">
            <strong>${symptomTypo ? 'Përputhje e mundshme · ' : 'E kuptova si: '}${escapeHtml(clean(symptom.label_sq))}</strong>
            <small>Sugjerime sipas simptomës. Kërkohet vlerësim klinik.</small>
          </span>
        </div>`
      : '';

    el.icdSearch.removeAttribute('aria-activedescendant');
    if (!state.suggestions.length) {
      if (state.suggestionError) {
        el.icdSuggestions.innerHTML = `<div class="icd-suggestion-empty"><strong>${escapeHtml(state.suggestionError)}</strong><button type="button" class="button button-secondary icd-retry" data-search-retry>Provo përsëri</button></div>`;
        return;
      }
      const scoped = !analysis && (state.filterChapter || state.filterBlock || state.filterLevel);
      const retryAll = scoped && !state.suggestionLoading
        ? '<button type="button" class="button button-secondary" data-search-all>Kërko pa filtra</button>' : '';
      const help = analysis ? 'Plotëso përshkrimin dhe provo përsëri.' : scoped
        ? 'Provo të njëjtin kërkim në të gjithë kapitujt.' : 'Provo një emër tjetër ose kodin ICD‑10.';
      el.icdSuggestions.innerHTML = head + symptomBanner + `<div class="icd-suggestion-empty"><strong>${state.suggestionLoading ? 'Po kërkoj…' : analysis ? 'Shto një sqarim' : 'Nuk gjeta përputhje të sigurt'}</strong>${state.suggestionLoading ? '' : `<span>${help}</span>${retryAll}`}</div>`;
      return;
    }

    let previousSection = '';
    const rows = state.suggestions.map((original, index) => {
      const node=withRememberedLatin(original);
      const active = index === state.activeSuggestion;
      const isDifferential = clean(node?.searchMatch?.type) === 'symptom-differential';
      const isAiDescription=Boolean(node.aiDescription);
      const isReviewedContext=Boolean(node.descriptionContext);
      const best = index === 0 && !requiresChoice(state.suggestionMeta, node);
      const match = clean(node?.searchMatch?.label) || 'Përputhje';
      const source = matchSourceLabel(node);
      const translations = suggestionTranslationHtml(node, query);
      const childCount = Number(node?.childCount || 0);
      const relationReason = clean(node.descriptionContext?.reason||node.aiDescription?.reason||node?.symptomRelation?.reason_sq);
      const symptomCode = /^R\d/.test(node.code) || node.searchMatch?.type === 'symptom-code' || node.aiDescription?.kind === 'symptom' || isReviewedContext;
      const warning = isReviewedContext
        ? (node.descriptionContext.conditional ? clean(node.descriptionContext.confirmationLabel) || 'Konfirmo burimin' : 'Përputhje e simptomës')
        : isAiDescription ? 'Sugjerim AI' : node.memoryVerification === 'pending' ? 'Propozim · i paverifikuar' : '';
      const meaningfulMatch = node.memoryVerification || isAiDescription || isReviewedContext || node.searchMatch?.field === 'alias';
      const fuzzy = source.startsWith('Typo');
      const section = isReviewedContext?'Simptoma · konfirmo kontekstin':isAiDescription ? (node.aiDescription.kind==='symptom'?'Kodi i simptomës · AI':'Diagnoza të mundshme · AI') : isDifferential
        ? 'Nga simptoma · diagnoza të mundshme'
        : node.level === 'category'
          ? 'Kategoritë kryesore'
          : node.level === 'subcategory'
            ? 'Nënkategoritë'
            : 'Konteksti ICD';
      const sectionHead = section !== previousSection && (isReviewedContext || isAiDescription || isDifferential)
        ? `<div class="icd-suggestion-section ${isDifferential ? 'is-differential' : ''}" role="presentation">${escapeHtml(section)}</div>`
        : '';
      previousSection = section;
      return `${sectionHead}<button class="icd-suggestion-row is-${escapeHtml(clean(node.level))} ${isDifferential ? 'is-differential' : ''} ${best ? 'is-best' : ''} ${active ? 'is-active' : ''}" type="button" role="option"
        id="icd-suggestion-${index}" title="${escapeHtml([best ? 'Përputhja më e mirë' : isDifferential ? 'Kandidat diferencial' : '', section, source, match].filter(Boolean).join(' · '))}" aria-selected="${active}" data-suggestion-index="${index}" data-code="${escapeHtml(clean(node.code))}">
        <span class="icd-suggestion-code">${highlightSearchText(clean(node.code), catalogQuery(query))}</span>
        <span class="icd-suggestion-copy">
          <strong class="icd-suggestion-primary">${highlightSearchText(nodeTitle(node),query)}</strong>
          ${translations}
          ${symptomCode ? '<span class="icd-concept-kind">Simptomë / shenjë</span>' : ''}
          ${warning ? `<span class="icd-warning">${escapeHtml(warning)}</span>` : ''}
          ${node.latinProposal ? `<span class="icd-warning">LA · propozim i paverifikuar · ${escapeHtml(node.latinProposal)}</span>` : ''}
          ${relationReason ? `<span class="icd-symptom-reason">${escapeHtml(relationReason)}</span>` : ''}
          ${meaningfulMatch ? `<span class="icd-match-chip">${escapeHtml(match)}</span>` : ''}
          ${fuzzy ? '<span class="icd-match-source">Shkrim i përafërt</span>' : ''}
        </span>
        <span class="icd-suggestion-meta">
          ${childCount > 0 ? `<span class="icd-family-hint">${formatNumber(childCount)} nënkode</span>` : ''}
          <span class="node-open" aria-hidden="true">${CHEVRON_RIGHT}</span>
        </span>
      </button>`;
    }).join('');
    const ambiguity=!analysis&&(state.suggestionMeta?.semanticMemory?.ambiguous||state.suggestionMeta?.ambiguity)
      ? '<p class="icd-memory-ambiguity" role="note">Shprehja ka disa kuptime. Zgjidh konceptin e saktë; nuk vendoset diagnozë automatikisht.</p>' : '';
    el.icdSuggestions.innerHTML = head + symptomBanner + ambiguity + rows;
    if (state.activeSuggestion >= 0) {
      el.icdSearch?.setAttribute('aria-activedescendant', `icd-suggestion-${state.activeSuggestion}`);
    } else {
      el.icdSearch?.removeAttribute('aria-activedescendant');
    }
  }

  function render() {
    updateScopeSummary();
    renderMetrics();
    renderChapters();
    renderClinicalQuickHub();
    renderHero();
    renderClinicalAction();
    renderPath();
    renderSection();
    renderRows();
    renderSuggestions();
  }

  /* Statusi rri në rreshtin e komandës, jo në një brez të vetin, dhe nuk tregon
     më milisekondat e kërkesës: sa zgjati fetch-i është telemetri zhvilluesi,
     jo informacion klinik. Toni thotë vetëm nëse po pritet apo dështoi. */
  function setStatus(text, tone = '') {
    el.icdStatusText.textContent = text;
    el.icdStatusText.classList.toggle('is-busy', tone === 'busy');
    el.icdStatusText.classList.toggle('is-error', tone === 'error');
  }

  // --- të dhënat ------------------------------------------------------------

  async function loadNav() {
    setStatus('Duke ngarkuar hierarkinë ICD-10…', 'busy');
    const requestId = state.requestId;
    const { payload, response } = await fetchJson(endpoint('nav'));
    const data = payload.data;
    if (!Array.isArray(data?.chapters) || !Array.isArray(data?.blocks)) throw new Error('Hierarkia nuk u ngarkua plotësisht.');
    state.chapters = Array.isArray(data.chapters) ? data.chapters : [];
    state.blocks = Array.isArray(data.blocks) ? data.blocks : [];
    state.meta = data.meta || null;
    const local = response.headers.get('X-MedIndex-Cache')?.includes('hit');
    const savedAt = Number(response.headers.get('X-DRx-Saved-At') || 0);
    const source = local ? `Kopje lokale${savedAt ? ' · ' + new Date(savedAt).toLocaleDateString('sq-AL') : ''}` : response.headers.get('X-MedIndex-Data-Source') || 'Supabase';
    el.sourceStatus.textContent = `${source} · aktiv`;
    el.syncText.textContent = source;
    if (requestId === state.requestId) setStatus(`${formatNumber(state.chapters.length)} kapituj të ngarkuar`);
  }

  const childrenCache = new Map();
  const childrenPending = new Map();
  const CHILDREN_CACHE_TTL_MS = 5 * 60 * 1000;

  function cachedChildren(code) {
    const key = clean(code);
    const entry = childrenCache.get(key);
    if (!entry || Date.now() - entry.at > CHILDREN_CACHE_TTL_MS) {
      childrenCache.delete(key);
      return null;
    }
    return entry.rows;
  }

  async function fetchChildrenRows(code) {
    const key = clean(code);
    const cached = cachedChildren(key);
    if (cached) return cached;
    if (childrenPending.has(key)) return childrenPending.get(key);

    const pending = fetchJson(endpoint('children', { parent:key }), 13000, null, 'default')
      .then(({ payload }) => {
        const rows = Array.isArray(payload?.data?.rows) ? payload.data.rows : [];
        childrenCache.set(key, { rows, at:Date.now() });
        return rows;
      })
      .finally(() => childrenPending.delete(key));
    childrenPending.set(key, pending);
    return pending;
  }

  function prefetchChildren(node) {
    const connection = navigator.connection;
    if (!navigator.onLine || window.DRxDeviceReachable === false || connection?.saveData
      || /2g/.test(connection?.effectiveType || '') || Number(connection?.rtt || 0) > 700) return;
    const code = clean(node?.code);
    if (!code || Number(node?.childCount || 0) <= 0 || cachedChildren(code) || childrenPending.has(code)) return;
    void fetchChildrenRows(code).catch(() => {});
  }

  async function loadChildren(code) {
    const key = clean(code);
    const instant = cachedChildren(key);
    const requestId = ++state.requestId;
    if (instant) {
      state.rows = instant;
      state.loading = false;
      setStatus(`${formatNumber(instant.length)} nyje nën ${key} · instant`);
      render();
      if (state.reveal) { state.reveal = false; revealNodePanel(); }
      return;
    }

    state.loading = true;
    setStatus(`Duke hapur ${key}…`, 'busy');
    renderRows();
    try {
      const rows = await fetchChildrenRows(key);
      // A parallel search must not strand the underlying branch in its skeleton.
      if (requestId !== state.requestId) {
        if (clean(currentNode()?.code) === key && state.loading) {
          state.rows = rows;
          state.loading = false;
          renderSection();
          renderRows();
          renderHero();
        }
        return;
      }
      state.rows = rows;
      setStatus(`${formatNumber(state.rows.length)} nyje nën ${key}`);
    } catch (error) {
      if (requestId !== state.requestId && clean(currentNode()?.code) !== key) return;
      state.rows = [];
      state.loading = false;
      renderRows();
      setStatus(error?.message || 'Hierarkia nuk u ngarkua.', 'error');
    } finally {
      if (requestId === state.requestId) {
        state.loading = false;
        render();
        if (state.reveal) { state.reveal = false; revealNodePanel(); }
      }
    }
  }

  let searchAbortController = null;
  let cancelTerminologyAi = () => {};

  async function warmTerminologyMemory(force=false) {
    if(terminologyLoading&&!force)return terminologyLoading;
    if(!force&&Date.now()-terminologyLoadedAt<300000)return;
    const epoch=terminologyEpoch;
    const work=(async()=>{try {
      const {payload}=await fetchJson('/api/clinical-editor?icdMemory=1',3500);
      if(epoch!==terminologyEpoch||payload.classification!=='ICD-10-WHO 2019')return;
      terminologyAliases=Array.isArray(payload.rows)?payload.rows:[];
      terminologyLoadedAt=Date.now();
      const review=document.getElementById('icdMemoryReview');if(review)review.hidden=!payload.isAdmin;
    } catch { /* Existing local, offline and server searches remain available. */ }})();
    terminologyLoading=work;
    try{await work;}finally{if(terminologyLoading===work)terminologyLoading=null;}
  }

  async function postTerminology(body, signal = null) {
    // A queried auth URL bypasses the worker's token-free offline snapshot.
    // Other tabs may rotate the HttpOnly CSRF cookie; refresh only on explicit actions.
    for(let attempt=0;attempt<2;attempt++){
      const {payload:auth}=await fetchJson('/api/auth?csrf=icd-memory',5000,signal);
      signal?.throwIfAborted();
      const owner=clean(auth.authUser?.id||auth.user?.id||auth.user?.email);
      if(!auth.authenticated||!auth.csrfToken||auth.offline)throw new Error('Për ruajtje kërkohet lidhje aktive dhe hyrje e verifikuar.');
      if(owner!==terminologyOwner){
        terminologyAliases=[];suggestionCache.clear();terminologyEpoch++;resetDescriptionConversation();
        throw new Error('Llogaria ndryshoi. Rifresko faqen përpara se të ruash shprehjen.');
      }
      terminologyCsrf=clean(auth.csrfToken);
      const response=await fetch('/api/clinical-editor?icdMemory=1',{method:'POST',credentials:'same-origin',signal,headers:{'Content-Type':'application/json','x-csrf-token':terminologyCsrf},body:JSON.stringify(body)});
      let payload;
      try{payload=await response.json();}catch(error){
        if(signal?.aborted)throw signal.reason||error;
        throw Object.assign(new Error('Shërbimi nuk ktheu përgjigje të vlefshme. Kërkimi ICD mbetet në dispozicion.'),{status:response.ok?502:response.status||502});
      }
      if(response.status===403&&payload.code==='ICD_CSRF_EXPIRED'&&attempt===0)continue;
      if(!response.ok||!payload?.ok)throw Object.assign(new Error(payload?.error||'Veprimi nuk u krye.'),{status:response.status});
      return payload;
    }
  }

  function useInPrescription(node) {
    if (!node || !['category','subcategory'].includes(node.level)) return;
    try{
      sessionStorage.setItem('medindex_rx_diagnosis_context_v2',JSON.stringify({version:2,system:'ICD-10-WHO 2019',source:'medindex-icd-browser',code:node.code,level:node.level,titleSq:node.albanianDraft||nodeTitle(node),titleEn:node.englishTitle||'',translationStatus:node.translationStatus||'',sourceUrl:node.sourceUrl||'',childCount:node.childCount||0,selectedAt:Date.now()}));
      location.assign('/recetat.html#ndertimi');
    }catch{showToast('Kodi nuk u kalua në recetë. Provo përsëri.');}
  }

  async function copyDiagnosis(selected) {
    const node = withRememberedLatin(selected);
    if (!node) return;
    const lines=[clean(node.code)+' · '+(clean(node.latinTitle)||nodeTitle(node))];
    if(node.latinTitle)lines.push(nodeTitle(node));
    try{await navigator.clipboard.writeText(lines.join('\n'));showToast('Diagnoza u kopjua.');}catch{showToast('Kopjimi nuk u lejua nga shfletuesi.');}
  }

  async function handleClinicalClick(event, guidance, close) {
    const navLink = event.target.closest('.clinical-action-nav a[href^="#"]');
    if (navLink) {
      const target = document.getElementById(navLink.hash.slice(1));
      if (target) {
        event.preventDefault();
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        target.scrollIntoView({ block:'start', behavior });
      }
      return;
    }
    const clearButton = event.target.closest('[data-clinical-clear]');
    if (clearButton) { close(); return; }
    const button = event.target.closest('[data-clinical-copy]');
    if (!button || !guidance) return;
    const textValue = clinicalCopyText(clean(button.dataset.clinicalCopy), guidance);
    if (!textValue) return;
    try {
      await navigator.clipboard.writeText(textValue);
      showToast('U kopjua në clipboard.');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textValue;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      showToast('U kopjua në clipboard.');
    }
  }

  function installTerminologyTools() {
    window.addEventListener('focus',()=>{
      if(Date.now()-terminologyLoadedAt<300000)return;
      void ensureAuth().then(()=>warmTerminologyMemory()).catch(()=>{});
    });
    const status=document.getElementById('icdMemoryStatus');
    const termOnly=document.getElementById('icdTermOnly');
    const target=document.getElementById('icdMemoryCode');
    const aiButton=document.getElementById('icdUnderstandTerm');
    const consent=document.getElementById('icdAiConsent');
    const proceed=document.getElementById('icdAiContinue');
    const cancel=document.getElementById('icdAiCancel');
    let activeAi=null,queuedClarification=false;
    const releaseAi=request=>{
      clearTimeout(request.timer);
      if(activeAi!==request)return;
      activeAi=null;cancel.hidden=true;delete status.dataset.busy;
      aiButton.removeAttribute('aria-busy');aiButton.disabled=clean(el.icdSearch.value).length<3;
      renderClarification(state.suggestionMeta?.descriptionAnalysis,state.suggestionOpen);
    };
    cancelTerminologyAi=()=>{
      queuedClarification=false;
      if(activeAi){const request=activeAi;request.controller.abort();releaseAi(request);}
      termOnly.checked=false;proceed.disabled=true;status.textContent='';
      consent.hidden=true;aiButton.setAttribute('aria-expanded','false');
    };
    const showConsent=()=>{consent.hidden=false;aiButton.setAttribute('aria-expanded','true');};
    const hideConsent=()=>{consent.hidden=true;aiButton.setAttribute('aria-expanded','false');};
    document.getElementById('icdMemoryTools').addEventListener('toggle',event=>{if(event.target.open)showConsent();});
    const run=async(button,action,followUp=false)=>{
      if(action==='resolve'&&activeAi)return;
      if(action==='resolve')queuedClarification=followUp;
      if(!termOnly.checked){showConsent();termOnly.focus();status.textContent='Konfirmo që shprehja nuk përmban të dhëna pacienti.';return;}
      const expression=clean(el.icdSearch.value);
      if(expression.length<3){status.textContent='Shkruaj shprehjen në kërkim.';return;}
      const previous=descriptionConversation?.query===expression?descriptionConversation:null;
      const turns=action==='resolve'&&previous?[...previous.turns]:[];
      if(action==='resolve'&&followUp){
        const answer=clean(document.getElementById('icdClarificationAnswer').value);
        if(!previous||!answer){status.textContent='Shkruaj një sqarim përpara se të vazhdosh.';return;}
        if(turns.length>=4||[expression,...turns.map(turn=>turn.answer),answer].join('. ').length>600){status.textContent='Për një kërkim të ri, ndrysho përshkrimin më sipër.';return;}
        turns.push({question:previous.question,answer});
      }
      if(state.filterChapter||state.filterBlock||state.filterLevel){status.textContent='Hiq filtrat për të kontrolluar shprehjen në katalogun e plotë.';return;}
      if(action==='resolve'&&navigator.onLine===false){status.textContent='AI kërkon internet. Kërkimi ICD mbetet në dispozicion.';return;}
      if(action==='resolve'){clearTimeout(searchTimer);searchAbortController?.abort();searchAbortController=null;state.searching=false;state.suggestionLoading=false;++state.requestId;}
      button.disabled=true;button.setAttribute('aria-busy','true');status.textContent=action==='resolve'?'Duke kërkuar me AI…':'Duke ruajtur shprehjen…';
      if(action==='resolve')hideConsent();
      const startedAt=performance.now();
      const requestId=state.requestId;
      const request=action==='resolve'?{controller:new AbortController(),timer:null,timedOut:false}:null;
      if(request){
        activeAi=request;cancel.hidden=false;status.dataset.busy='true';
        request.timer=setTimeout(()=>{request.timedOut=true;request.controller.abort();},55000);
        queuedClarification=false;renderClarification(state.suggestionMeta?.descriptionAnalysis,state.suggestionOpen);
      }
      try {
        const payload=await postTerminology({action:action==='resolve'?'interpret':'remember',expression,code:clean(target.value).toUpperCase(),termOnly:true,groqFallback:action==='resolve',globalProposal:action==='propose',...(turns.length?{clarifications:turns}:{})},request?.controller.signal);
        if(request&&activeAi!==request)return;
        if(expression!==clean(el.icdSearch.value)||(request&&requestId!==state.requestId))return;
        if(action==='resolve'){
          // A degraded follow-up can show grounded catalog matches while keeping
          // the unanswered draft available for retry, without duplicating a turn.
          const keepDraft=payload.degraded&&followUp&&previous;
          descriptionConversation=keepDraft?previous:{query:expression,turns,question:clean(payload.descriptionAnalysis?.clarification)||'Shto shenjat, vendndodhjen ose kohëzgjatjen.',draft:''};
          const analysis=keepDraft?{clarification:previous.question}:payload.descriptionAnalysis||null;
          const data={rows:payload.rows||[],descriptionAnalysis:analysis,ambiguity:payload.ambiguous};
          state.suggestionOpen=true;state.suggestionLoading=false;applySuggestionData(expression,data);
          if(payload.ambiguous||data.rows.some(node=>node.memoryVerification==='pending'))state.activeSuggestion=-1;
          renderSuggestions();
          const elapsed=((performance.now()-startedAt)/1000).toLocaleString('sq-AL',{minimumFractionDigits:1,maximumFractionDigits:1});
          const provider=payload.provider==='groq'?'Groq':'Gemini';
          const source=payload.aiUsed?(payload.cached?`Memoria · ${provider}`:provider):'Kërkimi ICD';
          const detail=payload.degraded?payload.clarification:data.rows.length?(payload.clarification||'Kontrollo përputhjen përpara përdorimit.'):(payload.descriptionAnalysis?.clarification||'Shkruaj më qartë simptomën ose diagnozën që kërkon.');
          status.textContent=`${source} · ${elapsed} s · ${detail}`;
        } else {
          suggestionCache.clear();void warmTerminologyMemory(true);
          status.textContent=action==='propose'?'Propozimi pret verifikim nga administratori.':'Shprehja u ruajt vetëm në fjalorin tënd.';
        }
      }catch(error){
        if((!request||(activeAi===request&&requestId===state.requestId))&&expression===clean(el.icdSearch.value)){
          const message=request?.timedOut?'AI po vonon. Kërkimi ICD mbetet në dispozicion.':error.name==='AbortError'?'Lidhja nuk u përgjigj. Provo përsëri.':error.message;
          if(action==='resolve'&&!followUp&&(request?.timedOut||!error.status||error.status===429||error.status>=500)){
            await runSearch(expression);
            if(activeAi!==request||expression!==clean(el.icdSearch.value))return;
            state.activeSuggestion=-1;renderSuggestions();
          }
          status.textContent=message;
        }
      }finally{
        if(request)releaseAi(request);
        else {button.removeAttribute('aria-busy');button.disabled=false;}
      }
    };
    for(const [id,action] of [['icdUnderstandTerm','resolve'],['icdRememberTerm','remember'],['icdProposeTerm','propose']]){
      const button=document.getElementById(id);button?.addEventListener('click',()=>void run(button,action));
    }
    proceed.addEventListener('click',()=>void run(aiButton,'resolve',queuedClarification));
    const replyForm=document.getElementById('icdClarificationForm'),replyInput=document.getElementById('icdClarificationAnswer');
    replyForm.addEventListener('submit',event=>{event.preventDefault();void run(aiButton,'resolve',true);});
    replyInput.addEventListener('input',()=>{if(descriptionConversation){descriptionConversation.draft=replyInput.value;renderClarification(state.suggestionMeta?.descriptionAnalysis,state.suggestionOpen);}});
    replyInput.addEventListener('keydown',event=>{if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();replyForm.requestSubmit();}});
    termOnly.addEventListener('change',()=>{
      proceed.disabled=!termOnly.checked;
      if(termOnly.checked&&status.textContent==='Konfirmo që shprehja nuk përmban të dhëna pacienti.')status.textContent='';
    });
    cancel.addEventListener('click',()=>{cancelTerminologyAi();status.textContent='Kërkimi me AI u ndërpre.';aiButton.focus();});
    el.icdSearch.addEventListener('input',()=>{cancelTerminologyAi();resetDescriptionConversation();aiButton.disabled=clean(el.icdSearch.value).length<3;});
    consent.addEventListener('keydown',event=>{if(event.key==='Escape'){hideConsent();aiButton.focus();}});
    document.addEventListener('click',event=>{
      if (event.target.closest('#icdUseInPrescription')) useInPrescription(currentNode());
      if (event.target.closest('#icdCopyDiagnosis')) void copyDiagnosis(currentNode());
    });
    const list=document.getElementById('icdTermReviewList');
    const load=document.getElementById('icdLoadTermReview');
    load?.addEventListener('click',async()=>{
      load.disabled=true;
      try{
        const {payload}=await fetchJson('/api/clinical-editor?icdMemory=1&action=review',5000);
        list.innerHTML=(payload.rows||[]).map(row=>`<div class="icd-term-review-row" data-term-review="${escapeHtml(row.id)}"><strong>${escapeHtml(row.expression)} · ${escapeHtml(row.code)} · ${row.kind==='latin'?'Latinisht':'Shprehje'}</strong><input type="url" placeholder="https://… referenca klinike" aria-label="Referenca për ${escapeHtml(row.expression)}"><button type="button" data-term-decision="verified">Mirato</button><button type="button" data-term-decision="rejected">Refuzo</button></div>`).join('')||'<p>Nuk ka terma që presin verifikim.</p>';
      }catch(error){list.textContent=error.message;}finally{load.disabled=false;}
    });
    list?.addEventListener('click',async event=>{
      const button=event.target.closest('[data-term-decision]');if(!button)return;
      const row=button.closest('[data-term-review]');button.disabled=true;
      try{
        await postTerminology({action:'review',id:row.dataset.termReview,status:button.dataset.termDecision,evidenceUrl:row.querySelector('input').value});
        row.remove();suggestionCache.clear();await warmTerminologyMemory(true);status.textContent='Vendimi u ruajt në historikun e verifikimit.';
      }catch(error){status.textContent=error.message;}finally{button.disabled=false;}
    });
  }

  function requiresChoice(meta, first) {
    return !first || meta?.ambiguity || meta?.semanticMemory?.ambiguous || meta?.symptomIntent?.ambiguous ||
      first.memoryVerification === 'pending' || first.aiDescription || first.descriptionContext ||
      first.searchMatch?.type === 'symptom-differential';
  }

  function applySuggestionData(query, data, { fromCache = false } = {}) {
    state.searching = true;
    state.query = query;
    state.suggestions = Array.isArray(data?.rows) ? data.rows : (Array.isArray(data?.suggestions) ? data.suggestions : []);
    state.suggestionMeta = data || null;
    // Refined results can reorder or drop the row chosen with the keyboard.
    state.activeSuggestion = state.keyboardCode && !data?.descriptionAnalysis && !data?.ambiguity && !state.suggestions[0]?.aiDescription
      ? state.suggestions.findIndex(row => row.code === state.keyboardCode)
      : requiresChoice(data, state.suggestions[0]) ? -1 : 0;
    renderSuggestions();

    const top = state.suggestions[0];
    prefetchChildren(top);
    const corrected = top?.searchMatch?.type?.startsWith('fuzzy-') || top?.searchMatch?.type === 'code-fuzzy';
    const suffix = corrected ? ' · typo i korrigjuar' : fromCache ? ' · instant' : '';
    setStatus(`${formatNumber(state.suggestions.length)} sugjerime për «${query}»${suffix}`);
  }

  async function runSearch(query, localPreview) {
    const value = clean(query);
    if (!workspaceReady || value.length < 2 || (localPreview && !state.suggestionOpen)) return;
    clearTimeout(searchTimer);
    state.suggestionError = '';
    if (!localPreview) state.keyboardCode = '';
    state.suggestionOpen = true;

    searchAbortController?.abort();
    searchAbortController = null;
    const requestId = ++state.requestId;

    const lookup = catalogQuery(value);
    const cached = cachedSuggestions(lookup);
    if (cached) {
      state.suggestionLoading = false;
      applySuggestionData(value, cached, { fromCache:true });
      return;
    }

    const controller = new AbortController();
    searchAbortController = controller;
    state.searching = true;
    state.query = value;
    state.suggestionOpen = true;
    state.suggestionLoading = true;

    const preview = localPreview || immediatePreview(lookup);
    // A failed request for a new expression must not retain a different query's
    // diagnoses while the network or AI is unavailable.
    if (!localPreview) {
      state.suggestions = preview.rows;
      state.suggestionMeta = preview.meta;
      state.activeSuggestion = requiresChoice(preview.meta, preview.rows[0]) ? -1 : 0;
      renderSuggestions();
    }
    if (preview.rows.length) {
      setStatus(`${formatNumber(preview.rows.length)} rezultate instant · duke rafinuar…`, 'busy');
    } else {
      setStatus(`Duke kërkuar «${value}»…`, 'busy');
    }
    try {
      const { payload } = await fetchJson(endpoint('suggest', { q:lookup }), 13000, controller.signal, 'default');
      if (requestId !== state.requestId) return;
      const data = payload.data;
      if (!Array.isArray(data?.rows) && !Array.isArray(data?.suggestions)) throw new Error('Kërkimi nuk u ngarkua plotësisht.');
      cacheSuggestions(lookup, data);
      state.suggestionLoading = false;
      applySuggestionData(value, data);
    } catch (error) {
      if (controller.signal.aborted || requestId !== state.requestId) return;
      if (state.suggestions.length) {
        setStatus(`${formatNumber(state.suggestions.length)} rezultate nga kopja në pajisje`);
      } else {
        state.suggestionError = error?.message || 'Kërkimi dështoi.';
        setStatus(state.suggestionError, 'error');
      }
    } finally {
      if (searchAbortController === controller) searchAbortController = null;
      if (requestId === state.requestId && state.suggestionLoading) {
        state.suggestionLoading = false;
        renderSuggestions();
      }
    }
  }

  function updateSearchClear() {
    if (el.icdSearchClear) el.icdSearchClear.hidden = !clean(el.icdSearch?.value);
    const aiButton=document.getElementById('icdUnderstandTerm');
    if(aiButton&&aiButton.getAttribute('aria-busy')!=='true')aiButton.disabled=clean(el.icdSearch?.value).length<3;
  }

  function setActiveSuggestion(index) {
    if (!state.suggestions.length) return;
    const next = ((index % state.suggestions.length) + state.suggestions.length) % state.suggestions.length;
    const previous = state.activeSuggestion;
    state.activeSuggestion = next;
    state.keyboardCode = state.suggestions[next].code;
    const oldRow = previous >= 0 ? document.getElementById(`icd-suggestion-${previous}`) : null;
    const newRow = document.getElementById(`icd-suggestion-${next}`);
    oldRow?.classList.remove('is-active');
    oldRow?.setAttribute('aria-selected', 'false');
    newRow?.classList.add('is-active');
    newRow?.setAttribute('aria-selected', 'true');
    el.icdSearch?.setAttribute('aria-activedescendant', `icd-suggestion-${next}`);
    newRow?.scrollIntoView({ block:'nearest' });
    prefetchChildren(state.suggestions[next]);
  }

  function clearSearch({ preserveInput = false } = {}) {
    cancelTerminologyAi();
    resetDescriptionConversation();
    ++state.requestId;
    searchAbortController?.abort();
    searchAbortController = null;
    state.searching = false;
    state.reveal = false;
    state.query = '';
    state.suggestions = [];
    state.suggestionMeta = null;
    state.suggestionLoading = false;
    state.suggestionError = '';
    state.suggestionOpen = false;
    state.activeSuggestion = -1;
    state.keyboardCode = '';
    if (!preserveInput && el.icdSearch?.value) el.icdSearch.value = '';
    updateSearchClear();
    renderSuggestions();
  }

  // --- lëvizja --------------------------------------------------------------

  /* Nën 940px të dy panelet bien njëri poshtë tjetrit, kështu që pas zgjedhjes
     së kapitullit përmbajtja mbetej një ekran e gjysmë më poshtë, pas tetë
     rreshtave të listës. Zgjedhja e sjell atë vetë në pamje. */
  function revealNodePanel() {
    if (!window.matchMedia('(max-width:940px)').matches) {
      if (el.nodeHero.getBoundingClientRect().top < 60) el.nodeHero.scrollIntoView({block:'start'});
      return;
    }
    el.icdSearch?.blur();
    for(const id of ['icdFilterPanel','icdChapterBrowser','icdMemoryTools','icdMemoryReview']){
      const panel=document.getElementById(id);if(panel)panel.open=false;
    }
    requestAnimationFrame(() => el.nodeHero?.scrollIntoView({ block:'start', behavior:'instant' }));
  }

  function selectChapter(code, options = {}) {
    clearSearch();
    state.chapter = clean(code);
    state.rows = [];
    state.loading = Boolean(state.chapter);
    if(options.filterScope){state.filterChapter=state.chapter;state.filterBlock='';}
    state.path = [];
    clearClinicalGuidance();
    writeHash(state.chapter);
    render();
    state.reveal = Boolean(options.reveal);
    if (state.chapter) void loadChildren(state.chapter);
    else state.reveal = false;
  }

  async function openNode(code) {
    const node = [...state.suggestions, ...state.rows].find(row => clean(row.code) === clean(code));
    if (!node) return false;

    if (state.searching) {
      // Nga kërkimi hyjmë te dega e vërtetë, jo te një listë e sheshtë.
      clearSearch();
      if (node.level === 'chapter') { selectChapter(node.code, {reveal:true}); return true; }
      const chapter = clean(node.chapter) || clean(node.code).charAt(0);
      const known = state.chapters.find(c => clean(c.code) === chapter);
      state.chapter = known ? chapter : state.chapter;
      state.path = [node];
    } else {
      state.path.push(node);
    }

    writeHash(clean(node.code));
    state.reveal = true;
    void loadClinicalGuidance(clean(node.code));

    if (!Number(node.childCount || 0)) {
      state.reveal = false;
      state.rows = [];
      state.loading = false;
      setStatus(`${clean(node.code)} · kodi i zgjedhur`);
      render();
      revealNodePanel();
      return true;
    }

    state.loading = true;
    render();
    await loadChildren(clean(node.code));
    return true;
  }

  async function openHashCode(code) {
    const value = clean(code).toUpperCase();
    if (!value) return false;

    const chapter = state.chapters.find(item => clean(item.code).toUpperCase() === value);
    if (chapter) {
      selectChapter(clean(chapter.code));
      return true;
    }

    const request = runSearch(value);
    const requestId = state.requestId;
    await request;
    if (requestId !== state.requestId) return false;
    const exact = state.suggestions.find(row => clean(row.code).toUpperCase() === value)
      || state.rows.find(row => clean(row.code).toUpperCase() === value);
    if (exact) return openNode(clean(exact.code));

    return false;
  }

  function goToPathIndex(index) {
    if (state.searching) clearSearch();
    const chapterOffset = state.chapters.some(c => clean(c.code) === state.chapter) ? 1 : 0;
    if (index < chapterOffset) { selectChapter(state.chapter); return; }
    state.path = state.path.slice(0, index - chapterOffset + 1);
    const node = state.path[state.path.length - 1];
    writeHash(clean(node?.code) || state.chapter);
    if (node?.code) void loadClinicalGuidance(clean(node.code));
    else clearClinicalGuidance();
    render();
    void loadChildren(clean(node?.code) || state.chapter);
  }

  function writeHash(code) {
    const url = new URL(location.href);
    url.hash = code ? encodeURIComponent(code) : '';
    history.replaceState(code ? { icd:code } : {}, '', url.pathname + url.search + url.hash);
  }

  function readHash() {
    try { return clean(decodeURIComponent(location.hash.slice(1))).toUpperCase(); }
    catch { return ''; }
  }

  let toastTimer = 0;
  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 3200);
  }

  // --- lidhjet --------------------------------------------------------------

  let searchTimer = 0;
  function updateScopeSummary() {
    const count=[state.filterChapter,state.filterBlock,state.filterLevel].filter(Boolean).length;
    const badge=document.getElementById('icdFilterCount');if(badge){badge.textContent=String(count);badge.hidden=!count;}
    const clear = document.getElementById('icdFilterClearCompact');
    if (clear) {
      clear.hidden = !count;
      const scope = [state.filterChapter && 'Kapitulli ' + state.filterChapter, state.filterBlock,
        state.filterLevel && levelLabel(state.filterLevel)].filter(Boolean).join(' · ');
      clear.textContent = scope + '  ×';
      clear.setAttribute('aria-label', 'Pastro filtrat ' + scope);
    }
  }
  function bindEvents() {
    const compact=window.matchMedia('(max-width:940px)');
    const setDisclosures=()=>{
      el.icdSearch.placeholder=compact.matches ? 'Kod ose simptomë…' : 'Kodi, diagnoza ose simptoma…';
      for(const id of ['icdFilterPanel','icdChapterBrowser']){
        const panel=document.getElementById(id);if(panel)panel.open=!compact.matches;
      }
    };
    bindChapterBrowser(compact);
    setDisclosures();compact.addEventListener('change',setDisclosures);
    document.getElementById('icdFilterClearCompact')?.addEventListener('click',()=>el.icdFilterReset.click());
    document.addEventListener('click',event=>{
      if(!event.target.closest('#icdBackToSearch'))return;
      const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
      el.icdSearchBox.scrollIntoView({block:'start',behavior});el.icdSearch.focus({preventScroll:true});
    });
    const changeFilters=()=> {
      clearTimeout(searchTimer); clearSearch({preserveInput:true});
      state.filterChapter=el.icdFilterChapter.value;state.filterBlock=el.icdFilterBlock.value;state.filterLevel=el.icdFilterLevel.value;
      updateScopeSummary();
      const query=clean(el.icdSearch.value);
      if(query.length>=2){void runSearch(query);return;}
      if(state.filterBlock){const block=state.blocks.find(item=>clean(item.code)===state.filterBlock);if(block){state.chapter=clean(block.chapter);state.path=[block];render();void loadChildren(block.code);}return;}
      selectChapter(state.filterChapter || state.chapters[0]?.code);
    };
    el.icdFilterChapter?.addEventListener('change',()=>{el.icdFilterBlock.value='';state.filterChapter=el.icdFilterChapter.value;state.filterBlock='';renderFilterOptions();changeFilters();});
    el.icdFilterBlock?.addEventListener('change',changeFilters);
    el.icdFilterLevel?.addEventListener('change',changeFilters);
    el.icdFilterReset?.addEventListener('click',()=>{state.filterChapter='';state.filterBlock='';state.filterLevel='';el.icdFilterLevel.value='';renderFilterOptions();changeFilters();});

    el.clinicalQuickHub?.addEventListener('click', event => {
      const groupButton = event.target.closest('[data-clinical-group]');
      if (groupButton) {
        state.clinicalGroup = clean(groupButton.dataset.clinicalGroup) || 'core';
        renderClinicalQuickHub();
        return;
      }
      const diagnosisButton = event.target.closest('[data-clinical-quick-code]');
      if (diagnosisButton) {
        const code = clean(diagnosisButton.dataset.clinicalQuickCode).toUpperCase();
        if (!code) return;
        void loadClinicalGuidance(code).then(() => {
          const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
          el.clinicalActionPanel?.scrollIntoView({ block:'start', behavior });
        });
      }
    });

    el.chapterList.addEventListener('click', event => {
      const button = event.target.closest('[data-chapter]');
      if (!button) return;
      if (compact.matches) {
        el.icdChapterBrowser.open = false;
        el.icdChapterBrowser.querySelector('summary').focus({preventScroll:true});
      }
      selectChapter(button.dataset.chapter, { reveal:true,filterScope:true });
    });

    el.nodeHero.addEventListener('click', event => {
      if (!event.target.closest('[data-show-children]')) return;
      el.nodeSectionTitle.scrollIntoView({block:'start'});
      el.nodeSectionTitle.focus({preventScroll:true});
    });
    el.icdWithin.addEventListener('input', renderRows);
    el.icdLanguages.addEventListener('click', () => {
      const show = el.icdLanguages.getAttribute('aria-pressed') !== 'true';
      el.icdLanguages.setAttribute('aria-pressed', String(show));
      el.nodeList.querySelectorAll('.icd-children .node-copy small').forEach(item => { item.hidden = !show; });
      renderRows();
    });
    el.nodeList.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const expanded = event.target.closest('[aria-expanded="true"]');
      const content = event.target.closest('.clinical-action-panel, .icd-code-detail, .icd-children');
      const trigger = expanded || (content && el.nodeList.querySelector(`[aria-controls="${content.id}"]`));
      if (!trigger) return;
      event.preventDefault();
      trigger.click();
      trigger.focus({preventScroll:true});
    });
    el.nodeList.addEventListener('click', event => {
      if (event.target.closest('[data-clear-list]')) {
        el.icdWithin.value = '';
        renderRows();
        el.icdWithin.focus();
        return;
      }
    });

    el.icdPathItems.addEventListener('click', event => {
      const button = event.target.closest('[data-path-index]');
      if (button) goToPathIndex(Number(button.dataset.pathIndex));
    });

    el.icdPathReset?.addEventListener('click', () => {
      clearSearch();
      state.chapter = '';
      state.path = [];
      state.rows = [];
      state.loading = false;
      clearClinicalGuidance();
      writeHash('');
      setStatus(`${formatNumber(state.chapters.length)} kapituj`);
      render();
    });

    el.icdSearch.addEventListener('input', () => {
      state.keyboardCode = '';
      clearTimeout(searchTimer);
      searchAbortController?.abort();searchAbortController=null;
      ++state.requestId;state.suggestionLoading=false;state.suggestionError='';
      const value = clean(el.icdSearch.value);
      if (value.length < 2) {
        clearSearch({ preserveInput:true });
        setStatus(value ? 'Shkruaj edhe një karakter…' : `${formatNumber(state.chapters.length)} kapituj të ngarkuar`);
        return;
      }

      state.searching = true;
      state.query = value;
      state.suggestionOpen = true;
      state.suggestionLoading = true;
      const preview = immediatePreview(catalogQuery(value));
      state.suggestionMeta = preview.meta;
      state.suggestions = preview.rows;
      state.activeSuggestion = requiresChoice(preview.meta, preview.rows[0]) ? -1 : 0;
      renderSuggestions();
      updateSearchClear();
      searchTimer = setTimeout(() => void runSearch(value, preview), SEARCH_NETWORK_DELAY_MS);
    });

    el.icdSearch.addEventListener('focus', () => {
      if (clean(el.icdSearch.value).length >= 2) {
        state.suggestionOpen = true;
        renderSuggestions();
      }
    });

    el.icdSearch.addEventListener('keydown', event => {
      if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){
        event.preventDefault();document.getElementById('icdUnderstandTerm')?.click();return;
      }
      if (!state.suggestionOpen && state.suggestions.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        state.suggestionOpen = true;
        state.activeSuggestion = -1;
        renderSuggestions();
      }
      if (!state.suggestionOpen || !state.suggestions.length) {
        if (event.key === 'Enter' && clean(el.icdSearch.value).length >= 2) {
          event.preventDefault();
          void runSearch(clean(el.icdSearch.value));
          return;
        }
        if (event.key === 'Escape') { clearSearch({ preserveInput:true }); el.icdSearch.blur(); }
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        setActiveSuggestion(state.activeSuggestion < 0 && direction < 0 ? -1 : state.activeSuggestion + direction);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        const node = state.suggestions[state.activeSuggestion];
        if (node) void openNode(clean(node.code));
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        state.suggestionOpen = false;
        renderSuggestions();
      }
    });

    el.icdSearchClear?.addEventListener('click', () => {
      clearTimeout(searchTimer);
      clearSearch();
      el.icdSearch.focus();
      setStatus(`${formatNumber(state.chapters.length)} kapituj të ngarkuar`);
    });

    el.icdSuggestions?.addEventListener('mousedown', event => {
      if (event.target.closest('[data-suggestion-index]')) event.preventDefault();
    });
    el.icdSuggestions?.addEventListener('pointerover', event => {
      if (event.pointerType !== 'mouse') return;
      const button = event.target.closest('[data-suggestion-index]');
      if (!button) return;
      prefetchChildren(state.suggestions[Number(button.dataset.suggestionIndex)]);
    });
    el.icdSuggestions?.addEventListener('click', event => {
      if (event.target.closest('[data-search-all]')) {
        el.icdFilterReset.click();
        el.icdSearch.focus({preventScroll:true});
        return;
      }
      if (event.target.closest('[data-search-retry]')) {
        el.icdSearch.focus({preventScroll:true});
        void runSearch(el.icdSearch.value);
        return;
      }
      const button = event.target.closest('[data-suggestion-index]');
      if (!button) return;
      const node = state.suggestions[Number(button.dataset.suggestionIndex)];
      if (node) void openNode(clean(node.code));
    });

    el.clinicalActionPanel?.addEventListener('click', event =>
      handleClinicalClick(event, state.clinicalGuidance?.guidance, clearClinicalGuidance));

    document.querySelectorAll('[data-search-example]').forEach(button => {
      button.addEventListener('click', () => {
        const value = clean(button.dataset.searchExample);
        button.closest('details').open = false;
        el.icdSearch.value = value;
        updateSearchClear();
        el.icdSearch.focus();
        state.suggestionOpen = true;
        void runSearch(value);
      });
    });

    document.addEventListener('pointerdown', event => {
      if (event.target.closest('#icdSearchBox') || event.target.closest('#icdSuggestions') || event.target.closest('#icdClarificationPanel') || event.target.closest('#icdAiConsent') || event.target.closest('#icdUnderstandTerm') || event.target.closest('#icdAiCancel') || event.target.closest('#icdMemoryTools') || event.target.closest('#icdMemoryReview')) return;
      state.suggestionOpen = false;
      renderSuggestions();
    });

    document.addEventListener('keydown', event => {
      const target = event.target;
      const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target?.isContentEditable;
      const commandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const slash = event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (commandK || slash) {
        event.preventDefault();
        el.icdSearch.focus();
        el.icdSearch.select();
        if (clean(el.icdSearch.value).length >= 2) { state.suggestionOpen = true; renderSuggestions(); }
      }
    });

    el.menuButton?.addEventListener('click', () => { el.sidebar.classList.add('is-open'); el.sidebarBackdrop.hidden = false; });
    const closeSidebar = () => { el.sidebar.classList.remove('is-open'); el.sidebarBackdrop.hidden = true; };
    el.sidebarClose?.addEventListener('click', closeSidebar);
    el.sidebarBackdrop?.addEventListener('click', closeSidebar);

    el.logoutButton?.addEventListener('click', async () => {
      el.logoutButton.disabled = true;
      try {
        const response = await fetch('/api/auth', { method:'DELETE', credentials:'same-origin', headers:{ Accept:'application/json' } });
        if (!response.ok) throw new Error('Logout failed');
        location.replace('/landing.html');
      } catch {
        el.logoutButton.disabled = false;
        showToast('Dalja nuk u krye. Provo përsëri.');
      }
    });

    window.addEventListener('hashchange', () => {
      const code = readHash();
      if (!code) return;
      void openHashCode(code);
    });
  }

  async function loadWorkspace() {
    el.icdRetryButton.hidden = true;
    const requestId = state.requestId;
    const hash = readHash();
    try {
      if (!workspaceReady) {
        const authPayload = await ensureAuth();
        workspaceReady = true;
        el.icdSearch.disabled = false;
        loadStoredSearchSeed();
        loadStoredHotSearch();
        installTerminologyTools();
        void syncProfileChrome(authPayload).catch(() => {});
      }

      await loadNav();
      render();
      if (state.requestId === requestId) {
        if (hash) await openHashCode(hash);
        else if (state.chapters.length) selectChapter(clean(state.chapters[0].code));
      }
      void loadClinicalIndex();
      void warmTerminologyMemory();
      void warmHotSearch();
      scheduleSearchSeedWarmup();
    } catch (error) {
      setStatus(error?.message || 'ICD-10 nuk u ngarkua.', 'error');
      el.sourceStatus.textContent = 'I palidhur';
      el.icdRetryButton.hidden = false;
    } finally {
      el.appShell.setAttribute('aria-busy', 'false');
    }
  }

  function boot() {
    loadSharedSidebarTaxonomy();
    bindElements();
    bindEvents();
    bootstrapDomHotQuick();
    render();
    el.icdRetryButton.addEventListener('click', () => void loadWorkspace());
    navigator.serviceWorker?.addEventListener('message', event => {
      if (event.data?.type === 'MEDINDEX_WORKSPACE_SESSION_ENDED') redirectToLogin();
      if (event.data?.type !== 'MEDINDEX_AUTH_RESTORED') return;
      window.DRxDeviceReachable = true;
      window.dispatchEvent(new CustomEvent('drx:device-network', {detail:{online:true}}));
    });
    void ensureLexical().catch(() => {});
    void loadWorkspace();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once:true });
  else boot();
})();
