(() => {
  'use strict';

  /* E njëjta gjuhë ikonash si te Barnat: 24×24, vijë me `currentColor`.
     Shenjat `›` dhe `⌃` merrnin formë nga fonti, jo nga sistemi. */
  const ATC_ICON = body => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const ICON_CHEVRON_RIGHT = ATC_ICON('<path d="M9.5 5.5 16 12l-6.5 6.5"/>');
  const ICON_CHECK = ATC_ICON('<path d="m5 12 4 4 10-10"/>');

  // Static artwork for the 14 top-level groups. The code and name always
  // come from the catalog, including when a new group has no artwork yet.
  const GROUP_SYMBOLS = Object.freeze({
    A:'<path d="M8 2v3.5c0 2 2.5 2.6 2.5 5.4 0 2-1.7 3.1-3.4 3.1H6a3.5 3.5 0 0 0-3.5 3.5V22m3 0v-3.5c0-1.3 1.1-2 2.3-1.4 2.1 1 3.5 3.2 6.8 3.2 4.1 0 7-3.6 7-8.6 0-4.4-2.6-7.4-6-7.4-2 0-2.8 1.7-3.9 1.3-.6-.2-.7-.9-.7-1.6V2"/><path d="M18 11c.4 2.7-.6 5-2.9 5.8"/>',
    B:'<path d="M12 2S4.5 10 4.5 14a7.5 7.5 0 0 0 15 0C19.5 10 12 2 12 2Z"/><path d="M8 14a4 4 0 0 0 4 4"/>',
    C:'<path d="M4 11C-.5 4 7.6-.6 12 6 16.4-.6 24.5 4 20 11M5 15l7 6 7-6"/><path d="M2 12h6l2-3 3 7 2-4h7"/>',
    D:'<path d="M2 7c3-4 7 4 10 0s7 4 10 0v12H2ZM2 12c3-4 7 4 10 0s7 4 10 0M7 3v5m10-5v5"/>',
    G:'<path d="M10 8C10 2 3 1 2 9c-1 6 5 9 7 5l-1-3 2-3Zm4 0c0-6 7-7 8 1 1 6-5 9-7 5l1-3-2-3ZM8 11c3 0 3 4 3 10m5-10c-3 0-3 4-3 10"/>',
    H:'<path d="M12 10C10 7 6 3 4 5s1 6 1 8-2 6 1 7 4-5 6-5 3 6 6 5 1-5 1-7 3-6 1-8-6 2-8 5Zm0-7v3m0 13v2"/>',
    J:'<rect x="3" y="7" width="18" height="10" rx="5" transform="rotate(-40 12 12)"/><path d="m8 14 2-1m4-3 2-1M3 7l2 1m2-5 1 2m11 11 2 1m-6 2 1 2"/>',
    L:'<path d="M12 2c3 2 6 3 9 3 0 9-2 13-9 17C5 18 3 14 3 5c3 0 6-1 9-3Z"/><path d="M12 8v7m-3.5-3.5h7"/>',
    M:'<path d="M14 5a3 3 0 1 1 6 0 3 3 0 1 1-1 6h-2l-6 6v2a3 3 0 1 1-6 0 3 3 0 1 1 0-6h2l7-7Z"/>',
    N:'<path d="M12 5a3 3 0 0 0-6 0 4 4 0 0 0-2.5 6.5A4.5 4.5 0 0 0 6 19a3.2 3.2 0 0 0 6-.8Zm0 0a3 3 0 0 1 6 0 4 4 0 0 1 2.5 6.5A4.5 4.5 0 0 1 18 19a3.2 3.2 0 0 1-6-.8M6 5q0 3 2 3m10-3q0 3-2 3M8 14q1-3 4-3m4 5q0-3-4-3"/>',
    P:'<rect x="7" y="6" width="10" height="15" rx="5"/><path d="m9 6-2-3m8 3 2-3M3 7l4 4m10 0 4-4M3 14h4m10 0h4M3 21l4-4m10 0 4 4M7 11h10m-5 0v10"/>',
    R:'<path d="M12 2v8l-5 4m5-4 5 4M8 6C5 7 2 13 2 19c0 4 8 1 8-2V7q0-2-2-1Zm8 0c3 1 6 7 6 13 0 4-8 1-8-2V7q0-2 2-1Z"/>',
    S:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/>',
    V:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="M8 6V3h8v3m-4 4v7m-3.5-3.5h7"/>',
  });

  const SEARCH_ALIASES = Object.freeze({
    'dhimbje':['N02'], 'analgjezik':['N02'], 'qetesues dhimbjeje':['N02'],
    'migrene':['N02C'], 'migrenë':['N02C'],
    'tension':['C02','C09'], 'hipertension':['C02','C09'], 'presion':['C02','C09'],
    'kolesterol':['C10'], 'lipide':['C10'],
    'diabet':['A10'], 'insuline':['A10A'], 'insulinë':['A10A'],
    'antibiotik':['J01'], 'antibakterial':['J01'], 'infeksion bakterial':['J01'],
    'antifungal':['J02','D01'], 'antimykotik':['J02','D01'],
    'astme':['R03'], 'astmë':['R03'], 'bronkodilator':['R03'],
    'kolle':['R05'], 'kollë':['R05'], 'ftohje':['R05'],
    'alergji':['R06'], 'antihistaminik':['R06'],
    'depresion':['N06A'], 'antidepresiv':['N06A'],
    'ankth':['N05B'], 'anksiolitik':['N05B'],
    'epilepsi':['N03'], 'antiepileptik':['N03'],
    'parkinson':['N04'], 'anestezi':['N01'], 'anestetik':['N01'],
    'tiroide':['H03'], 'gjender tiroide':['H03'],
    'kortikosteroid':['H02','D07'],
    'kontracepsion':['G03A'], 'prostate':['G04C'], 'prostatë':['G04C'],
    'osteoporoze':['M05'], 'osteoporozë':['M05'], 'kocka':['M05'],
    'sy':['S01'], 'vesh':['S02'], 'veshë':['S02'],
  });

  const state = {
    group:'',
    category:'',
    subdivision:'',
    query:'',
    counts:null,
    age:null,
  };

  const $ = id => document.getElementById(id);
  const el = {
    appShell:$('appShell'), sidebar:$('sidebar'), sidebarBackdrop:$('sidebarBackdrop'), menuButton:$('menuButton'), sidebarClose:$('sidebarClose'),
    logoutButton:$('logoutButton'), sourceStatus:$('sourceStatus'), syncText:$('syncText'), searchShortcut:$('searchShortcut'),
    metricGroups:$('metricGroups'), metricCategories:$('metricCategories'), metricClassified:$('metricClassified'), metricCoverage:$('metricCoverage'), metricUnclassified:$('metricUnclassified'),
    atcSearch:$('atcSearch'), clearSearchButton:$('clearSearchButton'), atcStatusText:$('atcStatusText'),
    selection:$('atcSelection'), categoryPanelTitle:$('categoryPanelTitle'), categoryContext:$('atcCategoryContext'), categoryList:$('categoryList'),
    atcWorkspace:$('atcWorkspace'), ages:$('atcAges'), resetAge:$('atcAgeReset'),
    groupSelect:$('atcGroupSelect'), showCategories:$('atcShowCategories'), categoryValue:$('atcCategoryValue'),
    picker:$('atcCategoryPicker'), closeCategories:$('atcCloseCategories'), categorySearch:$('atcCategorySearch'), categoryEmpty:$('atcCategoryEmpty'),
    categoryView:$('categoryView'), searchResultsView:$('searchResultsView'), searchResultCount:$('searchResultCount'), searchResults:$('searchResults'),
    atcPath:$('atcPath'), atcPathItems:$('atcPathItems'), atcPathRegistry:$('atcPathRegistry'), toast:$('toast'),
  };

  const medicines = window.DRxAtcDrugs.create(fetchJson, moveFocus, code => {
    el.atcPathRegistry.href = registryUrl(code);
  });

  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const escapeHtml = value => clean(value).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const normalize = value => clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('sq');
  const groups = () => window.MEDINDEX_ATC_GROUPS && typeof window.MEDINDEX_ATC_GROUPS === 'object' ? window.MEDINDEX_ATC_GROUPS : {};
  const categories = () => window.MEDINDEX_ATC_SUBGROUPS && typeof window.MEDINDEX_ATC_SUBGROUPS === 'object' ? window.MEDINDEX_ATC_SUBGROUPS : {};
  const subdivisions = () => window.MEDINDEX_ATC_SUBDIVISIONS && typeof window.MEDINDEX_ATC_SUBDIVISIONS === 'object' ? window.MEDINDEX_ATC_SUBDIVISIONS : {};
  const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
  const formatNumber = value => Number(value || 0).toLocaleString('sq-XK');

  async function fetchJson(url, options = {}, timeoutMs = 7000) {
    const { signal, ...requestOptions } = options;
    const controller = new AbortController();
    const requestSignal = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        credentials:'same-origin',
        cache:'no-store',
        ...requestOptions,
        signal:requestSignal,
        headers:{ Accept:'application/json', ...(options.headers || {}) },
      });
      const payload = await response.json().catch(() => ({}));
      if (response.status === 401 || response.status === 403) {
        redirectToLogin();
        throw new Error('Sesioni nuk është aktiv.');
      }
      if (!response.ok) throw new Error(payload.error || `Gabim ${response.status}`);
      return { payload, response };
    } finally {
      clearTimeout(timer);
    }
  }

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

  function redirectToLogin() {
    const target = new URL('/landing.html', location.origin);
    target.searchParams.set('return', location.pathname + location.search + location.hash);
    location.replace(target.pathname + target.search);
  }

  async function ensureAuth() {
    const { payload } = await fetchJson('/api/auth', {}, 4200);
    if (!payload.authenticated) {
      redirectToLogin();
      throw new Error('Sesioni nuk është aktiv.');
    }
    return payload;
  }

  function categoryEntries(groupCode) {
    return Object.entries(categories())
      .filter(([code]) => code.startsWith(groupCode) && code.length === 3)
      .sort(([a],[b]) => a.localeCompare(b, 'sq'));
  }

  function subdivisionEntries(categoryCode) {
    return Object.entries(subdivisions())
      .filter(([code]) => code.startsWith(categoryCode) && (code.length === 4 || code.length === 5))
      .sort(([a],[b]) => a.length - b.length || a.localeCompare(b, 'sq'));
  }

  function drugCount(code) {
    const counts = code.length === 1 ? state.counts?.groupCounts : state.counts?.counts;
    const count = counts?.[code];
    return Number.isSafeInteger(count) && count >= 0 ? count : null;
  }

  function countLabel(count) {
    return `${formatNumber(count)} ${count === 1 ? 'bar' : 'barna'}`;
  }

  function categoryDrugCount(code, largest) {
    const count = drugCount(code);
    if (count === null) return `${subdivisionEntries(code).length} nënndarje`;
    // Relative size within this anatomical group, never a clinical rating.
    const meter = largest > 0 ? `<svg class="category-meter" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="4" rx="2"/><rect width="${count / largest * 100}" height="4" rx="2"/>
    </svg>` : '';
    return countLabel(count) + meter;
  }

  function registryUrl(code) {
    const url = new URL('/index.html', location.origin);
    if (code) url.searchParams.set('atc', code);
    medicines.applyFilters(url.searchParams, state.age);
    return url.pathname + url.search;
  }

  function readHash() {
    const hashValue = decodeURIComponent(location.hash.slice(1) || '');
    const queryValue = new URLSearchParams(location.search).get('atc') || '';
    const raw = clean(hashValue || queryValue).toUpperCase().replace(/\s+/g, '');
    if (/^[A-Z]\d{2}[A-Z]{2}\d{2}$/.test(raw)) {
      const subdivision = raw.slice(0,5);
      return { group:raw.charAt(0), category:raw.slice(0,3), subdivision:subdivisions()[subdivision] ? subdivision : '' };
    }
    if (/^[A-Z]\d{2}[A-Z]{1,2}$/.test(raw)) {
      return { group:raw.charAt(0), category:raw.slice(0,3), subdivision:subdivisions()[raw] ? raw : '' };
    }
    if (/^[A-Z]\d{2}$/.test(raw)) return { group:raw.charAt(0), category:raw, subdivision:'' };
    if (/^[A-Z]$/.test(raw)) return { group:raw, category:'', subdivision:'' };
    return { group:'', category:'', subdivision:'' };
  }

  function writeHash(code) {
    const url = new URL(location.href);
    url.searchParams.delete('atc');
    url.hash = code ? encodeURIComponent(code) : '';
    history.replaceState(code ? { atc:code } : {}, '', url.pathname + url.search + url.hash);
  }

  function renderHero() {
    const code = state.subdivision || state.category || state.group;
    const name = pathName(code) || groups()[state.group] || '';
    const level = code.length === 1 ? 'Grupi anatomik'
      : code.length === 3 ? 'Kategoria terapeutike'
        : code.length === 4 ? 'Nënndarja farmakologjike'
          : 'Nënndarja kimike';
    const symbol = GROUP_SYMBOLS[state.group] || GROUP_SYMBOLS.V;
    el.selection.innerHTML = `
      <span class="atc-emblem" aria-hidden="true">${ATC_ICON(symbol)}</span>
      <div class="hero-copy">
        <small><span class="hero-code">${escapeHtml(code)}</span>${escapeHtml(level)}</small>
        <h2>${escapeHtml(name)}</h2>
      </div>`;
  }

  function largestCategory(entries) {
    return Math.max(0, ...entries.map(([code]) => drugCount(code) ?? 0));
  }

  // Entries are ordered by depth. Retain a chemical code directly below
  // its category if the catalog does not include an intermediate parent.
  function categoryTree(group) {
    const nodes = new Map();
    for (const [code, name] of [...categoryEntries(group), ...subdivisionEntries(group)]) {
      const node = {code, name, children:[]};
      const parent = nodes.get(code.slice(0,-1)) || nodes.get(code.slice(0,3));
      if (parent) parent.children.push(node);
      nodes.set(code, node);
    }
    return [...nodes.values()].filter(node => node.code.length === 3);
  }

  // Both fields use the same keyboard, search and focus behaviour.
  let pickerTrigger;
  function groupCount(code) {
    const total = drugCount(code);
    return total === null ? '' : countLabel(total);
  }

  function renderGroupChoices(query) {
    const entries = Object.entries(groups()).filter(([code, name]) => normalize(`${code} ${name}`).includes(query));
    el.categoryContext.textContent = `${entries.length} ${entries.length === 1 ? 'grup' : 'grupe'}`;
    el.categoryList.innerHTML = entries.map(([code, name]) => {
      const current = state.group === code;
      return `<li class="atc-option">
        <a href="#${code}" class="atc-category-choice" data-group-choice="${code}" ${current ? 'aria-current="location"' : ''}>
          <span class="atc-anatomy" aria-hidden="true">${ATC_ICON(GROUP_SYMBOLS[code] || GROUP_SYMBOLS.V)}</span>
          <span class="atc-anatomy-code">${code}</span>
          <strong>${escapeHtml(name)}</strong>
          <small class="category-count">${groupCount(code)}</small>
          ${current ? ICON_CHECK : ''}
        </a>
      </li>`;
    }).join('');
    el.categoryList.scrollTop = 0;
    el.categoryEmpty.hidden = entries.length > 0;
  }

  function renderCategories() {
    const query = normalize(el.categorySearch.value);
    if (pickerTrigger === el.groupSelect) return renderGroupChoices(query);
    const active = state.subdivision || state.category || state.group;
    const largest = largestCategory(categoryEntries(state.group));
    const branches = categoryTree(state.group);

    // Search within this group. Keep ancestors visible even when only a
    // grandchild matches, and allow browsing all children of a matching node.
    function row({code, name, children}, needle) {
      const match = normalize(`${code} ${name}`).includes(needle);
      const nested = children.map(child => row(child, match ? '' : needle)).join('');
      if (!match && !nested) return '';
      const selected = code === active;
      const inPath = active.startsWith(code);
      const expanded = query ? !match : inPath;
      const isCategory = code.length === 3;
      const attribute = isCategory ? 'data-category-code' : code.length > 3 ? 'data-subdivision-code' : 'data-all-categories';
      const count = isCategory ? `<small class="category-count">${categoryDrugCount(code, largest)}</small>` : '';
      return `<li class="category-row${inPath ? ' is-active' : ''}" data-category-card="${code}">
        <div class="atc-option">
          <a class="atc-category-choice" href="#${code}" ${attribute}="${code}" ${selected ? 'aria-current="location"' : ''}>
            <span class="atc-option-code">${code}</span>
            <span class="category-copy"><strong>${escapeHtml(name)}</strong></span>
            ${count}
            ${selected ? ICON_CHECK : ''}
          </a>
          ${nested ? `<button type="button" data-expand-category="${code}" aria-label="Nënndarjet e ${code}" aria-expanded="${expanded}" aria-controls="atc-branch-${code}">${ICON_CHEVRON_RIGHT}</button>` : ''}
        </div>
        ${nested ? `<ul id="atc-branch-${code}" ${expanded ? '' : 'hidden'}>${nested}</ul>` : ''}
      </li>`;
    }

    const matches = branches.map(branch => row(branch, query)).filter(Boolean);
    const reset = query ? '' : row({code:state.group, name:'Të gjitha kategoritë', children:[]}, '');
    el.categoryContext.textContent = `${matches.length} kategori`;
    el.categoryList.innerHTML = reset + matches.join('');
    el.categoryList.scrollTop = 0;
    el.categoryEmpty.hidden = matches.length > 0;
  }

  function positionPicker() {
    if (!el.picker.open) return;
    const anchor = pickerTrigger.getBoundingClientRect();
    const viewport = window.visualViewport;
    const height = viewport?.height ?? innerHeight;
    const offset = viewport?.offsetTop ?? 0;
    // Leave the trigger visible when possible. A virtual keyboard or a short
    // landscape viewport gets the full usable height for the same list.
    const top = height - (anchor.bottom - offset) < 335 ? offset + 8 : Math.max(offset, anchor.bottom) + 8;
    el.picker.style.setProperty('--picker-top', `${top}px`);
    const width = document.documentElement.clientWidth;
    const panel = Math.min(520, width - 24);
    const left = pickerTrigger === el.groupSelect ? anchor.left : anchor.right - panel;
    el.picker.style.setProperty('--picker-left', `${Math.max(12, Math.min(left, width - panel - 12))}px`);
    el.picker.style.setProperty('--picker-height', `${height}px`);
    el.picker.style.setProperty('--picker-offset', `${offset}px`);
    el.picker.style.setProperty('--picker-space', `${height + offset - top - 12}px`);
  }

  function openCategories(trigger) {
    pickerTrigger = trigger;
    const groupMode = trigger === el.groupSelect;
    el.picker.dataset.mode = groupMode ? 'groups' : 'categories';
    el.categorySearch.value = '';
    el.categorySearch.placeholder = groupMode ? 'Kërko grupin ose kodin…' : 'Kërko kategorinë ose nënndarjen…';
    el.categorySearch.setAttribute('aria-label', groupMode ? 'Kërko grupin anatomik' : 'Kërko në kategoritë e grupit');
    el.closeCategories.setAttribute('aria-label', groupMode ? 'Mbyll grupet' : 'Mbyll kategoritë');
    el.categoryEmpty.textContent = groupMode ? 'Nuk u gjet asnjë grup.' : 'Nuk u gjet asnjë kategori ose nënndarje në këtë grup.';
    $('atcCategoryGuide').hidden = groupMode;
    el.categoryPanelTitle.textContent = groupMode ? 'Grupet anatomike' : `${state.group} · ${groups()[state.group]}`;
    renderCategories();
    trigger.setAttribute('aria-expanded','true');
    el.picker.showModal();
    positionPicker();
    el.categoryPanelTitle.focus({preventScroll:true});
    const selected = el.categoryList.querySelector('[aria-current]');
    if (selected) selected.scrollIntoView({block:'nearest'});
  }

  function closeCategories() {
    if (!el.picker.open) return;
    el.picker.close();
    pickerTrigger.setAttribute('aria-expanded','false');
    pickerTrigger.focus({preventScroll:true});
  }

  function toggleBranch(button) {
    const list = $(button.getAttribute('aria-controls'));
    list.hidden = !list.hidden;
    button.setAttribute('aria-expanded', String(!list.hidden));
    if (!list.hidden) {
      // Reveal the start of the sublist without losing the parent row.
      const first = list.querySelector('.atc-option');
      const gap = first.getBoundingClientRect().bottom - el.categoryList.getBoundingClientRect().bottom;
      if (gap > 0) el.categoryList.scrollTop += gap + 8;
    }
  }

  function pickerKeys(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCategories();
      return;
    }
    if (event.target === el.categorySearch && event.key === 'Enter' && !event.isComposing) {
      const matches = el.categoryList.querySelectorAll('.atc-category-choice');
      if (matches.length === 1) {
        event.preventDefault();
        matches[0].click();
      }
      return;
    }
    if (event.target === el.categorySearch && !['ArrowDown','ArrowUp'].includes(event.key)) return;
    if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      if (moveFocus(el.categoryList, '.atc-category-choice', event.key)) event.preventDefault();
      return;
    }
    const row = event.target.closest('.category-row');
    if (!row || !['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    const toggle = row.querySelector(':scope > .atc-option button');
    const open = toggle?.getAttribute('aria-expanded') === 'true';
    if (toggle && open === (event.key === 'ArrowLeft')) toggleBranch(toggle);
    else if (event.key === 'ArrowRight') row.querySelector(':scope > ul a')?.focus();
    else row.parentElement.closest('.category-row')?.querySelector('a')?.focus();
  }

  function bindCategoryPicker() {
    for (const trigger of [el.groupSelect,el.showCategories]) {
      trigger.addEventListener('click', () => openCategories(trigger));
      trigger.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown') return;
        event.preventDefault();
        openCategories(trigger);
        el.categorySearch.focus({preventScroll:true});
      });
    }
    el.closeCategories.addEventListener('click', closeCategories);
    el.picker.addEventListener('cancel', event => {
      event.preventDefault();
      closeCategories();
    });
    el.picker.addEventListener('click', event => {
      if (event.target !== el.picker) return;
      const box = el.picker.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) closeCategories();
    });
    window.addEventListener('resize', positionPicker);
    window.visualViewport?.addEventListener('resize', positionPicker);
    window.visualViewport?.addEventListener('scroll', positionPicker);
    el.picker.addEventListener('keydown', pickerKeys);
    el.categorySearch.addEventListener('input', renderCategories);
    el.categoryList.addEventListener('click', event => {
      const toggle = event.target.closest('[data-expand-category]');
      if (toggle) return toggleBranch(toggle);
      const choice = event.target.closest('.atc-category-choice');
      if (!choice || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const code = choice.dataset.subdivisionCode || choice.dataset.categoryCode;
      closeCategories();
      if (choice.dataset.groupChoice) selectGroup(choice.dataset.groupChoice, {reveal:false});
      else if (!code) selectGroup(state.group);
      else selectCategory(code.slice(0,3), code.length > 3 ? code : '');
    });
  }

  function pathName(code) {
    if (!code) return '';
    if (code.length === 1) return groups()[code] || '';
    if (code.length === 3) return categories()[code] || '';
    return subdivisions()[code] || '';
  }

  function activePathCodes() {
    const codes = [];
    if (state.group) codes.push(state.group);
    if (state.category) codes.push(state.category);
    if (state.subdivision) {
      const level4 = state.subdivision.slice(0,4);
      if (subdivisions()[level4] && !codes.includes(level4)) codes.push(level4);
      const level5 = state.subdivision.slice(0,5);
      if (state.subdivision.length >= 5 && subdivisions()[level5] && !codes.includes(level5)) codes.push(level5);
    }
    return codes;
  }

  function renderPath() {
    const codes = activePathCodes();
    el.atcPathItems.innerHTML = codes.map((code,index) => {
      const name = pathName(code);
      const current = index === codes.length - 1;
      return `${index ? `<span class="atc-path-sep" aria-hidden="true">${ICON_CHEVRON_RIGHT}</span>` : ''}<button class="atc-path-node ${current ? 'is-current' : ''}" type="button" data-path-code="${escapeHtml(code)}" title="${escapeHtml(name)}" ${current ? 'aria-current="location"' : ''}><strong>${escapeHtml(code)}</strong><span>${escapeHtml(name)}</span></button>`;
    }).join('');
    el.atcPath.hidden = codes.length < 2;
  }

  function syncSidebar() {
    window.DRxSidebarTaxonomy?.syncAtc?.();
  }

  function updateMedicines() {
    const code = state.subdivision || state.category || state.group;
    const key = el.ages.querySelector(':checked').value;
    state.age = medicines.ageForKey(key);
    // Counts in the catalog cover all ages, even when the medicine list is filtered.
    el.atcWorkspace.dataset.age = key;
    el.picker.dataset.age = key;
    medicines.select(code, state.age);
  }

  function renderClassification() {
    if (!state.group || !groups()[state.group]) state.group = Object.keys(groups())[0] || 'A';
    el.groupSelect.value = state.group;
    $('atcGroupCode').textContent = state.group;
    $('atcGroupValue').textContent = groups()[state.group];
    el.groupSelect.title = `${state.group} — ${groups()[state.group]}`;
    syncSidebar();
    renderHero();
    const code = state.subdivision || state.category;
    el.categoryValue.textContent = code ? `${code} — ${pathName(code)}` : 'Të gjitha kategoritë';
    el.showCategories.title = el.categoryValue.textContent;
    renderPath();
    updateMedicines();
    el.metricGroups.textContent = String(Object.keys(groups()).length);
    const totalCategories = Object.keys(categories()).length;
    el.metricCategories.textContent = String(totalCategories);
    el.atcStatusText.textContent = state.category
      ? `${state.category} — ${categories()[state.category] || 'Kategoria ATC'}`
      : `${state.group} — ${groups()[state.group] || 'Grupi ATC'}`;
  }

  function searchCatalog(query) {
    const needle = normalize(query);
    if (!needle) return [];
    const result = [];
    const seen = new Set();
    const add = item => {
      if (!item?.code || seen.has(item.code)) return;
      seen.add(item.code);
      result.push(item);
    };
    const aliasCodes = needle.length >= 3
      ? Object.entries(SEARCH_ALIASES)
          .filter(([alias]) => normalize(alias).includes(needle) || needle.includes(normalize(alias)))
          .flatMap(([,codes]) => codes)
      : [];

    const score = (code, name) => {
      const codeText = normalize(code), nameText = normalize(name);
      if (codeText === needle) return 0;
      if (codeText.startsWith(needle)) return 1;
      if (nameText.startsWith(needle)) return 2;
      if (nameText.includes(needle)) return 3;
      return 9;
    };

    const direct = [];
    for (const [code,name] of Object.entries(groups())) {
      if (normalize(`${code} ${name}`).includes(needle)) direct.push({ type:'Grup', code, name, group:code, category:'', subdivision:'', score:score(code,name) });
    }
    for (const [code,name] of Object.entries(categories())) {
      if (normalize(`${code} ${name}`).includes(needle)) direct.push({ type:'Kategori', code, name, group:code.charAt(0), category:code, subdivision:'', score:score(code,name) });
    }
    for (const [code,name] of Object.entries(subdivisions())) {
      if (normalize(`${code} ${name}`).includes(needle)) direct.push({ type:'Nënndarje', code, name, group:code.charAt(0), category:code.slice(0,3), subdivision:code, score:score(code,name) });
    }
    direct.sort((a,b) => a.score - b.score || a.code.localeCompare(b.code,'sq')).forEach(add);

    aliasCodes.forEach(code => {
      const name = groups()[code] || categories()[code] || subdivisions()[code];
      if (!name) return;
      add({
        type:code.length === 1 ? 'Grup' : code.length === 3 ? 'Kategori' : 'Nënndarje',
        code, name, group:code.charAt(0), category:code.length >= 3 ? code.slice(0,3) : '', subdivision:code.length > 3 ? code : ''
      });
    });
    return result.slice(0,80);
  }


  function searchCount(code) {
    const count = drugCount(code);
    return count === null ? '' : `<small>${countLabel(count)}</small>`;
  }

  function moveFocus(container, selector, key) {
    const items = [...container.querySelectorAll(selector)].filter(node => node.offsetParent !== null);
    if (!items.length) return false;
    const current = items.indexOf(document.activeElement);
    let next = current;
    if (key === 'Home') next = 0;
    else if (key === 'End') next = items.length - 1;
    else if (key === 'ArrowDown' || key === 'ArrowRight') next = current < 0 ? 0 : Math.min(items.length - 1, current + 1);
    else if (key === 'ArrowUp' || key === 'ArrowLeft') next = current < 0 ? items.length - 1 : Math.max(0, current - 1);
    else return false;
    items[next]?.focus({ preventScroll:true });
    items[next]?.scrollIntoView({ block:'nearest', inline:'nearest' });
    return true;
  }

  function renderSearchResults() {
    const results = searchCatalog(state.query);
    el.categoryView.hidden = true;
    el.searchResultsView.hidden = false;
    el.searchResultCount.textContent = String(results.length);
    el.atcStatusText.textContent = results.length
      ? `${results.length} rezultate për “${state.query}”`
      : `Asnjë rezultat për “${state.query}”`;
    el.searchResults.innerHTML = results.length ? results.map(item => `
      <button class="search-result" type="button" data-search-code="${escapeHtml(item.code)}" data-search-group="${escapeHtml(item.group)}" data-search-category="${escapeHtml(item.category)}" data-search-subdivision="${escapeHtml(item.subdivision)}">
        <span class="search-result-code">${escapeHtml(item.code)}</span>
        <span class="search-result-copy"><strong>${escapeHtml(item.name)}</strong><small>${item.category ? `${escapeHtml(groups()[item.group] || '')}` : `${categoryEntries(item.group).length} kategori terapeutike`}</small></span>
        <span class="search-result-meta"><b>${escapeHtml(item.type)}</b>${searchCount(item.code)}</span>
      </button>`).join('') : '<div class="empty-state">Provo një kod si <strong>N02</strong> ose një term si <strong>diabet</strong>, <strong>antibiotik</strong>, <strong>respirator</strong>.</div>';
  }

  function applySearch() {
    state.query = clean(el.atcSearch.value);
    el.clearSearchButton.hidden = !state.query;
    if (state.query) renderSearchResults();
    else {
      el.categoryView.hidden = false;
      el.searchResultsView.hidden = true;
      renderClassification();
    }
  }

  function selectGroup(code, { updateHash = true, reveal = true } = {}) {
    if (!groups()[code]) return;
    state.group = code;
    state.category = '';
    state.subdivision = '';
    state.query = '';
    el.atcSearch.value = '';
    el.clearSearchButton.hidden = true;
    el.categoryView.hidden = false;
    el.searchResultsView.hidden = true;
    if (updateHash) writeHash(code);
    renderClassification();
    if (reveal) medicines.reveal();
  }

  function selectCategory(code, subdivision = '', { updateHash = true } = {}) {
    if (!categories()[code]) return;
    state.group = code.charAt(0);
    state.category = code;
    state.subdivision = subdivision;
    state.query = '';
    el.atcSearch.value = '';
    el.clearSearchButton.hidden = true;
    el.categoryView.hidden = false;
    el.searchResultsView.hidden = true;
    if (updateHash) writeHash(subdivision || code);
    renderClassification();
    medicines.reveal();
  }

  async function loadCounts() {
    try {
      const { payload, response } = await fetchJson('/api/atc-counts', {}, 7000);
      state.counts = payload;
      const total = number(payload.total);
      const classified = number(payload.classifiedTotal);
      const unclassified = number(payload.unclassifiedTotal);
      const coverage = total ? ((classified / total) * 100).toFixed(1) : '100.0';
      el.metricClassified.textContent = formatNumber(classified);
      el.metricUnclassified.textContent = formatNumber(unclassified);
      el.metricCoverage.textContent = `${coverage}% e regjistrit`;
      const source = response.headers.get('X-MedIndex-Data-Source') || payload.source || 'Supabase';
      const sourceLabel = /supabase/i.test(source) ? 'Supabase' : clean(source);
      el.sourceStatus.textContent = `${sourceLabel} · aktiv`;
      el.syncText.textContent = 'Supabase';
      // Patch only the counts. Late responses must not replace a focused
      // category, a search result, or the selected medicine list.
      const largest = largestCategory(categoryEntries(state.group));
      for (const link of el.categoryList.querySelectorAll('[data-group-choice]')) {
        link.querySelector('.category-count').textContent = groupCount(link.dataset.groupChoice);
      }
      for (const button of el.categoryList.querySelectorAll('[data-category-code]')) {
        button.querySelector('.category-count').innerHTML = categoryDrugCount(button.dataset.categoryCode, largest);
      }
      for (const button of el.searchResults.querySelectorAll('[data-search-code]')) {
        button.querySelector('.search-result-meta').insertAdjacentHTML('beforeend', searchCount(button.dataset.searchCode));
      }
    } catch (error) {
      console.warn('ATC counts unavailable:', error);
      el.metricClassified.textContent = '—';
      el.metricUnclassified.textContent = '—';
      el.metricCoverage.textContent = 'Numërimet s’u ngarkuan';
      el.sourceStatus.textContent = 'Katalogu ATC · aktiv';
      showToast('Klasifikimi u hap, por numërimet e barnave nuk u ngarkuan.');
    }
  }

  function openSidebar() { el.sidebar.classList.add('is-open'); el.sidebarBackdrop.hidden = false; }
  function closeSidebar() { el.sidebar.classList.remove('is-open'); el.sidebarBackdrop.hidden = true; }

  async function logout() {
    el.logoutButton.disabled = true;
    try {
      const response = await fetch('/api/auth', { method:'DELETE', credentials:'same-origin', headers:{ Accept:'application/json' } });
      if (!response.ok) throw new Error('Logout failed');
      location.replace('/landing.html');
    } catch {
      el.logoutButton.disabled = false;
      showToast('Dalja nuk u krye. Provo përsëri.');
    }
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { el.toast.hidden = true; }, 3600);
  }

  function bindEvents() {
    el.ages.addEventListener('change', updateMedicines);
    el.resetAge.addEventListener('click', () => {
      const all = el.ages.querySelector('[value="all"]');
      all.checked = true;
      updateMedicines();
      all.focus();
    });
    bindCategoryPicker();

    el.atcPathItems.addEventListener('click', event => {
      const button = event.target.closest('[data-path-code]');
      if (!button) return;
      const code = button.dataset.pathCode;
      if (code.length === 1) selectGroup(code);
      else selectCategory(code.slice(0,3), code.length > 3 ? code : '');
    });

    el.searchResults.addEventListener('keydown', event => {
      if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
      if (moveFocus(el.searchResults, '[data-search-code]', event.key)) event.preventDefault();
    });

    el.searchResults.addEventListener('click', event => {
      const button = event.target.closest('[data-search-code]');
      if (!button) return;
      const group = button.dataset.searchGroup;
      const category = button.dataset.searchCategory;
      const subdivision = button.dataset.searchSubdivision;
      if (category) selectCategory(category, subdivision);
      else selectGroup(group);
    });

    el.atcSearch.addEventListener('input', applySearch);
    el.atcSearch.addEventListener('keydown', event => {
      if (event.key === 'Escape' && el.atcSearch.value) {
        el.atcSearch.value = '';
        applySearch();
        return;
      }
      if (event.key === 'ArrowDown' && state.query) {
        const first = el.searchResults.querySelector('[data-search-code]');
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    el.clearSearchButton.addEventListener('click', () => {
      el.atcSearch.value = '';
      applySearch();
      el.atcSearch.focus();
    });

    window.addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        closeCategories();
        $('atcSubstancePicker').close();
        el.atcSearch.focus();
        el.atcSearch.select();
      }
      if (event.key === 'Escape') closeSidebar();
    });

    window.addEventListener('hashchange', () => {
      closeCategories();
      const next = readHash();
      if (next.category) selectCategory(next.category, next.subdivision, { updateHash:false });
      else if (next.group) selectGroup(next.group, { updateHash:false });
    });

    el.menuButton.addEventListener('click', openSidebar);
    el.sidebarClose.addEventListener('click', closeSidebar);
    el.sidebarBackdrop.addEventListener('click', closeSidebar);
    el.logoutButton.addEventListener('click', logout);
  }

  async function init() {
    loadSharedSidebarTaxonomy();
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
    if (el.searchShortcut) el.searchShortcut.textContent = isMac ? '⌘K' : 'Ctrl K';
    bindEvents();
    const hash = readHash();
    const hadGroup = Boolean(hash.group && groups()[hash.group]);
    state.group = hadGroup ? hash.group : Object.keys(groups())[0] || 'A';
    state.category = hash.category && categories()[hash.category] ? hash.category : '';
    state.subdivision = hash.subdivision && subdivisions()[hash.subdivision] ? hash.subdivision : '';
    if (!hadGroup) writeHash(state.subdivision || state.category || state.group);
    renderClassification();

    try {
      const authPayload = await ensureAuth();
      await syncProfileChrome(authPayload);
      el.appShell.setAttribute('aria-busy', 'false');
      medicines.start();
      void loadCounts();
    } catch (error) {
      console.error('ATC classification bootstrap failed:', error);
      el.appShell.setAttribute('aria-busy', 'false');
      showToast(error?.message || 'Klasifikimi ATC nuk u inicializua.');
    }
  }

  init();
})();
