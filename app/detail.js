// One deal's own page: every field the list shows, plus the verdict's
// reasoning, the source that showed the price, and — where the same product
// was found at another store — a price comparison across stores.
import { VERDICTS } from "./deals.js";
import { money, discountPercent, dollarsSaved, checkedLabel, escapeHtml } from "./format.js";

function compareTable(deal) {
  if (!deal.alsoAt || deal.alsoAt.length === 0) return "";
  const rows = [{ store: deal.store, price: deal.price, url: deal.url, here: true }, ...deal.alsoAt]
    .slice()
    .sort((a, b) => a.price - b.price)
    .map(
      (row) =>
        `<tr${row.here ? ' class="best-row"' : ""}><td>${escapeHtml(row.store)}</td><td>${money(row.price)}</td><td>${row.here ? "This deal" : `<a href="${escapeHtml(row.url)}" target="_blank" rel="noopener">View →</a>`}</td></tr>`,
    )
    .join("");
  return `<h2>Same product, other stores</h2>
<table class="compare">
  <thead><tr><th>Store</th><th>Price</th><th></th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<p class="compare-note">Prices read the same day, 27 Nov 2026. The cheapest row wins.</p>`;
}

export function renderDetail(deal) {
  const verdict = VERDICTS[deal.verdict];
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <p><span class="badge badge-${deal.verdict}">${verdict.label}</span>
  <span class="off">−${discountPercent(deal)}%</span></p>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
  <p class="price-row big"><span class="price">${money(deal.price)}</span>
  <s class="was">${money(deal.was)}</s>
  <span class="saved">save ${money(dollarsSaved(deal))}</span></p>
  <p><a class="store-link big-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View it at ${escapeHtml(deal.store)} →</a></p>
  <dl class="facts">
    <div><dt>Store</dt><dd>${escapeHtml(deal.store)}</dd></div>
    <div><dt>Category</dt><dd>${escapeHtml(deal.category)}</dd></div>
    <div><dt>Sale price</dt><dd>${money(deal.price)}</dd></div>
    <div><dt>Usual price</dt><dd>${money(deal.was)}</dd></div>
    <div><dt>Discount</dt><dd>${discountPercent(deal)}% off — ${money(dollarsSaved(deal))} saved</dd></div>
    <div><dt>Checked</dt><dd>${checkedLabel(deal.checked)}</dd></div>
    <div><dt>Price read in</dt><dd>${escapeHtml(deal.source)}</dd></div>
  </dl>
  <h2>Why this verdict: ${verdict.label.toLowerCase()}</h2>
  <p>${escapeHtml(verdict.blurb)}. ${escapeHtml(deal.note)}</p>
  ${compareTable(deal)}
  <p class="method">Price checked 27 Nov 2026. Prices change and stock runs out — verify at checkout.</p>
</article>`;
}

export function renderMissing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
