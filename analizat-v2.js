(() => {
  'use strict';

  const TIER_ORDER = Object.freeze({ core:0, recommended:1, conditional:2, manual:3 });
  const TIER_META = Object.freeze({
    core:{ label:'Bazë', description:'Analizat kryesore të profilit' },
    recommended:{ label:'Të rekomanduara', description:'Analiza që plotësojnë vlerësimin' },
    conditional:{ label:'Sipas rastit', description:'Shëno vetëm ato që indikohen' },
    manual:{ label:'Shtuar manualisht', description:'Të shtuara nga katalogu' },
  });

  const CATALOG_PAGE = 24;
  const state = {
    workspace:'plan',
    datasetLoading:true,
    catalog:{
      tests:[],exams:[],
      filters:{
        analiza:{query:'',group:'',limit:CATALOG_PAGE},
        ekzaminime:{query:'',group:'',limit:CATALOG_PAGE},
      },
    },
    data:null,
    testsById:new Map(),
    categoriesById:new Map(),
    indicationsById:new Map(),
    selectedIndicationIds:new Set(),
    manualTestIds:new Set(),
    excludedTestIds:new Set(),
    optedInTestIds:new Set(),
    profileGroup:'',
    diseaseTerm:'',
    manualTerm:'',
  };

  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
  }[char]));
  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const normalize = value => clean(value)
    .toLocaleLowerCase('sq')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  async function authJson(url = '/api/auth', options = {}, timeoutMs = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        credentials:'same-origin',
        cache:'no-store',
        ...options,
        signal:controller.signal,
        headers:{ Accept:'application/json', ...(options.headers || {}) },
      });
      const payload = await response.json().catch(() => ({}));
      return { response, payload };
    } finally {
      clearTimeout(timer);
    }
  }

  function redirectToLogin() {
    const target = new URL('/landing.html', location.origin);
    target.searchParams.set('return', location.pathname + location.search + location.hash);
    location.replace(target.pathname + target.search);
  }

  async function ensureAuth() {
    const { response, payload } = await authJson();
    const signedOut = response.status === 401
      || response.status === 403
      || (response.ok && payload.authenticated === false);

    if (signedOut) {
      redirectToLogin();
      throw new Error('Sesioni nuk është aktiv.');
    }
    if (!response.ok) throw new Error('Sesioni nuk mund të verifikohet për momentin.');
    if (payload.authenticated !== true) throw new Error('Gjendja e sesionit nuk u konfirmua.');
    return payload;
  }

  function loadRuntime(src, marker) {
    const existing = document.querySelector(`script[${marker}]`);
    if (existing) {
      return new Promise(resolve => {
        if (existing.dataset.loaded === '1') return resolve();
        existing.addEventListener('load', resolve, { once:true });
        setTimeout(resolve, 1800);
      });
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.defer = true;
      script.setAttribute(marker, '1');
      script.addEventListener('load', () => {
        script.dataset.loaded = '1';
        resolve();
      }, { once:true });
      script.addEventListener('error', reject, { once:true });
      document.head.appendChild(script);
    });
  }

  async function syncProfileChrome(payload) {
    await loadRuntime('/medindex-brand-runtime.js?v=drx-brand-v8-profileguard1', 'data-drx-profile-runtime').catch(() => null);
    window.MedIndexProfile?.adoptAccount?.(payload);
    window.dispatchEvent(new CustomEvent('medindex:auth-ready', { detail:payload }));
  }

  function loadSharedSidebarTaxonomy() {
    void loadRuntime('/sidebar-taxonomy-v3.js?v=sidebar-taxonomy-v4', 'data-drx-sidebar-taxonomy');
  }

  function openSidebar() {
    $('#sidebar')?.classList.add('is-open');
    const backdrop = $('#sidebarBackdrop');
    if (backdrop) backdrop.hidden = false;
  }

  function closeSidebar() {
    $('#sidebar')?.classList.remove('is-open');
    const backdrop = $('#sidebarBackdrop');
    if (backdrop) backdrop.hidden = true;
  }

  async function logout() {
    const button = $('#logoutButton');
    if (button) button.disabled = true;
    try {
      const { response } = await authJson('/api/auth', { method:'DELETE' });
      if (!response.ok) throw new Error('Dalja nuk u krye.');
      location.replace('/landing.html');
    } catch {
      if (button) button.disabled = false;
    }
  }

  function bindShell() {
    $('#menuButton')?.addEventListener('click', openSidebar);
    $('#sidebarClose')?.addEventListener('click', closeSidebar);
    $('#sidebarBackdrop')?.addEventListener('click', closeSidebar);
    $('#logoutButton')?.addEventListener('click', logout);

    const shortcut = $('.lab-manual-search kbd');
    if (shortcut && /Mac|iPad|iPhone/.test(navigator.platform || '')) shortcut.textContent = '⌘ K';

    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        if (!$('#labDiseasePopover')?.hidden) {
          closeDiseasePicker();
          $('#labDiseaseTrigger')?.focus();
          return;
        }
        if (!$('#labManualResults')?.hidden) {
          hideManualResults();
          $('#labManualSearch')?.focus();
          return;
        }
        closeSidebar();
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        $(state.workspace === 'plan' ? '#labManualSearch' : '#labCatalogSearch')?.focus();
      }
    });
  }

  async function loadDataset() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      // Keep this catalog revision separate from the device's older lab dataset.
      const response = await fetch('/api/icd?dataset=labs&revision=lab-workups-20261123-v2', {
        credentials:'same-origin',
        cache:'no-store',
        headers:{ Accept:'application/json' },
        signal:controller.signal,
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error || `API ${response.status}`);
      const data = payload?.data;
      if (!data || !Array.isArray(data.tests) || !Array.isArray(data.categories) || !Array.isArray(data.indications)) {
        throw new Error('Dataset-i i analizave nuk është i plotë.');
      }
      if (!data.tests.length || !data.categories.length || !data.indications.length) {
        throw new Error('Katalogu ose profilet klinike janë bosh.');
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  function installDataset(data) {
    state.data = data;
    state.testsById = new Map(data.tests.map(test => [test.id, test]));
    state.categoriesById = new Map(data.categories.map(category => [category.id, category]));
    state.indicationsById = new Map(data.indications.map(indication => [indication.id, indication]));

    $('#labTestTotal').textContent = String(data.tests.length);
    $('#labIndicationTotal').textContent = String(data.indications.length);
    $('#syncText').textContent = data.source || 'Supabase';
    $('#sourceStatus').textContent = `${data.source || 'Supabase'} · ${data.tests.length} analiza · ${data.indications.length} profile klinike`;
    const groupSelect = $('#labProfileGroup');
    if(groupSelect) groupSelect.innerHTML = '<option value="">Të gjitha grupet</option>' + (data.profileGroups || []).map(group=>`<option value="${esc(group.id)}">${esc(group.label)}</option>`).join('');

    indexCatalog(data);
    restoreUrl();
    renderAll();
    renderCatalog();
  }

  function selectedIndications() {
    return [...state.selectedIndicationIds]
      .map(id => state.indicationsById.get(id))
      .filter(Boolean)
      .sort((a, b) => (Number(a.sortOrder) || 100) - (Number(b.sortOrder) || 100));
  }

  function diseaseSearchText(indication) {
    return normalize([
      indication.title,
      indication.titleEn,
      ...(indication.icdCodes || []),
      ...(indication.aliases || []),
      indication.summary,
    ].join(' '));
  }

  function testSearchText(test) {
    return normalize([
      test.formName,
      test.albanianName,
      test.englishName,
      test.category,
      test.whatItShows,
    ].join(' '));
  }

  function indexCatalog(data) {
    const collator = new Intl.Collator('sq', {sensitivity:'base',numeric:true});
    const categories = [...data.categories].filter(category => category.count > 0)
      .sort((a,b) => collator.compare(a.title,b.title));
    $('#labCatalogCategory').innerHTML = '<option value="">Të gjitha kategoritë</option>' + categories
      .map(category => `<option value="${esc(category.id)}">${esc(category.title)}</option>`).join('');
    state.catalog.tests = data.tests.map(test => ({
      test,
      name:catalogWords(test.formName),
      names:catalogWords([test.formName,test.albanianName,test.englishName].join(' ')),
      search:catalogWords(testSearchText(test)),
    }))
      .sort((a,b) => collator.compare(a.test.formName,b.test.formName));

    const exams = new Map();
    for (const profile of data.indications) {
      for (const exam of profileExams(profile)) {
        const key = catalogWords(exam.name);
        if (!key) continue;
        if (!exams.has(key)) exams.set(key,{name:exam.name,contexts:[]});
        exams.get(key).contexts.push({exam,profile});
      }
    }
    const examGroups = new Set(data.indications.filter(profile => profileExams(profile).length).map(profile => profile.group));
    $('#labCatalogProfileGroup').innerHTML = '<option value="">Të gjitha grupet klinike</option>'
      + (data.profileGroups || []).filter(group => examGroups.has(group.id))
        .map(group => `<option value="${esc(group.id)}">${esc(group.label)}</option>`).join('');
    state.catalog.exams = [...exams.values()].map(row => {
      const text = catalogWords(row.name);
      const aliases = [
        /\b(ekg|ecg)\b/.test(text) ? 'ekg ecg elektrokardiogram' : '',
        /\b(ct|cta|angio ct)\b/.test(text) ? 'ct kt skaner tomografi' : '',
        /\b(mri|irm)\b/.test(text) ? 'mri irm rezonance magnetike' : '',
        /\b(ekografi|ultrazeri|eko)\b/.test(text) ? 'ekografi eko ultraze ultrasound' : '',
        /\b(ekokardiografi|ekokardiografia)\b/.test(text) ? 'eko zemre echo ekokardiografi' : '',
        /\b(radiografi|radiografia)\b/.test(text) ? 'rrezet x ray rtg radiografi' : '',
      ].join(' ');
      const contexts = row.contexts.map(({exam,profile}) => ({
        exam,profile,
        search:catalogWords([profile.title,profile.titleEn,...(profile.aliases || []),exam.when,exam.finding].join(' ')),
      }));
      return {...row,nameKey:text,search:`${text} ${aliases}`,contexts};
    }).sort((a,b) => collator.compare(a.name,b.name));
  }

  function catalogWords(value) {
    return normalize(value).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }

  function profileExams(profile) {
    return profile.exams || (profile.assessments || []).map(name => ({name}));
  }

  function setWorkspaceView(view, updateUrl = true) {
    if (!['plan','analiza','ekzaminime'].includes(view)) view = 'plan';
    state.workspace = view;
    const showPlan = view === 'plan';
    $('#labPlanWorkspace').hidden = !showPlan;
    $('#labCatalog').hidden = showPlan;
    $('#labSkip').href = showPlan ? '#labBuilderTitle' : '#labCatalogTitle';
    for (const button of document.querySelectorAll('.lab-workspace-nav [data-lab-view]')) {
      button.setAttribute('aria-pressed',String(button.dataset.labView === view));
    }
    if (!showPlan) {
      const filter = state.catalog.filters[view];
      const labs = view === 'analiza';
      $('#labCatalogSearch').value = filter.query;
      $('#labCatalogCategory').value = labs ? filter.group : '';
      $('#labCatalogProfileGroup').value = labs ? '' : filter.group;
      $('#labCatalogTitle').textContent = labs ? 'Katalogu i analizave' : 'Ekzaminimet shtesë';
      $('#labCatalogIntro').textContent = labs
        ? 'Shfleto të gjitha analizat dhe shtoji në plan sipas nevojës.'
        : 'Gjej ekzaminimin dhe shih kur përdoret për secilën simptomë ose diagnozë.';
      const searchLabel = labs ? 'Kërko analizë' : 'Kërko ekzaminim ose profil';
      $('#labCatalogSearchLabel').textContent = searchLabel;
      $('#labCatalogSearch').placeholder = searchLabel + '…';
      $('#labCatalogCategory').hidden = !labs;
      $('#labCatalogProfileGroup').hidden = labs;
      renderCatalog();
    }
    if (updateUrl) {
      const url = new URL(window.location.href);
      if (showPlan) url.searchParams.delete('view');
      else url.searchParams.set('view',view);
      history.replaceState(null,'',url.pathname + url.search + url.hash);
    }
  }

  function catalogTestMarkup(test, selected, covered) {
    const planned = selected.has(test.id);
    const inPanel = !planned && covered.has(test.id);
    const action = planned ? 'Hiq nga plani' : inPanel ? 'Në panelin e zgjedhur' : 'Shto në plan';
    const category = state.categoriesById.get(test.categoryId)?.title || test.category || 'Laborator';
    const alternateName = [test.albanianName,test.englishName].find(name => name && catalogWords(name) !== catalogWords(test.formName));
    const note = test.referenceOnly ? 'Referencë klinike. Konfirmo metodën dhe disponueshmërinë me laboratorin.' : '';
    const detail = test.highPositiveAbnormal || test.lowNegativeNormal || note || test.sourceUrl;
    return `<li class="lab-catalog-card">
      <small class="lab-catalog-type">${esc(category)}</small>
      <h3>${esc(test.formName)}</h3>
      ${alternateName ? `<p class="lab-catalog-alt">${esc(alternateName)}</p>` : ''}
      ${test.whatItShows ? `<p class="lab-catalog-purpose">${esc(test.whatItShows)}</p>` : ''}
      ${detail ? `<details><summary>Interpretimi dhe burimi</summary><div class="lab-catalog-detail">
        ${test.highPositiveAbnormal ? `<p><strong>Rritur / pozitiv</strong> ${esc(test.highPositiveAbnormal)}</p>` : ''}
        ${test.lowNegativeNormal ? `<p><strong>Ulur / negativ</strong> ${esc(test.lowNegativeNormal)}</p>` : ''}
        ${note ? `<p>${esc(note)}</p>` : ''}
        ${/^https:\/\//i.test(test.sourceUrl || '') ? `<a href="${esc(test.sourceUrl)}" target="_blank" rel="noopener noreferrer">Burimi i analizës ↗</a>` : ''}
      </div></details>` : ''}
      <div class="lab-catalog-card-actions">
        ${planned ? `<span class="lab-catalog-selected">✓ Në plan</span>` : ''}
        <button class="lab-catalog-action" type="button" data-catalog-add="${esc(test.id)}"
          data-selected="${planned}" aria-disabled="${inPanel}"
          aria-label="${esc(action + ' ' + test.formName)}">${planned || inPanel ? '' : '+ '}${action}</button>
      </div>
    </li>`;
  }

  function examMarkup(row) {
    return `<li class="lab-catalog-card lab-catalog-exam">
      <h3>${esc(row.name)}</h3>
      <details ${row.contexts.length === 1 ? 'open' : ''}><summary>Kur përdoret${row.contexts.length > 1 ? ` <span>${row.contexts.length} profile</span>` : ''}</summary>
        <ul class="lab-catalog-contexts">${row.contexts.map(({exam,profile}) => {
          const action = state.selectedIndicationIds.has(profile.id) ? 'Shih në plan' : 'Shto profilin në plan';
          return `<li>
            <strong>${esc(profile.title)}</strong>
            ${exam.when ? `<p><b>Indikacioni</b> ${esc(exam.when)}</p>` : ''}
            ${exam.finding ? `<p><b>Çfarë të vlerësosh</b> ${esc(exam.finding)}</p>` : ''}
            <button type="button" class="lab-catalog-profile-link" data-catalog-profile="${esc(profile.id)}"
              aria-label="${esc(action + ' ' + profile.title)}">${action} <span aria-hidden="true">→</span></button>
          </li>`;
        }).join('')}</ul></details>
    </li>`;
  }

  function renderCatalog() {
    if (state.workspace === 'plan') return;
    const root = $('#labCatalogResults');
    const status = $('#labCatalogStatus');
    const more = $('#labCatalogMore');
    if (!state.data) {
      status.textContent = state.datasetLoading ? 'Duke ngarkuar katalogun…' : 'Katalogu nuk u ngarkua. Provo ta rifreskosh faqen.';
      root.innerHTML = '';
      more.hidden = true;
      return;
    }
    const labs = state.workspace === 'analiza';
    const filter = state.catalog.filters[state.workspace];
    const query = catalogWords(filter.query);
    const tokens = query.split(' ').filter(Boolean);
    const matches = text => {
      const words = text.split(' ');
      return tokens.every(token => token.length <= 3 ? words.includes(token) : text.includes(token));
    };
    const rank = (name,names) => {
      if (!query || name === query) return 0;
      if (name.startsWith(query)) return 1;
      return matches(names) ? 2 : 3;
    };
    $('#labCatalogReset').hidden = !filter.query && !filter.group;
    const entries = buildPlanEntries().filter(isEntrySelected);
    const selected = new Set(entries.map(entry => entry.test.id));
    const covered = new Set(entries.flatMap(entry => entry.test.containsTestIds || []));
    $('#labCatalogPlanCount').textContent = $('#labSelectedTestCount').textContent;
    $('.lab-catalog-go-plan').hidden = !entries.length;

    const rows = labs ? state.catalog.tests.filter(row => (!filter.group || row.test.categoryId === filter.group) && matches(row.search))
      : state.catalog.exams.map(row => ({...row,contexts:row.contexts.filter(context =>
        (!filter.group || context.profile.group === filter.group) && matches(row.search + ' ' + context.search))}))
        .filter(row => row.contexts.length);
    rows.sort((a,b) => labs ? rank(a.name,a.names) - rank(b.name,b.names)
      : rank(a.nameKey,a.search) - rank(b.nameKey,b.search));
    const page = rows.slice(0,filter.limit);
    const noun = labs ? (rows.length === 1 ? 'analizë' : 'analiza') : (rows.length === 1 ? 'ekzaminim' : 'ekzaminime');
    const shown = page.length < rows.length ? `${page.length} nga ` : '';
    status.textContent = rows.length
      ? `${shown}${rows.length} ${noun}`
      : 'Nuk u gjetën rezultate. Provo një emër tjetër ose hiq filtrin.';
    root.innerHTML = page.map(row => labs ? catalogTestMarkup(row.test,selected,covered) : examMarkup(row)).join('');
    more.hidden = page.length >= rows.length;
  }

  function onCatalogClick(event) {
    const add = event.target.closest('[data-catalog-add]');
    if (add && add.getAttribute('aria-disabled') === 'false') {
      const id = add.dataset.catalogAdd;
      const selected = add.dataset.selected === 'true';
      if (selected) {
        if (state.manualTestIds.has(id)) removeManualTest(id);
        if (buildPlanEntries().some(entry => entry.test.id === id)) togglePlannedTest(id,false);
      } else if (buildPlanEntries().some(entry => entry.test.id === id)) togglePlannedTest(id,true);
      else addManualTest(id);
      renderCatalog();
      [...$('#labCatalogResults').querySelectorAll('[data-catalog-add]')].find(button => button.dataset.catalogAdd === id)?.focus();
      showToast(selected ? 'Analiza u hoq nga plani.' : 'Analiza u shtua në plan.');
    }
    const open = event.target.closest('[data-catalog-profile]');
    if (open && state.indicationsById.has(open.dataset.catalogProfile)) {
      const id = open.dataset.catalogProfile;
      if (!state.selectedIndicationIds.has(id)) toggleIndication(id);
      setWorkspaceView('plan');
      const guide = $('#labClinicalGuide');
      const article = [...guide.querySelectorAll('[data-guide-id]')].find(item => item.dataset.guideId === id);
      const details = article?.querySelector('details');
      if (details) details.open = true;
      guide.focus();
    }
  }

  function tierOf(current, incoming) {
    if (!current) return incoming || 'recommended';
    const a = TIER_ORDER[current] ?? 99;
    const b = TIER_ORDER[incoming] ?? 99;
    return b < a ? incoming : current;
  }

  function buildPlanEntries() {
    const map = new Map();

    for (const indication of selectedIndications()) {
      for (const link of indication.tests || []) {
        const test = state.testsById.get(link.testId);
        if (!test) continue;

        if (!map.has(test.id)) {
          map.set(test.id, {
            test,
            tier:link.tier || 'recommended',
            reasons:[],
            manual:false,
          });
        }

        const entry = map.get(test.id);
        entry.tier = tierOf(entry.tier, link.tier || 'recommended');
        if (!entry.reasons.some(reason => reason.indicationId === indication.id)) {
          entry.reasons.push({
            indicationId:indication.id,
            disease:indication.title,
            icdCodes:indication.icdCodes || [],
            rationale:link.rationale || '',
            contextNote:link.contextNote || '',
            resultFindings:link.resultFindings || [],
          });
        }
      }
    }

    for (const testId of state.manualTestIds) {
      const test = state.testsById.get(testId);
      if (!test) continue;
      if (!map.has(testId)) {
        map.set(testId, { test, tier:'manual', reasons:[], manual:true });
      } else {
        map.get(testId).manual = true;
      }
    }

    return [...map.values()].sort((a, b) => {
      const tierDiff = (TIER_ORDER[a.tier] ?? 99) - (TIER_ORDER[b.tier] ?? 99);
      if (tierDiff) return tierDiff;
      return clean(a.test.formName).localeCompare(clean(b.test.formName), 'sq');
    });
  }

  function isEntrySelected(entry) {
    return !state.excludedTestIds.has(entry.test.id)
      && (entry.tier !== 'conditional' || entry.manual || state.optedInTestIds.has(entry.test.id));
  }

  function visiblePlanEntries() {
    const entries = buildPlanEntries();
    const covered = new Set(entries.filter(isEntrySelected).flatMap(entry => entry.test.containsTestIds || []));
    return entries.filter(entry => !covered.has(entry.test.id) || entry.manual);
  }

  function syncUrl() {
    try {
      const url = new URL(window.location.href);
      const slugs = selectedIndications().map(item => item.slug).filter(Boolean);
      if (slugs.length) url.searchParams.set('dx', slugs.join(','));
      else url.searchParams.delete('dx');
      history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {}
  }

  function restoreUrl() {
    try {
      const url = new URL(window.location.href);
      const slugs = (url.searchParams.get('dx') || '').split(',').map(clean).filter(Boolean);
      const bySlug = new Map((state.data?.indications || []).map(item => [item.slug, item.id]));
      slugs.forEach(slug => {
        const id = bySlug.get(slug);
        if (id) state.selectedIndicationIds.add(id);
      });
    } catch {}
  }

  function openDiseasePicker() {
    const popover = $('#labDiseasePopover');
    const trigger = $('#labDiseaseTrigger');
    if (!popover || !trigger) return;
    popover.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    renderDiseaseList();
    requestAnimationFrame(() => $('#labDiseaseSearch')?.focus());
  }

  function closeDiseasePicker() {
    const popover = $('#labDiseasePopover');
    const trigger = $('#labDiseaseTrigger');
    if (popover) popover.hidden = true;
    trigger?.setAttribute('aria-expanded', 'false');
    state.diseaseTerm = '';
    if ($('#labDiseaseSearch')) $('#labDiseaseSearch').value = '';
  }

  function toggleDiseasePicker() {
    if ($('#labDiseasePopover')?.hidden) openDiseasePicker();
    else closeDiseasePicker();
  }

  function diseaseOptionMarkup(indication) {
    const selected = state.selectedIndicationIds.has(indication.id);
    return `
      <button type="button" class="lab-disease-option${selected ? ' is-selected' : ''}" data-disease-id="${esc(indication.id)}" role="option" aria-selected="${selected}">
        <span class="lab-disease-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 12 4 4 8-8"/></svg>
        </span>
        <span class="lab-disease-copy">
          <strong>${esc(indication.title)}</strong>
          <small>${esc(indication.summary || indication.titleEn || '')}</small>
        </span>
        <span class="lab-disease-icd">${(indication.icdCodes || []).map(code => `<span>${esc(code)}</span>`).join('')}<small>${(indication.tests || []).length} analiza</small></span>
      </button>`;
  }

  function renderDiseaseList() {
    const root = $('#labDiseaseList');
    if (!root || !state.data) return;
    const term = normalize(state.diseaseTerm);
    const tokens = term.split(/\s+/).filter(t => t.length > 1 && !['dhe','me','ne','te','nga'].includes(t));
    const rows = state.data.indications.filter(indication => (!state.profileGroup || (indication.group || 'diagnoses') === state.profileGroup)
      && (!term || tokens.every(token => diseaseSearchText(indication).includes(token))));
    const groups = state.data.profileGroups || [{id:'diagnoses',label:'Diagnozat'}];
    root.innerHTML = rows.length ? groups.map(group => {
      const members = rows.filter(row => (row.group || 'diagnoses') === group.id);
      return members.length ? `<div class="lab-profile-group" role="presentation">${esc(group.label)} <span>${members.length}</span></div>${members.map(diseaseOptionMarkup).join('')}` : '';
    }).join('') : '<div class="lab-picker-empty">Nuk u gjet simptomë ose diagnozë.</div>';
  }

  function renderSelectedDiseases() {
    const root = $('#labSelectedDiseases');
    const indications = selectedIndications();

    root.hidden = !indications.length;
    root.innerHTML = indications.map(indication => {
      const codes = (indication.icdCodes || []).join(' · ');
      return `
        <span class="lab-disease-chip">
          <span>${esc(indication.title)}</span>
          ${codes ? `<small>${esc(codes)}</small>` : ''}
          <button type="button" data-remove-disease="${esc(indication.id)}" aria-label="Hiq ${esc(indication.title)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>
          </button>
        </span>`;
    }).join('');
    renderClinicalGuide();
  }

  function renderClinicalGuide() {
    const root = $('#labClinicalGuide');
    if (!root) return;
    const profiles = selectedIndications().filter(p => p.interpretation || p.exams?.length || p.assessments?.length || p.urgentNote);
    const openProfiles = new Set([...root.querySelectorAll('details[open]')].map(details => details.closest('article').dataset.guideId));
    root.hidden = !profiles.length;
    root.innerHTML = profiles.map(profile => {
      const exams = profileExams(profile);
      const sources = (profile.sources || []).filter(source => /^https:\/\//.test(source.url || ''));
      const title = exams.length ? 'Ekzaminimet shtesë' : 'Vlerësimi dhe burimet';
      return `<article class="lab-clinical-profile" data-guide-id="${esc(profile.id)}">
        <div class="lab-clinical-profile-head"><strong>${esc(profile.title)}</strong><span>${profile.kind==='symptom'?'Simptomë':'Diagnozë / gjendje'}</span></div>
        ${profile.summary ? `<p>${esc(profile.summary)}</p>` : ''}
        ${profile.urgentNote ? `<p class="lab-profile-urgent"><strong>Shenja alarmi</strong> ${esc(profile.urgentNote)}</p>` : ''}
        ${exams.length || profile.interpretation || sources.length ? `<details ${openProfiles.has(profile.id) ? 'open' : ''}>
          <summary><span class="lab-guide-disclosure">${title}${exams.length ? ` <span class="lab-guide-count">${exams.length}</span>` : ''}</span></summary>
          ${exams.length ? `<ul class="lab-exam-list">${exams.map(exam => `<li><strong>${esc(exam.name)}</strong>
            ${exam.when ? `<p>${esc(exam.when)}</p>` : ''}${exam.finding ? `<p>${esc(exam.finding)}</p>` : ''}</li>`).join('')}</ul>` : ''}
          ${profile.interpretation ? `<p class="lab-profile-interpretation">${esc(profile.interpretation)}</p>` : ''}
          ${sources.length ? `<div class="lab-profile-sources">${sources.map(source => `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a>`).join('')}</div>` : ''}
        </details>` : ''}</article>`;
    }).join('');
  }

  function pruneExcludedTests() {
    const activeIds = new Set(buildPlanEntries().map(entry => entry.test.id));
    for (const id of [...state.excludedTestIds]) {
      if (!activeIds.has(id)) state.excludedTestIds.delete(id);
    }
    for (const id of [...state.optedInTestIds]) if (!activeIds.has(id)) state.optedInTestIds.delete(id);
  }

  function toggleIndication(id) {
    if (!state.indicationsById.has(id)) return;
    if (state.selectedIndicationIds.has(id)) state.selectedIndicationIds.delete(id);
    else state.selectedIndicationIds.add(id);

    pruneExcludedTests();
    renderDiseaseList();
    renderSelectedDiseases();
    renderPlan();
    renderGaps();
    renderManualResults();
    syncUrl();
  }

  function removeIndication(id) {
    state.selectedIndicationIds.delete(id);
    pruneExcludedTests();
    renderDiseaseList();
    renderSelectedDiseases();
    renderPlan();
    renderGaps();
    renderManualResults();
    syncUrl();
  }

  function manualSearchResults() {
    const term = normalize(state.manualTerm);
    if (!term || !state.data) return [];
    const existing = new Set(buildPlanEntries().map(entry => entry.test.id));
    return state.data.tests
      .filter(test => !existing.has(test.id) && testSearchText(test).includes(term))
      .slice(0, 10);
  }

  function hideManualResults() {
    const root = $('#labManualResults');
    if (root) root.hidden = true;
  }

  function renderManualResults() {
    const root = $('#labManualResults');
    if (!root) return;
    const results = manualSearchResults();

    if (!clean(state.manualTerm)) {
      root.hidden = true;
      root.innerHTML = '';
      return;
    }

    root.hidden = false;
    root.innerHTML = results.length
      ? results.map(test => `
        <button type="button" class="lab-manual-option" data-add-test="${esc(test.id)}" role="option">
          <span>
            <strong>${esc(test.formName)}</strong>
            <small>${esc(test.albanianName || test.englishName || test.category || '')}</small>
          </span>
          <em>Shto +</em>
        </button>`).join('')
      : '<div class="lab-picker-empty">Nuk u gjet analizë tjetër.</div>';
  }

  function addManualTest(id) {
    if (!state.testsById.has(id)) return;
    state.manualTestIds.add(id);
    state.excludedTestIds.delete(id);
    state.manualTerm = '';
    if ($('#labManualSearch')) $('#labManualSearch').value = '';
    hideManualResults();
    renderPlan();
    renderManualResults();
  }

  function removeManualTest(id) {
    state.manualTestIds.delete(id);
    state.excludedTestIds.delete(id);
    pruneExcludedTests();
    renderPlan();
    renderManualResults();
  }

  function tierSectionMarkup(tier, entries, openDetails) {
    if (!entries.length) return '';
    const meta = TIER_META[tier] || TIER_META.recommended;

    return `
      <section class="lab-tier-section" data-tier="${esc(tier)}">
        <header class="lab-tier-head">
          <div class="lab-tier-title">
            <span class="lab-tier-marker" aria-hidden="true"></span>
            <strong>${esc(meta.label)}</strong>
            <small>${esc(meta.description)}</small>
          </div>
          <span>${entries.length} ${entries.length === 1 ? 'analizë' : 'analiza'}</span>
        </header>
        <div class="lab-test-list">
          ${entries.map(entry => testRowMarkup(entry, openDetails)).join('')}
        </div>
      </section>`;
  }

  function testRowMarkup(entry, openDetails) {
    const test = entry.test;
    const selected = isEntrySelected(entry);
    const category = state.categoriesById.get(test.categoryId);
    const contextual = entry.reasons.filter(reason => reason.resultFindings.length);
    const detailLines = [
      test.whatItShows ? `<p><strong>Çfarë tregon:</strong> ${esc(test.whatItShows)}</p>` : '',
      test.referenceOnly ? '<p>Referencë klinike: konfirmo metodën dhe disponueshmërinë me laboratorin.</p>' : '',
      ...contextual.map(reason => `<div class="lab-result-context">
        <strong>${esc(reason.disease)}</strong>
        <dl>${reason.resultFindings.map(finding => `<div data-direction="${esc(finding.direction)}"><dt>${esc(finding.label)}</dt><dd>${esc(finding.text)}</dd></div>`).join('')}</dl>
      </div>`),
      !contextual.length && test.highPositiveAbnormal ? `<p><strong>Kur rritet / jonormale:</strong> ${esc(test.highPositiveAbnormal)}</p>` : '',
      !contextual.length && test.lowNegativeNormal ? `<p><strong>Kur ulet / normale:</strong> ${esc(test.lowNegativeNormal)}</p>` : '',
    ].filter(Boolean).join('');

    return `
      <article class="lab-test-row" data-test-id="${esc(test.id)}" data-selected="${selected}">
        <label class="lab-test-toggle">
          <input type="checkbox" data-plan-toggle="${esc(test.id)}" aria-label="${esc(test.formName)}" ${selected ? 'checked' : ''}>
        </label>
        <div class="lab-test-main">
          <div class="lab-test-title">
            <strong>${esc(test.formName)}</strong>
            ${test.albanianName && normalize(test.albanianName) !== normalize(test.formName) ? `<small>${esc(test.albanianName)}</small>` : ''}
          </div>

          ${entry.reasons.length ? `
            <div class="lab-test-rationales">
              ${entry.reasons.map(reason => `
                <div class="lab-rationale">
                  <p>${esc(reason.rationale || 'E përfshirë në panelin klinik.')}</p>
                  ${reason.contextNote ? `<p class="lab-test-context">${esc(reason.contextNote)}</p>` : ''}
                  <span>${esc(reason.disease)}</span>
                </div>`).join('')}
            </div>
          ` : '<p class="lab-test-context">Shtuar manualisht nga katalogu i analizave.</p>'}

          ${detailLines ? `
            <details class="lab-test-details" ${openDetails?.has(test.id) ? 'open' : ''}>
              <summary>${contextual.length ? 'Si interpretohet rezultati?' : 'Detajet e analizës'}</summary>
              <div class="lab-test-detail-body">${category?.title || test.category ? `<p class="lab-test-context">${esc(category?.title || test.category)}</p>` : ''}${detailLines}${/^https:\/\//.test(test.sourceUrl || '') ? `<a href="${esc(test.sourceUrl)}" target="_blank" rel="noopener noreferrer">Burimi klinik ↗</a>` : ''}</div>
            </details>
          ` : ''}
        </div>
        ${entry.manual ? `<button class="lab-test-remove" type="button" data-remove-manual="${esc(test.id)}" aria-label="Hiq shtimin manual të analizës ${esc(test.formName)}">Hiq shtimin</button>` : ''}
      </article>`;
  }

  function renderPlan() {
    const root = $('#labPlanSections');
    if (!root) return;
    const entries = visiblePlanEntries();
    const openDetails = new Set([...root.querySelectorAll('details[open]')].map(details => details.closest('[data-test-id]').dataset.testId));
    const selectedEntries = entries.filter(isEntrySelected);
    const dxCount = state.selectedIndicationIds.size;

    const selectionCount = selectedEntries.length;
    const countLabel = selectionCount === 1 ? '1 analizë e zgjedhur' : `${selectionCount} analiza të zgjedhura`;
    const count = $('#labSelectedTestCount');
    count.textContent = String(selectionCount);
    $('#labCopyPlan').disabled = !selectionCount;
    $('#labClearPlan').hidden = !dxCount && !state.manualTestIds.size;

    const selectedList = $('#labSelectionList');
    selectedList.hidden = !selectionCount;
    selectedList.innerHTML = selectedEntries.map(entry => `<li>${esc(entry.test.formName)}</li>`).join('');
    $('#labSelectionEmpty').hidden = Boolean(selectionCount);

    const status = $('#labPlanStatus');
    if (entries.length) {
      status.textContent = selectionCount ? countLabel : 'Shëno analizat që dëshiron të përfshish.';
    } else {
      status.textContent = dxCount ? 'Nuk ka analiza laboratorike rutinë për këtë përzgjedhje.' : '';
    }

    if (!entries.length) {
      root.innerHTML = `
        <div class="lab-plan-empty">
          <span class="lab-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 16h9"/></svg>
          </span>
          <strong>${dxCount ? 'Lista e analizave është bosh.' : 'Me çfarë dëshiron të fillosh?'}</strong>
          <span>${dxCount ? 'Nëse të duhet një analizë, mund ta shtosh nga kërkimi sipër.' : 'Zgjidh një simptomë ose diagnozë, ose kërko një analizë me emër.'}</span>
        </div>`;
      return;
    }

    const grouped = new Map(['core','recommended','conditional','manual'].map(tier => [tier, []]));
    entries.forEach(entry => {
      const tier = grouped.has(entry.tier) ? entry.tier : 'recommended';
      grouped.get(tier).push(entry);
    });

    root.innerHTML = [...grouped.entries()]
      .map(([tier, rows]) => tierSectionMarkup(tier, rows, openDetails))
      .join('');
  }

  function renderGaps() {
    const root = $('#labGapList');
    if (!root) return;

    const merged = new Map();
    for (const indication of selectedIndications()) {
      for (const gap of indication.catalogGaps || []) {
        const name = clean(gap?.name);
        if (!name) continue;
        const key = normalize(name);
        if (!merged.has(key)) merged.set(key, { name, notes:[], diseases:[] });
        const item = merged.get(key);
        const note = clean(gap?.note);
        if (note && !item.notes.includes(note)) item.notes.push(note);
        if (!item.diseases.includes(indication.title)) item.diseases.push(indication.title);
      }
    }

    const gaps = [...merged.values()];
    $('#labGapSection').hidden = !gaps.length;

    root.innerHTML = gaps.map(gap => `
      <div class="lab-gap-item">
        <strong>${esc(gap.name)}</strong>
        ${gap.notes.length ? `<p>${esc(gap.notes.join(' '))}</p>` : ''}
        <small>${esc(gap.diseases.join(' · '))}</small>
      </div>`).join('');
  }

  function renderAll() {
    renderDiseaseList();
    renderSelectedDiseases();
    renderPlan();
    renderGaps();
    renderManualResults();
  }

  function clearPlan() {
    state.selectedIndicationIds.clear();
    state.manualTestIds.clear();
    state.excludedTestIds.clear();
    state.optedInTestIds.clear();
    state.diseaseTerm = '';
    state.manualTerm = '';
    state.profileGroup = '';
    if($('#labProfileGroup')) $('#labProfileGroup').value = '';

    if ($('#labDiseaseSearch')) $('#labDiseaseSearch').value = '';
    if ($('#labManualSearch')) $('#labManualSearch').value = '';

    closeDiseasePicker();
    hideManualResults();
    renderAll();
    syncUrl();
  }

  function togglePlannedTest(id, checked) {
    if (checked) {state.excludedTestIds.delete(id);state.optedInTestIds.add(id);}
    else {state.excludedTestIds.add(id);state.optedInTestIds.delete(id);}
    renderPlan();
  }

  function copyPlanText() {
    const indications = selectedIndications();
    const entries = visiblePlanEntries().filter(isEntrySelected);
    const lines = [];

    if (indications.length) {
      lines.push('Simptoma / diagnoza:');
      indications.forEach(item => {
        const codes = (item.icdCodes || []).join(', ');
        lines.push(`- ${item.title}${codes ? ` (${codes})` : ''}`);
      });
      lines.push('');
    }

    lines.push('Analizat:');
    entries.forEach(entry => lines.push(`- ${entry.test.formName}`));

    const gaps = [];
    indications.forEach(item => (item.catalogGaps || []).forEach(gap => {
      const name = clean(gap?.name);
      if (name && !gaps.includes(name)) gaps.push(name);
    }));

    if (gaps.length) {
      lines.push('', 'Mungojnë në katalog:');
      gaps.forEach(name => lines.push(`- ${name}`));
    }

    lines.push('', 'Shënim: Panel orientues klinik; përshtate sipas pacientit dhe protokollit lokal.');
    return lines.join('\n');
  }

  function showToast(message) {
    document.querySelector('.lab-toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'lab-toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2200);
  }

  async function copyPlan() {
    if ($('#labCopyPlan').disabled) return;
    const value = copyPlanText();
    try {
      await navigator.clipboard.writeText(value);
      showToast('Lista e analizave u kopjua.');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      const active = document.activeElement;
      document.body.appendChild(textarea);
      let copied = false;
      try {
        textarea.select();
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      } finally {
        textarea.remove();
        active?.focus({ preventScroll:true });
      }
      showToast(copied ? 'Lista e analizave u kopjua.' : 'Kopjimi nuk u krye.');
    }
  }

  function bindEvents() {
    for (const button of document.querySelectorAll('[data-lab-view]')) {
      button.addEventListener('click', () => {
        if (state.workspace === button.dataset.labView) return;
        setWorkspaceView(button.dataset.labView);
        if (button.closest('#labCatalog')) $('#labBuilderTitle').focus();
      });
    }
    const updateCatalog = () => {
      const filter = state.catalog.filters[state.workspace];
      filter.query = $('#labCatalogSearch').value;
      filter.group = $(state.workspace === 'analiza' ? '#labCatalogCategory' : '#labCatalogProfileGroup').value;
      filter.limit = CATALOG_PAGE;
      renderCatalog();
    };
    $('#labCatalogSearch').addEventListener('input',updateCatalog);
    $('#labCatalogCategory').addEventListener('change',updateCatalog);
    $('#labCatalogProfileGroup').addEventListener('change',updateCatalog);
    $('#labCatalogReset').addEventListener('click', () => {
      $('#labCatalogSearch').value = '';
      $('#labCatalogCategory').value = '';
      $('#labCatalogProfileGroup').value = '';
      updateCatalog();
      $('#labCatalogSearch').focus();
    });
    $('#labCatalogResults').addEventListener('click',onCatalogClick);
    $('#labCatalogMore').addEventListener('click', () => {
      const filter = state.catalog.filters[state.workspace];
      const next = filter.limit;
      filter.limit += CATALOG_PAGE;
      renderCatalog();
      const firstNew = $('#labCatalogResults').children[next];
      if (firstNew) {
        firstNew.tabIndex = -1;
        firstNew.focus();
      }
    });
    $('#labProfileGroup')?.addEventListener('change',event=>{state.profileGroup=event.target.value;renderDiseaseList();});
    $('#labPickerDone')?.addEventListener('click',()=>{closeDiseasePicker();$('#labDiseaseTrigger')?.focus();});
    $('#labDiseaseTrigger')?.addEventListener('click', toggleDiseasePicker);
    $('#labDiseaseTrigger')?.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      if ($('#labDiseasePopover')?.hidden) openDiseasePicker();
      else $('#labDiseaseSearch')?.focus();
    });

    $('#labDiseaseSearch')?.addEventListener('input', event => {
      state.diseaseTerm = event.target.value || '';
      renderDiseaseList();
    });
    $('#labDiseaseSearch')?.addEventListener('keydown', event => {
      if (!['ArrowDown', 'Enter'].includes(event.key)) return;
      const first = $('#labDiseaseList')?.querySelector('[data-disease-id]');
      if (!first) return;
      event.preventDefault();
      if (event.key === 'Enter') first.click();
      else first.focus();
    });

    $('#labDiseaseList')?.addEventListener('click', event => {
      const button = event.target.closest('[data-disease-id]');
      if (button) {
        const id = button.dataset.diseaseId;
        const restoreFocus = document.activeElement === button;
        toggleIndication(id);
        if (restoreFocus) [...$('#labDiseaseList').querySelectorAll('[data-disease-id]')]
          .find(option => option.dataset.diseaseId === id)?.focus();
      }
    });
    $('#labDiseaseList')?.addEventListener('keydown', event => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      const options = [...event.currentTarget.querySelectorAll('[data-disease-id]')];
      const index = options.indexOf(document.activeElement);
      if (index < 0 || !options.length) return;
      event.preventDefault();
      const next = event.key === 'ArrowDown'
        ? Math.min(options.length - 1, index + 1)
        : Math.max(0, index - 1);
      options[next]?.focus();
    });

    $('#labSelectedDiseases')?.addEventListener('click', event => {
      const button = event.target.closest('[data-remove-disease]');
      if (!button) return;
      removeIndication(button.dataset.removeDisease);
      $('#labDiseaseTrigger')?.focus({ preventScroll:true });
    });

    $('#labManualSearch')?.addEventListener('input', event => {
      state.manualTerm = event.target.value || '';
      renderManualResults();
    });
    $('#labManualSearch')?.addEventListener('keydown', event => {
      if (!['ArrowDown', 'Enter'].includes(event.key)) return;
      const results = $('#labManualResults');
      if (results.hidden && event.key === 'ArrowDown') renderManualResults();
      if (results.hidden) return;
      const first = results.querySelector('[data-add-test]');
      if (!first) return;
      event.preventDefault();
      if (event.key === 'Enter') first.click();
      else first.focus();
    });

    $('#labManualResults')?.addEventListener('click', event => {
      const button = event.target.closest('[data-add-test]');
      if (!button) return;
      addManualTest(button.dataset.addTest);
      $('#labManualSearch')?.focus({ preventScroll:true });
    });
    $('#labManualResults')?.addEventListener('keydown', event => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      const options = [...event.currentTarget.querySelectorAll('[data-add-test]')];
      const index = options.indexOf(document.activeElement);
      if (index < 0 || !options.length) return;
      event.preventDefault();
      const next = event.key === 'ArrowDown'
        ? Math.min(options.length - 1, index + 1)
        : Math.max(0, index - 1);
      options[next]?.focus();
    });

    $('#labPlanSections')?.addEventListener('change', event => {
      const input = event.target.closest('[data-plan-toggle]');
      if (!input) return;
      togglePlannedTest(input.dataset.planToggle, input.checked);
      [...event.currentTarget.querySelectorAll('[data-plan-toggle]')]
        .find(control => control.dataset.planToggle === input.dataset.planToggle)?.focus({ preventScroll:true });
    });

    $('#labPlanSections')?.addEventListener('click', event => {
      const button = event.target.closest('[data-remove-manual]');
      if (!button) return;
      removeManualTest(button.dataset.removeManual);
      $('#labPlanTitle')?.focus({ preventScroll:true });
    });

    $('#labClearPlan')?.addEventListener('click', () => {
      clearPlan();
      $('#labDiseaseTrigger')?.focus();
    });
    $('#labCopyPlan')?.addEventListener('click', copyPlan);

    document.addEventListener('click', event => {
      // Rendering a choice replaces the clicked node. The original event path
      // still identifies an inside click after that node has been detached.
      const path = event.composedPath();
      if (!path.includes($('#labDiseasePicker'))) closeDiseasePicker();
      if (!path.includes($('#labManualPicker'))) hideManualResults();
    });
  }

  async function init() {
    loadSharedSidebarTaxonomy();
    bindShell();
    bindEvents();
    setWorkspaceView(new URLSearchParams(location.search).get('view'),false);

    try {
      const authPayload = await ensureAuth();
      await syncProfileChrome(authPayload);
      const data = await loadDataset();
      state.datasetLoading = false;
      installDataset(data);
      $('#appShell')?.setAttribute('aria-busy', 'false');
    } catch (error) {
      console.error('[Analizat v2]', error);
      state.datasetLoading = false;
      renderCatalog();
      $('#syncText').textContent = 'Gabim';
      $('#sourceStatus').textContent = 'Katalogu i analizave nuk u ngarkua.';
      $('#labDiseaseTrigger').disabled = true;
      $('#labManualSearch').disabled = true;
      $('#labTestTotal').textContent = '—';
      $('#labIndicationTotal').textContent = '—';
      $('#labPlanSections').innerHTML = `
        <div class="lab-plan-empty">
          <span class="lab-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 4.5 3.5 19.5h17L12 4.5Z"/><path d="M12 9v4M12 16.5h.01"/></svg>
          </span>
          <strong>Analizat nuk u ngarkuan.</strong>
          <span>Kontrollo lidhjen me internetin dhe provo përsëri.</span>
          <button class="lab-clear-plan" type="button" data-lab-retry>Provo përsëri</button>
        </div>`;
      $('#labPlanSections')?.querySelector('[data-lab-retry]')?.addEventListener('click', () => window.location.reload());
      $('#appShell')?.setAttribute('aria-busy', 'false');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();
