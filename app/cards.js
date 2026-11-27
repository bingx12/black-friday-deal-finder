// The deal list: filtering, sorting and the card markup for Honest Friday.
// State lives in one plain object so the list, the chips and the count line
// always agree. `renderList` returns the whole list section as HTML.
import { deals, VERDICTS } from "./deals.js";
import {
  money,
  discountPercent,
  dollarsSaved,
  checkedLabel,
  escapeHtml,
  uniqueValues,
} from "./format.js";

export const CATEGORIES = uniqueValues(deals, "category");
export const STORES = uniqueValues(deals, "store");

export const SORTS = {
  discount: { label: "Biggest discount", run: (a, b) => discountPercent(b) - discountPercent(a) },
  saved: { label: "Most dollars saved", run: (a, b) => dollarsSaved(b) - dollarsSaved(a) },
  price: { label: "Lowest price", run: (a, b) => a.price - b.price },
  newlow: { label: "New lows first", run: (a, b) => rank(a) - rank(b) || discountPercent(b) - discountPercent(a) },
};

const VERDICT_RANK = { "new-low": 0, strong: 1, good: 2, modest: 3 };
function rank(deal) {
  return VERDICT_RANK[deal.verdict] ?? 9;
}

export function freshState() {
  return { query: "", category: "All", store: "All", minOff: 0, newLowsOnly: false, sort: "discount" };
}

export function applyFilters(state) {
  const needle = state.query.trim().toLowerCase();
  const picked = deals.filter((deal) => {
    if (needle && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(needle)) return false;
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPercent(deal) < state.minOff) return false;
    if (state.newLowsOnly && deal.verdict !== "new-low") return false;
    return true;
  });
  return [...picked].sort(SORTS[state.sort].run);
}

export function dealCard(deal) {
  const verdict = VERDICTS[deal.verdict];
  return `<article class="card">
  <div class="card-top"><span class="badge badge-${deal.verdict}">${verdict.label}</span>
  <span class="off">−${discountPercent(deal)}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
  <p class="price-row"><span class="price">${money(deal.price)}</span>
  <s class="was">${money(deal.was)}</s>
  <span class="saved">save ${money(dollarsSaved(deal))}</span></p>
  <p class="note">${escapeHtml(deal.note)}</p>
  <p class="checked">Checked ${checkedLabel(deal.checked)}</p>
  <p class="card-actions"><a class="store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a></p>
</article>`;
}

function chipRow(label, values, current, dataAttr) {
  const chips = ["All", ...values]
    .map(
      (value) =>
        `<button type="button" class="chip${value === current ? " active" : ""}" data-${dataAttr}="${escapeHtml(value)}">${escapeHtml(value)}</button>`,
    )
    .join("");
  return `<div class="chip-row"><span class="chip-label">${label}</span>${chips}</div>`;
}

export function renderList(state) {
  const shown = applyFilters(state);
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  const totalSaved = deals.reduce((sum, d) => sum + dollarsSaved(d), 0);
  const sortOptions = Object.entries(SORTS)
    .map(([key, spec]) => `<option value="${key}"${key === state.sort ? " selected" : ""}>${spec.label}</option>`)
    .join("");
  const discountOptions = [0, 30, 50, 70]
    .map(
      (cut) =>
        `<option value="${cut}"${cut === state.minOff ? " selected" : ""}>${cut === 0 ? "Any discount" : `${cut}% off or more`}</option>`,
    )
    .join("");
  return `<section class="hero">
  <h1>Black Friday deals, checked by hand.</h1>
  <p class="lede">40 real deals from 4 stores, every price read on 27 Nov 2026. Each card says
  whether it is really a deal — and why.</p>
  <dl class="stats">
    <div><dt>Deals checked</dt><dd>${deals.length}</dd></div>
    <div><dt>New lows</dt><dd>${newLows}</dd></div>
    <div><dt>Stores</dt><dd>${STORES.length}</dd></div>
    <div><dt>Total savings</dt><dd>${money(totalSaved)}</dd></div>
  </dl>
</section>
<section class="controls" aria-label="Search and filters">
  <div class="control-row">
    <label class="search-box">Search <input type="search" id="search" placeholder="Try “AirPods”, “TV”, “Dyson”…" value="${escapeHtml(state.query)}"></label>
    <label class="select-box">Sort by <select id="sort">${sortOptions}</select></label>
    <label class="select-box">Discount <select id="min-off">${discountOptions}</select></label>
    <label class="toggle"><input type="checkbox" id="new-lows"${state.newLowsOnly ? " checked" : ""}> New lows only</label>
  </div>
  ${chipRow("Category", CATEGORIES, state.category, "category")}
  ${chipRow("Store", STORES, state.store, "store")}
  <p class="count" id="count" aria-live="polite">Showing ${shown.length} of ${deals.length} deals</p>
</section>
<section class="grid" id="grid">
${shown.length ? shown.map(dealCard).join("\n") : '<p class="empty">No deal matches. Clear a filter or try another search.</p>'}
</section>
<section class="legend" aria-label="What the verdicts mean">
  <h2>Is it really a deal?</h2>
  <ul>
    <li><span class="badge badge-new-low">NEW LOW</span> Lowest price seen this season.</li>
    <li><span class="badge badge-strong">STRONG DEAL</span> A genuine cut on a current model.</li>
    <li><span class="badge badge-good">GOOD DEAL</span> Worth buying at this price.</li>
    <li><span class="badge badge-modest">MODEST CUT</span> A real discount, but a small one — buy for the price, not the percentage.</li>
  </ul>
  <p class="method">Every price was read at the named store or in a deals roundup that names the store, on
  27 Nov 2026. “Usually” is the store's list price. Prices change and stock runs out — verify at checkout.</p>
</section>`;
}
