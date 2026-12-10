/* All-pieces catalogue: one filterable grid built from the shared product registry.
   Filters live in the URL (?type=Ring&collection=romance&q=oval&max=2000) so views can be shared. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const registry = window.VDProducts;
  const cards = window.VDProductCards;
  const host = document.getElementById('catalogueHost');
  if (!registry || !cards || !host) return;

  const PAGE = 24;
  const zh = () => document.documentElement.lang.toLowerCase().startsWith('zh');
  const t = (en, cn) => (zh() ? cn : en);
  const normalize = value => String(value).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const typeOf = cards.typeOf;
  const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text !== undefined) node.textContent = text; return node; };
  const silverCollections = new Set(['silverCollection', 'keepsakeCollection', 'petLoverCollection', 'christmasCollection']);
  const typeOrder = ['Ring', 'Earring', 'Pendant', 'TennisNecklace', 'Bracelet', 'Anklet', 'Brooch', 'Tiara', 'Chain'];

  const params = new URLSearchParams(location.search);
  const state = { q: params.get('q') || '', type: ({Necklace:'Pendant','Earring Stud':'Earring'})[params.get('type')] || params.get('type') || '', collection: ({tennis:'tennisCollection',men:'mensCollection'})[params.get('collection')] || params.get('collection') || '', max: params.get('max') || '', sort: 'default', shown: PAGE };

  const inventory = registry.products.filter(product => registry.activeProduct(product));
  const types = typeOrder.filter(type => inventory.some(product => typeOf(product) === type));

  const collectionOptions = () => [
    ['', t('All collections', '所有系列')],
    ...registry.navigationGroups.filter(group=>!['tennis','men'].includes(group.id)).map(group => [group.id, t(group.en, group.zh)]),
    ...Object.entries(registry.collections).filter(([key]) => !silverCollections.has(key) || key === 'silverCollection').map(([key, info]) => [key, t(info[0], info[2] || info[0])]),
  ];

  function matches(product) {
    const silver = registry.silverFamily(product);
    const wantsSilver = silverCollections.has(state.collection);
    if (silver && !wantsSilver && (state.collection || !state.type)) return false;
    if (state.collection) {
      const group = registry.navigationGroups.some(item => item.id === state.collection);
      const inCollection = group ? registry.shoppingGroups(product).includes(state.collection)
        : state.collection === 'silverCollection' ? silver : product.collection === state.collection;
      if (!inCollection) return false;
    }
    if (state.type && typeOf(product) !== state.type) return false;
    if (state.max) {
      const price = cards.price(product);
      if (price === null || !Number.isFinite(price) || price > Number(state.max)) return false;
    }
    if (state.q) {
      const haystack = normalize([product.name, cards.name(product), cards.categoryName(product.category), (registry.collections[product.collection] || [])[0] || ''].join(' '));
      if (!normalize(state.q).trim().split(/\s+/).every(word => haystack.includes(word))) return false;
    }
    return true;
  }

  // ----- structure -----
  host.replaceChildren();
  const chips = el('div', 'chip-row catalogue-types');
  chips.setAttribute('role', 'group');
  const toolbar = el('section', 'showcase-toolbar catalogue-toolbar');
  toolbar.setAttribute('aria-label', 'Find and filter pieces');
  const field = (labelText, control) => { const wrap = el('div', 'showcase-filter'); const label = el('label', '', labelText); label.htmlFor = control.id; wrap.append(label, control); toolbar.append(wrap); return label; };
  const search = el('input'); search.type = 'search'; search.id = 'catalogueQuery'; search.autocomplete = 'off';
  const collection = el('select'); collection.id = 'catalogueCollection';
  const price = el('select'); price.id = 'cataloguePrice';
  const sort = el('select'); sort.id = 'catalogueSort';
  const labels = [field('', search), field('', collection), field('', price), field('', sort)];
  const status = el('p', 'showcase-count'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  toolbar.append(status);
  const results = el('div', 'showcase-grid');
  const more = el('div', 'catalogue-more');
  const moreButton = el('button', 'btn btn--ghost'); moreButton.type = 'button'; more.append(moreButton);
  const empty = el('div', 'showcase-empty'); empty.hidden = true;
  const emptyText = el('p'); const reset = el('button'); reset.type = 'button'; empty.append(emptyText, reset);
  host.append(chips, toolbar, results, more, empty);

  function fillOptions(select, options, value) {
    select.replaceChildren();
    options.forEach(([val, name]) => { const option = el('option', '', name); option.value = val; select.append(option); });
    select.value = options.some(([val]) => val === value) ? value : options[0][0];
  }

  function labelsAndOptions() {
    labels[0].textContent = t('Find a piece', '尋找作品'); search.placeholder = t('Search by name, type or collection', '按名稱、類別或系列搜尋');
    labels[1].textContent = t('Collection', '系列'); labels[2].textContent = t('Price', '價格'); labels[3].textContent = t('Sort', '排序');
    fillOptions(collection, collectionOptions(), state.collection);
    fillOptions(price, [['', t('Any price', '不限價格')], ['500', t('Up to £500', '£500 以下')], ['1000', t('Up to £1,000', '£1,000 以下')], ['2000', t('Up to £2,000', '£2,000 以下')], ['5000', t('Up to £5,000', '£5,000 以下')]], state.max);
    fillOptions(sort, [['default', t('Featured', '精選')], ['asc', t('Price: low to high', '價格：由低至高')], ['desc', t('Price: high to low', '價格：由高至低')]], state.sort);
    chips.replaceChildren();
    chips.setAttribute('aria-label', t('Jewellery type', '珠寶類別'));
    [['', t('All', '全部')], ...types.map(type => [type, cards.categoryName(type)])].forEach(([value, name]) => {
      const chip = el('button', 'chip', name); chip.type = 'button'; chip.dataset.type = value; chip.setAttribute('aria-pressed', String(state.type === value)); chips.append(chip);
    });
    moreButton.textContent = t('Show more pieces', '顯示更多作品');
    reset.textContent = t('Clear filters', '清除篩選');
    emptyText.textContent = t('No matching pieces. Try another name or clear the filters.', '沒有符合條件的作品。請嘗試其他名稱或清除篩選。');
  }

  function syncUrl() {
    const next = new URL(location.href);
    ['q', 'type', 'collection', 'max'].forEach(key => { if (state[key]) next.searchParams.set(key, state[key]); else next.searchParams.delete(key); });
    next.searchParams.delete('search');
    if (next.href !== location.href) history.replaceState(history.state, '', next);
  }

  function render() {
    const found = inventory.filter(matches);
    const collectionTitle=collectionOptions().find(([key])=>key===state.collection)?.[1];
    document.querySelector('main h1').textContent=[state.type&&cards.categoryName(state.type),state.collection&&collectionTitle].filter(Boolean).join(' · ')||t('Our Collections','我們的系列');
    if (state.sort !== 'default') {
      found.sort((a, b) => {
        const pa = cards.price(a), pb = cards.price(b);
        if (pa === null) return pb === null ? 0 : 1;
        if (pb === null) return -1;
        return state.sort === 'asc' ? pa - pb : pb - pa;
      });
    }
    results.replaceChildren(...found.slice(0, state.shown).map((product,index) => cards.create(product,index<4)));
    status.textContent = t(`${found.length} ${found.length === 1 ? 'piece' : 'pieces'}`, `${found.length} 件作品`);
    more.hidden = found.length <= state.shown;
    empty.hidden = found.length !== 0;
    chips.querySelectorAll('.chip').forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.type === state.type)));
    syncUrl();
  }

  search.value = state.q;
  chips.addEventListener('click', event => { const chip = event.target.closest('.chip'); if (!chip) return; state.type = chip.dataset.type; state.shown = PAGE; render(); });
  search.addEventListener('input', () => { state.q = search.value; state.shown = PAGE; render(); });
  collection.addEventListener('change', () => { state.collection = collection.value; state.shown = PAGE; render(); });
  price.addEventListener('change', () => { state.max = price.value; state.shown = PAGE; render(); });
  sort.addEventListener('change', () => { state.sort = sort.value; state.shown = PAGE; render(); });
  moreButton.addEventListener('click', () => { state.shown += PAGE; render(); });
  reset.addEventListener('click', () => { Object.assign(state, { q: '', type: '', collection: '', max: '', sort: 'default', shown: PAGE }); search.value = ''; labelsAndOptions(); render(); search.focus(); });
  new MutationObserver(() => { labelsAndOptions(); render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  labelsAndOptions();
  render();
});
