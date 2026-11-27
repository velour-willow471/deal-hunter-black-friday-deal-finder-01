// Deal Hunter — boot and controls.
// Wires the search box, category pills, store and discount filters, sorting
// and the "new lows only" toggle to the list, and routes #/deal/<id> to the
// detail view. The same filters can be preset from the query string, so a
// link can open the board already filtered (for example ?category=Audio).

import { DEALS, CHECKED_NOTE } from "./deals.js";
import {
  applyFilters,
  applySort,
  boardStats,
  categoriesOf,
  discountOf,
  storesOf,
} from "./filters.js";
import { renderDetail, renderList, renderStats } from "./render.js";

const listEl = document.getElementById("deal-list");
const detailEl = document.getElementById("deal-detail");
const countEl = document.getElementById("result-count");
const statsEl = document.getElementById("board-stats");
const searchEl = document.getElementById("search");
const categoryEl = document.getElementById("category-pills");
const storeEl = document.getElementById("store-filter");
const discountEl = document.getElementById("discount-filter");
const sortEl = document.getElementById("sort");
const newLowsEl = document.getElementById("new-lows-only");

const CATEGORIES = ["All", ...categoriesOf(DEALS)];
const STORES = ["All", ...storesOf(DEALS)];

const params = new URLSearchParams(location.search);
const state = {
  query: params.get("q") || "",
  category: CATEGORIES.includes(params.get("category")) ? params.get("category") : "All",
  store: STORES.includes(params.get("store")) ? params.get("store") : "All",
  minDiscount: Number(params.get("min")) || 0,
  newLowsOnly: params.get("newlows") === "1",
  sort: ["saving-desc", "discount-desc", "price-asc", "price-desc", "title-asc"].includes(params.get("sort"))
    ? params.get("sort")
    : "saving-desc",
};

function buildPills() {
  categoryEl.replaceChildren();
  for (const category of CATEGORIES) {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill" + (state.category === category ? " pill-active" : "");
    pill.textContent = category;
    pill.setAttribute("aria-pressed", state.category === category ? "true" : "false");
    pill.addEventListener("click", () => {
      state.category = category;
      refresh();
    });
    categoryEl.append(pill);
  }
}

function buildSelect(select, values, current, label) {
  select.replaceChildren();
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value === "All" ? label + ": all" : value;
    if (value === current) option.selected = true;
    select.append(option);
  }
}

function refresh() {
  buildPills();
  const filtered = applySort(applyFilters(DEALS, state), state.sort);
  renderList(listEl, filtered);
  countEl.textContent =
    filtered.length + " of " + DEALS.length + " deals" + (state.category !== "All" ? " in " + state.category : "");
  document.getElementById("controls").hidden = false;
  listEl.hidden = false;
  detailEl.hidden = true;
  detailEl.replaceChildren();
}

function showDetail(id) {
  const deal = DEALS.find((row) => row.id === id);
  if (!deal) {
    refresh();
    return;
  }
  document.getElementById("controls").hidden = true;
  listEl.hidden = true;
  detailEl.hidden = false;
  renderDetail(detailEl, deal);
  countEl.textContent = deal.title + " — " + deal.store;
  window.scrollTo(0, 0);
}

function route() {
  const queryDeal = params.get("deal");
  if (queryDeal) {
    showDetail(queryDeal);
    return;
  }
  const match = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) showDetail(match[1]);
  else refresh();
}

searchEl.value = state.query;
searchEl.addEventListener("input", () => {
  state.query = searchEl.value;
  refresh();
});
buildSelect(storeEl, STORES, state.store, "Store");
storeEl.addEventListener("change", () => {
  state.store = storeEl.value;
  refresh();
});
buildSelect(
  discountEl,
  [0, 20, 30, 40, 50],
  state.minDiscount,
  "Min discount",
);
discountEl.querySelectorAll("option").forEach((option) => {
  option.textContent = option.value === "0" ? "Min discount: any" : "At least " + option.value + "% off";
});
discountEl.addEventListener("change", () => {
  state.minDiscount = Number(discountEl.value);
  refresh();
});
sortEl.value = state.sort;
sortEl.addEventListener("change", () => {
  state.sort = sortEl.value;
  refresh();
});
newLowsEl.checked = state.newLowsOnly;
newLowsEl.addEventListener("change", () => {
  state.newLowsOnly = newLowsEl.checked;
  refresh();
});
window.addEventListener("hashchange", route);

document.getElementById("checked-note").textContent = CHECKED_NOTE;
renderStats(statsEl, boardStats(DEALS));
route();
