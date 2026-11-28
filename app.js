// Renders the deal finder and wires up search, filters and sorting.
// The whole page works from the static files in app/ — no network calls.

import { DEALS, CATEGORIES, STORES, CHECKED_DATE } from './deals.js';
import { discountPct, saving, verdictOf, money, moneyWhole } from './verdict.js';

const grid = document.getElementById('deal-grid');
const countLine = document.getElementById('result-count');
const searchBox = document.getElementById('search');
const storeSelect = document.getElementById('store-filter');
const discountSelect = document.getElementById('discount-filter');
const sortSelect = document.getElementById('sort');
const newLowOnly = document.getElementById('new-low-only');
const chips = document.getElementById('category-chips');

let activeCategory = 'All';

function buildChips() {
  const all = ['All', ...CATEGORIES];
  chips.innerHTML = '';
  for (const name of all) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip' + (name === activeCategory ? ' chip-active' : '');
    button.textContent = name;
    button.setAttribute('aria-pressed', name === activeCategory ? 'true' : 'false');
    button.addEventListener('click', () => {
      activeCategory = name;
      buildChips();
      render();
    });
    chips.appendChild(button);
  }
}

function buildStoreOptions() {
  for (const store of STORES) {
    const option = document.createElement('option');
    option.value = store;
    option.textContent = store;
    storeSelect.appendChild(option);
  }
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const verdict = verdictOf(deal);
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.verdict = deal.verdict;

  const top = document.createElement('div');
  top.className = 'card-top';
  const storeBadge = document.createElement('span');
  storeBadge.className = 'store-badge';
  storeBadge.textContent = deal.store;
  const category = document.createElement('span');
  category.className = 'category';
  category.textContent = deal.category;
  top.append(storeBadge, category);

  const title = document.createElement('h2');
  title.className = 'product';
  title.textContent = deal.product;

  const prices = document.createElement('div');
  prices.className = 'prices';
  const sale = document.createElement('span');
  sale.className = 'sale-price';
  sale.textContent = money(deal.sale);
  const usual = document.createElement('span');
  usual.className = 'usual-price';
  usual.textContent = money(deal.usual);
  const pctBadge = document.createElement('span');
  pctBadge.className = 'pct-badge';
  pctBadge.textContent = '−' + pct + '%';
  prices.append(sale, usual, pctBadge);

  const saveLine = document.createElement('p');
  saveLine.className = 'save-line';
  saveLine.textContent = 'You save ' + money(saving(deal)) + ' · ends ' + deal.ends;

  const verdictBox = document.createElement('div');
  verdictBox.className = 'verdict verdict-' + deal.verdict;
  const verdictLabel = document.createElement('strong');
  verdictLabel.textContent = verdict.label + ' — ' + verdict.short;
  const verdictNote = document.createElement('span');
  verdictNote.textContent = deal.note;
  verdictBox.append(verdictLabel, verdictNote);

  const meta = document.createElement('p');
  meta.className = 'meta';
  meta.textContent = 'Price checked ' + CHECKED_DATE + ' · Source: ' + deal.source;

  const link = document.createElement('a');
  link.className = 'store-link';
  link.href = deal.url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'View at ' + deal.store + ' →';

  card.append(top, title, prices, saveLine, verdictBox, meta, link);
  return card;
}

function filteredDeals() {
  const query = searchBox.value.trim().toLowerCase();
  const store = storeSelect.value;
  const minDiscount = Number(discountSelect.value);
  const onlyNewLow = newLowOnly.checked;

  let list = DEALS.filter((deal) => {
    if (activeCategory !== 'All' && deal.category !== activeCategory) return false;
    if (store !== 'All' && deal.store !== store) return false;
    if (discountPct(deal) < minDiscount) return false;
    if (onlyNewLow && deal.verdict !== 'new-low') return false;
    if (query) {
      const haystack = (deal.product + ' ' + deal.store + ' ' + deal.category).toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sort = sortSelect.value;
  const by = {
    best: (a, b) => verdictOf(a).rank - verdictOf(b).rank || discountPct(b) - discountPct(a),
    discount: (a, b) => discountPct(b) - discountPct(a),
    saving: (a, b) => saving(b) - saving(a),
    low: (a, b) => a.sale - b.sale,
    high: (a, b) => b.sale - a.sale,
  };
  list = [...list].sort(by[sort] ?? by.best);
  return list;
}

function render() {
  const list = filteredDeals();
  grid.innerHTML = '';
  if (list.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No deals match those filters. Try clearing the search or lowering the minimum discount.';
    grid.appendChild(empty);
  } else {
    for (const deal of list) grid.appendChild(dealCard(deal));
  }
  countLine.textContent =
    list.length + ' of ' + DEALS.length + ' deals' +
    (activeCategory !== 'All' ? ' · ' + activeCategory : '') +
    (storeSelect.value !== 'All' ? ' · ' + storeSelect.value : '');
}

function renderStats() {
  const newLows = DEALS.filter((d) => d.verdict === 'new-low').length;
  const maxPct = Math.max(...DEALS.map(discountPct));
  const totalSaved = DEALS.reduce((sum, d) => sum + saving(d), 0);
  document.getElementById('stat-deals').textContent = String(DEALS.length);
  document.getElementById('stat-new-lows').textContent = String(newLows);
  document.getElementById('stat-max-off').textContent = maxPct + '%';
  document.getElementById('stat-saved').textContent = moneyWhole(totalSaved);
  document.getElementById('stat-stores').textContent = String(new Set(DEALS.map((d) => d.store)).size);
  document.getElementById('checked-line').textContent =
    'All ' + DEALS.length + ' prices checked ' + CHECKED_DATE + ' against the named source for each deal.';
}

function applyUrlParams() {
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  if (q) searchBox.value = q;
  const category = params.get('category');
  if (category && (category === 'All' || CATEGORIES.includes(category))) activeCategory = category;
  const store = params.get('store');
  if (store && STORES.includes(store)) storeSelect.value = store;
  const discount = params.get('discount');
  if (discount && ['0', '25', '40', '50'].includes(discount)) discountSelect.value = discount;
  const sort = params.get('sort');
  if (sort && ['best', 'discount', 'saving', 'low', 'high'].includes(sort)) sortSelect.value = sort;
  if (params.get('newlow') === '1') newLowOnly.checked = true;
}

for (const control of [searchBox, storeSelect, discountSelect, sortSelect, newLowOnly]) {
  control.addEventListener('input', render);
}

buildChips();
buildStoreOptions();
applyUrlParams();
buildChips();
renderStats();
render();
window.__shotReady = true;
