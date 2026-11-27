// Honest Friday's front door: hash routing, list wiring and the ready flag
// the screenshot script waits on. Routes:
//
//   #/                              the deal list
//   #/?newlows=1&sort=discount     the list with filters already applied
//   #/deal/<id>                    one deal, with its cross-store prices
//
// The list re-renders in place as the shopper types or taps a filter; the
// page never reloads and never makes a network request.
import { deals } from "./deals.js";
import { freshState, renderList, applyFilters, dealCard, CATEGORIES, STORES, SORTS } from "./cards.js";
import { renderDetail, renderMissing } from "./detail.js";

const app = document.getElementById("app");

function stateFromHash() {
  const state = freshState();
  const raw = location.hash.replace(/^#\//, "");
  const queryIndex = raw.indexOf("?");
  if (queryIndex === -1) return state;
  const params = new URLSearchParams(raw.slice(queryIndex + 1));
  if (params.get("q")) state.query = params.get("q");
  if (CATEGORIES.includes(params.get("category"))) state.category = params.get("category");
  if (STORES.includes(params.get("store"))) state.store = params.get("store");
  if (params.get("sort") in SORTS) state.sort = params.get("sort");
  if (params.get("minoff") && [0, 30, 50, 70].includes(Number(params.get("minoff")))) {
    state.minOff = Number(params.get("minoff"));
  }
  state.newLowsOnly = params.get("newlows") === "1";
  return state;
}

function wireList(state) {
  const search = document.getElementById("search");
  const sort = document.getElementById("sort");
  const minOff = document.getElementById("min-off");
  const newLows = document.getElementById("new-lows");
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");

  const refresh = () => {
    const shown = applyFilters(state);
    grid.innerHTML = shown.length
      ? shown.map(dealCard).join("\n")
      : '<p class="empty">No deal matches. Clear a filter or try another search.</p>';
    count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  };

  search.addEventListener("input", () => {
    state.query = search.value;
    refresh();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    refresh();
  });
  minOff.addEventListener("change", () => {
    state.minOff = Number(minOff.value);
    refresh();
  });
  newLows.addEventListener("change", () => {
    state.newLowsOnly = newLows.checked;
    refresh();
  });
  app.querySelectorAll("[data-category]").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      app.querySelectorAll("[data-category]").forEach((other) => {
        other.classList.toggle("active", other === chip);
      });
      refresh();
    });
  });
  app.querySelectorAll("[data-store]").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.store = chip.dataset.store;
      app.querySelectorAll("[data-store]").forEach((other) => {
        other.classList.toggle("active", other === chip);
      });
      refresh();
    });
  });
}

function render() {
  window.__shotReady = false;
  const raw = location.hash.replace(/^#\//, "");
  const dealMatch = raw.match(/^deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Honest Friday`;
    app.innerHTML = found ? renderDetail(found) : renderMissing();
  } else {
    document.title = "Honest Friday — Black Friday deals, checked";
    const state = stateFromHash();
    app.innerHTML = renderList(state);
    wireList(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
