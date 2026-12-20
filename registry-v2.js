(() => {
  'use strict';

  const Substances = window.DrxRegistrySubstances;

  const COLUMN_PICKER_STABILITY = 'registry-column-picker-stability-v2';


  const FORM_GROUPS = [
    { source:'Tableta & pilula', label:'TABLETA & PILULA', short:'Tab.', color:'#2f7d5c', icon:'pill', forms:['Chewable tablet','Coated tablet','Compressed lozenge','Dispersible tablet','Effervescent tablet','Film coated tablet','Gastro-resistant coated tablet','Gastro-resistant tablet','Lozenge','Modified-release film-coated tablet','Modified-release tablet','Orodispersible tablet','Pastille','Prolonged-release tablet','Soluble tablet','Sublingual tablet','Tablet'] },
    { source:'Kapsula', label:'KAPSULA', short:'Caps.', color:'#b1502f', icon:'capsule', forms:['Capsule','Capsule, hard','Capsule, soft','Gastro-resistant capsule','Gastro-resistant capsule, hard','Inhalation powder, hard capsule','Modified release capsule, hard','Prolonged release capsule, hard','Prolonged-release capsule','Vaginal capsule','Vaginal capsule, soft'] },
    { source:'Shurupe & solucione orale', label:'SHURUPE & SOLUCIONE ORALE', short:'Sir. / Sol.', color:'#2f6f9e', icon:'bottle', forms:['Granules for oral solution','Granules for oral suspension','Granules for syrup','Oral drops','Oral drops, solution','Oral drops, suspension','Oral emulsion','Oral gel','Oral jelly','Oral lyophilisate','Oral powder','Oral solution','Oral suspension','Powder for oral solution','Powder for oral suspension','Syrup'] },
    { source:'Injeksione & Infuzione', label:'AMPULA, INJEKSIONE & INFUZIONE', short:'Amp. / Inf.', color:'#8a3e6b', icon:'syringe', forms:['Ampoule','Concentrate for solution for infusion','Concentrate for solution for injection','Concentrate for solution for injection/infusion','Emulsion for infusion','Emulsion for injection/infusion','Injection','Lyophilisate for solution for infusion','Lyophilisate for solution for injection','Lyophilisate for suspension for injection','Powder and solvent for solution for infusion','Powder and solvent for solution for injection','Powder and solvent for solution for injection/infusion','Powder and solvent for suspension for injection','Powder for concentrate for solution for infusion','Powder for injection','Powder for solution for infusion','Powder for solution for injection','Powder for solution for injection or infusion','Powder for suspension for injection','Solution for infusion','Solution for infusion and oral solution','Solution for injection','Solution for injection/infusion','Suspension for injection'] },
    { source:'Kremra, xhel & pomada', label:'KREMRA, XHEL & POMADA', short:'Krem. / Ung.', color:'#b98a1e', icon:'tube', forms:['Cream','Cutaneous emulsion','Cutaneous liquid','Cutaneous paste','Cutaneous powder','Cutaneous solution','Gel','Nasal ointment','Ointment'] },
    { source:'Pika (sy, veshë, hundë)', label:'PIKA PËR SY, VESHË & HUNDË', short:'Gtt.', color:'#3f9a8f', icon:'drop', forms:['Ear drops, emulsion','Ear drops, solution','Ear/eye drops, solution','Eye drops','Eye drops, solution','Eye drops, suspension','Eye gel','Eye ointment','Nasal drops, solution'] },
    { source:'Sprej & Inhalim', label:'SPREJ & INHALIM', short:'Spray / Inh.', color:'#6d5aa6', icon:'lungs', forms:['Cutaneous spray','Cutaneous spray, solution','Inhalation powder','Inhalation vapour, liquid','Inhalation vapour, solution','Medicinal gas, compressed','Medicinal gas, liquefied','Nasal spray','Nasal spray, solution','Nasal spray, suspension','Nebuliser solution','Nebuliser suspension','Oral solution/concentrate for nebuliser solution','Oromucosal spray','Powder for nebuliser solution','Pressurised inhalation, solution','Pressurised inhalation, suspension','Sublingual spray'] },
    { source:'Pluhur & granula', label:'PLUHUR & GRANULA', short:'Pulv. / Gran.', color:'#9c6b3f', icon:'powder', forms:['Effervescent granules','Effervescent powder','Granules','Oromucosal gel','Oromucosal solution'] },
    { source:'Supozitorë & forma vaginale', label:'SUPOZITORË & FORMA VAGINALE', short:'Supp.', color:'#c2547e', icon:'suppository', forms:['Endocervical gel','Pessary','Rectal cream','Rectal ointment','Rectal solution','Rectal suspension','Suppository','Vaginal cream','Vaginal gel','Vaginal solution','Vaginal tablet'] },
    { source:'Forma të tjera speciale', label:'FORMA TË TJERA SPECIALE', short:'Tjera', color:'#6b6f76', icon:'special', forms:['Applicator','Bladder irrigation','Dental solution','Gargle','Gargle/mouth wash','Implant','Impregnated dressing','Intraarticular use','Medicated chewing-gum','Medicated nail laquer','Mouth wash','Shampoo','Solution for peritonel dialysis','Solvent for parenteral use','Transdermal patch'] },
  ];

  const FORM_ALIASES = {
    kapsul:['capsule'], tablet:['tablet'], 'tabletë':['tablet'], shurup:['syrup'], sirup:['syrup'],
    injeksion:['injection'], infuzion:['infusion'], 'kremë':['cream'], kreme:['cream'], pika:['drops'], 'pikë':['drops'],
    supozitor:['suppository'], pomad:['ointment'], 'pomadë':['ointment'], xhel:['gel'], zhel:['gel'], pluhur:['powder'],
    granula:['granules'], 'granulë':['granules'], inhalim:['inhalation'], inhalator:['inhalation'], spraj:['spray'], sprej:['spray'],
    shampo:['shampoo'], implant:['implant'], ampul:['ampoule'], 'ampulë':['ampoule'], suspension:['suspension'],
    'tretësirë':['solution'], tretesire:['solution'], 'lëng':['solution','liquid'], leng:['solution','liquid'], pilul:['tablet','pill'],
  };

  /* E njëjta gjuhë vizatimi si `FORM_ICONS` dhe si ikonat në `index.html`:
     24×24, pa mbushje, vijë 1.7 me `currentColor`. Shenja tipografike `›` që
     rrinte këtu merrte formën e vet nga fonti, jo nga sistemi. */
  const CHEVRON_RIGHT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>';
  const MORE_VERTICAL = '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>';
  const STAR_ICON = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>';
  const NOTE_ICON = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>';

  const FORM_ICONS = {
    all:'<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    pill:'<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M12 8v8"/>',
    capsule:'<path d="M7.1 16.9a5 5 0 0 1 0-7.1l2.7-2.7a5 5 0 1 1 7.1 7.1l-2.7 2.7a5 5 0 0 1-7.1 0Z"/><path d="m9 9 6 6"/>',
    bottle:'<path d="M9 3h6v4l2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-2V3Z"/><path d="M8 12h8M10 3h4"/>',
    syringe:'<path d="m14 4 6 6M16 2l6 6M7 11l6 6M4 20l4-4M3 21l3-1"/><path d="m8 10 6-6 6 6-6 6-6-6Z"/>',
    tube:'<path d="m8 3 8 2-1 4 3 2-4 10-8-3 4-9-3-2 1-4Z"/><path d="m10 9 5 2"/>',
    drop:'<path d="M12 3S6 10 6 15a6 6 0 0 0 12 0c0-5-6-12-6-12Z"/><path d="M9.5 16.5c.5 1 1.3 1.5 2.5 1.5"/>',
    lungs:'<path d="M11 4v8c-2-3-4-5-6-5-2 0-3 4-3 8 0 4 3 6 7 6 2 0 2-2 2-4V4ZM13 4v8c2-3 4-5 6-5 2 0 3 4 3 8 0 4-3 6-7 6-2 0-2-2-2-4V4Z"/>',
    powder:'<path d="M8 3h8l-1 5 4 9a3 3 0 0 1-3 4H8a3 3 0 0 1-3-4l4-9-1-5Z"/><path d="M7 16h10M9 3h6"/>',
    suppository:'<path d="M12 3c3 3 5 6 5 10a5 5 0 0 1-10 0c0-4 2-7 5-10Z"/><path d="M9 17h6"/>',
    special:'<path d="M12 3 9.8 8.2 4 9l4.2 4.1-1 5.8L12 16.2l4.8 2.7-1-5.8L20 9l-5.8-.8L12 3Z"/>',
  };

  const COLUMN_DEFS = Object.freeze([
    { id:'registry', label:'Nr. regjistri', hint:'Numri zyrtar i regjistrimit' },
    { id:'name', label:'Bari', hint:'Emri tregtar', required:true },
    { id:'substance', label:'Substanca aktive', hint:'Përbërësi aktiv' },
    { id:'strength', label:'Fortësia', hint:'Doza / përqendrimi' },
    { id:'form', label:'Forma', hint:'Forma farmaceutike' },
    { id:'prescription', label:'Si shënohet në recetë', hint:'Shënimi nga burimi i regjistrit' },
    { id:'drugClass', label:'Grupi / Klasa', hint:'Grupi farmakologjik / terapeutik' },
    { id:'use', label:'Për çka përdoret', hint:'Indikacionet / përdorimi' },
    { id:'population', label:'Popullata', hint:'Adult / pediatrik' },
    { id:'atc', label:'ATC', hint:'Kodi ATC' },
    { id:'adultDose', label:'Doza e të rriturit', hint:'Dozologjia e të rriturit' },
    { id:'pediatricDose', label:'Doza pediatrike', hint:'Dozologjia pediatrike' },
    { id:'updateStatus', label:'Statusi në përditësim', hint:'E re / Ka qenë / S’është më' },
    { id:'status', label:'Statusi', hint:'Gjenerik / origjinator' },
    { id:'price', label:'Çmimi', hint:'Çmimi me pakicë' },
  ]);
  const DEFAULT_VISIBLE_COLUMNS = Object.freeze(COLUMN_DEFS.map(item => item.id));
  const PREFERENCES_API = '/api/auth?scope=ui-preferences';
  const COLUMN_CACHE_PREFIX = 'drx_registry_columns_v2:';
  const COLUMN_SCHEMA_VERSION = 'registry-columns-v5-update-status';
  const COLUMN_SCHEMA_PREFIX = 'drx_registry_column_schema:';
  const CLINICAL_COLUMN_IDS = Object.freeze(['drugClass', 'use', 'population', 'prescription', 'updateStatus']);
  // Column layout is remembered per profile, but the profile id only arrives
  // once auth resolves. Without a device-scoped fallback nothing is cached in
  // that window and a refresh snaps the table back to the default.
  const COLUMN_DEVICE_OWNER = 'device';
  // The shape rows are drawn in: table or list. Deliberately separate from
  // state.view, which selects the workspace (registry, favorites, notes).
  const ROW_VIEW_STORAGE_KEY = 'drx_registry_v2_row_view';
  const ROW_VIEWS = ['table', 'list'];
  const SEARCH_DEBOUNCE_MS = 220;
  let registryAuth = null;
  const SEARCH_CACHE_TTL_MS = 30 * 1000;
  const DEFAULT_PAGE_SIZE = window.matchMedia?.('(max-width:760px)').matches ? 25 : 50;

  function storedRowView() {
    try {
      const value = localStorage.getItem(ROW_VIEW_STORAGE_KEY);
      if (ROW_VIEWS.includes(value)) return value;
    } catch {}
    return window.matchMedia?.('(max-width:760px)').matches ? 'list' : 'table';
  }

  const SELECTION_STORAGE_KEY = 'drx_registry_v2_selection';
  const LEGACY_SELECTION_STORAGE_KEY = 'medindexPrescriptionSelection';

  let atcPicker = null;
  let columnFiltersUi = null;
  const state = {
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: null,
    totalPages: null,
    hasPrevious: null,
    hasNext: null,
    loading: false,
    q: '',
    atc: '',
    columnFilters: {},
    formType: '',
    formValue: '',
    sort: 'registry',
    columnSort: false,
    direction: 'asc',
    rows: [],
    rowsQueryKey: '',
    rowView: storedRowView(),
    dosageByRegistry: new Map(),
    doseFailed: false,
    revalidateDoses: false,
    selected: new Map(),
    currentDetail: null,
    requestId: 0,
    searchTimer: 0,
    pageController: null,
    searchCache: new Map(),
    preferenceOwner: '',
    visibleColumns: new Set(DEFAULT_VISIBLE_COLUMNS),
    columnPickerDraft: null,
    columnPickerDirty: false,
    preferenceInteractionVersion: 0,
    preferenceSaveTimer: 0,
    preferenceRevision: 0,
    preferenceSaveInFlight: false,
    preferenceSavePending: false,
    openRowMenuKey: '',
    noteRow: null,
    noteEdit: null,
    view: 'registry',
    personalQuery: '',
    personalSort: 'recent',
    personalResolved: new Map(),
    personalMisses: new Set(),
  };

  const $ = id => document.getElementById(id);
  const el = {
    appShell: $('appShell'), sidebar: $('sidebar'), sidebarBackdrop: $('sidebarBackdrop'), menuButton: $('menuButton'), sidebarClose: $('sidebarClose'),
    logoutButton: $('logoutButton'), sourceStatus: $('sourceStatus'), syncText: $('syncText'), avatarInitials: $('avatarInitials'),
    refreshButton: $('refreshButton'), openPrescriptionButton: $('openPrescriptionButton'), selectedCount: $('selectedCount'),
    metricTotal: $('metricTotal'), metricPage: $('metricPage'), metricPageSize: $('metricPageSize'), metricFilters: $('metricFilters'),
    searchInput: $('searchInput'), clearSearch: $('clearSearch'), retryDosage: $('retryDosage'), filterToggle: $('filterToggle'), filterPanel: $('filterPanel'), filterCountBadge: $('filterCountBadge'),
    columnPicker: $('columnPicker'), columnPickerButton: $('columnPickerButton'), columnPickerPanel: $('columnPickerPanel'), columnPickerList: $('columnPickerList'), columnPickerSummary: $('columnPickerSummary'), columnSaveStatus: $('columnSaveStatus'), resetColumnsButton: $('resetColumnsButton'),
    formPicker: $('formPicker'), formPickerButton: $('formPickerButton'), formPickerPanel: $('formPickerPanel'), formPickerSearch: $('formPickerSearch'), formPickerList: $('formPickerList'), formPickerValue: $('formPickerValue'), formPickerHint: $('formPickerHint'), sortSelect: $('sortSelect'), clearFiltersButton: $('clearFiltersButton'),
    doseJump: $('doseJump'), pageSizeSelect: $('pageSizeSelect'), resultSummary: $('resultSummary'), requestTiming: $('requestTiming'), registryRows: $('registryRows'), registryTable: $('registryTable'), tableScroll: $('tableScroll'),
    registryList: $('registryList'), viewToggle: $('viewToggle'),
    emptyState: $('emptyState'), emptyClearButton: $('emptyClearButton'), emptyRetryButton: $('emptyRetryButton'), selectPageCheckbox: $('selectPageCheckbox'), paginationSummary: $('paginationSummary'), pageIndicator: $('pageIndicator'), prevPageButton: $('prevPageButton'), nextPageButton: $('nextPageButton'),
    drawerBackdrop: $('drawerBackdrop'), detailDrawer: $('detailDrawer'), drawerClose: $('drawerClose'), drawerCloseButton: $('drawerCloseButton'), drawerTitle: $('drawerTitle'), drawerBody: $('drawerBody'), drawerPrescriptionButton: $('drawerPrescriptionButton'),
    pageTitle: $('pageTitle'), pageEyebrow: $('pageEyebrow'), pageSubtitle: $('pageSubtitle'), breadcrumbCurrent: $('breadcrumbCurrent'), headingActions: $('headingActions'),
    personalWorkspace: $('personalWorkspace'), personalTitle: $('personalTitle'), personalSubtitle: $('personalSubtitle'), personalList: $('personalList'), personalEmpty: $('personalEmpty'),
    personalEmptyTitle: $('personalEmptyTitle'), personalEmptyText: $('personalEmptyText'), personalSearchInput: $('personalSearchInput'), personalSortSelect: $('personalSortSelect'), personalRefreshButton: $('personalRefreshButton'), personalCountText: $('personalCountText'), personalStatus: $('personalStatus'),
    personalFavoritesTab: $('personalFavoritesTab'), personalNotesTab: $('personalNotesTab'), personalFavoritesCount: $('personalFavoritesCount'), personalNotesCount: $('personalNotesCount'),
    favoriteNavCount: $('favoriteNavCount'), noteNavCount: $('noteNavCount'), personalBackToRegistry: $('personalBackToRegistry'),
    toast: $('toast'),
  };

  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const escapeHtml = value => clean(value).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const euros = value => {
    if (value === null || value === undefined || clean(value) === '') return '—';
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('sq-XK', { style:'currency', currency:'EUR', maximumFractionDigits:2 }).format(number);
  };

  function normalizeColumns(value) {
    const requested = Array.isArray(value) ? value.map(clean).filter(Boolean) : [];
    const allowed = new Set(COLUMN_DEFS.map(item => item.id));
    const next = [...new Set(requested)].filter(id => allowed.has(id));
    for (const item of COLUMN_DEFS) {
      if (item.required && !next.includes(item.id)) next.unshift(item.id);
    }
    return next.length ? next : [...DEFAULT_VISIBLE_COLUMNS];
  }

  function columnCacheKey() {
    return `${COLUMN_CACHE_PREFIX}${state.preferenceOwner || COLUMN_DEVICE_OWNER}`;
  }

  function columnSchemaKey() {
    return `${COLUMN_SCHEMA_PREFIX}${state.preferenceOwner || COLUMN_DEVICE_OWNER}`;
  }

  function needsClinicalColumnMigration() {
    const key = columnSchemaKey();
    if (!key) return false;
    try { return localStorage.getItem(key) !== COLUMN_SCHEMA_VERSION; }
    catch { return true; }
  }

  function ensureClinicalColumns(value) {
    const normalized = normalizeColumns(value);
    if (!needsClinicalColumnMigration()) return normalized;
    const next = [...normalized];
    for (const id of CLINICAL_COLUMN_IDS) {
      if (!next.includes(id)) next.push(id);
    }
    return normalizeColumns(next);
  }

  function markClinicalColumnMigration() {
    const key = columnSchemaKey();
    if (!key) return;
    try { localStorage.setItem(key, COLUMN_SCHEMA_VERSION); }
    catch {}
  }

  function readCachedColumns() {
    const key = columnCacheKey();
    if (!key) return null;
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      return Array.isArray(value) ? normalizeColumns(value) : null;
    } catch { return null; }
  }

  function cacheColumns() {
    const key = columnCacheKey();
    if (!key) return;
    try { localStorage.setItem(key, JSON.stringify([...state.visibleColumns])); }
    catch {}
  }

  function columnPickerSelection() {
    return state.columnPickerDraft instanceof Set ? state.columnPickerDraft : state.visibleColumns;
  }

  function sameColumnSelection(left, right) {
    if (!(left instanceof Set) || !(right instanceof Set) || left.size !== right.size) return false;
    for (const id of left) if (!right.has(id)) return false;
    return true;
  }

  function updateColumnPickerSummary() {
    const selection = columnPickerSelection();
    const visible = COLUMN_DEFS.filter(item => selection.has(item.id)).length;
    if (el.columnPickerSummary) el.columnPickerSummary.textContent = `${visible} nga ${COLUMN_DEFS.length} të dukshme`;
  }

  function renderColumnPicker() {
    if (!el.columnPickerList) return;
    const selection = columnPickerSelection();
    el.columnPickerList.innerHTML = COLUMN_DEFS.map(item => {
      const checked = selection.has(item.id);
      return `<label class="column-option${item.required ? ' is-required' : ''}">
        <input type="checkbox" data-column-toggle="${escapeHtml(item.id)}" ${checked ? 'checked' : ''} ${item.required ? 'disabled' : ''}>
        <span class="column-option-check" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="m3.2 8.1 2.8 2.8 6-6"/></svg></span>
        <span class="column-option-copy"><strong>${escapeHtml(item.label)}</strong><small>${item.required ? 'Gjithmonë e dukshme' : escapeHtml(item.hint)}</small></span>
      </label>`;
    }).join('');
    updateColumnPickerSummary();
  }

  function syncColumnPickerState() {
    if (!el.columnPickerList) return;
    const selection = columnPickerSelection();
    for (const item of COLUMN_DEFS) {
      const input = el.columnPickerList.querySelector(`[data-column-toggle="${CSS.escape(item.id)}"]`);
      if (input) input.checked = selection.has(item.id);
    }
    updateColumnPickerSummary();
  }

  function applyColumnVisibility() {
    for (const item of COLUMN_DEFS) {
      const visible = state.visibleColumns.has(item.id);
      document.querySelectorAll(`[data-col="${CSS.escape(item.id)}"]`).forEach(node => {
        const identity = node.closest('.registry-list-head,.registry-list-tags') && ['substance','strength','form','population'].includes(item.id);
        const shown = visible || Boolean(identity);
        node.hidden = !shown;
        node.setAttribute('aria-hidden', shown ? 'false' : 'true');
      });
    }

    const hasDetails = COLUMN_DEFS.some(item => state.visibleColumns.has(item.id)
      && !['name','substance','strength','form','population'].includes(item.id));
    const hasDoseColumns = state.visibleColumns.has('adultDose') || state.visibleColumns.has('pediatricDose');
    el.registryList.querySelectorAll('.registry-list-details').forEach(details => {
      details.hidden = !hasDetails;
      const label = hasDoseColumns ? 'Dozat dhe të dhënat e barit' : 'Të dhënat e barit';
      if (details.firstElementChild.textContent !== label) details.firstElementChild.textContent = label;
    });

    // The drug name remains the stable clinical anchor. When "Nr. regjistri"
    // is hidden, move that frozen name column next to the selection checkbox
    // instead of leaving a 68px blank gutter.
    const registryVisible = state.visibleColumns.has('registry');
    document.querySelectorAll('[data-col="registry"]').forEach(node => {
      node.style.left = registryVisible ? '44px' : '';
    });
    document.querySelectorAll('[data-col="name"]').forEach(node => {
      node.style.left = registryVisible ? '112px' : '44px';
    });

    const REGISTRY_TABLE_LAYOUT = 'registry-table-16-column-layout-v1';
    const widths = {
      registry:68, name:235, substance:260, strength:112, form:165, prescription:300,
      drugClass:225, use:260, population:145, atc:94,
      adultDose:235, pediatricDose:235, updateStatus:160, status:110, price:96,
    };
    const visibleWidth = COLUMN_DEFS.reduce((sum, item) => {
      return state.visibleColumns.has(item.id) ? sum + (widths[item.id] || 100) : sum;
    }, 44 + 88);
    if (el.registryTable) el.registryTable.style.minWidth = `${Math.max(720, visibleWidth)}px`;

    // Never rebuild the open picker while the doctor is selecting columns.
    // Rebuilding or changing the table underneath the pointer was the source
    // of focus loss, scroll jumps and checkmarks that appeared to undo themselves.
    if (el.columnPickerPanel && !el.columnPickerPanel.hidden) syncColumnPickerState();
    else updateColumnPickerSummary();
    if (state.rowView === 'table' && state.rows.length && state.dosageByRegistry.size) requestAnimationFrame(syncDoseToggles);
    scheduleDoseJump();
  }

  // Follow the real column edges, including the frozen product name, after
  // changing preferences, resizing the sidebar or scrolling the table.
  let jumpFrame = 0;
  function scheduleDoseJump() {
    if (jumpFrame) return;
    jumpFrame = requestAnimationFrame(() => {
      jumpFrame = 0;
      const scroller = el.tableScroll;
      if (scroller.hidden || !state.rows.length || scroller.scrollWidth <= scroller.clientWidth + 1) {
        el.doseJump.hidden = true;
        return;
      }
      const headers = el.registryTable.tHead;
      const doses = headers.querySelectorAll('th:is([data-col="adultDose"],[data-col="pediatricDose"]):not([hidden])');
      if (!doses.length) { el.doseJump.hidden = true; return; }
      const left = headers.querySelector('[data-col="name"]').getBoundingClientRect().right;
      const right = headers.querySelector('.actions-col').getBoundingClientRect().left;
      const start = doses[0].getBoundingClientRect().left;
      const end = doses[doses.length - 1].getBoundingClientRect().right;
      el.doseJump.hidden = end + scroller.scrollLeft <= right + 1;
      const atDoses = start >= left - 1 && (end <= right + 1 || start <= left + 1);
      const target = atDoses ? 0 : Math.max(0, scroller.scrollLeft + start - left);
      el.doseJump.dataset.left = String(Math.round(target));
      const label = atDoses ? '← Në fillim' : 'Te dozat →';
      if (el.doseJump.textContent !== label) el.doseJump.textContent = label;
    });
  }

  function setColumnSaveStatus(text, tone = '') {
    if (!el.columnSaveStatus) return;
    el.columnSaveStatus.textContent = text;
    if (tone) el.columnSaveStatus.dataset.tone = tone;
    else el.columnSaveStatus.removeAttribute('data-tone');
  }

  async function persistColumnPreferences() {
    if (state.preferenceSaveInFlight) {
      state.preferenceSavePending = true;
      return;
    }

    const revision = state.preferenceRevision;
    const snapshot = normalizeColumns([...state.visibleColumns]);
    state.preferenceSaveInFlight = true;
    state.preferenceSavePending = false;
    cacheColumns();
    setColumnSaveStatus('Duke ruajtur…');

    try {
      const { payload } = await fetchJson(PREFERENCES_API, {
        method:'PUT',
        body:JSON.stringify({ registryColumns:snapshot }),
        headers:{ 'Content-Type':'application/json' },
      }, 6000);
      if (!Array.isArray(payload.registryColumns)) throw new Error('Invalid registry column preference response');

      // The local committed selection is authoritative for this interaction.
      // A delayed server acknowledgement may confirm the save, but must never
      // repaint the checkboxes or roll a newer local selection backwards.
      if (revision === state.preferenceRevision) {
        cacheColumns();
        markClinicalColumnMigration();
        setColumnSaveStatus('Ruajtur në profil', 'success');
      }
    } catch (error) {
      console.warn('Column preferences save failed:', error);
      if (revision === state.preferenceRevision) {
        setColumnSaveStatus('Ruajtur në këtë pajisje', 'local');
      }
    } finally {
      state.preferenceSaveInFlight = false;
      if (state.preferenceSavePending || revision !== state.preferenceRevision) {
        state.preferenceSavePending = false;
        clearTimeout(state.preferenceSaveTimer);
        state.preferenceSaveTimer = setTimeout(() => {
          state.preferenceSaveTimer = 0;
          void persistColumnPreferences();
        }, 0);
      }
    }
  }

  function scheduleColumnSave() {
    clearTimeout(state.preferenceSaveTimer);
    cacheColumns();
    setColumnSaveStatus('Duke ruajtur…');
    // Stamp the device cache and the migration marker before the network
    // call, so a refresh right after a tick still shows the chosen layout
    // even if the save never lands.
    markClinicalColumnMigration();
    state.preferenceSaveTimer = setTimeout(() => {
      state.preferenceSaveTimer = 0;
      void persistColumnPreferences();
    }, 260);
  }

  // Leaving the page must not drop a tick that is still inside the debounce.
  function flushColumnSave() {
    if (!state.preferenceSaveTimer) return;
    clearTimeout(state.preferenceSaveTimer);
    state.preferenceSaveTimer = 0;
    state.preferenceRevision += 1;
    cacheColumns();
    try {
      fetch(PREFERENCES_API, {
        method:'PUT',
        body:JSON.stringify({ registryColumns:normalizeColumns([...state.visibleColumns]) }),
        headers:{ 'Content-Type':'application/json' },
        credentials:'same-origin',
        keepalive:true,
      }).catch(() => {});
    } catch {}
  }

  async function loadColumnPreferences(authPayload) {
    state.preferenceOwner = clean(authPayload?.authUser?.id || authPayload?.user?.email || '').toLowerCase();
    const interactionVersion = state.preferenceInteractionVersion;
    const cached = readCachedColumns();
    if (cached) state.visibleColumns = new Set(ensureClinicalColumns(cached));
    applyColumnVisibility();
    setColumnSaveStatus(cached ? 'Preferenca lokale u ngarkua' : 'Duke sinkronizuar…');
    try {
      const { payload } = await fetchJson(PREFERENCES_API, {}, 6000);
      state.preferenceOwner = clean(payload.userId || state.preferenceOwner).toLowerCase();
      const migrate = needsClinicalColumnMigration();

      // A profile GET can finish after the user has already started clicking.
      // In that case it is stale relative to the live interaction and is not
      // allowed to remove a checkmark the doctor just selected.
      if (interactionVersion !== state.preferenceInteractionVersion || state.columnPickerDirty) {
        setColumnSaveStatus('Zgjedhjet e tua mbeten aktive', 'local');
        return;
      }

      const normalized = ensureClinicalColumns(payload.registryColumns);
      state.visibleColumns = new Set(normalized);
      if (state.columnPickerDraft instanceof Set) state.columnPickerDraft = new Set(normalized);
      cacheColumns();
      applyColumnVisibility();
      if (migrate) await persistColumnPreferences();
      else setColumnSaveStatus('Sinkronizuar me profilin', 'success');
    } catch (error) {
      console.warn('Column preferences load failed:', error);
      cacheColumns();
      setColumnSaveStatus(cached ? 'Nga kjo pajisje' : 'Standardi DRx', cached ? 'local' : '');
    }
  }

  // "Rivendos standardin" and the save status sit in the footer, so the
  // panel has to end above the fold wherever the toolbar happens to be.
  function fitColumnPickerToViewport() {
    if (!el.columnPickerPanel || el.columnPickerPanel.hidden) return;
    const top = el.columnPickerPanel.getBoundingClientRect().top;
    const available = Math.max(240, window.innerHeight - top - 16);
    el.columnPickerPanel.style.setProperty('--column-picker-max', `${Math.round(available)}px`);
  }

  function openColumnPicker() {
    if (!el.columnPickerPanel) return;
    closeFormPicker();
    state.columnPickerDraft = new Set(state.visibleColumns);
    state.columnPickerDirty = false;
    el.columnPickerPanel.hidden = false;
    el.columnPickerButton.setAttribute('aria-expanded', 'true');
    renderColumnPicker();
    // Always open from a deterministic position and keep pointer focus where
    // the user put it. Auto-focusing a checkbox can make WebKit scroll the
    // internal list even when preventScroll is requested.
    el.columnPickerList.scrollTop = 0;
    fitColumnPickerToViewport();
    setColumnSaveStatus('Ndryshimet ruhen kur mbyllet');
  }

  function closeColumnPicker({ focusButton = false, commit = true } = {}) {
    if (!el.columnPickerPanel || el.columnPickerPanel.hidden) return;
    const draft = state.columnPickerDraft instanceof Set ? new Set(state.columnPickerDraft) : null;
    const shouldCommit = Boolean(commit && state.columnPickerDirty && draft);

    el.columnPickerPanel.hidden = true;
    el.columnPickerPanel.style.removeProperty('--column-picker-max');
    el.columnPickerButton.setAttribute('aria-expanded', 'false');
    state.columnPickerDraft = null;
    state.columnPickerDirty = false;

    if (shouldCommit) {
      state.visibleColumns = new Set(normalizeColumns([...draft]));
      state.preferenceRevision += 1;
      cacheColumns();
      applyColumnVisibility();
      scheduleColumnSave();
    } else {
      updateColumnPickerSummary();
    }

    if (focusButton) el.columnPickerButton.focus({ preventScroll:true });
  }

  function toggleColumn(id, visible) {
    const item = COLUMN_DEFS.find(entry => entry.id === id);
    if (!item || item.required) return;
    if (!(state.columnPickerDraft instanceof Set)) state.columnPickerDraft = new Set(state.visibleColumns);

    state.preferenceInteractionVersion += 1;
    if (visible) state.columnPickerDraft.add(id);
    else state.columnPickerDraft.delete(id);
    state.columnPickerDirty = !sameColumnSelection(state.columnPickerDraft, state.visibleColumns);
    syncColumnPickerState();
    setColumnSaveStatus(state.columnPickerDirty ? 'Ndryshimet ruhen kur mbyllet' : 'Pa ndryshime', state.columnPickerDirty ? 'local' : '');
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

  async function loadPersonalLibrary() {
    if (window.DRxPhase9Personal) return window.DRxPhase9Personal;
    const existing = document.querySelector('script[data-drx-personal-library]');
    if (existing) {
      await new Promise(resolve => {
        if (window.DRxPhase9Personal) return resolve();
        existing.addEventListener('load', resolve, { once:true });
        existing.addEventListener('error', resolve, { once:true });
        setTimeout(resolve, 1800);
      });
      return window.DRxPhase9Personal || null;
    }
    await new Promise(resolve => {
      const script = document.createElement('script');
      script.src = '/phase9-personal-entities-client.js?v=drx-phase9-personal-v4';
      script.defer = true;
      script.dataset.drxPersonalLibrary = '1';
      script.addEventListener('load', resolve, { once:true });
      script.addEventListener('error', resolve, { once:true });
      document.head.appendChild(script);
    });
    return window.DRxPhase9Personal || null;
  }

  const personalEntityKey = row => clean(row?.id || row?.registryNumber || row?.pdid);

  function closeRowMenus(exceptKey = '') {
    state.openRowMenuKey = exceptKey;
    document.querySelectorAll('.registry-more[open]').forEach(details => {
      if (!exceptKey || details.dataset.rowMenuKey !== exceptKey) details.removeAttribute('open');
    });
  }

  function updateNoteCounter(root = document.getElementById('registryNoteDialog')) {
    const textarea = root?.querySelector('#registryNoteText');
    const counter = root?.querySelector('#registryNoteCount');
    if (!textarea || !counter) return;
    const length = String(textarea.value || '').length;
    counter.textContent = `${length} / 2000`;
    counter.classList.toggle('is-near-limit', length >= 1800);
  }

  function ensureNoteDialog() {
    let root = document.getElementById('registryNoteDialog');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'registryNoteDialog';
    root.className = 'registry-note-overlay';
    root.hidden = true;
    root.innerHTML = '<section class="registry-note-dialog" role="dialog" aria-modal="true" aria-labelledby="registryNoteTitle"><div class="registry-note-head"><div><p class="eyebrow">Shënim personal</p><h2 id="registryNoteTitle">Shënim për barin</h2></div><button class="registry-note-close" type="button" data-note-close aria-label="Mbyll shënimin">×</button></div><label class="registry-note-field"><span class="registry-note-field-head"><span>Shënimi</span><span class="registry-note-count" id="registryNoteCount">0 / 2000</span></span><textarea id="registryNoteText" maxlength="2000" rows="8" placeholder="Shkruaj shënimin tënd…"></textarea></label><div class="registry-note-actions"><button class="button button-ghost" type="button" data-note-delete>Fshi shënimin</button><div><button class="button button-secondary" type="button" data-note-close>Anulo</button><button class="button button-primary" type="button" data-note-save>Ruaj</button></div></div></section>';
    const conflict = document.createElement('div'); conflict.id = 'registryNoteConflict'; conflict.className = 'registry-note-conflict'; conflict.hidden = true;
    conflict.innerHTML = '<p role="status" id="registryNoteConflictStatus"></p><details id="registryNoteLatest" hidden><summary>Versioni i ruajtur</summary><pre id="registryNoteLatestText"></pre></details><button class="button button-secondary" type="button" data-note-conflict-action>Lexo versionin e fundit</button>';
    root.querySelector('.registry-note-actions').before(conflict);
    document.body.appendChild(root);
    root.addEventListener('click', async event => {
      if (event.target === root || event.target.closest('[data-note-close]')) { closeNoteDialog(); return; }
      if (event.target.closest('[data-note-save]')) { await saveCurrentNote(); return; }
      if (event.target.closest('[data-note-delete]')) { await deleteCurrentNote(); }
      if (event.target.closest('[data-note-conflict-action]')) { await resolveCurrentNoteConflict(); }
    });
    root.querySelector('#registryNoteText')?.addEventListener('input', () => updateNoteCounter(root));
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); closeNoteDialog(); return; }
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void saveCurrentNote(); }
    });
    return root;
  }

  let noteOpenSequence = 0;
  async function openNoteDialog(row, trigger = document.activeElement) {
    const sequence = ++noteOpenSequence;
    const returnFocus = trigger?.closest('details')?.querySelector('summary') || trigger;
    const api = await loadPersonalLibrary();
    if (sequence !== noteOpenSequence) return;
    if (!api) { showToast('Shënimet nuk u ngarkuan. Provo përsëri.'); return; }
    await api.load().catch(() => null);
    if (sequence !== noteOpenSequence) return;
    let base;
    try { base = api.noteBase('product', personalEntityKey(row)); }
    catch(error) { showToast(error.message); return; }
    state.noteRow = row;
    const edit = {base,latest:null,conflict:false,busy:false};
    state.noteEdit = edit;
    const root = ensureNoteDialog();
    const key = personalEntityKey(row);
    root.querySelector('#registryNoteTitle').textContent = row.tradeName || 'Shënim për barin';
    const existing = key ? api.note('product', key) : '';
    root.querySelector('#registryNoteText').value = existing;
    root.querySelector('#registryNoteText').readOnly = false;
    const deleteButton = root.querySelector('[data-note-delete]');
    if (deleteButton) deleteButton.hidden = !existing.trim();
    root.querySelector('#registryNoteConflict').hidden = true;
    root.querySelector('#registryNoteLatest').hidden = true;
    root.querySelector('[data-note-conflict-action]').textContent = 'Lexo versionin e fundit';
    root.querySelector('[data-note-save]').disabled = false;
    if (deleteButton) deleteButton.disabled = false;
    updateNoteCounter(root);
    root.hidden = false;
    document.body.classList.add('registry-note-open');
    noteFocusRelease = window.DRxModalFocus.open(root.querySelector('[role="dialog"]'), {initialFocus:root.querySelector('#registryNoteText'),returnFocus,fallbackFocus:el.searchInput,onEscape:closeNoteDialog});
  }

  function closeNoteDialog() {
    noteOpenSequence += 1;
    noteFocusRelease?.(); noteFocusRelease = null;
    const root = document.getElementById('registryNoteDialog');
    if (root) root.hidden = true;
    document.body.classList.remove('registry-note-open');
    state.noteRow = null;
    state.noteEdit = null;
  }

  window.addEventListener('drx:phase9-personal-owner-changed', () => {
    closeNoteDialog();
    const textarea = document.getElementById('registryNoteText');
    if (textarea) textarea.value = '';
    const latest = document.getElementById('registryNoteLatestText');
    if (latest) latest.textContent = '';
    document.getElementById('registryNoteUndo')?.remove();
    state.personalResolved.clear(); state.personalMisses.clear();
  });

  function noteEditorCurrent(api,edit) {
    return state.noteEdit === edit && edit?.base?.owner === clean(api?.state()?.user?.id);
  }

  function setNoteEditorBusy(edit,busy) {
    if (state.noteEdit !== edit) return;
    edit.busy = busy;
    const root = document.getElementById('registryNoteDialog');
    root.querySelector('#registryNoteText').readOnly = busy;
    root.querySelectorAll('[data-note-save],[data-note-delete]').forEach(button => { button.disabled = busy || edit.conflict; });
    root.querySelector('[data-note-conflict-action]').disabled = busy;
  }

  function noteEditorFailure(error,api,edit) {
    if (!noteEditorCurrent(api,edit)) return;
    if (error?.code === 'NOTE_OWNER_CHANGED') { closeNoteDialog(); showToast(error.message); return; }
    if (error?.status === 409 && /^NOTE_/.test(error?.code || '')) {
      edit.conflict = true; edit.latest = null;
      const root = document.getElementById('registryNoteDialog');
      root.querySelector('#registryNoteConflict').hidden = false;
      root.querySelector('#registryNoteLatest').hidden = true;
      root.querySelector('#registryNoteConflictStatus').textContent = 'Versioni i shënimit ka ndryshuar. Drafti yt mbetet këtu. Lexo versionin e fundit dhe krahasoje para se ta ruash.';
      root.querySelector('[data-note-conflict-action]').textContent = 'Lexo versionin e fundit';
      root.querySelector('[data-note-save]').disabled = true;
      root.querySelector('[data-note-delete]').disabled = true;
      return;
    }
    showToast(error?.message || 'Shënimi nuk u ruajt.');
  }

  async function resolveCurrentNoteConflict() {
    const edit = state.noteEdit, row = state.noteRow;
    const api = await loadPersonalLibrary();
    if (!row || !edit || edit.busy || !noteEditorCurrent(api,edit)) return;
    if (edit.latest) return saveCurrentNote({rebase:edit.latest});
    const button = document.querySelector('[data-note-conflict-action]');
    button.disabled = true; edit.busy = true;
    try {
      await api.load({force:true});
      if (!noteEditorCurrent(api,edit)) return;
      edit.latest = api.noteBase('product',personalEntityKey(row));
      const root = document.getElementById('registryNoteDialog');
      root.querySelector('#registryNoteLatestText').textContent = edit.latest.content || '(Shënimi është fshirë.)';
      root.querySelector('#registryNoteLatest').hidden = false;
      root.querySelector('#registryNoteLatest').open = true;
      root.querySelector('#registryNoteConflictStatus').textContent = 'Versioni i fundit është më poshtë. Drafti yt është ruajtur në fushën sipër. Mund ta ndryshosh dhe ta ruash si version të ri.';
      button.textContent = 'Ruaj draftin si version të ri';
    } catch(error) { noteEditorFailure(error,api,edit); }
    finally { if (state.noteEdit === edit) { edit.busy = false; button.disabled = false; } }
  }

  async function saveCurrentNote({rebase=null}={}) {
    const row = state.noteRow;
    const edit = state.noteEdit;
    if (!row || !edit || edit.busy || (edit.conflict && !rebase)) return;
    const api = await loadPersonalLibrary();
    const key = personalEntityKey(row);
    const value = document.getElementById('registryNoteText')?.value || '';
    if (!api || !key || !noteEditorCurrent(api,edit)) return;
    const base = rebase || edit.base;
    setNoteEditorBusy(edit,true);
    const saveButton = document.querySelector('#registryNoteDialog [data-note-save]');
    saveButton?.setAttribute('aria-busy','true');
    if (saveButton) saveButton.disabled = true;
    try {
      await api.saveNote('product', key, value, {owner:base.owner,expectedVersion:base.rowVersion});
      if (noteEditorCurrent(api,edit)) { showToast(value.trim() ? 'Shënimi u ruajt.' : 'Shënimi u fshi.'); closeNoteDialog(); }
    }
    catch (error) { noteEditorFailure(error,api,edit); }
    finally { if (state.noteEdit === edit) { setNoteEditorBusy(edit,false); saveButton?.removeAttribute('aria-busy'); } }
  }

  async function deleteCurrentNote() {
    const row = state.noteRow;
    const edit = state.noteEdit;
    if (!row || !edit || edit.busy || edit.conflict) return;
    const api = await loadPersonalLibrary();
    const key = personalEntityKey(row);
    if (!api || !key || !noteEditorCurrent(api,edit)) return;
    setNoteEditorBusy(edit,true);
    const deleteButton = document.querySelector('#registryNoteDialog [data-note-delete]');
    deleteButton?.setAttribute('aria-busy','true');
    if (deleteButton) deleteButton.disabled = true;
    try { await deleteNoteWithUndo(api,key,edit.base); if (noteEditorCurrent(api,edit)) closeNoteDialog(); }
    catch (error) { noteEditorFailure(error,api,edit); }
    finally { if (state.noteEdit === edit) { setNoteEditorBusy(edit,false); deleteButton?.removeAttribute('aria-busy'); } }
  }

  function favoriteRecordForProductKey(key, snapshot = personalSnapshot()) {
    const productKey = clean(key);
    if (!productKey) return null;
    return (Array.isArray(snapshot.favorites) ? snapshot.favorites : []).find(item => {
      const entityType = clean(item?.entityType);
      const entityKey = clean(item?.entityKey);
      const payload = item?.payload && typeof item.payload === 'object' ? item.payload : {};
      if (entityType === 'product' && entityKey === productKey) return true;
      return entityType === 'drug' && clean(payload.drugId) === productKey;
    }) || null;
  }

  async function toggleFavoriteRow(row, button) {
    const api = await loadPersonalLibrary();
    const key = personalEntityKey(row);
    if (!api || !key) return showToast('Favoriti nuk mund të ruhet.');
    button?.setAttribute('aria-busy','true');
    try {
      await api.load().catch(() => null);
      const existing = favoriteRecordForProductKey(key);
      let next = false;
      if (existing) {
        await api.setFavorite(existing.entityType, existing.entityKey, false);
      } else {
        next = await api.setFavorite('product', key, true, {
          drugId:clean(row.id),
          tradeName:clean(row.tradeName),
          label:clean(row.tradeName),
          registryNumber:clean(row.registryNumber),
          pdid:clean(row.pdid),
          activeSubstance:clean(row.activeSubstance),
          strength:clean(row.strength),
          form:clean(row.form),
          atc:clean(row.atc),
        });
      }
      showToast(next ? 'Bari u shënua si favorit.' : 'Bari u hoq nga favoritët.');
      if (button) {
        button.classList.toggle('is-favorite', next);
        button.querySelector('[data-favorite-label]').textContent = next ? 'Hiq nga favoritët' : 'Shëno si favorit';
      }
      syncPersonalUi();
    } catch (error) { showToast(error?.message || 'Favoriti nuk u ruajt.'); }
    finally { button?.removeAttribute('aria-busy'); }
  }

  function personalSnapshot() {
    try { return window.DRxPhase9Personal?.state?.() || { loaded:false, favorites:[], notes:[] }; }
    catch { return { loaded:false, favorites:[], notes:[] }; }
  }

  function isFavoriteProductKey(key) {
    if (!key || !window.DRxPhase9Personal) return false;
    try { return Boolean(favoriteRecordForProductKey(key)); }
    catch { return false; }
  }

  function personalItems(snapshot, view) {
    const source = view === 'notes' ? snapshot.notes : snapshot.favorites;
    return (Array.isArray(source) ? source : []).filter(item => {
      const entityType = clean(item?.entityType);
      if (!clean(item?.entityKey)) return false;
      return view === 'notes' ? entityType === 'product' : (entityType === 'product' || entityType === 'drug');
    });
  }

  function personalMeta(item, snapshot) {
    const key = clean(item?.entityKey);
    const itemPayload = item?.payload && typeof item.payload === 'object' ? item.payload : {};
    const productId = clean(itemPayload.drugId || (item?.entityType === 'product' ? key : ''));
    const favorite = (snapshot.favorites || []).find(row => {
      const payload = row?.payload && typeof row.payload === 'object' ? row.payload : {};
      return (row.entityType === 'product' && clean(row.entityKey) === (productId || key))
        || (row.entityType === 'drug' && clean(payload.drugId) === (productId || key));
    });
    const favoritePayload = favorite?.payload && typeof favorite.payload === 'object' ? favorite.payload : {};
    const payload = Object.keys(itemPayload).length ? itemPayload : favoritePayload;
    const resolved = state.personalResolved.get(productId) || state.personalResolved.get(key) || {};
    return {
      id:key,
      sourceType:clean(item?.entityType) || 'product',
      productId:clean(resolved.id || productId),
      tradeName:clean(resolved.tradeName || payload.tradeName || payload.label || payload.name || payload.drugName),
      registryNumber:clean(resolved.registryNumber || payload.registryNumber || payload.registry_number),
      pdid:clean(resolved.pdid || payload.pdid),
      activeSubstance:Substances.canonicalName(resolved.activeSubstance || payload.activeSubstance || payload.substance),
      strength:clean(resolved.strength || payload.strength),
      form:clean(resolved.form || payload.form || payload.pharmaceuticalForm),
      atc:clean(resolved.atc || payload.atc || payload.atcCode),
    };
  }

  function setCountBadge(node, count) {
    if (!node) return;
    node.textContent = String(count);
    node.hidden = count <= 0;
  }

  function updatePersonalCounts(snapshot = personalSnapshot()) {
    const favoriteCount = personalItems(snapshot, 'favorites').length;
    const noteCount = personalItems(snapshot, 'notes').length;
    if (el.personalFavoritesCount) el.personalFavoritesCount.textContent = String(favoriteCount);
    if (el.personalNotesCount) el.personalNotesCount.textContent = String(noteCount);
    setCountBadge(el.favoriteNavCount, favoriteCount);
    setCountBadge(el.noteNavCount, noteCount);
  }

  function syncRowFavoriteLabels() {
    document.querySelectorAll('[data-row-favorite]').forEach(button => {
      const favorite = isFavoriteProductKey(button.dataset.rowFavorite);
      button.classList.toggle('is-favorite', favorite);
      const label = button.querySelector('[data-favorite-label]');
      if (label) label.textContent = favorite ? 'Hiq nga favoritët' : 'Shëno si favorit';
    });
  }

  async function hydratePersonalRows(snapshot, items) {
    const ids = [...new Set(items.map(item => {
      const meta = personalMeta(item, snapshot);
      return !meta.tradeName ? meta.productId : '';
    }).filter(key =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)
      && !state.personalResolved.has(key)
      && !state.personalMisses.has(key)
    ))];
    if (!ids.length) return;
    for (let index = 0; index < ids.length; index += 40) {
      const batch = ids.slice(index, index + 40);
      try {
        const { payload } = await fetchJson(`/api/drug-search?view=registry-personal&ids=${encodeURIComponent(batch.join(','))}`, {}, 6000);
        const found = new Set();
        for (const row of Array.isArray(payload.rows) ? payload.rows : []) {
          const key = clean(row.id);
          if (!key) continue;
          found.add(key);
          state.personalResolved.set(key, row);
        }
        batch.forEach(key => { if (!found.has(key)) state.personalMisses.add(key); });
      } catch (error) {
        console.warn('Personal registry metadata unavailable:', error);
        return;
      }
    }
    if (state.view === 'favorites' || state.view === 'notes') renderPersonalWorkspace({ hydrate:false });
  }

  function personalSearchText(item, meta, view) {
    return normalizeFormText([
      meta.tradeName, meta.registryNumber, meta.activeSubstance, meta.strength, meta.form, meta.atc,
      view === 'notes' ? item.content : ''
    ].filter(Boolean).join(' '));
  }

  function personalUpdatedAt(item) {
    const value = clean(item?.serverUpdatedAt || item?.clientUpdatedAt);
    const time = Date.parse(value);
    return Number.isFinite(time) ? time : 0;
  }

  function personalTimeLabel(item, view) {
    const time = personalUpdatedAt(item);
    if (!time) return '';
    const date = new Date(time);
    const now = new Date();
    const sameDay = date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
    const formatted = new Intl.DateTimeFormat('sq-AL', sameDay
      ? { hour:'2-digit', minute:'2-digit' }
      : { day:'2-digit', month:'short', year:date.getFullYear() === now.getFullYear() ? undefined : 'numeric' }
    ).format(date);
    return `${view === 'notes' ? 'Përditësuar' : 'Ruajtur'} ${sameDay ? 'sot ' : ''}${formatted}`;
  }

  function comparePersonalRows(left, right) {
    const leftName = left.meta.tradeName || left.meta.registryNumber || left.meta.id;
    const rightName = right.meta.tradeName || right.meta.registryNumber || right.meta.id;
    if (state.personalSort === 'name') return leftName.localeCompare(rightName, 'sq');
    const recent = personalUpdatedAt(right.item) - personalUpdatedAt(left.item);
    return recent || leftName.localeCompare(rightName, 'sq');
  }

  async function refreshPersonalLibrary({ announce = true } = {}) {
    const api = await loadPersonalLibrary();
    if (!api) return showToast('Biblioteka personale nuk u ngarkua.');
    el.personalRefreshButton?.setAttribute('aria-busy','true');
    if (el.personalRefreshButton) el.personalRefreshButton.disabled = true;
    if (el.personalStatus) {
      el.personalStatus.dataset.state = 'loading';
      el.personalStatus.textContent = 'Supabase · duke rifreskuar';
    }
    try {
      await api.load({ force:true });
      syncPersonalUi();
      if (announce) showToast('Favoritët dhe shënimet u rifreskuan.');
    } catch (error) {
      renderPersonalWorkspace({ hydrate:false });
      if (announce) showToast(error?.message || 'Sinkronizimi dështoi.');
    } finally {
      el.personalRefreshButton?.removeAttribute('aria-busy');
      if (el.personalRefreshButton) el.personalRefreshButton.disabled = false;
    }
  }

  function renderPersonalWorkspace({ hydrate = true } = {}) {
    if (!el.personalWorkspace || state.view === 'registry') return;
    const snapshot = personalSnapshot();
    updatePersonalCounts(snapshot);
    const view = state.view === 'notes' ? 'notes' : 'favorites';
    const title = view === 'notes' ? 'Shënimet' : 'Favoritët';
    const subtitle = view === 'notes'
      ? 'Shënimet e tua personale për barnat, të ruajtura vetëm në llogarinë tënde.'
      : 'Barnat që i ke ruajtur për qasje të shpejtë.';
    el.personalTitle.textContent = title;
    el.personalSubtitle.textContent = subtitle;
    el.personalFavoritesTab.setAttribute('aria-selected', view === 'favorites' ? 'true' : 'false');
    el.personalNotesTab.setAttribute('aria-selected', view === 'notes' ? 'true' : 'false');

    if (!snapshot.loaded) {
      const error = clean(snapshot.error);
      el.personalEmpty.hidden = true;
      el.personalCountText.textContent = error ? 'Sinkronizimi nuk u krye' : 'Duke sinkronizuar…';
      el.personalStatus.dataset.state = error ? 'error' : 'loading';
      el.personalStatus.textContent = error ? 'Supabase · sinkronizimi dështoi' : 'Supabase · duke u lidhur';
      el.personalList.innerHTML = error
        ? `<div class="personal-load-error"><strong>Biblioteka personale nuk u ngarkua</strong><p>${escapeHtml(error)}</p><button class="button button-secondary" type="button" data-personal-retry>Provo përsëri</button></div>`
        : '<div class="drawer-loading">Duke sinkronizuar bibliotekën personale…</div>';
      return;
    }

    const all = personalItems(snapshot, view);
    const query = normalizeFormText(state.personalQuery);
    const rows = all.map(item => ({ item, meta:personalMeta(item, snapshot) }))
      .filter(({ item, meta }) => !query || personalSearchText(item, meta, view).includes(query))
      .sort(comparePersonalRows);

    el.personalCountText.textContent = query ? `${rows.length} nga ${all.length} rezultate` : `${all.length} ${view === 'notes' ? 'shënime' : 'favoritë'}`;
    el.personalStatus.dataset.state = 'ready';
    el.personalStatus.textContent = 'Supabase · sinkronizuar me llogarinë tënde';
    el.personalEmpty.hidden = rows.length > 0;
    if (!rows.length) {
      el.personalList.innerHTML = '';
      el.personalEmptyTitle.textContent = query ? 'Nuk u gjet asgjë' : (view === 'notes' ? 'Ende nuk ke shënime' : 'Ende nuk ke favoritë');
      el.personalEmptyText.textContent = query
        ? 'Provo një emër bari, substancë ose tekst tjetër.'
        : view === 'notes'
          ? 'Te një bar, hap menynë me tri pika dhe zgjidh “Shkruaj shënim”.'
          : 'Te një bar, hap menynë me tri pika dhe zgjidh “Shëno si favorit”.';
    } else {
      el.personalList.innerHTML = rows.map(({ item, meta }) => {
        const unresolved = !meta.tradeName && !meta.activeSubstance;
        const name = unresolved ? 'Identiteti i barit nuk u verifikua' : (meta.tradeName || meta.activeSubstance);
        const secondary = unresolved
          ? 'Rifresko bibliotekën personale para se të vazhdosh.'
          : [meta.activeSubstance && meta.activeSubstance !== name ? meta.activeSubstance : '', meta.strength, meta.form].filter(Boolean).join(' · ');
        const registry = meta.registryNumber ? `Nr. regjistri ${meta.registryNumber}` : '';
        const note = view === 'notes' ? String(item.content || '') : '';
        const timeLabel = personalTimeLabel(item, view);
        return `<article class="personal-item" data-personal-key="${escapeHtml(meta.id)}">
          <span class="personal-item-icon" aria-hidden="true">${view === 'notes' ? NOTE_ICON : STAR_ICON}</span>
          <div class="personal-item-copy">
            <div class="personal-item-title"><strong>${escapeHtml(name)}</strong><span class="personal-kind">${view === 'notes' ? 'Shënim' : 'Favorit'}</span></div>
            ${secondary ? `<span class="personal-item-meta">${escapeHtml(secondary)}${registry ? ` · ${escapeHtml(registry)}` : ''}</span>` : registry ? `<span class="personal-item-meta">${escapeHtml(registry)}</span>` : ''}
            ${timeLabel ? `<span class="personal-item-time">${escapeHtml(timeLabel)}</span>` : ''}
            ${note ? `<p class="personal-note-copy">${escapeHtml(note)}</p>` : ''}
          </div>
          <div class="personal-item-actions">
            ${unresolved
              ? '<button class="button button-secondary" type="button" data-personal-retry>Rifresko</button>'
              : `<button class="button button-secondary" type="button" data-personal-open="${escapeHtml(meta.productId || meta.id)}">Hap barin</button>`}
            ${view === 'notes'
              ? `<button class="button button-ghost" type="button" data-personal-edit-note="${escapeHtml(meta.id)}">Ndrysho</button><button class="button button-ghost" type="button" data-personal-delete-note="${escapeHtml(meta.id)}">Fshi</button>`
              : `<button class="button button-ghost" type="button" data-personal-type="${escapeHtml(meta.sourceType)}" data-personal-unfavorite="${escapeHtml(meta.id)}">Hiq</button>`}
          </div>
        </article>`;
      }).join('');
    }
    if (hydrate) void hydratePersonalRows(snapshot, all);
  }

  function syncPersonalNav() {
    const personal = state.view === 'favorites' || state.view === 'notes';
    document.querySelectorAll('[data-personal-nav]').forEach(link => {
      const active = link.dataset.personalNav === state.view;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    const registryLink = document.querySelector('.nav-item[href="/index.html"]');
    if (registryLink) {
      registryLink.classList.toggle('is-active', !personal);
      if (!personal) registryLink.setAttribute('aria-current', 'page'); else registryLink.removeAttribute('aria-current');
    }
  }

  function viewFromLocation() {
    let hash;
    try { hash = clean(decodeURIComponent(location.hash.slice(1))).toLowerCase(); }
    catch { return 'registry'; }
    return hash === 'favorites' || hash === 'notes' ? hash : 'registry';
  }

  function applyRegistryView() {
    state.view = viewFromLocation();
    const personal = state.view !== 'registry';
    document.body.dataset.registryView = state.view;
    if (el.personalWorkspace) el.personalWorkspace.hidden = !personal;
    if (el.pageEyebrow) el.pageEyebrow.textContent = personal ? 'Puna ime' : 'Regjistri klinik';
    if (el.pageTitle) el.pageTitle.textContent = state.view === 'favorites' ? 'Favoritët' : state.view === 'notes' ? 'Shënimet' : 'Barnat';
    if (el.breadcrumbCurrent) el.breadcrumbCurrent.textContent = state.view === 'favorites' ? 'Favoritët' : state.view === 'notes' ? 'Shënimet' : 'Barnat';
    if (el.pageSubtitle) el.pageSubtitle.textContent = state.view === 'favorites'
      ? 'Qasje e shpejtë te barnat që i ke ruajtur.'
      : state.view === 'notes'
        ? 'Të gjitha shënimet e tua personale për barnat në një vend.'
        : 'Gjej barin. Hape për dozat dhe detajet, ose përzgjidhe për recetë.';
    syncPersonalNav();
    updatePersonalCounts();
    if (personal) renderPersonalWorkspace();
  }

  function navigatePersonal(view) {
    if (view !== 'favorites' && view !== 'notes') {
      history.pushState(history.state, '', location.pathname + location.search);
      applyRegistryView();
      return;
    }
    if (location.hash === `#${view}`) applyRegistryView();
    else location.hash = view;
  }

  async function personalRow(key) {
    const current = findRow(key) || state.personalResolved.get(key);
    if (current) return current;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) return null;
    try {
      const { payload } = await fetchJson(`/api/drug-search?view=registry-detail&id=${encodeURIComponent(key)}`, {}, 6000);
      const row = payload.row || null;
      if (row?.id) state.personalResolved.set(clean(row.id), row);
      return row;
    } catch { return null; }
  }

  async function openPersonalDrug(key) {
    const row = await personalRow(clean(key));
    if (!row) {
      showToast('Të dhënat e këtij bari nuk u gjetën në regjistrin aktiv.');
      return;
    }
    showDetail(row);
  }

  async function editPersonalNote(key) {
    const row = await personalRow(clean(key));
    const snapshot = personalSnapshot();
    const item = personalItems(snapshot, 'notes').find(note => clean(note.entityKey) === clean(key));
    if (!item) return;
    await openNoteDialog(row || { id:clean(key), tradeName:personalMeta(item, snapshot).tradeName || 'Shënim për barin' });
  }

  function syncPersonalUi() {
    const snapshot = personalSnapshot();
    updatePersonalCounts(snapshot);
    syncRowFavoriteLabels();
    if (state.view === 'favorites' || state.view === 'notes') renderPersonalWorkspace();
  }
  function cancelActivePageRequest() {
    state.requestId += 1;
    state.pageController?.abort();
    state.pageController = null;
    setBusy(false);
  }

  function incompleteQuery() {
    return state.q.length === 1 && !/^\d$/.test(state.q);
  }

  function showSearchHint() {
    state.rows = [];
    state.rowsQueryKey = '';
    state.total = state.totalPages = null;
    state.hasPrevious = state.hasNext = false;
    state.dosageByRegistry.clear();
    el.retryDosage.hidden = true;
    renderRows();
    updateSummary(0);
    el.emptyState.dataset.state = 'hint';
    el.emptyState.querySelector('h2').textContent = 'Vazhdo kërkimin';
    el.emptyState.querySelector('p').textContent = 'Shkruaj të paktën 2 shkronja ose numrin e regjistrit.';
    el.resultSummary.textContent = 'Shkruaj të paktën 2 shkronja për kërkim.';
    el.paginationSummary.textContent = '';
  }

  function debounceSearch() {
    const nextQuery = clean(el.searchInput.value).slice(0, 200);
    if (nextQuery === state.q) {
      el.clearSearch.hidden = !el.searchInput.value;
      return;
    }
    clearTimeout(state.searchTimer);
    state.searchTimer = 0;
    cancelActivePageRequest();
    state.q = nextQuery;
    state.page = 1;
    if (!nextQuery || incompleteQuery()) {
      void loadPage();
      return;
    }

    // Remove selectable old products immediately, but keep the same placeholders
    // through a burst of input and the ensuing network request.
    updateFilterUi();
    if (state.rows.length || !el.emptyState.hidden || (el.registryList.hidden && el.tableScroll.hidden)) {
      state.rows = [];
      renderSkeleton();
    }
    setBusy(true);
    state.searchTimer = setTimeout(() => { void loadPage(); }, SEARCH_DEBOUNCE_MS);
  }

  function clearSearch() {
    el.searchInput.value = '';
    el.searchInput.focus({preventScroll:true});
    debounceSearch();
  }

  async function fetchJson(url, options = {}, timeoutMs = 13000) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (options.signal?.aborted) abort();
    else options.signal?.addEventListener('abort', abort, { once:true });
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
    try {
      const response = await fetch(url, { credentials:'same-origin', cache:'no-store', ...options, signal:controller.signal, headers:{ Accept:'application/json', ...(options.headers || {}) } });
      if (response.status === 401 || response.status === 403) {
        redirectToLogin();
        throw new Error('Sesioni nuk është aktiv.');
      }
      let payload;
      try { payload = await response.json(); } catch (error) {
        if (controller.signal.aborted) throw controller.signal.reason || error;
        throw new Error('Shërbimi nuk ktheu një përgjigje të vlefshme. Provo përsëri.');
      }
      if (!response.ok || payload?.ok === false) {
        throw Object.assign(new Error(payload?.error || `Gabim ${response.status}`), {offline:payload?.offline === true});
      }
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Përgjigjja e shërbimit është e paplotë. Provo përsëri.');
      return { payload, response };
    } catch (error) {
      if (timedOut && !options.signal?.aborted) throw Object.assign(new Error('Kërkesa zgjati tepër. Provo përsëri.'), {name:'TimeoutError'});
      throw error;
    } finally { clearTimeout(timer); options.signal?.removeEventListener('abort', abort); }
  }

  function redirectToLogin() {
    const returnPath = location.pathname + location.search + location.hash;
    const target = new URL('/landing.html', location.origin);
    target.searchParams.set('return', returnPath.startsWith('/') ? returnPath : '/index.html');
    location.replace(target.pathname + target.search);
  }

  async function ensureAuth() {
    try {
      const { payload } = await fetchJson('/api/auth', {headers:{'X-DRx-Workspace-Auth':'1'}}, 18000);
      if (!payload.authenticated) {
        redirectToLogin();
        throw new Error('Sesioni nuk është aktiv.');
      }
      const name = clean(payload.user?.name || payload.authUser?.name || payload.user?.email || 'DR');
      const initials = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'DR';
      el.avatarInitials.textContent = initials;
      return payload;
    } catch (error) {
      if (error?.name === 'AbortError') showToast('Verifikimi i sesionit zgjati tepër.');
      throw error;
    }
  }

  function getRegistryAuth() {
    if (!registryAuth) registryAuth = ensureAuth().catch(error => { registryAuth = null; throw error; });
    return registryAuth;
  }

  function queryUrl() {
    const searchableQuery = Boolean(state.q && (state.q.length >= 2 || /^[0-9]+$/.test(state.q)));
    const rankedSearch = Boolean(searchableQuery && !state.atc && !state.formValue && !Object.keys(state.columnFilters).length && !state.columnSort && !Substances.isKnownQuery(state.q) && !['substance','prescription','adultDose','pediatricDose','updateStatus'].includes(state.sort));
    const params = new URLSearchParams(rankedSearch ? {
      view:'registry-search',
      page:String(state.page),
      pageSize:String(state.pageSize),
      includeTotal:'true',
      sort:state.sort,
      direction:state.direction,
    } : {
      view:'registry-page',
      page:String(state.page),
      pageSize:String(state.pageSize),
      includeTotal:'true',
      sort:state.sort,
      direction:state.direction,
    });
    if (state.q) params.set('q', state.q);
    if (state.atc) params.set('atc', state.atc);
    if (Object.keys(state.columnFilters).length) params.set('columnFilters', JSON.stringify(state.columnFilters));
    if (state.formType === 'form' && state.formValue) params.set('formExact', state.formValue);
    else if (state.formType === 'category' && state.formValue) params.set('formCategory', state.formValue);
    return `/api/drug-search?${params.toString()}`;
  }

  function renderSkeleton() {
    el.emptyState.hidden = true;
    el.retryDosage.hidden = true;
    el.metricTotal.textContent = '—';
    el.metricPage.textContent = String(state.page);
    el.paginationSummary.textContent = '';
    state.rowsQueryKey = '';
    syncPageSelection();
    const list = state.rowView === 'list';
    document.documentElement.dataset.registryRowView = state.rowView;
    el.tableScroll.hidden = list;
    el.registryList.hidden = !list;
    el.registryList.innerHTML = list ? Array.from({length:Math.min(6,state.pageSize)}, () => '<div class="registry-list-card registry-list-skeleton" aria-hidden="true"><span class="skeleton lg"></span><span class="skeleton md"></span><span class="skeleton sm"></span></div>').join('') : '';
    el.registryRows.innerHTML = list ? '' : Array.from({ length: Math.min(10, state.pageSize) }, () => `
      <tr aria-hidden="true">
        <td><span class="skeleton sm"></span></td>
        <td data-col="registry"><span class="skeleton sm"></span></td>
        <td data-col="name"><span class="skeleton lg"></span></td>
        <td data-col="substance"><span class="skeleton md"></span></td>
        <td data-col="strength"><span class="skeleton sm"></span></td>
        <td data-col="form"><span class="skeleton md"></span></td>
        <td data-col="prescription"><span class="skeleton lg"></span></td>
        <td data-col="drugClass"><span class="skeleton md"></span></td>
        <td data-col="use"><span class="skeleton lg"></span></td>
        <td data-col="population"><span class="skeleton md"></span></td>
        <td data-col="atc"><span class="skeleton sm"></span></td>
        <td data-col="adultDose"><span class="skeleton lg"></span></td>
        <td data-col="pediatricDose"><span class="skeleton lg"></span></td>
        <td data-col="updateStatus"><span class="skeleton sm"></span></td>
        <td data-col="status"><span class="skeleton sm"></span></td>
        <td data-col="price"><span class="skeleton sm"></span></td>
        <td></td>
      </tr>`).join('');
    el.resultSummary.textContent = 'Duke ngarkuar regjistrin…';
    el.requestTiming.textContent = '';
    applyColumnVisibility();
  }

  const optionalCount = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) || Number(value) < 0 ? null : Number(value);

  function applyPageResult(payload, source, durationMs, requestId, preserveScroll) {
    state.rows = Array.isArray(payload.rows) ? payload.rows.map(Substances.normalizeRow) : [];
    state.page = Number(payload.pagination?.page || state.page);
    state.pageSize = Number(payload.pagination?.pageSize || state.pageSize);
    state.total = optionalCount(payload.pagination?.total);
    state.totalPages = optionalCount(payload.pagination?.totalPages);
    state.hasPrevious = typeof payload.pagination?.hasPrevious === 'boolean' ? payload.pagination.hasPrevious : null;
    state.hasNext = typeof payload.pagination?.hasNext === 'boolean' ? payload.pagination.hasNext : null;
    state.rowsQueryKey = queryUrl();
    el.sourceStatus.textContent = `${source || 'Supabase'} · aktiv`;
    el.syncText.textContent = source || 'Supabase';
    state.dosageByRegistry.clear();
    state.doseFailed = false;
    el.retryDosage.hidden = true;
    renderRows();
    updateSummary(durationMs);
    updateSortHeaders();
    updateFilterUi();
    restoreRegistryPosition();
    if (!preserveScroll) el.tableScroll.scrollLeft = 0;
    void loadDosageForVisibleRows(requestId);
  }

  async function loadPage({ preserveScroll = false, preserveRows = false, forceRefresh = false } = {}) {
    const hasPlaceholders = state.loading && !state.rows.length && el.emptyState.hidden
      && !(el.registryList.hidden && el.tableScroll.hidden);
    clearTimeout(state.searchTimer); state.searchTimer = 0;
    updateFilterUi();
    syncRegistryUrl();
    const requestId = ++state.requestId;
    state.pageController?.abort();

    // Recheck at every entry point, including refresh, history, sort and filter changes.
    if (incompleteQuery()) {
      state.page = 1;
      showSearchHint();
      setBusy(false);
      return;
    }
    const cacheKey = queryUrl();
    preserveRows = preserveRows && state.rowsQueryKey === cacheKey;
    const url = cacheKey + (forceRefresh ? '&refresh=true' : '');
    const rankedSearch = url.includes('view=registry-search');
    state.revalidateDoses = forceRefresh;
    if (forceRefresh) state.searchCache.clear();
    const cacheHit = rankedSearch ? state.searchCache.get(cacheKey) : null;
    if (!forceRefresh && cacheHit && Date.now() - cacheHit.savedAt < SEARCH_CACHE_TTL_MS) {
      state.pageController = new AbortController();
      applyPageResult(cacheHit.payload, cacheHit.source, 0, requestId, preserveScroll);
      setBusy(false);
      return;
    }
    if (cacheHit) state.searchCache.delete(cacheKey);

    const controller = new AbortController();
    state.pageController = controller;
    const startedAt = performance.now();

    if (!preserveRows || !state.rows.length) {
      state.rows = [];
      if (!hasPlaceholders) renderSkeleton();
    } else {
      el.retryDosage.hidden = true;
      el.resultSummary.textContent = 'Duke rifreskuar regjistrin…';
      el.requestTiming.textContent = '';
    }
    setBusy(true);

    try {
      await getRegistryAuth();
      if (requestId !== state.requestId) return;
      const { payload, response } = await fetchJson(url, { signal:controller.signal, headers:forceRefresh ? {'Cache-Control':'no-cache'} : {} });
      if (requestId !== state.requestId) return;
      if (!Array.isArray(payload.rows) || payload.rows.some(row => !row || typeof row !== 'object' || !rowKey(row))) throw new Error('Lista e barnave nuk u ngarkua plotësisht. Provo përsëri.');
      const local = response.headers.get('X-MedIndex-Cache')?.includes('hit');
      const saved = Number(response.headers.get('X-DRx-Saved-At') || 0);
      const source = local ? `Kopje lokale${saved ? ' · ' + new Date(saved).toLocaleDateString('sq-AL') : ''}` : response.headers.get('X-MedIndex-Data-Source') || 'Supabase';
      if (rankedSearch) {
        state.searchCache.set(cacheKey, { payload, source, savedAt:Date.now() });
        while (state.searchCache.size > 24) state.searchCache.delete(state.searchCache.keys().next().value);
      }
      applyPageResult(payload, source, Math.round(performance.now() - startedAt), requestId, preserveScroll);
      if (forceRefresh && response.headers.get('X-MedIndex-Cache') === 'query-offline-hit') {
        showToast('Rifreskimi s’u krye. Po shfaqet kopja e ruajtur.');
      }
    } catch (error) {
      if (requestId !== state.requestId) return;
      if (forceRefresh && preserveRows && state.rows.length && state.rowsQueryKey === queryUrl()) {
        el.resultSummary.textContent = 'Rifreskimi dështoi · po shfaqen të dhënat e ngarkuara më parë.';
        // Refresh cancelled the old page's pending dose request. Resume it
        // against the retained rows, without replacing a completed batch.
        if (state.doseFailed) el.retryDosage.hidden = false;
        else if (state.dosageByRegistry.size < state.rows.length) void loadDosageForVisibleRows(requestId);
        showToast('Kopja e hapur u ruajt. Provo rifreskimin kur të rikthehet lidhja.');
        return;
      }
      if (error?.name === 'AbortError') renderError('Kërkesa zgjati tepër. Provo përsëri.');
      else renderError(error?.message || 'Regjistri nuk u ngarkua.');
    } finally {
      if (requestId === state.requestId) {
        setBusy(false);
      }
    }
  }

  const REGISTRY_DOSE_AUTOLOAD = 'registry-dose-autoload-retry-v2';
  const LEGACY_DOSAGE_CACHE = 'medindex-private-resilient-v2';
  let dosageWorkerRefreshRequested = false;

  const waitForDoseRetry = ms => new Promise(resolve => setTimeout(resolve, ms));

  function setDoseLoadMessage(text, status = 'loading') {
    state.doseFailed = status === 'error';
    el.retryDosage.hidden = !state.doseFailed;
    document.querySelectorAll('[data-dose-status="loading"]').forEach(node => {
      node.innerHTML = `<span class="dose-missing">${escapeHtml(text)}</span>`;
      node.dataset.doseStatus = status;
    });
  }

  async function clearLegacySharedDosageCache() {
    if (!('caches' in window)) return;
    try {
      const cache = await caches.open(LEGACY_DOSAGE_CACHE);
      const keys = await cache.keys();
      const legacyKeys = keys.filter(request => {
        try {
          const cachedUrl = new URL(request.url);
          return cachedUrl.origin === location.origin && cachedUrl.pathname === '/api/dosage' && !cachedUrl.search;
        } catch { return false; }
      });
      await Promise.all(legacyKeys.map(request => cache.delete(request)));
    } catch (error) {
      console.debug('Legacy dosage cache cleanup skipped:', error);
    }
  }

  async function refreshDosageServiceWorker() {
    if (dosageWorkerRefreshRequested || !('serviceWorker' in navigator)) return;
    dosageWorkerRefreshRequested = true;
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) await registration.update();
    } catch (error) {
      console.debug('Service worker dosage cache refresh skipped:', error);
    }
  }

  async function loadDosageForVisibleRows(requestId) {
    const numbers = [...new Set(state.rows.map(row => clean(row.registryNumber)).filter(value => /^\d{1,6}$/.test(value)))];
    if (!state.rows.length) return;
    if (!numbers.length) {
      setDoseLoadMessage('Doza s’u ngarkua', 'error');
      return;
    }

    // Older service workers cached every /api/dosage request under the same bare
    // pathname. That could return page 2 dosage cards while page 3 was visible.
    // Remove that one legacy key before every hydration and ask the registration
    // to update in the background. Query-specific caches are left untouched.
    void refreshDosageServiceWorker();
    await clearLegacySharedDosageCache();
    if (requestId !== state.requestId) return;

    const requested = new Set(numbers);
    const productIds = new Map();
    // A registry number alone is insufficient to identify a product.
    // Reject ambiguous numbers even on ordinary and ranked page responses.
    const ambiguous = new Set();
    for (const row of state.rows) {
      const nr = clean(row.registryNumber);
      if (productIds.has(nr)) ambiguous.add(nr);
      productIds.set(nr, clean(row.id));
    }
    const url = `/api/dosage?view=cards&nrs=${encodeURIComponent(numbers.join(','))}`;
    const maxAttempts = 3;
    let lastError = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      if (requestId !== state.requestId) return;
      try {
        // A failed identity check can come from a saved response. Ask the
        // worker to revalidate the same cache key on retry or explicit refresh.
        const { payload } = state.revalidateDoses || attempt > 1
          ? await fetchJson(url, {signal:state.pageController?.signal, headers:{'Cache-Control':'no-cache'}}, 14000)
          : await fetchJson(url, {signal:state.pageController?.signal}, 14000);
        if (requestId !== state.requestId) return;

        const cards = Array.isArray(payload.cards) ? payload.cards : [];
        if (!cards.length) throw new Error('Dosage batch returned no cards');
        const matches = new Map();
        const returned = new Set();
        for (const card of cards) {
          const nr = clean(card?.registryNumber);
          if (!requested.has(nr)) throw new Error('Stale dosage cache returned cards from another registry page');
          if (returned.has(nr)) throw new Error('Duplicate registry dosage card');
          returned.add(nr);
          if (!ambiguous.has(nr) && productIds.get(nr) && clean(card.drugId) === productIds.get(nr)) {
            matches.set(nr, card);
          }
        }
        if (matches.size !== state.rows.length && attempt < maxAttempts) {
          throw new Error('Dosage batch did not match the visible product identities');
        }
        if (matches.size !== state.rows.length) {
          for (const [nr, previous] of state.dosageByRegistry) {
            if (!matches.has(nr) && !returned.has(nr) && clean(previous.drugId) === productIds.get(nr)) matches.set(nr, previous);
          }
        }
        state.dosageByRegistry = matches;
        state.doseFailed = matches.size !== state.rows.length;
        patchDosageCells();
        return;
      } catch (error) {
        if (requestId !== state.requestId) return;
        lastError = error;
        if (error.offline || !navigator.onLine) break;
        if (attempt < maxAttempts) {
          setDoseLoadMessage('Duke ringarkuar dozën…');
          await clearLegacySharedDosageCache();
          await waitForDoseRetry(260 * attempt);
          continue;
        }
      }
    }

    console.warn('Dosage cards unavailable after cache-safe automatic retry:', lastError);
    // A transport/cache failure is not the same thing as “no published dose”.
    setDoseLoadMessage('Doza s’u ngarkua', 'error');
  }

  function doseMarkup(dose, route, provenance) {
    if (!clean(dose)) return '<span class="dose-missing">Pa dozë të publikuar</span>';
    const reviewed = provenance === 'published_reviewed';
    const note = reviewed ? '' : provenance === 'source_summary'
      ? 'Përmbledhje burimore · kërkon verifikim'
      : 'Statusi i verifikimit i paplotë';
    return `<div class="dose-cell">${note ? `<span class="dose-review-note">${escapeHtml(note)}</span>` : ''}<span class="dose-text">${escapeHtml(dose)}</span><button class="dose-toggle" type="button" data-dose-toggle aria-expanded="false" hidden>Më shumë</button>${clean(route) ? `<span class="route-chip">${escapeHtml(route)}</span>` : '<span class="dose-route-missing">Rruga e paspecifikuar</span>'}</div>`;
  }

  // Read all heights before changing any button visibility. List fields
  // expand as a group and display their full text, including on first open.
  function syncDoseToggles() {
    const changes = [];
    for (const cell of el.registryRows.querySelectorAll('.dose-cell')) {
      const text = cell.querySelector('.dose-text');
      const toggle = cell.querySelector('[data-dose-toggle]');
      if (text && toggle) changes.push([toggle, !cell.classList.contains('is-expanded') && text.scrollHeight <= text.clientHeight + 1]);
    }
    for (const [toggle, hidden] of changes) toggle.hidden = hidden;
  }

  function toggleDose(button) {
    const cell = button.closest('.dose-cell');
    const text = cell?.querySelector('.dose-text');
    if (!cell || !text) return;
    const expanded = !cell.classList.contains('is-expanded');
    cell.classList.toggle('is-expanded', expanded);
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Më pak' : 'Më shumë';
    if (!expanded) requestAnimationFrame(syncDoseToggles);
  }

  function patchDosageCells() {
    const container = state.rowView === 'list' ? el.registryList : el.registryRows;
    for (const cell of container.querySelectorAll('[data-dose-adult],[data-dose-pediatric]')) {
      const adult = cell.hasAttribute('data-dose-adult');
      const card = state.dosageByRegistry.get(adult ? cell.dataset.doseAdult : cell.dataset.dosePediatric);
      if (!card) {
        cell.dataset.doseStatus = 'loading';
        continue;
      }
      cell.innerHTML = adult ? doseMarkup(card.adultDose, card.adultRoute, card.adultDoseProvenance) : doseMarkup(card.pediatricDose, card.pediatricRoute, card.pediatricDoseProvenance);
      cell.dataset.doseStatus = 'ready';
    }
    if (state.doseFailed) setDoseLoadMessage('Doza s’u ngarkua', 'error');
    else el.retryDosage.hidden = true;
    if (state.rowView === 'table') requestAnimationFrame(syncDoseToggles);
  }

  function retryDosage() {
    if (state.loading || !state.doseFailed || !state.rows.length) return;
    for (const cell of document.querySelectorAll('[data-dose-status="error"]')) cell.dataset.doseStatus = 'loading';
    state.revalidateDoses = true;
    setDoseLoadMessage('Duke ringarkuar dozën…');
    void loadDosageForVisibleRows(state.requestId);
  }

  function populationMeta(value) {
    const raw = clean(value);
    const normalized = raw.toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (normalized === 'pediatric only' || normalized === 'paediatric only') {
      return { key:'pediatric-only', label:'Vetëm pediatrik' };
    }
    if (normalized === 'adult only') {
      return { key:'adult-only', label:'Vetëm të rritur' };
    }
    if (
      normalized === 'pediatric and adult both'
      || normalized === 'paediatric and adult both'
      || normalized === 'adult and pediatric'
      || normalized === 'adult and paediatric'
    ) {
      return { key:'adult-pediatric', label:'Të rritur + pediatrik' };
    }
    return { key:'unknown', label:raw || '—' };
  }

  function populationBadge(value) {
    const population = populationMeta(value);
    return `<span class="population-badge is-${population.key}">${escapeHtml(population.label)}</span>`;
  }

  function statusBadge(value) {
    const label = clean(value) || '—';
    const normalized = label.toLowerCase();
    const cls = normalized.includes('gjener') ? 'is-generic' : normalized.includes('orig') ? 'is-originator' : 'is-neutral';
    return `<span class="status-badge ${cls}">${escapeHtml(label)}</span>`;
  }

  function rowKey(row) { return clean(row.id || row.registryNumber || row.pdid); }

  // Only one view holds rows at a time. Every lookup in this file addresses a
  // row by a single element — the dose cells, the selection checkbox — so two
  // copies of the same row on the page would silently update only the first.
  function applyRowView() {
    const list = state.rowView === 'list';
    // The shape on screen, readable from the document: styling and tests both
    // need it without guessing from the DOM.
    document.documentElement.dataset.registryRowView = state.rowView;
    el.tableScroll.hidden = list || !state.rows.length;
    el.registryList.hidden = !list || !state.rows.length;
    if (el.viewToggle) {
      el.viewToggle.querySelectorAll('[data-view]').forEach(button => {
        const active = button.dataset.view === state.rowView;
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        button.classList.toggle('is-active', active);
      });
    }
  }

  function setRowView(view) {
    if (!ROW_VIEWS.includes(view) || state.rowView === view) return;
    state.rowView = view;
    try { localStorage.setItem(ROW_VIEW_STORAGE_KEY, view); } catch {}
    applyRowView();
    if (!state.rows.length) {
      if (state.loading) renderSkeleton();
      return;
    }
    renderRows();
    // The doses were fetched for the rows on screen; the new shape needs them
    // written into its own cells.
    patchDosageCells();
  }

  // One field of a card. It carries data-col so the column picker hides it in
  // the list exactly as it hides the matching column in the table.
  function listField(colId, label, valueHtml) {
    return `<div class="registry-list-field" data-col="${escapeHtml(colId)}"><span>${escapeHtml(label)}</span><div>${valueHtml}</div></div>`;
  }

  function renderListCards() {
    el.registryList.innerHTML = state.rows.map(row => {
      const key = rowKey(row);
      const selected = state.selected.has(key);
      const number = clean(row.registryNumber);
      const population = populationMeta(row.approvedPopulation);
      const favorite = isFavoriteProductKey(key);
      const classes = ['registry-list-card', selected ? 'is-selected' : '', population.key === 'pediatric-only' ? 'is-pediatric-only' : ''].filter(Boolean).join(' ');
      return `<article class="${classes}" data-row-id="${escapeHtml(key)}" data-population="${escapeHtml(population.key)}" tabindex="0" aria-selected="${selected ? 'true' : 'false'}">
        <div class="registry-list-head">
          <input class="row-check" type="checkbox" data-select-row="${escapeHtml(key)}" aria-label="Zgjidh ${escapeHtml(row.tradeName)}" ${selected ? 'checked' : ''}>
          <div class="registry-list-tags registry-list-population"><span data-col="population">${populationBadge(row.approvedPopulation)}</span></div>
          <div class="registry-list-title">
            <strong class="drug-name">${escapeHtml(row.tradeName || 'Pa emër')}</strong>
            <span class="registry-list-sub"><span data-col="substance" title="${escapeHtml(row.sourceActiveSubstance || row.activeSubstance)}">${escapeHtml(row.activeSubstance || '—')}</span><b data-col="strength">${escapeHtml(row.strength || '—')}</b><span data-col="form">${escapeHtml(row.form || '—')}</span></span>
          </div>
          <div class="registry-row-actions">
            <details class="registry-more" data-row-menu-key="${escapeHtml(key)}"><summary class="registry-more-trigger" aria-label="Veprime për ${escapeHtml(row.tradeName)}">${MORE_VERTICAL}</summary><div class="registry-more-menu" role="menu"><button type="button" role="menuitem" data-row-favorite="${escapeHtml(key)}" class="${favorite ? 'is-favorite' : ''}">${STAR_ICON}<span data-favorite-label>${favorite ? 'Hiq nga favoritët' : 'Shëno si favorit'}</span></button><button type="button" role="menuitem" data-row-note="${escapeHtml(key)}">${NOTE_ICON}<span>Shkruaj shënim</span></button></div></details>
            <button class="row-action" type="button" data-open-row="${escapeHtml(key)}" aria-label="Hap detajet e ${escapeHtml(row.tradeName)}">${CHEVRON_RIGHT}</button>
          </div>
        </div>
        <details class="registry-list-details"><summary>Dozat dhe të dhënat e barit</summary>
        <div class="registry-list-tags">
          <span data-col="updateStatus">${escapeHtml(row.updateStatus || '—')}</span>
          <span data-col="status">${statusBadge(row.productStatus)}</span>
          ${row.atc ? `<span data-col="atc"><span class="atc-chip">${escapeHtml(row.atc)}</span></span>` : ''}
          <span data-col="registry" class="registry-list-number">Nr. ${escapeHtml(number || '—')}</span>
          <span data-col="price" class="price">${euros(row.retailPrice)}</span>
        </div>
        <div class="registry-list-grid">
          ${listField('prescription', 'Si shënohet në recetë', escapeHtml(prescriptionNotationFor(row)))}
          ${listField('drugClass', 'Grupi / Klasa', escapeHtml(row.drugClass || '—'))}
          ${listField('use', 'Për çka përdoret', escapeHtml(row.use || '—'))}
          <div class="registry-list-field" data-col="adultDose"><span>Doza e të rriturit</span><div data-dose-adult="${escapeHtml(number)}" data-dose-status="loading"><span class="skeleton lg"></span></div></div>
          <div class="registry-list-field" data-col="pediatricDose"><span>Doza pediatrike</span><div data-dose-pediatric="${escapeHtml(number)}" data-dose-status="loading"><span class="skeleton lg"></span></div></div>
        </div></details>
      </article>`;
    }).join('');
  }

  const PRESCRIPTION_NOTATION_FALLBACK = 'registry-prescription-derived-notation-v1';

  function prescriptionFormPrefix(formValue) {
    const form = clean(formValue).toLocaleLowerCase('sq');
    if (!form) return '';
    if (/vaginal tablet|pessary|ovul/.test(form)) return 'Ov.';
    if (/lozenge|pastill/.test(form)) return 'Past.';
    if (/infus|infuz/.test(form) && !/inject/.test(form)) return 'Inf.';
    if (/inject|ampou?le|ampul/.test(form)) return 'Amp.';
    if (/tablet|tabletë|tableta/.test(form)) return 'Tab.';
    if (/capsule|kapsul/.test(form)) return 'Caps.';
    if (/suppository|supoz/.test(form)) return 'Sup.';
    if (/ointment|unguent/.test(form)) return 'Ung.';
    if (/cream|krem/.test(form)) return 'Cr.';
    if (/gel|xhel|zhel/.test(form)) return 'Gel.';
    if (/syrup|sirup/.test(form)) return 'Sir.';
    if (/drops|pika/.test(form)) return 'Gtt.';
    if (/spray|sprej|spraj/.test(form)) return 'Spr.';
    if (/inhalation|inhalacion/.test(form)) return 'Inh.';
    if (/oral suspension|suspension/.test(form)) return 'Susp.';
    if (/oral solution|solution|solucion/.test(form)) return 'Sol.';
    if (/powder|pluhur/.test(form)) return 'Pulv.';
    if (/granule|granula/.test(form)) return 'Gran.';
    if (/implant/.test(form)) return 'Impl.';
    if (/shampoo|shampo/.test(form)) return 'Shamp.';
    return '';
  }

  function prescriptionNotationFor(row) {
    const explicit = clean(row?.prescriptionNotation);
    if (explicit) return explicit;
    const prefix = prescriptionFormPrefix(row?.form);
    const identity = [clean(row?.activeSubstance), clean(row?.strength)].filter(Boolean).join(' ');
    const line = [prefix, identity].filter(Boolean).join(' ');
    return line ? 'Rp.: ' + line : '—';
  }

  function renderRows() {
    if (!state.rows.length) {
      el.emptyState.dataset.state = 'empty';
      el.emptyClearButton.hidden = false;
      el.emptyRetryButton.hidden = true;
      el.emptyState.querySelector('h2').textContent = 'Nuk u gjet asnjë bar';
      el.emptyState.querySelector('p').textContent = 'Provo një emër, substancë ose kod ATC tjetër.';
      el.registryRows.innerHTML = '';
      el.registryList.innerHTML = '';
      el.tableScroll.hidden = true;
      el.registryList.hidden = true;
      el.emptyState.hidden = false;
      syncPageSelection();
      return;
    }
    el.emptyState.hidden = true;
    if (state.rowView === 'list') {
      el.registryRows.innerHTML = '';
      renderListCards();
      applyRowView();
      applyColumnVisibility();
      syncPageSelection();
      return;
    }
    el.registryList.innerHTML = '';
    el.registryRows.innerHTML = state.rows.map(row => {
      const key = rowKey(row);
      const selected = state.selected.has(key);
      const number = clean(row.registryNumber);
      const population = populationMeta(row.approvedPopulation);
      const rowClasses = [selected ? 'is-selected' : '', population.key === 'pediatric-only' ? 'is-pediatric-only' : ''].filter(Boolean).join(' ');
      const favorite = isFavoriteProductKey(key);
      return `<tr data-row-id="${escapeHtml(key)}" data-population="${escapeHtml(population.key)}" class="${rowClasses}" tabindex="0" aria-selected="${selected ? 'true' : 'false'}">
        <td><input class="row-check" type="checkbox" data-select-row="${escapeHtml(key)}" aria-label="Zgjidh ${escapeHtml(row.tradeName)}" ${selected ? 'checked' : ''}></td>
        <td data-col="registry"><span class="price">${escapeHtml(number || '—')}</span></td>
        <td data-col="name"><span class="drug-name">${escapeHtml(row.tradeName || 'Pa emër')}</span><span class="drug-meta">${escapeHtml(row.pdid || row.productStatus || '')}</span></td>
        <td data-col="substance"><span class="cell-clamp registry-substance-text" title="${escapeHtml(row.sourceActiveSubstance || row.activeSubstance || '')}">${escapeHtml(row.activeSubstance || '—')}</span></td>
        <td data-col="strength">${escapeHtml(row.strength || '—')}</td>
        <td data-col="form"><span class="cell-clamp">${escapeHtml(row.form || '—')}</span></td>
        <td data-col="prescription"><span class="registry-prescription-text">${escapeHtml(prescriptionNotationFor(row))}</span></td>
        <td data-col="drugClass"><span class="cell-clamp">${escapeHtml(row.drugClass || '—')}</span></td>
        <td data-col="use"><span class="cell-clamp">${escapeHtml(row.use || '—')}</span></td>
        <td data-col="population">${populationBadge(row.approvedPopulation)}</td>
        <td data-col="atc">${row.atc ? `<span class="atc-chip">${escapeHtml(row.atc)}</span>` : '—'}</td>
        <td data-col="adultDose" data-dose-adult="${escapeHtml(number)}" data-dose-status="loading"><span class="skeleton lg"></span></td>
        <td data-col="pediatricDose" data-dose-pediatric="${escapeHtml(number)}" data-dose-status="loading"><span class="skeleton lg"></span></td>
        <td data-col="updateStatus">${escapeHtml(row.updateStatus || '—')}</td>
        <td data-col="status">${statusBadge(row.productStatus)}</td>
        <td data-col="price"><span class="price">${euros(row.retailPrice)}</span></td>
        <td class="registry-actions-cell"><div class="registry-row-actions"><details class="registry-more" data-row-menu-key="${escapeHtml(key)}"><summary class="registry-more-trigger" aria-label="Veprime për ${escapeHtml(row.tradeName)}">${MORE_VERTICAL}</summary><div class="registry-more-menu" role="menu"><button type="button" role="menuitem" data-row-favorite="${escapeHtml(key)}" class="${favorite ? 'is-favorite' : ''}">${STAR_ICON}<span data-favorite-label>${favorite ? 'Hiq nga favoritët' : 'Shëno si favorit'}</span></button><button type="button" role="menuitem" data-row-note="${escapeHtml(key)}">${NOTE_ICON}<span>Shkruaj shënim</span></button></div></details><button class="row-action" type="button" data-open-row="${escapeHtml(key)}" aria-label="Hap detajet e ${escapeHtml(row.tradeName)}">${CHEVRON_RIGHT}</button></div></td>
      </tr>`;
    }).join('');
    applyRowView();
    applyColumnVisibility();
    syncPageSelection();
  }

  function updateSummary(durationMs) {
    const first = state.rows.length ? (state.page - 1) * state.pageSize + 1 : 0;
    const last = state.rows.length ? first + state.rows.length - 1 : 0;
    const totalText = Number.isFinite(state.total) ? state.total.toLocaleString('sq-XK') : '—';
    const summary = state.total === 1 && state.rows.length === 1 ? '1 rezultat'
      : state.rows.length ? `${first.toLocaleString('sq-XK')}–${last.toLocaleString('sq-XK')}${Number.isFinite(state.total) ? ' nga ' + totalText : ''} rezultate`
      : '0 rezultate';
    el.resultSummary.textContent = (state.atc ? `ATC ${state.atc} · ` : '') + summary;
    el.requestTiming.textContent = '';
    el.requestTiming.dataset.durationMs = String(durationMs);
    el.metricTotal.textContent = totalText;
    el.metricPage.textContent = String(state.page);
    el.metricPageSize.textContent = `${state.pageSize} për faqe`;
    el.paginationSummary.textContent = state.rows.length ? `Duke shfaqur ${first}–${last}${Number.isFinite(state.total) ? ` nga ${state.total.toLocaleString('sq-XK')}` : ''}` : 'Asnjë rezultat';
    updatePagination();
  }

  function updatePagination() {
    el.pageIndicator.textContent = `${state.page} / ${Number.isFinite(state.totalPages) ? state.totalPages : '—'}`;
    const hasPrevious = state.hasPrevious ?? state.page > 1;
    const hasNext = state.hasNext ?? (Number.isFinite(state.totalPages) ? state.page < state.totalPages : state.rows.length >= state.pageSize);
    el.prevPageButton.disabled = state.loading || !hasPrevious;
    el.nextPageButton.disabled = state.loading || !hasNext;
  }

  const normalizeFormText = value => clean(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('sq');

  function formIcon(name) {
    const body = FORM_ICONS[name] || FORM_ICONS.special;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function formGroupForValue(value) {
    return FORM_GROUPS.find(group => group.source === value || group.forms.includes(value)) || null;
  }

  function formMatches(value, rawQuery) {
    const query = normalizeFormText(rawQuery);
    if (!query) return true;
    const text = normalizeFormText(value);
    if (text.includes(query)) return true;
    return Object.entries(FORM_ALIASES).some(([alias, targets]) =>
      query.includes(normalizeFormText(alias)) && targets.some(target => text.includes(normalizeFormText(target)))
    );
  }

  function renderFormPicker() {
    const query = clean(el.formPickerSearch.value);
    const allSelected = !state.formType || !state.formValue;
    const blocks = [`
      <button class="form-picker-all ${allSelected ? 'is-selected' : ''}" type="button" role="option" aria-selected="${allSelected ? 'true' : 'false'}" data-form-all>
        <span class="form-picker-all-icon">${formIcon('all')}</span>
        <span class="form-picker-all-copy"><strong>Të gjitha format</strong><small>Shfaq regjistrin pa filtër farmaceutik</small></span>
        <span class="form-picker-all-count">${FORM_GROUPS.length} kategori</span>
      </button>`];

    let visibleGroupCount = 0;
    for (const group of FORM_GROUPS) {
      const categoryMatches = formMatches(group.source, query) || formMatches(group.label, query);
      const visibleForms = group.forms.filter(form => categoryMatches || formMatches(form, query));
      if (query && !categoryMatches && !visibleForms.length) continue;
      visibleGroupCount += 1;
      const groupSelected = state.formType === 'category' && state.formValue === group.source;
      blocks.push(`
        <section class="form-picker-group" style="--form-accent:${group.color}" data-form-group="${escapeHtml(group.source)}">
          <button class="form-category ${groupSelected ? 'is-selected' : ''}" type="button" role="option" aria-selected="${groupSelected ? 'true' : 'false'}" data-form-category="${escapeHtml(group.source)}">
            <span class="form-category-icon">${formIcon(group.icon)}</span>
            <span class="form-category-copy"><strong>${escapeHtml(group.label)}</strong><small>Forma në recetë: <b>${escapeHtml(group.short)}</b></small></span>
            <span class="form-category-count">${group.forms.length}</span>
          </button>
          <div class="form-options">
            ${(query && !categoryMatches ? visibleForms : group.forms).map(form => {
              const selected = state.formType === 'form' && state.formValue === form;
              return `<button class="form-option ${selected ? 'is-selected' : ''}" type="button" role="option" aria-selected="${selected ? 'true' : 'false'}" data-form-value="${escapeHtml(form)}">
                <span class="form-option-dot" aria-hidden="true"></span>
                <span class="form-option-label">${escapeHtml(form)}</span>
                <span class="form-option-short">${escapeHtml(group.short)}</span>
              </button>`;
            }).join('')}
          </div>
        </section>`);
    }
    if (!visibleGroupCount) blocks.push('<div class="form-picker-empty">Asnjë formë farmaceutike nuk u gjet.</div>');
    el.formPickerList.innerHTML = blocks.join('');
  }

  function syncFormPickerTrigger() {
    const group = formGroupForValue(state.formValue);
    if (!state.formType || !state.formValue) {
      el.formPickerValue.textContent = 'Të gjitha format';
      el.formPickerHint.textContent = `${FORM_GROUPS.length} kategori farmaceutike`;
      el.formPickerButton.style.removeProperty('--form-accent');
      return;
    }
    el.formPickerValue.textContent = state.formValue;
    el.formPickerHint.textContent = group ? `Forma në recetë: ${group.short}` : 'Formë farmaceutike';
    if (group) el.formPickerButton.style.setProperty('--form-accent', group.color);
  }

  function openFormPicker() {
    el.formPickerPanel.hidden = false;
    el.formPickerButton.setAttribute('aria-expanded', 'true');
    renderFormPicker();
    requestAnimationFrame(() => {
      el.formPickerSearch.focus({ preventScroll:true });
      const selected = el.formPickerList.querySelector('[aria-selected="true"]');
      if (selected) selected.scrollIntoView({ block:'nearest' });
    });
  }

  function closeFormPicker({ focusButton = false } = {}) {
    if (el.formPickerPanel.hidden) return;
    el.formPickerPanel.hidden = true;
    el.formPickerButton.setAttribute('aria-expanded', 'false');
    el.formPickerSearch.value = '';
    if (focusButton) el.formPickerButton.focus({ preventScroll:true });
  }

  function selectFormFilter(type, value) {
    const nextType = type || '', nextValue = type ? clean(value) : '';
    if (state.formType === nextType && state.formValue === nextValue) { closeFormPicker(); return; }
    state.formType = nextType;
    state.formValue = nextValue;
    state.page = 1;
    syncFormPickerTrigger();
    closeFormPicker();
    loadPage();
  }

  function activeFilterCount() { return [state.q, state.atc, state.formValue].filter(Boolean).length + Object.keys(state.columnFilters).length; }

  function updateFilterUi() {
    const count = activeFilterCount();
    el.clearSearch.hidden = !state.q;
    el.metricFilters.textContent = String(count);
    el.filterCountBadge.textContent = String(count);
    el.filterCountBadge.hidden = count === 0;
    el.pageSizeSelect.value = String(state.pageSize);
    el.sortSelect.value = state.sort;
    atcPicker?.setValue(state.atc);
    columnFiltersUi?.update();
    syncFormPickerTrigger();
    renderActiveFilters();
  }

  function updateSortHeaders() {
    document.querySelectorAll('.sort-head[data-sort]').forEach(button => {
      const active = button.dataset.sort === state.sort;
      button.dataset.active = active ? 'true' : 'false';
      button.dataset.direction = active ? state.direction : '';
      button.closest('th')?.setAttribute('aria-sort', active ? (state.direction === 'asc' ? 'ascending' : 'descending') : 'none');
    });
  }

  function renderError(message) {
  // Fail closed visually as well as at the API layer: never mix an error
  // for the new query with rows left over from the previous query.
  state.rows = [];
  state.total = null;
  state.totalPages = null;
  state.hasPrevious = false;
  state.hasNext = false;
  state.dosageByRegistry.clear();
  el.registryRows.innerHTML = '';
  el.registryList.innerHTML = '';
  el.tableScroll.hidden = true;
  el.registryList.hidden = true;
  el.retryDosage.hidden = true;
  el.emptyState.dataset.state = 'error';
  el.emptyClearButton.hidden = true;
  el.emptyRetryButton.hidden = false;
  el.emptyState.hidden = false;
  el.emptyState.querySelector('h2').textContent = 'Regjistri nuk u ngarkua';
  el.emptyState.querySelector('p').textContent = message;
  el.resultSummary.textContent = 'Gabim gjatë ngarkimit';
  el.requestTiming.textContent = '';
  el.paginationSummary.textContent = 'Asnjë rezultat';
  el.metricTotal.textContent = '—';
  el.pageIndicator.textContent = `${state.page} / —`;
  syncPageSelection();
  el.prevPageButton.disabled = true;
  el.nextPageButton.disabled = true;
}

  function setBusy(busy) {
    state.loading = busy;
    updatePagination();
    el.appShell.setAttribute('aria-busy', busy ? 'true' : 'false');
    el.refreshButton.disabled = busy || incompleteQuery();
    el.selectPageCheckbox.disabled = busy || !state.rows.length;
    el.retryDosage.disabled = busy;
    if (!state.rows.length) el.doseJump.hidden = true;
    el.emptyRetryButton.disabled = busy;
  }

  function findRow(key) { return state.rows.find(row => rowKey(row) === key) || state.selected.get(key) || null; }

  function setRowSelected(row, selected) {
    if (!row) return;
    const key = rowKey(row);
    if (selected) state.selected.set(key, row); else state.selected.delete(key);
    const node = document.querySelector(`[data-row-id="${CSS.escape(key)}"]`);
    if (node) { node.classList.toggle('is-selected', selected); node.setAttribute('aria-selected', selected ? 'true' : 'false'); }
    const checkbox = node?.querySelector('[data-select-row]');
    if (checkbox) checkbox.checked = selected;
  }

  function toggleSelection(row, selected) {
    setRowSelected(row, selected);
    commitSelection();
  }

  function commitSelection() {
    updateSelectedCount();
    syncPageSelection();
    persistSelection();
  }

  // The selection is a prescription in progress. It belongs to the tab, not to
  // the current page of results, so paging, refreshing or stepping into another
  // workspace and back must all come back with the same rows ticked.
  function persistSelection() {
    try {
      const serialized = JSON.stringify([...state.selected.values()]);
      sessionStorage.setItem(SELECTION_STORAGE_KEY, serialized);
      sessionStorage.setItem(LEGACY_SELECTION_STORAGE_KEY, serialized);
    } catch {}
  }

  function restoreSelection() {
    let stored = null;
    try { stored = JSON.parse(sessionStorage.getItem(SELECTION_STORAGE_KEY) || 'null'); }
    catch { stored = null; }
    if (!Array.isArray(stored)) return;
    for (const row of stored) {
      if (!row || typeof row !== 'object') continue;
      const key = rowKey(row);
      if (key) state.selected.set(key, row);
    }
    updateSelectedCount();
    syncPageSelection();
  }

  function updateSelectedCount() {
    const count = state.selected.size;
    el.selectedCount.textContent = String(count);
    el.openPrescriptionButton.disabled = count === 0;
    document.body.classList.toggle('has-registry-selection', count > 0);
  }

  function syncPageSelection() {
    const visibleKeys = state.rows.map(rowKey);
    const selectedVisible = visibleKeys.filter(key => state.selected.has(key)).length;
    el.selectPageCheckbox.checked = visibleKeys.length > 0 && selectedVisible === visibleKeys.length;
    el.selectPageCheckbox.indeterminate = selectedVisible > 0 && selectedVisible < visibleKeys.length;
  }

  function storePrescriptionSelection() {
    persistSelection();
    try { sessionStorage.setItem('drx_registry_return_v1', JSON.stringify({url:location.pathname + location.search,key:[...state.selected.keys()][0],scroll:scrollY})); } catch {}
    location.href = '/recetat.html';
  }

  let detailSequence = 0, detailController = null, drawerFocusRelease = null, noteFocusRelease = null;

  function openDrawer(returnFocus = document.activeElement) {
    el.drawerBackdrop.hidden = false;
    el.detailDrawer.classList.add('is-open');
    el.detailDrawer.setAttribute('aria-hidden', 'false');
    el.detailDrawer.inert = false;
    drawerFocusRelease = window.DRxModalFocus.open(el.detailDrawer, {except:[el.drawerBackdrop],initialFocus:el.drawerClose,returnFocus,fallbackFocus:el.searchInput,onEscape:closeDrawer});
  }

  function closeDrawer() {
    detailSequence += 1;
    detailController?.abort(); detailController = null;
    state.currentDetail = null;
    el.drawerPrescriptionButton.disabled = true;
    el.detailDrawer.classList.remove('is-open');
    el.detailDrawer.setAttribute('aria-hidden', 'true');
    el.drawerBackdrop.hidden = true;
    drawerFocusRelease?.(); drawerFocusRelease = null;
    el.detailDrawer.inert = true;
  }

  async function showDetail(row, trigger = document.activeElement, retry = false) {
    if (!row) return;
    detailController?.abort();
    const controller = new AbortController(), sequence = ++detailSequence;
    detailController = controller;
    const current = () => sequence === detailSequence && !controller.signal.aborted;
    state.currentDetail = null;
    el.drawerPrescriptionButton.disabled = true;
    if (retry) el.drawerClose.focus({preventScroll:true});
    else openDrawer(trigger);
    const options = {signal:controller.signal, headers:retry ? {'Cache-Control':'no-cache'} : {}};
    function enableRetry() {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button button-secondary detail-retry';
      button.textContent = 'Ringarko kartelën';
      button.addEventListener('click', () => void showDetail(row, trigger, true), {once:true});
      el.drawerBody.querySelector('[role="status"]')?.after(button);
    }
    el.drawerTitle.textContent = row.tradeName || 'Detajet';
    el.drawerBody.scrollTop = 0;
    el.drawerBody.innerHTML = detailMarkup(row, {}, 'Duke ngarkuar kartelën klinike…');
    try {
      const cardRequest = fetchJson(`/api/dosage?view=card&id=${encodeURIComponent(row.id)}`, options).catch(() => null);
      const {payload} = await fetchJson(`/api/drug-search?view=registry-detail&id=${encodeURIComponent(row.id)}`, options);
      if (!current()) return;
      const detail = Substances.normalizeRow(payload.row);
      if (!clean(row.id) || clean(detail?.id) !== clean(row.id)) throw new Error('Identiteti i kartelës nuk përputhet. Provo përsëri.');
      state.currentDetail = detail;
      el.drawerPrescriptionButton.disabled = false;
      el.drawerBody.innerHTML = detailMarkup(detail, {}, 'Duke ngarkuar dozologjinë…');

      const cardResult = await cardRequest;
      if (!current()) return;
      const exactCard = clean(cardResult?.payload?.drugId) === clean(detail.id);
      let card = exactCard ? cardResult.payload : {};
      let doseAvailable = exactCard;

      const hasAdult = clean(normalizeDetailDose(card?.adult).dose);
      const hasPediatric = clean(normalizeDetailDose(card?.pediatric).dose);
      if ((!hasAdult || !hasPediatric) && /^\d{1,6}$/.test(clean(detail.registryNumber))) {
        const batch = await fetchJson(
          `/api/dosage?view=cards&nrs=${encodeURIComponent(clean(detail.registryNumber))}`,
          options,
          6500
        ).catch(() => ({ payload:{ cards:[] } }));
        if (!current()) return;
        const cards = batch.payload?.cards;
        const fallback = Array.isArray(cards) && cards.length === 1
          && clean(cards[0]?.registryNumber) === clean(detail.registryNumber)
          && clean(cards[0]?.drugId) === clean(detail.id) ? cards[0] : null;
        if (fallback) {
          doseAvailable = true;
          card = {
            ...card,
            adult:hasAdult ? card.adult : {
              dose:fallback.adultDose,
              route:fallback.adultRoute,
            },
            pediatric:hasPediatric ? card.pediatric : {
              dose:fallback.pediatricDose,
              route:fallback.pediatricRoute,
            },
            sources:[
              ...(Array.isArray(card.sources) ? card.sources : []),
              ...(Array.isArray(fallback.sourceUrls) ? fallback.sourceUrls : []),
            ],
          };
        }
      }

      if (!current()) return;
      const notice = !doseAvailable ? 'Dozologjia nuk u ngarkua. Provo përsëri.'
        : !exactCard || card.meta?.profileAvailable === false || card.meta?.regimenAvailable === false
          ? 'Kartela klinike u ngarkua pjesërisht.' : '';
      el.drawerBody.innerHTML = detailMarkup(detail, card, notice);
      if (notice) enableRetry();
    } catch (error) {
      if (!current()) return;
      controller.abort();
      el.drawerBody.innerHTML = detailMarkup(row, {}, error?.message || 'Kartela e plotë nuk u ngarkua.');
      enableRetry();
    }
  }

  function normalizeDetailDose(value) {
    const entry = Array.isArray(value) ? value[0] : value;
    if (!entry || typeof entry !== 'object') return { dose:'', route:'', maximum:'' };

    const explicitDose = clean(entry.dose ?? entry.doseText ?? entry.dose_text);
    const doseMg = clean(entry.doseMg ?? entry.dose_mg);
    const practicalUnit = clean(entry.practicalUnit ?? entry.practical_unit);
    const frequency = clean(entry.frequency ?? entry.frequencyText ?? entry.frequency_text ?? entry.schedule);
    const duration = clean(entry.duration ?? entry.durationText ?? entry.duration_text);
    const doseParts = [];
    if (explicitDose) doseParts.push(explicitDose);
    else if (doseMg) doseParts.push(/\bmg\b/i.test(doseMg) ? doseMg : `${doseMg} mg`);
    if (practicalUnit && !doseParts.some(part => part.toLowerCase().includes(practicalUnit.toLowerCase()))) {
      doseParts.push(practicalUnit);
    }
    if (frequency && !doseParts.some(part => part.toLowerCase().includes(frequency.toLowerCase()))) {
      doseParts.push(frequency);
    }
    if (duration && !doseParts.some(part => part.toLowerCase().includes(duration.toLowerCase()))) {
      doseParts.push(duration);
    }

    const explicitMaximum = clean(entry.maximum ?? entry.maximumText ?? entry.maximum_text ?? entry.max24h ?? entry.max_24h);
    const max24hMg = clean(entry.max24hMg ?? entry.max_24h_mg);
    return {
      dose:doseParts.join(' · '),
      route:clean(entry.route),
      maximum:explicitMaximum || (max24hMg ? (/\bmg\b/i.test(max24hMg) ? `${max24hMg}/24 h` : `${max24hMg} mg/24 h`) : ''),
    };
  }

  function sourceFieldMap(detail) {
    const fields = Array.isArray(detail?.sourceFields) ? detail.sourceFields : [];
    return new Map(fields.map(item => [clean(item?.label).toLocaleLowerCase('sq'), clean(item?.value)]).filter(([label,value]) => label && value));
  }

  function sourceValue(detail, ...labels) {
    const map = sourceFieldMap(detail);
    for (const label of labels) {
      const value = map.get(clean(label).toLocaleLowerCase('sq'));
      if (value) return value;
    }
    return '';
  }

  function sourceDose(detail, population) {
    if (population === 'pediatric') {
      return {
        dose:clean(detail?.pediatricDoseSummary) || sourceValue(
          detail,
          'Doza e plotë — Fëmijë',
          'Doza pediatrike — përmbledhje',
          'Doza — Fëmijë',
          'Doza pediatrike'
        ),
        route:clean(detail?.pediatricRoute) || sourceValue(detail, 'Rruga — Fëmijë', 'Rruga pediatrike'),
        maximum:sourceValue(detail, 'Maks. në 24h — vlerë'),
      };
    }
    return {
      dose:sourceValue(
        detail,
        'Doza e plotë — Të rritur',
        'Doza — Të rritur',
        'Doza të rritur',
        'Doza e të rriturve'
      ),
      route:sourceValue(detail, 'Rruga — Të rritur', 'Rruga e të rriturve'),
      maximum:sourceValue(detail, 'Maks. në 24h — vlerë'),
    };
  }

  function mergedDose(primary, fallback) {
    return {
      dose:clean(primary?.dose) || clean(fallback?.dose),
      route:clean(primary?.route) || clean(fallback?.route),
      maximum:clean(primary?.maximum) || clean(fallback?.maximum),
    };
  }

  function detailMarkup(detail, card, pendingMessage = '') {
    const profile = card.profile || {};
    const sourceFields = Array.isArray(detail.sourceFields)
      ? detail.sourceFields.filter(item => clean(item?.label) && clean(item?.value))
      : [];
    const sourceUrls = sourceFields.map(item => clean(item?.value)).filter(value => /^https:\/\//i.test(value));
    const sources = [...new Set([
      ...(Array.isArray(card.sources) ? card.sources : []),
      ...sourceUrls,
    ].map(clean).filter(url => /^https:\/\/[^\s]+$/i.test(url)))];
    const adult = mergedDose(normalizeDetailDose(card.adult), sourceDose(detail, 'adult'));
    const pediatric = mergedDose(normalizeDetailDose(card.pediatric), sourceDose(detail, 'pediatric'));
    const info = [
      ...(detail.sourceActiveSubstance && detail.sourceActiveSubstance !== detail.activeSubstance ? [['Emërtimi në regjistër', detail.sourceActiveSubstance]] : []),
      ['Nr. regjistri', detail.registryNumber], ['PDID', detail.pdid], ['ATC', detail.atc],
      ['Popullata', populationMeta(detail.approvedPopulation).label], ['Forma', detail.form], ['Paketimi', detail.packaging], ['Prodhuesi', detail.manufacturer], ['MAH', detail.marketingAuthorizationHolder],
      ['Certifikata', detail.maCertificate], ['Vlefshmëria', detail.validity], ['Statusi në përditësim', detail.updateStatus], ['Çmimi me pakicë', euros(detail.retailPrice)],
    ].filter(([,value]) => clean(value) && value !== '—');
    const clinicalBlocks = [
      ['Përmbledhje', profile.summary], ['Indikacionet', profile.indications], ['Kundërindikacionet', profile.contraindications], ['Paralajmërimet', profile.warnings],
      ['Interaksionet', profile.interactions], ['Shtatzënia & gjidhënia', profile.pregnancyLactation], ['Rregullimi renal', profile.renalAdjustment], ['Rregullimi hepatik', profile.hepaticAdjustment],
      ['Monitorimi', profile.monitoring], ['Administrimi', profile.administrationNotes],
    ].filter(([,value]) => clean(value));

    const doseCard = (label, dose, regimens = []) => {
      const extra = (Array.isArray(regimens) ? regimens : [])
        .map(normalizeDetailDose)
        .filter(item => clean(item.dose))
        .filter((item,index,list) => list.findIndex(other => clean(other.dose) === clean(item.dose) && clean(other.route) === clean(item.route)) === index)
        .filter(item => clean(item.dose) !== clean(dose.dose) || clean(item.route) !== clean(dose.route));
      return `
      <article class="dose-card ${dose.dose ? 'has-dose' : 'is-empty'}">
        <div class="dose-card-head"><strong>${escapeHtml(label)}</strong>${dose.route ? `<span class="route-chip">${escapeHtml(dose.route)}</span>` : ''}</div>
        <p>${escapeHtml(dose.dose || 'Doza e strukturuar nuk është e disponueshme për këtë popullatë.')}</p>
        ${dose.maximum ? `<small>Maksimumi: ${escapeHtml(dose.maximum)}</small>` : ''}
        ${extra.length ? `<div class="dose-regimen-list">${extra.map(item => `<div><span>${item.route ? escapeHtml(item.route) : 'Skemë tjetër'}</span><p>${escapeHtml(item.dose)}</p>${item.maximum ? `<small>Maksimumi: ${escapeHtml(item.maximum)}</small>` : ''}</div>`).join('')}</div>` : ''}
      </article>`;
    };

    return `
      <section class="detail-hero">
        <h3 class="sr-only">${escapeHtml(detail.tradeName || 'Pa emër')}</h3>
        <p>${escapeHtml(detail.activeSubstance || '—')} · <strong>${escapeHtml(detail.strength || '—')}</strong>${detail.form ? ' · ' + escapeHtml(detail.form) : ''}</p>
        <div class="detail-badges">${detail.atc ? `<span class="atc-chip">${escapeHtml(detail.atc)}</span>` : ''}${populationBadge(detail.approvedPopulation)}${statusBadge(detail.productStatus)}</div>
      </section>
      ${detail.drugClass ? `<section class="detail-section"><h4>Klasa / Çka është</h4><p class="clinical-copy">${escapeHtml(detail.drugClass)}</p></section>` : ''}
      ${detail.use ? `<section class="detail-section"><h4>Për çka përdoret</h4><p class="clinical-copy">${escapeHtml(detail.use)}</p></section>` : ''}
      <section class="detail-section"><div class="detail-section-head"><h4>Dozologjia</h4>${!pendingMessage && Number(card?.meta?.regimenRows) > 0 ? `<span>${Number(card.meta.regimenRows)} ${Number(card.meta.regimenRows) === 1 ? 'skemë' : 'skema'}</span>` : ''}</div>
        ${pendingMessage ? `<p class="clinical-copy" role="status">${escapeHtml(pendingMessage)}</p>` : ''}
        ${!pendingMessage || adult.dose ? doseCard('Të rritur', adult, card.adultRegimens) : ''}
        ${!pendingMessage || pediatric.dose ? doseCard('Pediatrike', pediatric, card.pediatricRegimens) : ''}
      </section>
      <section class="detail-section"><h4>Identiteti</h4><dl class="detail-grid">${info.map(([label,value]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl></section>
      ${clinicalBlocks.map(([title,value]) => `<section class="detail-section"><h4>${escapeHtml(title)}</h4><p class="clinical-copy">${escapeHtml(value)}</p></section>`).join('')}
      ${sources.length ? `<section class="detail-section"><h4>Burimet</h4>${sources.map(url => `<a class="source-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`).join('')}</section>` : ''}`;
  }

  const pendingNoteDeletes = new Set();
  async function deleteNoteWithUndo(api,key,base=api?.noteBase('product',key)) {
    if (!api) throw new Error('Shënimet nuk u ngarkuan.');
    const pendingKey = `${base.owner}|${key}`;
    if (pendingNoteDeletes.has(pendingKey)) return;
    const owner = state.preferenceOwner;
    const libraryOwner = clean(api.state()?.user?.id || api.state()?.user?.email);
    const sameOwner = () => owner === state.preferenceOwner && libraryOwner === clean(api.state()?.user?.id || api.state()?.user?.email);
    const previous = base.content;
    let acknowledged;
    pendingNoteDeletes.add(pendingKey);
    try { acknowledged = await api.deleteNote('product',key,{owner:base.owner,expectedVersion:base.rowVersion}); }
    finally { pendingNoteDeletes.delete(pendingKey); }
    if (!sameOwner()) return;
    if (!previous) return;
    let region = document.getElementById('registryNoteUndo');
    if (!region) { region = document.createElement('div'); region.id = 'registryNoteUndo'; region.className = 'registry-note-undo'; region.setAttribute('aria-live','polite'); document.body.append(region); }
    const message = document.createElement('div');
    const copy = document.createElement('span'); copy.textContent = 'Shënimi u fshi. ';
    const undo = document.createElement('button'); undo.type = 'button'; undo.textContent = 'Zhbëj';
    message.append(copy,undo); region.append(message);
    undo.addEventListener('click',async () => {
      if (!sameOwner()) { message.remove(); return; }
      undo.disabled = true;
      try {
        await api.load({force:true});
        if (!sameOwner()) { message.remove(); return; }
        await api.saveNote('product',key,previous,{owner:acknowledged.owner,expectedVersion:acknowledged.rowVersion,restore:true});
        if (!sameOwner()) { message.remove(); return; }
        message.remove(); showToast('Shënimi u rikthye.');
      } catch(error) {
        if (!sameOwner() || error?.code === 'NOTE_OWNER_CHANGED') { message.remove(); return; }
        undo.disabled = error?.status === 409;
        copy.textContent = error?.status === 409 ? 'Shënimi ka ndryshuar; rikthimi nuk e mbishkruan. ' : error.message + ' ';
      }
    });
    setTimeout(() => { if (!message.contains(document.activeElement)) message.remove(); },15000);
  }
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { el.toast.hidden = true; }, 3600);
  }

  function openSidebar() { el.sidebar.classList.add('is-open'); el.sidebarBackdrop.hidden = false; }
  function closeSidebar() { el.sidebar.classList.remove('is-open'); el.sidebarBackdrop.hidden = true; }

  async function logout() {
    el.logoutButton.disabled = true;
    try {
      const response = await fetch('/api/auth', { method:'DELETE', credentials:'same-origin', headers:{ Accept:'application/json' } });
      if (!response.ok) throw new Error('Logout failed');
      try {
        sessionStorage.removeItem(SELECTION_STORAGE_KEY);
        sessionStorage.removeItem(LEGACY_SELECTION_STORAGE_KEY);
      } catch {}
      location.replace('/landing.html');
    } catch {
      el.logoutButton.disabled = false;
      showToast('Dalja nuk u krye. Provo përsëri.');
    }
  }

  function bindEvents() {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) el.searchInput.parentElement.querySelector('kbd').textContent = '⌘ K';
    el.searchInput.addEventListener('input', debounceSearch);
    el.searchInput.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape' && el.searchInput.value) {
        event.preventDefault();
        clearSearch();
      } else if (event.key === 'Enter' && !incompleteQuery()) {
        event.preventDefault();
        if (state.searchTimer) void loadPage();
        if (window.matchMedia('(max-width:760px)').matches) el.searchInput.blur();
      }
    });
    el.clearSearch.addEventListener('click', clearSearch);
    el.retryDosage.addEventListener('click', retryDosage);
    el.doseJump.addEventListener('click', () => {
      el.tableScroll.scrollLeft = Number(el.doseJump.dataset.left) || 0;
    });
    el.tableScroll.addEventListener('scroll', scheduleDoseJump, {passive:true});
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(scheduleDoseJump);
      observer.observe(el.tableScroll);
      observer.observe(el.registryTable);
    }
    window.addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('[role="dialog"]:not([hidden]):not([aria-hidden="true"])')) {
        const input = state.view === 'registry' ? el.searchInput : el.personalSearchInput;
        event.preventDefault();
        input.focus();
        input.select();
      }
      if (event.key === 'Escape') { closeDrawer(); closeSidebar(); closeFormPicker(); atcPicker?.close(); closeColumnPicker(); closeRowMenus(); closeNoteDialog(); }
    });
    el.filterToggle.addEventListener('click', () => {
      const open = el.filterPanel.hidden;
      if (!open) { closeFormPicker(); atcPicker?.close(); }
      el.filterPanel.hidden = !open;
      el.filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    el.columnPickerButton.addEventListener('click', event => {
      atcPicker?.close();
      event.stopPropagation();
      if (el.columnPickerPanel.hidden) openColumnPicker(); else closeColumnPicker();
    });
    el.columnPickerPanel.addEventListener('click', event => {
      event.stopPropagation();
    });
    el.columnPickerPanel.addEventListener('change', event => {
      const input = event.target.closest('[data-column-toggle]');
      if (input) toggleColumn(input.dataset.columnToggle, input.checked);
    });
    el.columnPickerPanel.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); closeColumnPicker({ focusButton:true }); }
    });
    window.addEventListener('resize', fitColumnPickerToViewport, { passive:true });
    window.addEventListener('pagehide', flushColumnSave);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushColumnSave();
    });
    el.resetColumnsButton.addEventListener('click', () => {
      if (!(state.columnPickerDraft instanceof Set)) state.columnPickerDraft = new Set(state.visibleColumns);
      state.preferenceInteractionVersion += 1;
      state.columnPickerDraft = new Set(DEFAULT_VISIBLE_COLUMNS);
      state.columnPickerDirty = !sameColumnSelection(state.columnPickerDraft, state.visibleColumns);
      syncColumnPickerState();
      setColumnSaveStatus(state.columnPickerDirty ? 'Ndryshimet ruhen kur mbyllet' : 'Pa ndryshime', state.columnPickerDirty ? 'local' : '');
    });
    el.formPickerButton.addEventListener('click', event => {
      atcPicker?.close();
      event.stopPropagation();
      if (el.formPickerPanel.hidden) openFormPicker(); else closeFormPicker();
    });
    el.formPickerSearch.addEventListener('input', renderFormPicker);
    el.formPickerPanel.addEventListener('click', event => {
      event.stopPropagation();
      const all = event.target.closest('[data-form-all]');
      if (all) return selectFormFilter('', '');
      const category = event.target.closest('[data-form-category]');
      if (category) return selectFormFilter('category', category.dataset.formCategory);
      const option = event.target.closest('[data-form-value]');
      if (option) return selectFormFilter('form', option.dataset.formValue);
    });
    el.formPickerPanel.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); closeFormPicker({ focusButton:true }); return; }
      if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
      const options = [...el.formPickerList.querySelectorAll('button[role="option"]')].filter(node => node.offsetParent !== null);
      if (!options.length) return;
      event.preventDefault();
      const current = Math.max(0, options.indexOf(document.activeElement));
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : event.key === 'ArrowDown' ? Math.min(options.length - 1, current + 1) : Math.max(0, current - 1);
      options[next].focus({ preventScroll:true });
      options[next].scrollIntoView({ block:'nearest' });
    });
    document.addEventListener('click', event => {
      if (!el.formPicker.contains(event.target)) closeFormPicker();
      if (!el.columnPicker.contains(event.target)) closeColumnPicker();
      if (!event.target.closest('.registry-more')) closeRowMenus();
    });
    window.addEventListener('hashchange', applyRegistryView);
    window.addEventListener('drx:phase9-personal-ready', syncPersonalUi);
    window.addEventListener('drx:phase9-personal-changed', syncPersonalUi);
    el.personalSearchInput?.addEventListener('input', () => { state.personalQuery = clean(el.personalSearchInput.value); renderPersonalWorkspace(); });
    el.personalSortSelect?.addEventListener('change', () => { state.personalSort = el.personalSortSelect.value === 'name' ? 'name' : 'recent'; renderPersonalWorkspace({ hydrate:false }); });
    el.personalRefreshButton?.addEventListener('click', () => void refreshPersonalLibrary());
    el.personalFavoritesTab?.addEventListener('click', () => navigatePersonal('favorites'));
    el.personalNotesTab?.addEventListener('click', () => navigatePersonal('notes'));
    el.personalBackToRegistry?.addEventListener('click', () => navigatePersonal('registry'));
    el.personalList?.addEventListener('click', event => {
      if (event.target.closest('[data-personal-retry]')) { void refreshPersonalLibrary(); return; }
      const open = event.target.closest('[data-personal-open]');
      if (open) { void openPersonalDrug(open.dataset.personalOpen); return; }
      const unfavorite = event.target.closest('[data-personal-unfavorite]');
      if (unfavorite) {
        const type = unfavorite.dataset.personalType === 'drug' ? 'drug' : 'product';
        void loadPersonalLibrary()
          .then(api => api?.setFavorite?.(type, unfavorite.dataset.personalUnfavorite, false))
          .then(() => showToast('Bari u hoq nga favoritët.'))
          .catch(error => showToast(error?.message || 'Favoriti nuk u hoq.'));
        return;
      }
      const edit = event.target.closest('[data-personal-edit-note]');
      if (edit) { void editPersonalNote(edit.dataset.personalEditNote); return; }
      const removeNote = event.target.closest('[data-personal-delete-note]');
      if (removeNote) {
        void loadPersonalLibrary().then(api => deleteNoteWithUndo(api,removeNote.dataset.personalDeleteNote)).catch(error => showToast(error?.message || 'Shënimi nuk u fshi.'));
      }
    });
    el.registryRows.addEventListener('toggle', event => {
      const details = event.target.closest?.('.registry-more');
      if (details?.open) closeRowMenus(details.dataset.rowMenuKey);
    }, true);
    let doseResizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(doseResizeTimer);
      doseResizeTimer = setTimeout(syncDoseToggles, 160);
    });
    el.sortSelect.addEventListener('change', () => { state.sort = el.sortSelect.value; state.columnSort = true; state.page = 1; loadPage(); });
    el.pageSizeSelect.addEventListener('change', () => { state.pageSize = Number(el.pageSizeSelect.value) || 50; state.page = 1; loadPage(); });
    el.clearFiltersButton.addEventListener('click', clearFilters);
    el.emptyClearButton.addEventListener('click', clearFilters);
    for (const button of [el.refreshButton, el.emptyRetryButton]) {
      button.addEventListener('click', () => loadPage({ preserveScroll:true, preserveRows:true, forceRefresh:true }));
    }
    function changePage(delta) {
      if (state.loading || state.page + delta < 1) return;
      state.page += delta;
      el.tableScroll.scrollTop = 0;
      // On a long phone list the pager can be several screens below the
      // first result. Keep the toolbar reachable when the next page arrives.
      const card = el.searchInput.closest('.data-card');
      if (card.getBoundingClientRect().top < 0) card.scrollIntoView({block:'start',behavior:'instant'});
      void loadPage();
    }
    el.prevPageButton.addEventListener('click', () => changePage(-1));
    el.nextPageButton.addEventListener('click', () => changePage(1));
    document.querySelectorAll('.sort-head[data-sort]').forEach(button => button.addEventListener('click', () => { const next = button.dataset.sort; if (state.sort === next) state.direction = state.direction === 'asc' ? 'desc' : 'asc'; else { state.sort = next; state.direction = 'asc'; } state.columnSort = true; state.page = 1; loadPage(); }));
    el.registryList.addEventListener('click', event => rowContainerClick(event));
    el.registryList.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('[data-row-id]');
      if (card && event.target === card) { event.preventDefault(); showDetail(findRow(card.dataset.rowId)); }
    });
    el.registryList.addEventListener('toggle', event => {
      const details = event.target.closest?.('.registry-more');
      if (details?.open) closeRowMenus(details.dataset.rowMenuKey);
    }, true);
    el.viewToggle?.addEventListener('click', event => {
      const button = event.target.closest('[data-view]');
      if (button) setRowView(button.dataset.view);
    });
    el.registryRows.addEventListener('click', event => rowContainerClick(event));
    function rowContainerClick(event) {
      const doseToggle = event.target.closest('[data-dose-toggle]');
      if (doseToggle) { event.stopPropagation(); toggleDose(doseToggle); return; }
      const favorite = event.target.closest('[data-row-favorite]');
      if (favorite) { event.stopPropagation(); closeRowMenus(); void toggleFavoriteRow(findRow(favorite.dataset.rowFavorite), favorite); return; }
      const note = event.target.closest('[data-row-note]');
      if (note) { event.stopPropagation(); closeRowMenus(); void openNoteDialog(findRow(note.dataset.rowNote), note); return; }
      if (event.target.closest('.registry-list-details summary')) { event.stopPropagation(); return; }
      if (event.target.closest('.registry-more')) { event.stopPropagation(); return; }
      const checkbox = event.target.closest('[data-select-row]');
      if (checkbox) { event.stopPropagation(); const row = findRow(checkbox.dataset.selectRow); toggleSelection(row, checkbox.checked); return; }
      const button = event.target.closest('[data-open-row]');
      if (button) { event.stopPropagation(); showDetail(findRow(button.dataset.openRow), button); return; }
      const rowNode = event.target.closest('[data-row-id]');
      if (rowNode) showDetail(findRow(rowNode.dataset.rowId), rowNode);
    }
    el.registryRows.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { const tr = event.target.closest('tr[data-row-id]'); if (tr && event.target === tr) { event.preventDefault(); showDetail(findRow(tr.dataset.rowId)); } } });
    el.selectPageCheckbox.addEventListener('change', () => {
      const selected = el.selectPageCheckbox.checked;
      for (const row of state.rows) setRowSelected(row, selected);
      commitSelection();
    });
    el.openPrescriptionButton.addEventListener('click', storePrescriptionSelection);
    el.drawerPrescriptionButton.addEventListener('click', () => { if (state.currentDetail) { toggleSelection(state.currentDetail, true); showToast('Bari u shtua në përzgjedhjen e recetës.'); } });
    el.drawerClose.addEventListener('click', closeDrawer); el.drawerCloseButton.addEventListener('click', closeDrawer); el.drawerBackdrop.addEventListener('click', closeDrawer);
    el.menuButton.addEventListener('click', openSidebar); el.sidebarClose.addEventListener('click', closeSidebar); el.sidebarBackdrop.addEventListener('click', closeSidebar);
    el.logoutButton.addEventListener('click', logout);
  }

  function readColumnFilterUrl() {
    try { state.columnFilters = window.DrxRegistryColumns.parseFilters(new URLSearchParams(location.search).get('columnFilters')); }
    catch { state.columnFilters = {}; showToast('Filtrat e kolonave në këtë lidhje janë të pavlefshëm.'); }
  }

  function readRegistryUrl() {
    const p = new URLSearchParams(location.search);
    state.q = clean(p.get('q')).slice(0,200);
    state.atc = window.DrxRegistryAtc.normalizeCode(p.get('atc'));
    state.page = Math.max(1, Math.min(10000, parseInt(p.get('page'),10) || 1));
    if (incompleteQuery()) state.page = 1;
    state.pageSize = [25,50].includes(Number(p.get('pageSize'))) ? Number(p.get('pageSize')) : DEFAULT_PAGE_SIZE;
    state.sort = [...COLUMN_DEFS.map(c => c.id),'class'].includes(p.get('sort')) ? p.get('sort') : 'registry';
    state.columnSort = p.get('columnSort') === '1';
    state.direction = p.get('direction') === 'desc' ? 'desc' : 'asc';
    state.formType = ['category','form'].includes(p.get('formType')) ? p.get('formType') : '';
    state.formValue = state.formType ? (p.get('formValue') || '').slice(0,200) : '';
    el.searchInput.value = state.q;
  }
  function syncRegistryUrl(push = false) {
    const url = new URL(location.href);
    const values = {q:state.q,atc:state.atc,page:state.page > 1 ? state.page : '',pageSize:state.pageSize,sort:state.sort === 'registry' ? '' : state.sort,direction:state.direction === 'desc' ? 'desc' : '',columnSort:state.columnSort ? '1' : '',formType:state.formType,formValue:state.formValue,columnFilters:Object.keys(state.columnFilters).length ? JSON.stringify(state.columnFilters) : ''};
    for (const [key,value] of Object.entries(values)) { if (value !== '') url.searchParams.set(key,String(value)); else url.searchParams.delete(key); }
    history[push ? 'pushState' : 'replaceState'](history.state,'',url.pathname + url.search + url.hash);
  }
  function syncColumnFilterUrl(push = false) { syncRegistryUrl(push); }
  function syncAtcUrl({push = false} = {}) { syncRegistryUrl(push); }
  function restoreRegistryPosition() {
    let saved; try { saved = JSON.parse(sessionStorage.getItem('drx_registry_return_v1') || 'null'); } catch {}
    if (!saved || saved.url !== location.pathname + location.search) return;
    sessionStorage.removeItem('drx_registry_return_v1');
    requestAnimationFrame(() => { window.scrollTo(0, Math.max(0,Number(saved.scroll)||0)); document.querySelector(`[data-row-id="${CSS.escape(saved.key || '')}"]`)?.focus({preventScroll:true}); });
  }
  function renderActiveFilters() {
    const root = document.getElementById('registryActiveFilters'); if (!root) return;
    const focused = document.activeElement?.closest('[data-remove-filter]');
    const focusedId = root.contains(focused) ? focused.dataset.removeFilter : '';
    const focusIndex = focusedId ? [...root.querySelectorAll('[data-remove-filter]')].indexOf(focused) : -1;
    const items = [];
    // The search field has its own always-accessible clear action.
    if (state.q && activeFilterCount() > 1) items.push(['query',`Kërkimi: ${state.q}`]);
    if (state.atc) items.push(['atc-scope',`ATC: ${state.atc}`]);
    if (state.formValue) items.push(['form-scope',`Forma: ${state.formValue}`]);
    for (const [id,f] of Object.entries(state.columnFilters)) {
      const label = COLUMN_DEFS.find(c => c.id === id)?.label || id;
      const values = f.values?.map(v => window.DrxRegistryColumns.label(id,v)) || [];
      const descriptions = [];
      if (values.length) descriptions.push(`${f.mode === 'exclude' ? 'Përjashto: ' : ''}${values.slice(0,2).join(', ')}${values.length > 2 ? ` +${values.length-2}` : ''}`);
      else if (f.values && f.mode === 'include') descriptions.push('Asnjë vlerë');
      if (f.op) {
        const operator = ({contains:'përmban',notContains:'nuk përmban',equals:'është',notEquals:'nuk është',startsWith:'fillon me',endsWith:'mbaron me',empty:'është bosh',notEmpty:'nuk është bosh',gt:'>',gte:'≥',lt:'<',lte:'≤',between:'mes'})[f.op] || '';
        descriptions.push(`${operator}${f.text !== undefined ? ' '+f.text : ''}${f.op === 'between' ? ' – '+(f.text2 ?? '') : ''}`);
      }
      items.push(['column:'+id,`${label}: ${descriptions.join(' · ') || 'Të gjitha vlerat'}`]);
    }
    root.hidden = !items.length;
    root.innerHTML = items.map(([id,label]) => `<button type="button" data-remove-filter="${escapeHtml(id)}"${id.startsWith('column:') ? ` data-remove-column="${escapeHtml(id.slice(7))}"` : ''} aria-label="Hiq filtrin ${escapeHtml(label)}">${escapeHtml(label)} <span aria-hidden="true">×</span></button>`).join('');
    if (focusedId) {
      const buttons = [...root.querySelectorAll('[data-remove-filter]')];
      const next = buttons.find(button => button.dataset.removeFilter === focusedId) || buttons[Math.min(focusIndex,buttons.length-1)] || el.filterToggle;
      next?.focus({preventScroll:true});
    }
  }

  function selectAtcFilter(code) {
    state.atc = window.DrxRegistryAtc.normalizeCode(code);
    state.page = 1;
    syncAtcUrl({ push:true });
    loadPage();
  }

  function clearFilters() {
    state.q = ''; state.atc = ''; state.formType = ''; state.formValue = ''; state.page = 1;
    state.columnFilters = {};
    columnFiltersUi?.close(false);
    syncColumnFilterUrl();
    syncAtcUrl();
    atcPicker?.setValue(''); atcPicker?.close();
    el.searchInput.value = ''; el.formPickerSearch.value = ''; syncFormPickerTrigger(); closeFormPicker();
    loadPage();
  }

  async function init() {
    navigator.serviceWorker?.addEventListener('message', event => {
      if (event.data?.type === 'MEDINDEX_WORKSPACE_SESSION_ENDED') redirectToLogin();
      if (event.data?.type !== 'MEDINDEX_AUTH_RESTORED') return;
      window.DRxDeviceReachable = true;
      window.dispatchEvent(new CustomEvent('drx:device-network', {detail:{online:true}}));
    });
    loadSharedSidebarTaxonomy();
    readRegistryUrl();
    readColumnFilterUrl();
    columnFiltersUi = window.DrxColumnFilter.create({
      columns:COLUMN_DEFS,
      getFilters:() => state.columnFilters,
      getSort:() => ({sort:state.sort, direction:state.direction}),
      getFacetUrl:(column, valueSearch, offset) => {
        const url = new URL(queryUrl(), location.origin);
        url.searchParams.set('view','registry-facets');
        url.searchParams.set('column',column);
        url.searchParams.set('valueSearch',valueSearch);
        url.searchParams.set('offset',String(offset));
        return url.pathname + url.search;
      },
      fetchJson,
      onApply:(column, filter) => {
        const next = {...state.columnFilters};
        if (filter) next[column] = filter; else delete next[column];
        state.columnFilters = next; state.page = 1;
        syncColumnFilterUrl(true); void loadPage();
      },
      onSort:(sort, direction) => { state.sort = sort; state.direction = direction; state.columnSort = true; state.page = 1; void loadPage(); },
      onOpen:() => { atcPicker?.close(); closeFormPicker(); closeColumnPicker(); },
    });
    atcPicker = window.DrxRegistryAtc.createPicker({
      onChange:selectAtcFilter,
      onOpen:() => { columnFiltersUi?.close(false); closeFormPicker(); closeColumnPicker(); },
    });
    window.addEventListener('popstate', () => {
      readRegistryUrl();
      readColumnFilterUrl();
      columnFiltersUi?.close(false);
      atcPicker?.close();
      loadPage();
    });
    document.getElementById('registryActiveFilters')?.addEventListener('click',event => {
      const id = event.target.closest('[data-remove-filter]')?.dataset.removeFilter; if (!id) return;
      if (id === 'query') { state.q = ''; el.searchInput.value = ''; }
      else if (id === 'atc-scope') state.atc = '';
      else if (id === 'form-scope') { state.formType = ''; state.formValue = ''; }
      else if (id.startsWith('column:')) delete state.columnFilters[id.slice(7)];
      state.page = 1; syncRegistryUrl(true); void loadPage();
    });
    bindEvents();
    applyRegistryView();
    renderFormPicker();
    syncFormPickerTrigger();
    applyRowView();
    restoreSelection();
    updateSelectedCount();
    updateFilterUi();
    try {
      const authPayload = await getRegistryAuth();

      // The registry is the primary clinical surface: start its bounded request
      // immediately after authentication instead of waiting for profile chrome
      // and preference synchronization.
      // An input or filter action before authentication may already have
      // a pending search. Let it finish instead of starting it a second time.
      const initialPage = state.requestId ? null : loadPage();

      void syncProfileChrome(authPayload).catch(error => {
        console.debug('Profile chrome hydration skipped:', error);
      });
      void loadColumnPreferences(authPayload).catch(error => {
        console.debug('Column preference hydration skipped:', error);
      });
      void loadPersonalLibrary().then(api => api?.load?.()).then(syncPersonalUi).catch(() => {
        if (el.personalStatus) el.personalStatus.textContent = 'Supabase · sinkronizimi dështoi';
      });

      await initialPage;
    } catch (error) {
      console.error('DRx registry v2 bootstrap failed:', error);
      renderError(error?.message || 'Aplikacioni nuk u inicializua.');
      el.appShell.setAttribute('aria-busy', 'false');
    }
  }

  init();
})();
