// Deal Hunter — filtering and sorting.
// Pure functions over the deals list: no DOM here, so the rules can be tested
// on their own. A "filter state" is one plain object:
//   { query, category, store, minDiscount, newLowsOnly, sort }

export function discountOf(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function formatPrice(value) {
  const rounded = Math.round(value * 100) / 100;
  return "$" + rounded.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatChecked(iso) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  return day + ", " + time + " UTC";
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((deal) => deal.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((deal) => deal.store))].sort();
}

export function applyFilters(deals, state) {
  const query = (state.query || "").trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.newLowsOnly && deal.verdict !== "new-low") return false;
    if (state.category && state.category !== "All" && deal.category !== state.category) return false;
    if (state.store && state.store !== "All" && deal.store !== state.store) return false;
    if (state.minDiscount && discountOf(deal) < state.minDiscount) return false;
    if (query) {
      const haystack = [deal.title, deal.store, deal.category, deal.verdictNote, deal.source]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function applySort(deals, sort) {
  const rows = [...deals];
  switch (sort) {
    case "saving-desc":
      return rows.sort((a, b) => savedOf(b) - savedOf(a) || discountOf(b) - discountOf(a));
    case "discount-desc":
      return rows.sort((a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a));
    case "price-asc":
      return rows.sort((a, b) => a.price - b.price);
    case "price-desc":
      return rows.sort((a, b) => b.price - a.price);
    case "title-asc":
      return rows.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return rows;
  }
}

export function boardStats(deals) {
  const totalSaved = deals.reduce((sum, deal) => sum + savedOf(deal), 0);
  const discounts = deals.map(discountOf);
  const averageDiscount = discounts.length
    ? Math.round(discounts.reduce((a, b) => a + b, 0) / discounts.length)
    : 0;
  return {
    count: deals.length,
    newLows: deals.filter((deal) => deal.verdict === "new-low").length,
    totalSaved,
    averageDiscount,
  };
}
