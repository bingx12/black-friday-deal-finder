// Small formatting helpers for Honest Friday: money, discount math,
// check-time display and HTML escaping. No dependencies, no network.
export function money(amount) {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function discountPercent(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function dollarsSaved(deal) {
  return deal.was - deal.price;
}

export function checkedLabel(iso) {
  return (
    new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

// Unique values of one field, in first-seen order, for filter chips.
export function uniqueValues(rows, field) {
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    if (!seen.has(row[field])) {
      seen.add(row[field]);
      out.push(row[field]);
    }
  }
  return out;
}
