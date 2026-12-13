(() => {
  'use strict';

  const clean = value => String(value ?? '').trim();

  // Use the same population values as the registry's column filter. Never infer
  // a child's age group from a trade name, formulation or published dosage.
  const populations = [
    {key:'child', value:'Vetëm pediatrik', label:'Vetëm për fëmijë'},
    {key:'adult', value:'Vetëm të rritur', label:'Vetëm për të rritur'},
    {key:'both', value:'Të rritur + pediatrik', label:'Fëmijë dhe të rritur'},
  ];
  function population(row) {
    const value = window.DrxRegistryColumns?.populationLabel(row.approvedPopulation);
    return populations.find(age => age.value === value);
  }

  const get = id => document.getElementById(id);
  const names = window.DrxRegistrySubstances;
  const families = window.DRxAtcSubstanceFamilies;
  function applyFilters(params, age, substance) {
    const filters = {};
    if (age) filters.population = {mode:'include', values:[age.value]};
    if (substance) Object.assign(filters, substance.filters);
    if (age || substance) params.set('columnFilters', JSON.stringify(filters));
  }

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  // Use the same canonical values and full-group counts as the registry.
  // Never infer equivalence from a shared prefix, ATC code or similar spelling.
  async function substanceOptions(fetchJson, code, age, signal) {
    const query = new URLSearchParams({view:'registry-facets', column:'substance', atc:code, byAtc:'1'});
    applyFilters(query, age);
    const entries = [];
    let offset = 0, expected;
    do {
      query.set('offset', String(offset));
      const {payload} = await fetchJson('/api/drug-search?' + query, {signal}, 8500);
      signal.throwIfAborted();
      const {values, total, hasMore} = payload;
      expected ??= total;
      if (payload.column !== 'substance' || !payload.meta?.completeRegistry || payload.offset !== offset ||
          !Array.isArray(values) || !Number.isInteger(total) || total !== expected || offset + values.length > total ||
          hasMore !== (offset + values.length < total) || (hasMore && !values.length)) {
        throw new Error('Lista e substancave është e paplotë.');
      }
      for (const entry of values) {
        const {value, count, byAtc} = entry;
        if (typeof value !== 'string' || !Number.isInteger(count) || count < 1 || !byAtc ||
            Object.entries(byAtc).some(([atc,n]) => !atc.startsWith(code) || !Number.isInteger(n) || n < 1) ||
            Object.values(byAtc).reduce((sum,n) => sum + n, 0) !== count) {
          throw new Error('Vlerë e pavlefshme.');
        }
        entries.push(entry);
      }
      offset += values.length;
    } while (offset < expected);
    return families.group(entries);
  }

  function createSubstances(fetchJson, moveFocus, updateRegistryLink, onChange) {
    const strip = get('atcSubstances');
    const count = get('atcSubstanceCount');
    const quick = get('atcSubstanceQuick');
    const show = get('atcShowSubstances');
    const retry = get('atcSubstanceRetry');
    const panel = get('atcSubstancePicker');
    const search = get('atcSubstanceSearch');
    const summary = get('atcSubstanceSummary');
    const list = get('atcSubstanceList');
    let options = [], selected, code, age, controller;

    function isSelected(item) {
      return selected?.name === item.name && Boolean(selected.forms) === Boolean(item.forms)
        && selected.reviewCode === item.reviewCode;
    }

    function choose(item) {
      panel.close();
      selected = item && !isSelected(item) ? {...item, filters:families.selection(item)} : null;
      renderStrip();
      onChange();
      const focus = quick.querySelector('button') || (retry.hidden ? get('atcMedicinesTitle') : retry);
      focus.focus({preventScroll:true});
    }

    function choice(item, compact = false) {
      const button = node('button', undefined, 'atc-substance-choice');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(isSelected(item)));
      button.setAttribute('aria-controls', 'atcMedicineList');
      const total = `${item.count} ${item.count === 1 ? 'bar' : 'barna'}`;
      const text = node('span', item.name);
      if (item.reviewCode) text.append(node('em', item.reviewCode + ' · Verifiko përbërjen'));
      button.append(text, node('small', compact ? item.count : total));
      if (compact) button.setAttribute('aria-label', `${item.name}, ${total}`);
      button.addEventListener('click', () => choose(item));
      return button;
    }

    function renderStrip() {
      strip.hidden = !selected && !options.length && strip.dataset.state === 'ready';
      quick.replaceChildren();
      show.hidden = !options.length;
      if (selected) {
        const exact = options.some(item => item.forms?.some(isSelected));
        const suffix = selected.forms ? ' · të gjitha format' : selected.reviewCode ? ' · ' + selected.reviewCode
          : exact ? ' · vetëm kjo formë' : '';
        const clear = node('button', selected.name + suffix, 'atc-substance-selected');
        clear.type = 'button';
        clear.setAttribute('aria-label', 'Hiq filtrin e substancës ' + selected.name);
        clear.append(node('span', '×'));
        clear.addEventListener('click', () => choose(null));
        quick.append(clear);
      } else {
        const top = options.filter(item => !item.reviewCode).sort((a,b) => b.count - a.count).slice(0, 4);
        quick.append(...top.map(item => choice(item, true)));
      }
    }

    function row(item, index, needle) {
      const li = node('li');
      const line = node('div', undefined, 'atc-substance-line');
      const main = choice(item);
      li.append(line);
      line.append(main);
      if (!item.forms) return li;

      const forms = node('ul', undefined, 'atc-substance-forms');
      forms.id = 'atcForms-' + index;
      forms.hidden = true;
      forms.setAttribute('aria-label', 'Format e ' + item.name);
      const toggle = node('button', undefined, 'atc-forms-toggle');
      toggle.type = 'button';
      toggle.setAttribute('aria-controls', forms.id);
      const selectedForm = item.forms.some(isSelected);
      if (selectedForm) line.dataset.selectedForm = '';
      const match = form => window.DrxRegistryColumns.fold(form.name).includes(needle);
      const matched = needle && !match(item) ? item.forms.filter(match) : [];
      const caption = selectedForm ? 'Forma e zgjedhur' : matched.length
        ? `${matched.length} nga ${item.forms.length} forma` : `${item.forms.length} forma`;
      toggle.append(node('span', caption));
      function expand(open) {
        if (open && !forms.childElementCount) {
          const sorted = matched.length ? [...matched, ...item.forms.filter(form => !match(form))] : item.forms;
          for (const form of sorted) {
            const child = node('li');
            const button = choice(form);
            if (matched.includes(form)) button.dataset.matched = '';
            child.append(button);
            forms.append(child);
          }
        }
        forms.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', `${open ? 'Mbyll' : 'Hap'} ${item.forms.length} format për ${item.name}`);
      }
      expand(false);
      toggle.addEventListener('click', () => expand(forms.hidden));
      li.addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        if (event.key === 'ArrowRight') {
          expand(true);
          forms.querySelector('button').focus();
        } else {
          expand(false);
          main.focus();
        }
      });
      line.append(toggle);
      li.append(forms);
      return li;
    }

    function renderList() {
      const fold = window.DrxRegistryColumns.fold;
      const query = names.canonicalName(search.value);
      const needle = fold(query);
      const match = item => fold(item.name).includes(needle);
      const familyName = families.familyFor(query)?.name;
      const matches = options.filter(item => match(item) || item.forms?.some(match)
        || (familyName?.includes(' + ') && item.family?.name === familyName));
      const correction = needle !== fold(search.value) ? `${query} · ` : '';
      summary.textContent = matches.length
        ? `${correction}${matches.length} ${matches.length === 1 ? 'substancë' : 'substanca'}${age?.label ? ' · ' + age.label : ''}`
        : 'Nuk u gjet asnjë substancë.';
      list.replaceChildren(...matches.map((item, index) => row(item, index, needle)));
      list.scrollTop = 0;
    }

    async function load(nextCode, nextAge) {
      controller?.abort();
      controller = new AbortController();
      const {signal} = controller;
      panel.close();
      if (code !== nextCode) selected = null;
      else if (selected?.forms && age !== nextAge) {
        selected.filters = families.selection(selected, true);
      }
      code = nextCode;
      age = nextAge;
      options = [];
      strip.dataset.state = 'loading';
      count.textContent = '…';
      retry.hidden = true;
      renderStrip();
      try {
        const result = await substanceOptions(fetchJson, code, age, signal);
        if (signal.aborted) return;
        options = result;
        // Once fresh facets arrive, forward only variants available at this age.
        if (selected?.forms) {
          const current = options.find(item => item.family?.name === selected.family.name);
          if (current) {
            const previous = selected.filters.substance.values;
            selected.filters = families.selection(current);
            // A different age can introduce a previously unseen ingredient order.
            if (selected.filters.substance.values.some(value => !previous.includes(value))) onChange();
            else updateRegistryLink(code);
          }
        }
        strip.dataset.state = 'ready';
        count.textContent = String(options.length);
        renderStrip();
      } catch {
        if (signal.aborted) return;
        strip.dataset.state = 'error';
        count.textContent = 'Gabim';
        retry.hidden = false;
      }
    }

    retry.addEventListener('click', () => void load(code, age));
    show.addEventListener('click', () => {
      get('atcSubstanceCode').textContent = code;
      search.value = '';
      renderList();
      panel.showModal();
      if (matchMedia('(pointer: fine)').matches) search.focus();
      list.querySelector('[aria-pressed="true"], [data-selected-form]')?.scrollIntoView({block:'nearest'});
    });
    get('atcCloseSubstances').addEventListener('click', () => panel.close());
    panel.addEventListener('click', event => {
      if (event.target === panel) panel.close();
    });
    search.addEventListener('input', renderList);
    search.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing || list.childElementCount !== 1) return;
      event.preventDefault();
      const disclosure = list.querySelector('.atc-forms-toggle');
      if (disclosure) disclosure.focus();
      else list.querySelector('button').click();
    });
    panel.addEventListener('keydown', event => {
      if (event.target === search && ['Home','End'].includes(event.key)) return;
      if (['ArrowDown','ArrowUp','Home','End'].includes(event.key) && moveFocus(list, 'button', event.key)) event.preventDefault();
    });
    return {load, get selected() { return selected; }};
  }

  // These illustrations show broad form categories, never product identity.
  const formSymbols = [
    [/tablet|tableta|tabletë/i, 'tablet'],
    [/capsule|kapsul/i, 'capsule'],
    [/injection|infusion|ampoul|injeksion|infuzion/i, 'vial'],
    [/drops|pika|pikë/i, 'drops'],
    [/syrup|sirup|shurup|oral solution|oral suspension/i, 'syrup'],
    [/cream|krem|ointment|pomadë|gel|xhel/i, 'tube'],
  ];

  function formArt(form) {
    return formSymbols.find(([match]) => match.test(form))?.[1] || 'box';
  }

  function illustration(key) {
    const image = node('i', undefined, 'atc-art');
    image.setAttribute('aria-hidden', 'true');
    image.dataset.art = key;
    return image;
  }

  function formSymbol(form) {
    const symbol = node('span', undefined, 'atc-form-symbol');
    symbol.append(illustration(formArt(form)));
    return symbol;
  }

  function definitionList(fields) {
    const list = node('dl', undefined, 'atc-drug-fields');
    for (const [label, value] of fields) {
      if (clean(label) && clean(value)) list.append(node('dt', label), node('dd', clean(value)));
    }
    return list;
  }

  function fieldSection(title, fields) {
    const list = definitionList(fields);
    if (!list.childElementCount) return null;
    const section = node('section', undefined, 'atc-drug-section');
    section.append(node('h3', title), list);
    return section;
  }

  function sourceSection(detail) {
    const sourceFields = Array.isArray(detail.sourceFields) ? detail.sourceFields : [];
    const list = definitionList(sourceFields.map(item => [item?.label, item?.value]));
    if (!list.childElementCount) return null;
    const section = node('details', undefined, 'atc-drug-section');
    section.append(node('summary', 'Fushat burimore të regjistrit'), list);
    return section;
  }

  function money(value) {
    return clean(value) && Number.isFinite(Number(value))
      ? new Intl.NumberFormat('sq-XK', {style:'currency',currency:'EUR'}).format(Number(value))
      : '';
  }

  function sourceLinks(values) {
    const list = node('ul', undefined, 'atc-drug-sources');
    for (const value of new Set(values.map(clean).filter(value => /^https:\/\//i.test(value)))) {
      const link = node('a', value);
      link.href = value;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const entry = node('li');
      entry.append(link);
      list.append(entry);
    }
    if (!list.childElementCount) return null;
    const section = node('section', undefined, 'atc-drug-section');
    section.dataset.drugSources = '';
    section.append(node('h3', 'Burimet'), list);
    return section;
  }

  function dosageSections(card, preferPediatric) {
    const sections = [];
    for (const [key, label] of [['adult','Dozologjia për të rritur'], ['pediatric','Dozologjia pediatrike']]) {
      const extra = Array.isArray(card[key + 'Regimens']) ? card[key + 'Regimens'] : [];
      const section = node('section', undefined, 'atc-drug-section');
      const seen = new Set();
      section.dataset.drugDosage = key;
      section.append(node('h3', label));
      for (const regimen of [card[key], ...extra]) {
        if (!regimen || !clean(regimen.dose)) continue;
        const fields = [
          ['Indikacioni',regimen.indication], ['Doza',regimen.dose], ['Rruga',regimen.route],
          ['Frekuenca',regimen.frequency], ['Kohëzgjatja',regimen.duration],
          ['Maksimumi',regimen.maximum], ['Paralajmërimet',regimen.warnings],
          ['Verifikimi',regimen.verification],
        ];
        const signature = JSON.stringify(fields);
        if (seen.has(signature)) continue;
        seen.add(signature);
        section.append(definitionList(fields));
      }
      if (!seen.size) section.append(node('p','Nuk ka dozë të publikuar në kartelë.'));
      sections.push(section);
    }
    return preferPediatric ? sections.reverse() : sections;
  }

  function registrySections(detail) {
    const canonical = names.canonicalName(detail.activeSubstance);
    const original = detail.sourceActiveSubstance || detail.activeSubstance;
    return [
      fieldSection('Të dhënat e barit', [
        ['Substanca aktive', canonical],
        ['Përbërja', families?.needsReview(canonical, detail.atc) ? 'Verifiko përbërjen në burim.' : ''],
        ['Emri në burim', names.fold(original) !== names.fold(canonical) ? original : ''],
        ['Fortësia', detail.strength],
        ['Forma', detail.form], ['Paketimi', detail.packaging],
        ['Klasa', detail.drugClass], ['Përdorimi', detail.use],
        ['Shënimi në recetë', detail.prescriptionNotation],
      ]),
      fieldSection('Regjistrimi dhe çmimi', [
        ['Nr. i regjistrit', detail.registryNumber], ['PDID', detail.pdid],
        ['Prodhuesi', detail.manufacturer], ['Mbajtësi i autorizimit', detail.marketingAuthorizationHolder],
        ['Certifikata', detail.maCertificate], ['Vlefshmëria', detail.validity],
        ['Statusi i produktit', detail.productStatus], ['Statusi i përditësimit', detail.updateStatus],
        ['Çmimi me pakicë', money(detail.retailPrice)], ['Çmimi me shumicë', money(detail.wholesalePrice)],
      ]),
    ].filter(Boolean);
  }

  function clinicalSections(detail, card, preferPediatric) {
    const sources = sourceLinks([
      ...(Array.isArray(card?.sources) ? card.sources : []),
      ...(Array.isArray(detail.sourceFields) ? detail.sourceFields.map(field => field?.value) : []),
    ]);
    if (!card) return [node('p', 'Dozologjia dhe profili klinik nuk u ngarkuan.', 'atc-drug-feedback'), sources].filter(Boolean);
    const profile = card.profile || {};
    const profileSection = fieldSection('Profili klinik', [
      ['Përmbledhja', profile.summary], ['Indikacionet', profile.indications],
      ['Kundërindikacionet', profile.contraindications], ['Paralajmërimet', profile.warnings],
      ['Interaksionet', profile.interactions], ['Shtatzënia dhe gjidhënia', profile.pregnancyLactation],
      ['Rregullimi renal', profile.renalAdjustment], ['Rregullimi hepatik', profile.hepaticAdjustment],
      ['Monitorimi', profile.monitoring], ['Administrimi', profile.administrationNotes],
      ['Verifikimi', profile.verificationStatus], ['Rishikuar më', profile.reviewedAt],
    ]);
    return [...dosageSections(card, preferPediatric), profileSection, sources].filter(Boolean);
  }

  function create(fetchJson, moveFocus, updateRegistryLink) {
    const medicines = get('atcMedicines');
    const title = get('atcMedicinesTitle');
    const count = get('atcMedicinesCount');
    const status = get('atcMedicinesStatus');
    const list = get('atcMedicineList');
    const retry = get('atcMedicineRetry');
    const resetAge = get('atcAgeReset');
    const pageSize = get('atcPageSize');
    const layouts = get('atcLayout').querySelectorAll('[data-layout-choice]');
    const pagination = get('atcMedicinePagination');
    const previous = get('atcMedicinePrevious');
    const next = get('atcMedicineNext');
    const pageLabel = get('atcMedicinePage');
    const drawer = get('atcDrugDrawer');
    const drawerTitle = get('atcDrugTitle');
    const drawerPopulation = get('atcDrugPopulation');
    const drawerCode = get('atcDrugCode');
    const drawerArt = get('atcDrugArt');
    const body = get('atcDrugBody');
    const sectionNav = get('atcDrugSections');
    let code = '', page = 1, started = false, selectedAge;
    let listController, detailController, returnFocus;
    let pageRows = [];

    const substances = createSubstances(fetchJson, moveFocus, updateRegistryLink, () => {
      updateRegistryLink(code);
      void loadPage(1);
    });

    function loadGroup() {
      void substances.load(code, selectedAge);
      void loadPage(1);
    }

    function reveal() {
      title.focus({ preventScroll:true });
      // Keep the selected ATC level above the products when changing branches.
      const header = get('categoryHero');
      if (header.getBoundingClientRect().top < 58) header.scrollIntoView({ block:'start' });
      else title.scrollIntoView({ block:'nearest' });
    }

    function setLayout(layout) {
      if (medicines.dataset.layout === layout) return;
      medicines.dataset.layout = layout;
      renderPageRows();
      for (const option of layouts) {
        option.setAttribute('aria-pressed', String(option.dataset.layoutChoice === layout));
      }
    }

    // A layout switch uses the already filtered page, without another request.
    function renderPageRows() {
      if (!pageRows.length) return;
      const table = medicines.dataset.layout === 'table';
      const view = table ? get('atcTableTemplate').content.firstElementChild.cloneNode(true) : node('ul');
      if (!table) view.setAttribute('aria-labelledby', 'atcMedicinesTitle');
      const body = table ? view.tBodies[0] : view;
      for (const row of pageRows) body.append(renderRow(row, table));
      list.replaceChildren(view);
    }

    function renderRow(row, table) {
      const item = node(table ? 'tr' : 'li', undefined, 'atc-medicine-row');
      const button = node('button', undefined, 'atc-medicine-button');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      const strength = clean(row.strength);
      const substance = names.canonicalName(row.activeSubstance);
      const form = clean(row.form);
      const name = node('strong', row.tradeName);
      const icon = formSymbol(form);
      const age = population(row);
      if (age) item.dataset.population = age.key;
      const ageLabel = node('span', age?.label || '—', age ? 'atc-age' : 'atc-unknown');
      const code = node('span', clean(row.atc), 'atc-medicine-code');
      const arrow = node('span', undefined, 'atc-medicine-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      const review = families?.needsReview(row.activeSubstance, row.atc);
      const note = () => node('em', 'Verifiko përbërjen në burim.', 'atc-review-note');

      if (table) {
        const product = node('td', undefined, 'atc-product-name');
        button.append(icon, name);
        button.setAttribute('aria-label', [row.tradeName, strength, form].filter(Boolean).join(', '));
        product.append(button);
        const ingredient = node('td', substance || '—', 'atc-ingredient');
        if (review) ingredient.append(note());
        const populationCell = node('td', undefined, 'atc-population');
        populationCell.append(ageLabel);
        const atc = node('td', undefined, 'atc-code-cell');
        const meta = node('span', undefined, 'atc-medicine-meta');
        meta.append(code, arrow);
        atc.append(meta);
        item.append(product, node('td', strength || '—', 'atc-strength'), ingredient,
          node('td', form || '—', 'atc-form-name'), populationCell, atc);
      } else {
        const identity = node('span', undefined, 'atc-product-name');
        identity.append(name);
        if (strength) identity.append(node('span', strength, 'atc-strength'));
        const description = node('small', [substance,form].filter(Boolean).join(' · '), 'atc-description');
        if (review) description.append(note());
        const meta = node('span', undefined, 'atc-medicine-meta');
        if (age) meta.append(ageLabel);
        meta.append(code,arrow);
        button.append(icon, identity, description, meta);
        item.append(button);
      }
      // The button provides native keyboard activation for the whole row.
      item.addEventListener('click', () => void openDetail(row, button));
      return item;
    }

    async function loadPage(targetPage = page) {
      listController?.abort();
      const controller = new AbortController();
      listController = controller;
      const selectedCode = code;
      const age = selectedAge;
      const substance = substances.selected;
      page = targetPage;
      pageRows = [];
      count.hidden = true;
      title.setAttribute('aria-label', `Barnat · ${selectedCode}`);
      list.replaceChildren();
      list.setAttribute('aria-busy', 'true');
      medicines.dataset.state = 'loading';
      status.classList.add('sr-only');
      status.textContent = 'Duke ngarkuar barnat…';
      retry.hidden = true;
      resetAge.hidden = true;
      pagination.hidden = true;
      const query = new URLSearchParams({
        view:'registry-page', atc:selectedCode, page:String(page), pageSize:pageSize.value, includeTotal:'true', sort:'name',
      });
      applyFilters(query, age, substance);
      try {
        const { payload } = await fetchJson('/api/drug-search?' + query, {signal:controller.signal}, 8500);
        if (controller.signal.aborted) return;
        if (!Array.isArray(payload.rows)) throw new Error('Përgjigjja nuk përmban listën e barnave.');
        const rows = payload.rows.filter(row => clean(row?.id) && clean(row.tradeName) && clean(row.atc).toUpperCase().startsWith(selectedCode));
        if (age && rows.some(row => population(row) !== age)) {
          throw new Error('Rezultatet nuk përputhen me grupmoshën.');
        }
        if (substance && rows.some(row => Object.entries(substance.filters)
            .some(([id,filter]) => !window.DrxRegistryColumns.matches(row, id, filter)))) {
          throw new Error('Rezultatet nuk përputhen me substancën.');
        }
        const meta = payload.pagination || {};
        pageRows = rows;
        renderPageRows();
        medicines.dataset.state = rows.length ? 'ready' : 'empty';
        count.hidden = !Number.isFinite(meta.total);
        count.textContent = count.hidden ? '' : meta.total.toLocaleString('sq-XK');
        status.classList.toggle('sr-only', rows.length > 0);
        if (rows.length) {
          status.textContent = `${count.textContent} ${meta.total === 1 ? 'bar' : 'barna'}${substance ? ' · ' + substance.name : ''}${age ? ' · ' + age.label : ''} · ${selectedCode}`;
        } else {
          resetAge.hidden = !age;
          resetAge.textContent = substance ? 'Shfaq të gjitha grupmoshat' : 'Shfaq të gjitha barnat';
          const context = substance ? ` me substancën “${substance.name}”` : '';
          status.textContent = age
            ? `Nuk ka barna${context} me shënimin “${age.label}” për kodin ${selectedCode}.`
            : `Nuk ka barna${context} të publikuara për këtë kod ATC.`;
        }
        previous.disabled = page <= 1;
        next.disabled = !meta.hasNext;
        pageLabel.textContent = Number.isFinite(meta.totalPages) ? `Faqja ${page} / ${meta.totalPages}` : `Faqja ${page}`;
        pagination.hidden = previous.disabled && next.disabled;
      } catch {
        if (controller.signal.aborted) return;
        medicines.dataset.state = 'error';
        status.classList.remove('sr-only');
        status.textContent = age ? `Lista “${age.label}” nuk u ngarkua.` : 'Barnat nuk u ngarkuan.';
        retry.hidden = false;
      } finally {
        if (!controller.signal.aborted) list.removeAttribute('aria-busy');
      }
    }

    // Only the detail body scrolls. Track the last section crossing its top.
    // At the scroll limit several shortcuts can share the same destination.
    let shortcuts = [];
    let pinned = null;
    function updateSectionNav() {
      if (!shortcuts.length) return;
      const top = body.scrollTop;
      if (pinned && Math.abs(pinned.top - top) > 1) pinned = null;
      const current = pinned?.link ?? (top > 0 && top + body.clientHeight >= body.scrollHeight - 1
        ? shortcuts.at(-1)
        : shortcuts.findLast(({target}) => target.offsetTop <= top + 20) || shortcuts[0]);
      for (const link of shortcuts) {
        if (current === link) link.button.setAttribute('aria-current','location');
        else link.button.removeAttribute('aria-current');
      }
    }
    body.addEventListener('scroll', updateSectionNav, {passive:true});

    function refreshSectionNav() {
      const dosage = body.querySelector('[data-drug-dosage]');
      const pediatric = dosage?.dataset.drugDosage === 'pediatric';
      const targets = [
        ['Të dhënat', body.querySelector('[data-registry]'), 'clipboard'],
        ...(drawer.dataset.population === 'both' ? [
          ['Të rritur', body.querySelector('[data-drug-dosage="adult"]'), 'adult'],
          ['Fëmijë', body.querySelector('[data-drug-dosage="pediatric"]'), 'child'],
        ] : [[pediatric ? 'Për fëmijë' : 'Dozologjia', dosage, 'measure']]),
        ['Burimet', body.querySelector('[data-drug-sources], details.atc-drug-section'), 'book'],
      ];
      for (const [label, target, art] of targets) {
        if (!target) continue;
        const button = node('button');
        button.append(illustration(art), label);
        button.type = 'button';
        target.id = 'atcDrugSection' + shortcuts.length;
        button.setAttribute('aria-controls', target.id);
        if (pediatric && target === dosage) button.dataset.pediatric = '';
        const link = {button, target};
        shortcuts.push(link);
        button.addEventListener('click', () => {
          const heading = target.querySelector('h3, summary');
          if (target.matches('details')) target.open = true;
          if (heading) {
            heading.tabIndex = -1;
            heading.focus({preventScroll:true});
          }
          body.scrollTop = Math.max(0, target.offsetTop - 12);
          pinned = {link, top:body.scrollTop};
          updateSectionNav();
        });
        sectionNav.append(button);
      }
      sectionNav.hidden = shortcuts.length < 2;
      if (!sectionNav.hidden) body.querySelector('[data-registry] h3')?.classList.add('sr-only');
      updateSectionNav();
    }

    function setHeading(detail, age) {
      drawerCode.hidden = !clean(detail.atc);
      drawerCode.textContent = drawerCode.hidden ? '' : 'ATC ' + clean(detail.atc);
      drawerPopulation.textContent = age?.label || clean(detail.approvedPopulation);
      drawerPopulation.hidden = !drawerPopulation.textContent;
      drawerArt.dataset.art = formArt(clean(detail.form));
      if (age) drawer.dataset.population = age.key;
      else delete drawer.dataset.population;
    }

    async function openDetail(row, trigger) {
      detailController?.abort();
      const controller = new AbortController();
      detailController = controller;
      if (!drawer.open) {
        returnFocus = trigger;
        drawer.showModal();
      }
      drawerTitle.textContent = row.tradeName;
      drawerTitle.closest('header').scrollTop = 0;
      setHeading(row, population(row));
      shortcuts = [];
      pinned = null;
      body.scrollTop = 0;
      const feedback = node('p', 'Duke ngarkuar kartelën…', 'atc-drug-feedback');
      feedback.setAttribute('role', 'status');
      sectionNav.hidden = true;
      sectionNav.replaceChildren();
      body.replaceChildren(feedback);
      const query = encodeURIComponent(row.id);
      const options = {signal:controller.signal};
      const cardRequest = fetchJson('/api/dosage?view=card&id=' + query, options, 8500).catch(() => null);
      try {
        const { payload } = await fetchJson('/api/drug-search?view=registry-detail&id=' + query, options, 8500);
        if (controller.signal.aborted) return;
        const detail = payload.row;
        if (!detail || clean(detail.id) !== clean(row.id)) throw new Error('Identiteti i barit nuk përputhet.');
        drawerTitle.textContent = clean(detail.tradeName) || row.tradeName;
        const age = population(detail);
        setHeading(detail, age);
        const registry = registrySections(detail);
        if (registry.length) registry[0].dataset.registry = '';
        body.replaceChildren(...registry, feedback);
        feedback.textContent = 'Duke ngarkuar dozologjinë…';
        const result = await cardRequest;
        if (controller.signal.aborted) return;
        const card = clean(result?.payload?.drugId) === clean(row.id) ? result.payload : null;
        feedback.replaceWith(...clinicalSections(detail, card, age?.key === 'child'));
        const source = sourceSection(detail);
        if (source) body.append(source);
        refreshSectionNav();
      } catch {
        if (controller.signal.aborted) return;
        feedback.textContent = 'Kartela nuk u ngarkua.';
        const retryButton = node('button', 'Provo përsëri', 'button button-secondary');
        retryButton.type = 'button';
        retryButton.addEventListener('click', () => void openDetail(row));
        body.append(retryButton);
      }
    }

    retry.addEventListener('click', () => void loadPage());
    for (const option of layouts) {
      option.addEventListener('click', () => setLayout(option.dataset.layoutChoice));
    }
    pageSize.addEventListener('change', () => {
      if (started && code) void loadPage(1);
    });
    previous.addEventListener('click', () => { reveal(); void loadPage(page - 1); });
    next.addEventListener('click', () => { reveal(); void loadPage(page + 1); });
    drawer.addEventListener('click', event => { if (event.target === drawer) drawer.close(); });
    drawer.addEventListener('close', () => {
      if (drawer.open) return;
      detailController?.abort();
      if (returnFocus?.isConnected) returnFocus.focus();
      else title.focus();
      returnFocus = null;
    });

    return {
      reveal,
      applyFilters(params, age) { applyFilters(params, age, substances.selected); },
      ageForKey(key) {
        return populations.find(age => age.key === key);
      },
      select(selectedCode, age) {
        if (code === selectedCode && selectedAge === age) return;
        code = selectedCode;
        selectedAge = age;
        if (started) loadGroup();
        updateRegistryLink(code);
      },
      start() {
        started = true;
        if (code) loadGroup();
      },
    };
  }

  window.DRxAtcDrugs = Object.freeze({ create });
})();
