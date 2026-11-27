// Deal Hunter — rendering.
// Builds the deal cards, the detail view and the board stats as DOM nodes.
// All text comes from the deals data; nothing is fetched from the network.

import { discountOf, formatChecked, formatPrice, savedOf } from "./filters.js";

const VERDICT_LABELS = {
  "new-low": "New low",
  strong: "Strong price",
  "first-cut": "First discount",
  routine: "Routine sale",
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function verdictChip(deal) {
  const chip = el("span", "verdict verdict-" + deal.verdict, VERDICT_LABELS[deal.verdict] || deal.verdict);
  chip.title = deal.verdictNote;
  return chip;
}

function storeLink(deal) {
  const link = el("a", "store-link", "View at " + deal.store + " \u2197");
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

function alsoAtLine(deal) {
  if (!deal.alsoAt || !deal.alsoAt.length) return null;
  const line = el("p", "also-at", "Also at: ");
  deal.alsoAt.forEach((entry, index) => {
    if (index > 0) line.append(document.createTextNode(" \u00B7 "));
    const strong = el("strong", null, entry.store + " " + formatPrice(entry.price));
    line.append(strong);
  });
  return line;
}

export function renderCard(deal) {
  const card = el("article", "deal-card");
  card.id = "deal-" + deal.id;

  const head = el("div", "card-head");
  head.append(el("span", "card-category", deal.category));
  head.append(verdictChip(deal));
  card.append(head);

  const title = el("h3", "card-title");
  const titleLink = el("a", null, deal.title);
  titleLink.href = "#/deal/" + deal.id;
  title.append(titleLink);
  card.append(title);

  const store = el("p", "card-store", deal.store);
  card.append(store);

  const prices = el("div", "card-prices");
  const sale = el("span", "sale-price", formatPrice(deal.price));
  if (deal.unit) sale.append(el("span", "unit", " " + deal.unit));
  prices.append(sale);
  prices.append(el("span", "was-price", "was " + formatPrice(deal.was)));
  prices.append(el("span", "save-badge", "Save " + formatPrice(savedOf(deal)) + " (" + discountOf(deal) + "% off)"));
  card.append(prices);

  card.append(el("p", "verdict-note", deal.verdictNote));

  const meta = el("p", "card-meta");
  meta.append(document.createTextNode("Checked " + formatChecked(deal.checked)));
  card.append(meta);
  card.append(el("p", "card-source", "Source: " + deal.source));

  const alsoAt = alsoAtLine(deal);
  if (alsoAt) card.append(alsoAt);

  card.append(storeLink(deal));
  return card;
}

export function renderList(container, deals) {
  container.replaceChildren();
  if (!deals.length) {
    const empty = el("div", "empty-state");
    empty.append(el("p", null, "No deals match those filters."));
    empty.append(el("p", null, "Try clearing the search or lowering the minimum discount."));
    container.append(empty);
    return;
  }
  for (const deal of deals) container.append(renderCard(deal));
}

export function renderDetail(container, deal) {
  container.replaceChildren();
  const back = el("a", "back-link", "\u2190 Back to all deals");
  back.href = "#/";
  container.append(back);

  const wrap = el("article", "deal-detail");
  wrap.append(el("span", "card-category", deal.category));
  wrap.append(verdictChip(deal));
  wrap.append(el("h2", "detail-title", deal.title));
  wrap.append(el("p", "card-store", deal.store));

  const prices = el("div", "card-prices detail-prices");
  const sale = el("span", "sale-price", formatPrice(deal.price));
  if (deal.unit) sale.append(el("span", "unit", " " + deal.unit));
  prices.append(sale);
  prices.append(el("span", "was-price", "was " + formatPrice(deal.was)));
  prices.append(el("span", "save-badge", "Save " + formatPrice(savedOf(deal)) + " (" + discountOf(deal) + "% off)"));
  wrap.append(prices);

  const verdictBlock = el("div", "verdict-block");
  verdictBlock.append(el("h3", null, "Is it really a deal?"));
  verdictBlock.append(el("p", null, deal.verdictNote));
  wrap.append(verdictBlock);

  const alsoAt = alsoAtLine(deal);
  if (alsoAt) wrap.append(alsoAt);

  const checkBlock = el("div", "check-block");
  checkBlock.append(el("h3", null, "How this price was checked"));
  checkBlock.append(el("p", null, "Checked " + formatChecked(deal.checked) + " (27 Nov 2026)."));
  checkBlock.append(el("p", null, "Source: " + deal.source));
  checkBlock.append(
    el("p", null, "Prices can change and stock can run out — confirm the price at the store before you buy."),
  );
  wrap.append(checkBlock);

  wrap.append(storeLink(deal));
  container.append(wrap);
}

export function renderStats(container, stats) {
  container.replaceChildren();
  const items = [
    [String(stats.count), "deals checked today"],
    [String(stats.newLows), "at a new low"],
    [stats.averageDiscount + "%", "average discount"],
    [formatPrice(stats.totalSaved), "total savings if you bought one of each"],
  ];
  for (const [value, label] of items) {
    const stat = el("div", "stat");
    stat.append(el("span", "stat-value", value));
    stat.append(el("span", "stat-label", label));
    container.append(stat);
  }
}
