(() => {
  'use strict';

  const ICD_STORAGE_KEY = 'drx_icd_sidebar_open_v1';
  const SCROLL_KEY = 'drx_sidebar_scroll_v2';
  const ICD_CACHE_KEY = 'drx_icd_sidebar_nav_v1';
  const ICD_CACHE_TTL = 10 * 60 * 1000;
  const ICD_API = '/api/icd?view=nav';
  const ATC_DATA_SRC = '/classification-data.js?v=atc-catalog-v2';
  const CANONICAL_WORKER_URL = '/sw.js?v=drx-workspace-v9-app-cache';
  const PERSONAL_SUMMARY_API = '/api/user-library?view=summary';
  const PERSONAL_COUNT_CACHE_KEY = 'drx_personal_sidebar_counts_v1';
  const PERSONAL_COUNT_TTL = 30 * 1000;
  const SIDEBAR_COLLAPSE_KEY = 'drx_sidebar_collapsed_v2';
  const SIDEBAR_DESKTOP_QUERY = '(min-width:1024px)';
  const SIDEBAR_MARK_SRC = '/brand/drx-mark-on-dark.svg';
  // Temporarily lock the medical books section; its page and data stay intact.
  const MEDICAL_BOOKS_ENABLED = false;
  const desktopSidebarQuery = window.matchMedia(SIDEBAR_DESKTOP_QUERY);

  const clean = value => String(value ?? '').trim();
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));

  const CHEVRON = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';

  const roman = number => {
    const map = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
    let value = Math.max(1, Number(number) || 1);
    let out = '';
    for (const [n, glyph] of map) while (value >= n) { out += glyph; value -= n; }
    return out;
  };

  function currentPath() {
    return location.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';
  }

  function currentIcdCode() {
    if (currentPath() !== '/icd.html') return '';
    return decodeURIComponent(location.hash.slice(1) || '').trim();
  }

  function currentAtc() {
    if (currentPath() !== '/klasifikimi.html') return { group:'', sub:'' };
    const raw = decodeURIComponent(location.hash.slice(1) || '')
      || new URLSearchParams(location.search).get('atc') || '';
    const code = clean(raw).toUpperCase().replace(/\s+/g, '');
    if (/^[A-Z]\d{2}/.test(code)) return { group:code.charAt(0), sub:code.slice(0, 3) };
    if (/^[A-Z]$/.test(code)) return { group:code, sub:'' };
    return { group:'', sub:'' };
  }

  function readIcdCache() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(ICD_CACHE_KEY) || 'null');
      if (!cached?.savedAt || !Array.isArray(cached.chapters)) return null;
      if (Date.now() - cached.savedAt > ICD_CACHE_TTL) return null;
      return cached.chapters;
    } catch { return null; }
  }

  function writeIcdCache(chapters) {
    try { sessionStorage.setItem(ICD_CACHE_KEY, JSON.stringify({ savedAt:Date.now(), chapters })); }
    catch {}
  }

  function titleOf(node) {
    return clean(node?.displayTitle) || clean(node?.albanianDraft) || clean(node?.englishTitle) || clean(node?.code) || '—';
  }

  function activeIcdChapter(chapters) {
    const code = currentIcdCode();
    if (!code) return '';
    const exact = chapters.find(node => clean(node.code) === code);
    if (exact) return clean(exact.code);
    const byChapter = chapters.find(node => clean(node.code) === code.charAt(0));
    return clean(byChapter?.code);
  }

  function saveScroll(nav) {
    if (nav.hasAttribute('data-section-searching')) return;
    try { sessionStorage.setItem(SCROLL_KEY, String(Math.max(0, Math.round(nav.scrollTop || 0)))); }
    catch {}
  }

  function restoreScroll(nav) {
    try {
      const value = Number(sessionStorage.getItem(SCROLL_KEY));
      if (Number.isFinite(value) && value >= 0) requestAnimationFrame(() => { nav.scrollTop = value; });
    } catch {}
  }

  function canonicalize(nav) {
    const labelClinical = [...nav.querySelectorAll('.nav-label')].find(node => /klinike/i.test(node.textContent || ''));
    const labelWork = [...nav.querySelectorAll('.nav-label')].find(node => /puna ime/i.test(node.textContent || ''));
    const find = href => nav.querySelector(`a.nav-item[href="${href}"]`) || nav.querySelector(`a[href="${href}"]`);
    const atc = nav.querySelector('#atcNavGroup');
    const icd = nav.querySelector('#icdNavGroup') || find('/icd.html');
    const medlex = ensureMedLexLink(nav);
    const books = ensureMedicalBooksLink(nav);
    const clinical = [find('/index.html'), atc, icd, medlex, books, find('/dozologjia.html'), find('/protokollet.html'), find('/urgjencat.html')].filter(Boolean);
    const work = [find('/index.html#favorites'), find('/index.html#notes'), find('/recetat.html'), find('/analizat.html'), find('/medical-hub.html')].filter(Boolean);

    if (labelClinical) {
      let cursor = labelClinical;
      for (const node of clinical) { cursor.after(node); cursor = node; }
    }
    if (labelWork) {
      let cursor = labelWork;
      for (const node of work) { cursor.after(node); cursor = node; }
    }
  }

  function ensureMedLexLink(nav) {
    let link = nav.querySelector('a.nav-item[href="/medlex.html"]');
    if (!link) {
      link = document.createElement('a');
      link.className = 'nav-item';
      link.href = '/medlex.html';
      link.innerHTML = '<span class="nav-icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h5v17H7a2.5 2.5 0 0 0-2.5 2.5v-17Z"/><path d="M19.5 5.5A2.5 2.5 0 0 0 17 3h-5v17h5a2.5 2.5 0 0 1 2.5 2.5v-17Z"/><path d="M7.5 8h2M14.5 8h2M7.5 12h2M14.5 12h2"/></svg></span><span>MedLex · Termat</span>';
    }
    const active = currentPath() === '/medlex.html';
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    return link;
  }

  function ensureMedicalBooksLink(nav) {
    const href = '/librat-mjekesore.html';
    let link = nav.querySelector(`a.nav-item[href="${href}"], a.nav-item[data-locked-href="${href}"]`);
    if (!link) {
      link = document.createElement('a');
      link.className = 'nav-item';
      link.href = href;
      link.innerHTML = '<span class="nav-icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h13v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 13a2 2 0 0 1 2-2h13M21 6v12M8 8h6"/></svg></span><span>Librat mjekësorë</span>';
    }
    if (!MEDICAL_BOOKS_ENABLED) {
      lockMedicalBooksLink(link, href);
      return link;
    }
    const active = currentPath() === href;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    return link;
  }

  function lockMedicalBooksLink(link, href) {
    link.removeAttribute('href');
    link.dataset.lockedHref = href;
    link.setAttribute('role', 'link');
    link.setAttribute('aria-disabled', 'true');
    link.tabIndex = -1;
    link.removeAttribute('aria-current');
    link.classList.remove('is-active');
    link.title = 'Përkohësisht i kyçur';
    link.style.opacity = '0.55';
    link.style.cursor = 'not-allowed';
    link.style.setProperty('background', 'transparent', 'important');
    if (!link.querySelector('.drx-feature-lock')) {
      link.insertAdjacentHTML('beforeend', '<svg class="drx-feature-lock" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 15px;margin-inline-start:auto"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="M12 15v2"/></svg>');
    }
  }

  function readPersonalCountCache() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(PERSONAL_COUNT_CACHE_KEY) || 'null');
      if (!cached?.savedAt || !cached?.counts) return null;
      if (Date.now() - cached.savedAt > PERSONAL_COUNT_TTL) return null;
      return cached.counts;
    } catch { return null; }
  }

  function writePersonalCountCache(counts) {
    try { sessionStorage.setItem(PERSONAL_COUNT_CACHE_KEY, JSON.stringify({ savedAt:Date.now(), counts })); }
    catch {}
  }

  function applyPersonalCounts(nav, counts = {}) {
    const pairs = [
      ['favorites', Number(counts.favorites) || 0],
      ['notes', Number(counts.notes) || 0],
    ];
    pairs.forEach(([view, count]) => {
      const link = nav.querySelector(`[data-personal-nav="${view}"]`);
      const badge = link?.querySelector('.nav-count');
      if (!badge) return;
      badge.textContent = String(Math.max(0, count));
      badge.hidden = count <= 0;
      badge.setAttribute('aria-label', `${Math.max(0, count)} ${view === 'favorites' ? 'favoritë' : 'shënime'}`);
    });
  }

  function countsFromPersonalSnapshot(snapshot = {}) {
    const favorites = Array.isArray(snapshot.favorites)
      ? snapshot.favorites.filter(item => ['product','drug'].includes(clean(item?.entityType)) && clean(item?.entityKey)).length
      : 0;
    const notes = Array.isArray(snapshot.notes)
      ? snapshot.notes.filter(item => item?.entityType === 'product' && clean(item?.entityKey)).length
      : 0;
    return { favorites, notes };
  }

  function adoptPersonalSnapshotCounts(nav, snapshot) {
    const counts = countsFromPersonalSnapshot(snapshot);
    applyPersonalCounts(nav, counts);
    writePersonalCountCache(counts);
  }

  async function syncPersonalCounts(nav, { force = false } = {}) {
    if (!nav) return;
    const cached = readPersonalCountCache();
    if (cached && !force) {
      applyPersonalCounts(nav, cached);
      return;
    }
    try {
      const response = await fetch(PERSONAL_SUMMARY_API, {
        credentials:'same-origin',
        cache:'no-store',
        headers:{ Accept:'application/json' },
      });
      if (response.status === 401 || response.status === 403) return;
      if (!response.ok) throw new Error(`Personal summary ${response.status}`);
      const payload = await response.json();
      const counts = {
        favorites:Math.max(0, Number(payload?.counts?.favorites) || 0),
        notes:Math.max(0, Number(payload?.counts?.notes) || 0),
      };
      applyPersonalCounts(nav, counts);
      writePersonalCountCache(counts);
      window.dispatchEvent(new CustomEvent('drx:personal-summary',{ detail:counts }));
    } catch (error) {
      if (!cached) console.warn('Personal sidebar counts unavailable:', error);
    }
  }

  function loadAtcData() {
    if (window.MEDINDEX_ATC_GROUPS && window.MEDINDEX_ATC_SUBGROUPS) return Promise.resolve();
    const existing = document.querySelector('script[data-drx-atc-sidebar-data]');
    if (existing) {
      return new Promise(resolve => {
        if (window.MEDINDEX_ATC_GROUPS && window.MEDINDEX_ATC_SUBGROUPS) return resolve();
        existing.addEventListener('load', resolve, { once:true });
        existing.addEventListener('error', resolve, { once:true });
      });
    }
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = ATC_DATA_SRC;
      script.defer = true;
      script.dataset.drxAtcSidebarData = '1';
      script.addEventListener('load', resolve, { once:true });
      script.addEventListener('error', () => { script.remove(); resolve(); }, { once:true });
      document.head.appendChild(script);
    });
  }

  function atcGroups() {
    return window.MEDINDEX_ATC_GROUPS && typeof window.MEDINDEX_ATC_GROUPS === 'object'
      ? window.MEDINDEX_ATC_GROUPS : {};
  }

  function atcSubgroups() {
    return window.MEDINDEX_ATC_SUBGROUPS && typeof window.MEDINDEX_ATC_SUBGROUPS === 'object'
      ? window.MEDINDEX_ATC_SUBGROUPS : {};
  }

  function subgroupsOf(groupCode) {
    return Object.entries(atcSubgroups())
      .filter(([code]) => code.charAt(0) === groupCode && code.length === 3)
      .sort(([left],[right]) => left.localeCompare(right, 'sq'));
  }

  function navigateAtc(code) {
    const target = `/klasifikimi.html#${encodeURIComponent(code)}`;
    if (currentPath() === '/klasifikimi.html') {
      location.hash = encodeURIComponent(code);
      return;
    }
    location.href = target;
  }

  function syncAtc(nav = document.querySelector('.sidebar .nav-stack')) {
    if (!nav) return;
    const { group, sub } = currentAtc();
    const outer = nav.querySelector('#atcNavGroup');
    if (outer && currentPath() === '/klasifikimi.html') outer.open = true;

    nav.querySelectorAll('[data-atc-group]').forEach(summary => {
      const current = summary.dataset.atcGroup === group && !sub;
      if (current) summary.setAttribute('aria-current', 'true');
      else summary.removeAttribute('aria-current');
    });
    nav.querySelectorAll('[data-atc-sub]').forEach(link => {
      if (link.dataset.atcSub === sub) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });

    const all = nav.querySelector('.atc-group-link.is-all');
    if (all) {
      if (currentPath() === '/klasifikimi.html' && !group) all.setAttribute('aria-current', 'true');
      else all.removeAttribute('aria-current');
    }

    if (currentPath() === '/klasifikimi.html' && group) {
      nav.querySelectorAll('[data-atc-details]').forEach(details => {
        details.open = details.dataset.atcDetails === group;
      });
    }
  }

  async function enhanceAtc(nav) {
    const outer = nav.querySelector('#atcNavGroup');
    const list = outer?.querySelector('.atc-group-list');
    if (!outer || !list) return;

    await loadAtcData();
    const entries = Object.entries(atcGroups());
    if (!entries.length) return;

    const { group, sub } = currentAtc();
    list.innerHTML = `
      <a class="atc-group-link is-all" href="/klasifikimi.html"${currentPath() === '/klasifikimi.html' && !group ? ' aria-current="true"' : ''}>
        <span class="atc-group-code">${entries.length}</span>
        <span class="atc-group-name">Të gjitha grupet</span>
      </a>
      ${entries.map(([code, name]) => {
        const children = subgroupsOf(code);
        const current = code === group;
        return `<details class="atc-group" data-atc-details="${esc(code)}"${current ? ' open' : ''}>
          <summary class="atc-group-link" data-atc-group="${esc(code)}"${current && !sub ? ' aria-current="true"' : ''}>
            <span class="atc-group-code">${esc(code)}</span>
            <span class="atc-group-name">${esc(name)}</span>
            <span class="atc-group-caret" aria-hidden="true">${CHEVRON}</span>
          </summary>
          <div class="atc-sub-list">
            ${children.map(([subCode, subName]) => `<a class="atc-sub-link" href="/klasifikimi.html#${encodeURIComponent(subCode)}" data-atc-sub="${esc(subCode)}"${subCode === sub ? ' aria-current="true"' : ''} title="${esc(subName)}"><span class="atc-sub-code">${esc(subCode)}</span><span class="atc-sub-name">${esc(subName)}</span></a>`).join('')}
          </div>
        </details>`;
      }).join('')}`;

    list.querySelectorAll('[data-atc-group]').forEach(summary => {
      summary.addEventListener('click', event => {
        const details = summary.closest('[data-atc-details]');
        const code = clean(summary.dataset.atcGroup);
        const active = currentAtc();
        if (!details || !code) return;

        if (details.open && active.group === code) return;

        event.preventDefault();
        list.querySelectorAll('[data-atc-details]').forEach(other => {
          if (other !== details) other.open = false;
        });
        details.open = true;
        navigateAtc(code);
      });
    });

    list.addEventListener('toggle', event => {
      const details = event.target.closest?.('[data-atc-details]');
      if (!details?.open) return;
      list.querySelectorAll('[data-atc-details]').forEach(other => {
        if (other !== details) other.open = false;
      });
    }, true);

    if (currentPath() === '/klasifikimi.html') outer.open = true;
    syncAtc(nav);
    document.documentElement.dataset.drxAtcSidebar = 'ready';
    return true;
  }

  function replaceIcdLink(nav) {
    const existingGroup = nav.querySelector('#icdNavGroup');
    if (existingGroup) return existingGroup;

    const link = nav.querySelector('a.nav-item[href="/icd.html"]');
    if (!link) return null;

    const icon = link.querySelector('.nav-icon')?.outerHTML || '<span class="nav-icon" aria-hidden="true">10</span>';
    const details = document.createElement('details');
    details.className = 'nav-group';
    details.id = 'icdNavGroup';
    details.dataset.taxonomy = 'icd';
    details.innerHTML = `
      <summary class="nav-item nav-summary">
        ${icon}
        <span>ICD‑10</span>
        <span class="nav-summary-chevron" aria-hidden="true">${CHEVRON}</span>
      </summary>
      <div class="atc-group-list" data-icd-chapter-list>
        <a class="atc-group-link is-all" href="/icd.html">
          <span class="atc-group-code">22</span>
          <span class="atc-group-name">Të gjithë kapitujt</span>
        </a>
        <span class="atc-group-link" aria-hidden="true">
          <span class="atc-group-code">…</span>
          <span class="atc-group-name">Duke ngarkuar ICD‑10…</span>
        </span>
      </div>`;

    if (currentPath() === '/icd.html') details.open = true;
    else {
      try { details.open = localStorage.getItem(ICD_STORAGE_KEY) === 'true'; }
      catch {}
    }

    link.replaceWith(details);
    details.addEventListener('toggle', () => {
      try { localStorage.setItem(ICD_STORAGE_KEY, String(details.open)); }
      catch {}
    });
    return details;
  }

  function renderIcd(details, chapters) {
    const list = details?.querySelector('[data-icd-chapter-list]');
    if (!list) return;
    const active = activeIcdChapter(chapters);
    const rootActive = currentPath() === '/icd.html' && !currentIcdCode();

    details.querySelector('summary')?.classList.toggle('is-active', currentPath() === '/icd.html');
    list.innerHTML = `
      <a class="atc-group-link is-all" href="/icd.html"${rootActive ? ' aria-current="true"' : ''}>
        <span class="atc-group-code">${chapters.length || 22}</span>
        <span class="atc-group-name">Të gjithë kapitujt</span>
      </a>
      ${chapters.map((node, index) => {
        const code = clean(node.code);
        const current = code === active;
        const count = Math.max(0, Number(node.childCount) || 0);
        const label = titleOf(node);
        return `<a class="atc-group-link" href="/icd.html#${encodeURIComponent(code)}" data-icd-chapter="${esc(code)}"${current ? ' aria-current="true"' : ''} title="${esc(label)}${count ? ` · ${count} blloqe` : ''}">
          <span class="atc-group-code">${roman(index + 1)}</span>
          <span class="atc-group-name">${esc(label)}</span>
        </a>`;
      }).join('')}`;

    const activeLink = list.querySelector('[aria-current="true"]');
    if (activeLink) requestAnimationFrame(() => activeLink.scrollIntoView({ block:'nearest' }));
  }

  async function loadIcd(details) {
    const cached = readIcdCache();
    if (cached) {
      renderIcd(details, cached);
      document.documentElement.dataset.drxIcdSidebar = 'ready';
      return true;
    }
    try {
      const response = await fetch(ICD_API, {
        credentials:'same-origin',
        cache:'no-store',
        headers:{ Accept:'application/json' },
      });
      if (!response.ok) throw new Error(`ICD nav ${response.status}`);
      const payload = await response.json();
      const chapters = Array.isArray(payload?.data?.chapters) ? payload.data.chapters : [];
      if (!chapters.length) throw new Error('ICD nav empty');
      writeIcdCache(chapters);
      renderIcd(details, chapters);
      document.documentElement.dataset.drxIcdSidebar = 'ready';
      return true;
    } catch (error) {
      if (!cached) {
        const list = details?.querySelector('[data-icd-chapter-list]');
        if (list) list.innerHTML = '<a class="atc-group-link is-all" href="/icd.html"><span class="atc-group-code">10</span><span class="atc-group-name">Hap ICD‑10</span></a>';
      }
      document.documentElement.dataset.drxIcdSidebar = 'unavailable';
      console.warn('ICD sidebar unavailable:', error);
      return false;
    }
  }

  // Closed navigation groups do not compete with the active clinical page.
  // Keep native links usable before data arrives; failed loads retry on reopen.
  function loadWhenOpened(details, load) {
    if (!details) return;
    let pending = null;
    let ready = false;
    const run = () => {
      if (!details.open || pending || ready) return;
      details.setAttribute('aria-busy', 'true');
      pending = Promise.resolve().then(load).then(ok => { ready = ok === true; })
        .catch(() => { ready = false; })
        .finally(() => { pending = null; details.removeAttribute('aria-busy'); });
    };
    details.addEventListener('toggle', run);
    run();
  }

  function sidebarCollapsed() {
    return document.documentElement.classList.contains('drx-sidebar-collapsed');
  }

  function readSidebarCollapsePreference() {
    try { return localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === '1'; }
    catch { return false; }
  }

  function writeSidebarCollapsePreference(collapsed) {
    try { localStorage.setItem(SIDEBAR_COLLAPSE_KEY, collapsed ? '1' : '0'); }
    catch {}
  }

  function sidebarLabel(item) {
    if (!item) return '';
    const explicit = clean(item.getAttribute?.('aria-label'));
    if (explicit && !/^(hap|mbyll|minimizo|zgjero)/i.test(explicit)) return explicit;
    const copy = [...(item.children || [])].find(node =>
      node.tagName === 'SPAN'
      && !node.classList.contains('nav-icon')
      && !node.classList.contains('nav-summary-chevron')
      && !node.classList.contains('nav-count')
    );
    return clean(copy?.textContent || item.textContent).replace(/\s+/g, ' ');
  }

  function syncSidebarLabels(collapsed = sidebarCollapsed()) {
    document.querySelectorAll('.sidebar .nav-item, .sidebar .nav-summary, .sidebar .drx-user-card, .sidebar .logout-button')
      .forEach(item => {
        if (!item.dataset.sidebarLabel) item.dataset.sidebarLabel = sidebarLabel(item);
        const label = clean(item.dataset.sidebarLabel);
        if (!label) return;
        if (collapsed) {
          if (!item.hasAttribute('aria-label')) {
            item.setAttribute('aria-label', label);
            item.dataset.sidebarManagedAria = '1';
          }
          item.title = label;
          item.dataset.sidebarManagedTitle = '1';
        } else {
          if (item.dataset.sidebarManagedTitle === '1') {
            item.removeAttribute('title');
            delete item.dataset.sidebarManagedTitle;
          }
          if (item.dataset.sidebarManagedAria === '1') {
            item.removeAttribute('aria-label');
            delete item.dataset.sidebarManagedAria;
          }
        }
      });
  }

  function rememberOpenSidebarGroups() {
    document.querySelectorAll('.sidebar details.nav-group[open]').forEach(group => {
      group.dataset.sidebarWasOpen = '1';
      group.open = false;
    });
  }

  function restoreOpenSidebarGroups() {
    document.querySelectorAll('.sidebar details.nav-group[data-sidebar-was-open="1"]').forEach(group => {
      group.open = true;
      delete group.dataset.sidebarWasOpen;
    });
  }

  function ensureSidebarCollapseControls() {
    const sidebar = document.querySelector('.sidebar');
    const head = sidebar?.querySelector('.sidebar-head');
    const brand = head?.querySelector('.brand');
    if (!sidebar || !head || !brand) return null;

    const fullLogo = brand.querySelector('img:not(.brand-mark)');
    if (fullLogo) fullLogo.classList.add('brand-full');

    let mark = brand.querySelector('.brand-mark');
    if (!mark) {
      mark = document.createElement('img');
      mark.className = 'brand-mark';
      mark.src = SIDEBAR_MARK_SRC;
      mark.alt = '';
      mark.width = 30;
      mark.height = 30;
      mark.decoding = 'async';
      mark.setAttribute('aria-hidden', 'true');
      brand.append(mark);
    }

    let button = head.querySelector('#sidebarCollapse, .sidebar-collapse');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.id = 'sidebarCollapse';
      button.className = 'sidebar-collapse';
      button.setAttribute('aria-controls', sidebar.id || 'sidebar');
      button.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>';
      head.append(button);
    }
    if (!sidebar.id) sidebar.id = 'sidebar';
    button.setAttribute('aria-controls', sidebar.id);
    return button;
  }

  function setSidebarCollapsed(collapsed, { persist = true } = {}) {
    const next = Boolean(collapsed && desktopSidebarQuery.matches);
    const root = document.documentElement;
    const sidebar = document.querySelector('.sidebar');
    const button = ensureSidebarCollapseControls();
    const changed = sidebarCollapsed() !== next;

    root.classList.toggle('drx-sidebar-collapsed', next);
    sidebar?.classList.toggle('is-collapsed', next);
    sidebar?.setAttribute('data-collapsed', String(next));

    if (button) {
      button.setAttribute('aria-pressed', String(next));
      button.setAttribute('aria-expanded', String(!next));
      button.setAttribute('aria-label', next ? 'Zgjero menynë' : 'Minimizo menynë');
      button.title = next ? 'Zgjero menynë' : 'Minimizo menynë';
    }

    if (changed) {
      if (next) rememberOpenSidebarGroups();
      else restoreOpenSidebarGroups();
    }

    syncSidebarLabels(next);
    if (persist && desktopSidebarQuery.matches) writeSidebarCollapsePreference(next);
    if (changed) {
      window.dispatchEvent(new CustomEvent('drx:sidebar-collapse', { detail:{ collapsed:next } }));
    }
    return next;
  }

  function toggleSidebarCollapsed() {
    if (!desktopSidebarQuery.matches) return false;
    return setSidebarCollapsed(!sidebarCollapsed());
  }

  function bindCollapsedGroupExpansion() {
    document.querySelectorAll('.sidebar .nav-group > .nav-summary').forEach(summary => {
      if (summary.dataset.sidebarCollapseBound === 'shared') return;
      summary.dataset.sidebarCollapseBound = 'shared';
      summary.addEventListener('click', event => {
        if (!desktopSidebarQuery.matches || !sidebarCollapsed()) return;
        event.preventDefault();
        const group = summary.closest('details.nav-group');
        setSidebarCollapsed(false);
        requestAnimationFrame(() => {
          if (group) group.open = true;
          summary.focus?.({ preventScroll:true });
        });
      });
    });
  }

  function initSidebarCollapse(nav) {
    const button = ensureSidebarCollapseControls();
    if (!button) return;

    if (button.dataset.sidebarCollapseOwner !== 'shared') {
      button.dataset.sidebarCollapseOwner = 'shared';
      button.addEventListener('click', toggleSidebarCollapsed);
    }

    bindCollapsedGroupExpansion();
    setSidebarCollapsed(desktopSidebarQuery.matches && readSidebarCollapsePreference(), { persist:false });

    if (document.documentElement.dataset.drxSidebarCollapseBound !== '1') {
      document.documentElement.dataset.drxSidebarCollapseBound = '1';
      const onViewportChange = () => {
        setSidebarCollapsed(desktopSidebarQuery.matches && readSidebarCollapsePreference(), { persist:false });
      };
      if (desktopSidebarQuery.addEventListener) desktopSidebarQuery.addEventListener('change', onViewportChange);
      else desktopSidebarQuery.addListener?.(onViewportChange);

      const observer = new MutationObserver(() => {
        bindCollapsedGroupExpansion();
        if (sidebarCollapsed()) syncSidebarLabels(true);
      });
      observer.observe(nav, { childList:true, subtree:true });
    }

    window.DRxSidebarCollapse = Object.freeze({
      isCollapsed:sidebarCollapsed,
      set:setSidebarCollapsed,
      toggle:toggleSidebarCollapsed,
      sync:() => setSidebarCollapsed(desktopSidebarQuery.matches && readSidebarCollapsePreference(), { persist:false }),
      refreshLabels:() => syncSidebarLabels(sidebarCollapsed()),
    });
  }

  function ensureCanonicalWorker() {
    if (!('serviceWorker' in navigator)) return;
    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register(CANONICAL_WORKER_URL, {
          scope:'/',
          updateViaCache:'none',
        });
        // Readiness includes the update check; an active controller alone can
        // precede its completion, especially when connectivity changes.
        await registration.update?.().catch(() => null);
        document.documentElement.dataset.drxWorker = 'canonical';
      } catch {
        document.documentElement.dataset.drxWorker = 'unavailable';
      }
    };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => void register(), { timeout:1800 });
    } else {
      setTimeout(() => void register(), 700);
    }
  }

  function trackWorkspaceKeyboard() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    const phone = window.matchMedia('(max-width: 760px)');
    const textEntry = 'textarea, input:is(:not([type]),[type=text],[type=search],[type=email],[type=tel],[type=number],[type=url],[type=password])';
    let frame = 0;

    function update() {
      frame = 0;
      const active = document.activeElement;
      const editable = active?.isContentEditable || (active?.matches(textEntry) && !active.readOnly);
      const open = phone.matches && editable && Math.abs(viewport.scale - 1) < .02
        && window.innerHeight - viewport.height > Math.min(120, window.innerHeight * .22);
      root.toggleAttribute('data-drx-keyboard-open', Boolean(open));
      if (open) {
        const bottom = viewport.height + viewport.offsetTop;
        root.style.setProperty('--drx-visible-bottom', `${bottom}px`);
        root.style.setProperty('--drx-keyboard-inset', `${Math.max(0, window.innerHeight - bottom)}px`);
      } else {
        root.style.removeProperty('--drx-visible-bottom');
        root.style.removeProperty('--drx-keyboard-inset');
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    viewport.addEventListener('resize', schedule, { passive: true });
    viewport.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('focusin', schedule);
    document.addEventListener('focusout', schedule);
    phone.addEventListener('change', schedule);
    window.addEventListener('pageshow', schedule);
    schedule();
  }

  // Keep the same mobile navigation behavior in every authenticated workspace.
  // Reuse the canonical routes and icons; the drawer remains the owner of the
  // full navigation. Keeping this inside main also inherits its inert state.
  function initMobileAppNavigation(nav) {
    const main = document.querySelector('.main-shell');
    if (!main || document.getElementById('drxMobileNav')) return;
    const dock = document.createElement('nav');
    dock.id = 'drxMobileNav';
    dock.className = 'drx-mobile-nav';
    dock.setAttribute('aria-label', 'Qasje e shpejtë klinike');
    const routes = [
      ['/index.html', 'Barnat'], ['/icd.html', 'ICD‑10'],
      ['/dozologjia.html', 'Dozat'], ['/recetat.html', 'Recetat'],
    ];
    const update = () => {
      const path = currentPath();
      const personal = path === '/index.html' && ['#favorites', '#notes'].includes(location.hash);
      dock.querySelectorAll('a').forEach(link => {
        const active = link.getAttribute('href') === (path === '/' ? '/index.html' : path) && !personal;
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      dock.querySelector('button').classList.toggle('is-active', personal || !routes.some(([url]) => url === path || (path === '/' && url === '/index.html')));
    };
    routes.forEach(([href, label]) => {
      const link = document.createElement('a');
      link.href = href;
      const source = href === '/icd.html' ? nav.querySelector('#icdNavGroup > summary') : nav.querySelector(`a.nav-item[href="${href}"]`);
      const icon = source?.querySelector('.nav-icon')?.cloneNode(true);
      if (icon) link.append(icon);
      const caption = document.createElement('span');
      caption.textContent = label;
      link.append(caption);
      dock.append(link);
    });
    const menu = document.createElement('button');
    menu.type = 'button';
    menu.setAttribute('aria-label', 'Hap të gjitha seksionet');
    menu.setAttribute('aria-controls', 'sidebar');
    menu.innerHTML = '<span class="nav-icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span><span>Menuja</span>';
    menu.addEventListener('click', () => {
      // Safari touch clicks do not focus buttons automatically. Keep the dock
      // trigger as the return target before forwarding to the main menu.
      menu.focus({ preventScroll:true });
      document.getElementById('menuButton')?.click();
    });
    dock.append(menu);
    main.append(dock);
    document.documentElement.classList.add('drx-app-navigation');
    trackWorkspaceKeyboard();
    update();
    window.addEventListener('hashchange', update);
    window.addEventListener('pageshow', update);

    if (!document.querySelector('.drx-workspace-skip')) {
      if (!main.id) main.id = 'drxMainContent';
      const skip = document.createElement('a');
      skip.className = 'drx-workspace-skip';
      skip.href = `#${main.id}`;
      skip.textContent = 'Kalo te përmbajtja';
      skip.addEventListener('click', event => {
        event.preventDefault();
        main.tabIndex = -1;
        main.focus();
      });
      document.body.prepend(skip);
    }
  }

  function initSectionSearch(nav) {
    const search = document.createElement('div');
    search.className = 'drx-section-search';
    search.setAttribute('role', 'search');
    search.setAttribute('aria-label', 'Kërko në menynë e DRx');
    search.innerHTML = `
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5" stroke-linecap="round"/></svg>
      <input type="search" id="drxSectionSearch" aria-label="Kërko seksionet" aria-controls="drxSectionResults" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Kërko seksion…">
      <button type="button" aria-label="Pastro kërkimin e seksioneve" hidden>×</button>
      <span class="drx-section-status" role="status"></span>`;
    nav.before(search);

    const input = search.querySelector('input');
    const clear = search.querySelector('button');
    const status = search.querySelector('[role="status"]');
    const results = document.createElement('ul');
    results.className = 'drx-section-results';
    results.id = 'drxSectionResults';
    results.hidden = true;
    nav.append(results);

    const terms = value => value.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const aliases = {
      '/index.html':'regjistri ilaçe medikamente',
      '/klasifikimi.html':'ATC klasat grupet e barnave',
      '/icd.html':'ICD10 diagnoza sëmundje kode',
      '/medlex.html':'fjalor terminologjia flashcards',
      '/librat-mjekesore.html':'biblioteka libra pdf',
      '/dozologjia.html':'doza peshë kalkulator pediatri',
      '/antibiotiket.html':'antibiotik antimikrobik',
      '/protokollet.html':'udhërrëfyes udhëzime',
      '/urgjencat.html':'emergjenca Tintinalli',
      '/recetat.html':'recetë RX',
      '/analizat.html':'laborator testi ekzaminime',
      '/medical-hub.html':'Doctor on Duty mësime',
      '/index.html#favorites':'ruajtura',
      '/index.html#notes':'shënime',
    };
    const groups = { atcNavGroup:'/klasifikimi.html', icdNavGroup:'/icd.html' };
    let previousScroll = 0;

    function render() {
      const query = terms(input.value);
      const searching = nav.hasAttribute('data-section-searching');
      if (query && !searching) previousScroll = nav.scrollTop;
      clear.hidden = !input.value;
      results.hidden = !query;
      nav.toggleAttribute('data-section-searching', Boolean(query));
      results.replaceChildren();
      if (!query) {
        status.textContent = '';
        if (searching) nav.scrollTop = previousScroll;
        return;
      }

      const words = query.split(' ');
      let count = 0;
      for (const entry of nav.children) {
        const groupHref = groups[entry.id];
        const source = groupHref ? entry.querySelector('summary') : entry;
        const href = groupHref || (source?.matches('a.nav-item') && (source.getAttribute('href') || source.dataset.lockedHref));
        if (!source || !href || !href.startsWith('/') || href.startsWith('//')) continue;
        const label = sidebarLabel(source);
        const key = terms(`${label} ${aliases[href] || ''}`);
        if (!words.every(word => key.includes(word))) continue;

        const item = document.createElement('li');
        const link = document.createElement('a');
        link.className = 'drx-section-result';
        link.href = href;
        if (source.getAttribute('aria-current') === 'page') link.setAttribute('aria-current', 'page');
        const icon = source.querySelector('.nav-icon')?.cloneNode(true);
        if (icon) link.append(icon);
        const copy = document.createElement('span');
        copy.textContent = label;
        link.append(copy);
        if (source.getAttribute('aria-disabled') === 'true') lockMedicalBooksLink(link, href);
        item.append(link);
        results.append(item);
        count++;
      }
      if (!count) {
        const empty = document.createElement('li');
        empty.className = 'drx-section-empty';
        empty.textContent = 'Nuk u gjet asnjë seksion.';
        results.append(empty);
      }
      status.textContent = !count ? 'Nuk u gjet asnjë seksion.' : count === 1 ? 'U gjet 1 seksion.' : `U gjetën ${count} seksione.`;
      nav.scrollTop = 0;
    }

    function reset() {
      if (!input.value) return;
      input.value = '';
      render();
    }

    input.addEventListener('input', render);
    clear.addEventListener('click', () => { reset(); input.focus(); });
    input.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape' && input.value) {
        event.preventDefault();
        event.stopPropagation();
        reset();
      } else if (event.key === 'ArrowDown' || event.key === 'Enter') {
        const first = results.querySelector('a[href]:not([aria-disabled="true"])');
        if (!first) return;
        event.preventDefault();
        if (event.key === 'Enter' && results.children.length === 1) first.click();
        else first.focus();
      }
    });
    window.addEventListener('drx:sidebar-collapse', event => { if (event.detail.collapsed) reset(); });
    window.addEventListener('pageshow', reset);
    return reset;
  }

  function initMobileSidebar(resetSectionSearch) {
    const sidebar = document.getElementById('sidebar');
    const trigger = document.getElementById('menuButton');
    const backdrop = document.getElementById('sidebarBackdrop');
    const main = document.querySelector('.main-shell');
    if (!sidebar || !trigger || !backdrop || !main) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    let opened = false;
    let returnFocus = null;
    let previousOverflow = '';
    let previousInert = false;
    trigger.setAttribute('aria-controls', sidebar.id);
    const focusable = () => [...sidebar.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')]
      .filter(node => !node.disabled && node.tabIndex >= 0 && !node.closest('[inert]') && node.getClientRects().length);
    const close = () => {
      sidebar.classList.remove('is-open');
      sync();
    };
    const sync = () => {
      const next = !desktop.matches && sidebar.classList.contains('is-open');
      trigger.setAttribute('aria-expanded', String(next));
      backdrop.hidden = !next;
      sidebar.inert = !desktop.matches && !next;
      if (next === opened) return;
      opened = next;
      if (next) {
        returnFocus = document.activeElement;
        previousOverflow = document.body.style.overflow;
        previousInert = main.inert;
        main.inert = true;
        document.body.style.overflow = 'hidden';
        (focusable()[0] || sidebar).focus({ preventScroll:true });
      } else {
        requestAnimationFrame(resetSectionSearch);
        main.inert = previousInert;
        document.body.style.overflow = previousOverflow;
        const target = desktop.matches ? [...main.querySelectorAll('a[href], button, input')].find(node => !node.disabled && node.getClientRects().length) : returnFocus;
        if (target?.isConnected && !target.closest('[inert]')) target.focus({ preventScroll:true });
      }
    };
    new MutationObserver(sync).observe(sidebar, { attributes:true, attributeFilter:['class'] });
    document.addEventListener('keydown', event => {
      if (!opened) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
      } else if (event.key === 'Tab') {
        const items = focusable();
        const first = items[0];
        const last = items[items.length - 1];
        if (!first) { event.preventDefault(); return; }
        if (!sidebar.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }, true);
    sidebar.addEventListener('click', event => {
      if (opened && event.target.closest('a[href]') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) close();
    });
    desktop.addEventListener('change', () => {
      if (desktop.matches) sidebar.classList.remove('is-open');
      sync();
    });
    window.addEventListener('pageshow', sync);
    sync();
  }

  function initDeviceExperience() {
    const host = document.querySelector('.topbar-actions');
    const main = document.querySelector('.main-shell');
    if (!host || !main || document.getElementById('drxDeviceStatus')) return;
    const status = document.createElement('button');
    status.id = 'drxDeviceStatus'; status.type = 'button'; status.className = 'drx-device-status';
    const statusLabel = document.createElement('span');
    statusLabel.className = 'drx-device-status-label';
    status.append(statusLabel);
    const panel = document.createElement('section');
    panel.id = 'drxDevicePanel'; panel.className = 'drx-device-panel'; panel.hidden = true;
    panel.setAttribute('aria-labelledby', 'drxDeviceTitle');
    panel.innerHTML = `<h2 id="drxDeviceTitle">Ruajtja në këtë pajisje</h2>
      <p data-device-count></p>
      <dl class="drx-device-source" data-device-source hidden>
        <dt>Burimi i kësaj faqeje</dt><dd></dd>
      </dl>
      <div data-device-action></div>
      <p class="drx-device-note">Mund t’i rihapësh faqet dhe rezultatet e ruajtura pas një hyrjeje të verifikuar gjatë 8 orëve të fundit. Kërkimet e reja dhe llogaritjet në server kërkojnë internet. Për vendime klinike kontrollo burimin dhe kohën e përditësimit.</p>
      <button type="button" class="drx-device-close" data-device-close>Mbyll</button>`;
    host.prepend(status);
    main.append(panel);
    status.setAttribute('aria-controls', panel.id);
    status.setAttribute('aria-expanded', 'false');

    // Workspaces keep updating the same source text while the panel is closed.
    const sourcePill = host.querySelector('.sync-pill');
    const sourceText = sourcePill?.querySelector('#syncText');
    if (sourceText) {
      const source = panel.querySelector('[data-device-source]');
      source.querySelector('dd').append(sourceText);
      sourcePill.remove();
      source.hidden = false;
    }

    const offlineAction = panel.querySelector('[data-device-action]');
    function placeOfflineAction() {
      const action = document.getElementById('miOfflineStatus');
      if (action && action.parentElement !== offlineAction) offlineAction.append(action);
    }
    placeOfflineAction();
    window.addEventListener('medindex:offline-status', placeOfflineAction);

    const stateLabels = { offline:'Pa internet', limited:'Hapësira plot', saving:'Po ruhet', saved:'Ruajtur', online:'Me internet' };
    const countCopy = panel.querySelector('[data-device-count]');
    const closeButton = panel.querySelector('[data-device-close]');
    let count = 0, pages = 0, savedAt = 0, preparing = false, storageFull = false;
    let reachable = window.DRxDeviceReachable !== false;
    function render() {
      const online = navigator.onLine && reachable;
      navigator.serviceWorker?.controller?.postMessage({type:'SET_DEVICE_ONLINE',online});
      const state = !online ? 'offline' : storageFull ? 'limited' : preparing ? 'saving' : (count || pages) ? 'saved' : 'online';
      const label = stateLabels[state];
      statusLabel.textContent = label;
      status.dataset.state = state;
      status.dataset.offline = String(!online);
      status.setAttribute('aria-label', label + ' · Hap statusin e ruajtjes');
      if (count || pages) {
        const total = `${count} përgjigje dhe ${pages} faqe të ruajtura`;
        countCopy.textContent = savedAt ? `${label} · ${total} · ${new Date(savedAt).toLocaleString('sq-AL')}` : `${label} · ${total}`;
      } else countCopy.textContent = `${label}. Faqet dhe rezultatet ruhen pasi i hap me internet.`;
    }
    function close() { panel.hidden = true; status.setAttribute('aria-expanded','false'); status.focus(); }
    status.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      status.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) closeButton.focus();
    });
    closeButton.addEventListener('click', close);
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) close(); });
    document.addEventListener('pointerdown', event => { if (!panel.hidden && !panel.contains(event.target) && !status.contains(event.target)) { panel.hidden = true; status.setAttribute('aria-expanded','false'); } });
    window.addEventListener('online', () => { reachable = true; render(); }); window.addEventListener('offline', render);
    window.addEventListener('drx:device-network', event => { reachable = event.detail?.online !== false; render(); });
    navigator.serviceWorker?.addEventListener('message', event => {
      if (event.data?.type !== 'MEDINDEX_CACHE_STATUS') return;
      if (typeof event.data.cached === 'number' || event.data.state === 'cleared') count = Number(event.data.cached || 0);
      pages = Number(event.data.pages || 0); savedAt = Number(event.data.savedAt || 0); preparing = !!event.data.preparing; storageFull = !!event.data.storageFull; render();
    });
    navigator.serviceWorker?.ready.then(registration => {
      const worker = navigator.serviceWorker.controller || registration.active;
      worker?.postMessage({type:'GET_CACHE_STATUS'});
      worker?.postMessage({type:'SAVE_WORKSPACE',assets:[...performance.getEntriesByType('resource').map(entry => entry.name),...document.querySelectorAll('script[src],link[href]')].map(entry => typeof entry === 'string' ? entry : entry.src || entry.href)});
      navigator.storage?.persist?.().catch(() => false);
    }).catch(() => null);
    render();
    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      const icon = document.createElement('link'); icon.rel = 'apple-touch-icon'; icon.href = '/brand/drx-apple-touch-180.png'; document.head.append(icon);
    }
    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      const capability = document.createElement('meta'); capability.name = 'apple-mobile-web-app-capable'; capability.content = 'yes'; document.head.append(capability);
    }
    if (!document.querySelector('link[rel="manifest"]')) {
      const manifest = document.createElement('link'); manifest.rel = 'manifest'; manifest.href = '/manifest.webmanifest'; document.head.append(manifest);
    }
  }

  function initSessionRenewal() {
    if (window.DRX_SESSION_RENEWAL_INSTALLED) return;
    window.DRX_SESSION_RENEWAL_INSTALLED = true;
    const originalFetch = window.fetch.bind(window);
    let renewal = null;
    let signingOut = false;
    function renew() {
      if (!renewal) {
        // An unreachable origin can recover while Wi-Fi stays connected. A
        // query-scoped auth read reaches the network even when the worker is
        // preserving the offline lease; no cached response can prove recovery.
        const probing = window.DRxDeviceReachable === false;
        renewal = originalFetch(probing ? '/api/auth?offline_probe=1' : '/api/auth?session_probe=1', { credentials:'same-origin', cache:'no-store',
          headers:{ Accept:'application/json' }, signal:AbortSignal.timeout(45000) })
          .then(async response => {
            const payload = await response.json().catch(() => ({}));
            if (probing) {
              window.DRxDeviceReachable = response.status < 500 && payload.offline !== true;
              window.dispatchEvent(new CustomEvent('drx:device-network', { detail:{ online:window.DRxDeviceReachable } }));
            }
            return response.ok && payload.authenticated === true;
          })
          .catch(() => false).finally(() => { renewal = null; });
      }
      return renewal;
    }
    window.fetch = async (...args) => {
      const target = new URL(typeof args[0] === 'string' ? args[0] : args[0]?.url || args[0]?.href || '', location.href);
      const method = String(args[1]?.method || args[0]?.method || 'GET').toUpperCase();
      if (method === 'DELETE' && target.origin === location.origin && target.pathname === '/api/auth' && !target.search) {
        signingOut = true;
        if (renewal) await renewal;
        try {
          const response = await originalFetch(...args);
          if (!response.ok) signingOut = false;
          return response;
        } catch (error) { signingOut = false; throw error; }
      }
      const response = await originalFetch(...args);
      // Only safe reads are replayed. A forbidden action never becomes a login
      // failure, and writes are never duplicated after an uncertain response.
      if (!signingOut && response.status === 401 && method === 'GET' && target.origin === location.origin
        && target.pathname.startsWith('/api/') && (target.pathname !== '/api/auth' || target.searchParams.has('scope')) && await renew()) {
        return originalFetch(...args);
      }
      return response;
    };
    function resume() {
      if (!signingOut && navigator.onLine && !document.hidden) void renew();
    }
    window.addEventListener('pageshow', resume);
    window.addEventListener('online', resume);
    document.addEventListener('visibilitychange', resume);
    window.setInterval(resume, 15 * 60 * 1000);
  }

  function init() {
    initSessionRenewal();
    initDeviceExperience();
    ensureCanonicalWorker();
    const nav = document.querySelector('.sidebar .nav-stack');
    if (!nav || nav.dataset.sharedTaxonomy === '1') return;
    nav.dataset.sharedTaxonomy = '1';
    const icdDetails = replaceIcdLink(nav);
    canonicalize(nav);
    initMobileSidebar(initSectionSearch(nav));
    initMobileAppNavigation(nav);
    restoreScroll(nav);
    initSidebarCollapse(nav);
    void syncPersonalCounts(nav).finally?.(() => window.DRxSidebarCollapse?.refreshLabels?.());
    const atcDetails = nav.querySelector('#atcNavGroup');
    if (currentPath() === '/klasifikimi.html' && atcDetails) atcDetails.open = true;
    loadWhenOpened(atcDetails, async () => {
      const loaded = await enhanceAtc(nav);
      bindCollapsedGroupExpansion();
      window.DRxSidebarCollapse?.refreshLabels?.();
      return loaded;
    });

    let scrollSaveTimer;
    nav.addEventListener('scroll', () => {
      clearTimeout(scrollSaveTimer);
      scrollSaveTimer = setTimeout(() => saveScroll(nav), 150);
    }, { passive:true });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) saveScroll(nav);
    });
    window.addEventListener('pagehide', () => { clearTimeout(scrollSaveTimer); saveScroll(nav); }, { passive:true });
    window.addEventListener('drx:phase9-personal-ready', event => adoptPersonalSnapshotCounts(nav, event.detail || {}));
    window.addEventListener('drx:phase9-personal-changed', () => void syncPersonalCounts(nav));
    window.addEventListener('hashchange', () => {
      syncAtc(nav);
      const cached = readIcdCache();
      if (cached && icdDetails) renderIcd(icdDetails, cached);
    });

    loadWhenOpened(icdDetails, () => loadIcd(icdDetails));
    window.DRxSidebarTaxonomy = Object.freeze({
      syncAtc:() => syncAtc(nav),
      enhanceAtc:() => enhanceAtc(nav),
      syncPersonalCounts:() => syncPersonalCounts(nav, { force:true }),
    });
    document.documentElement.dataset.drxSidebarStructure = 'taxonomy-v5';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();
