// ---- Helpers ----
const € = (n) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
const el = (sel, root = document) => root.querySelector(sel);
const els = (sel, root = document) => [...root.querySelectorAll(sel)];

// heuristics for badges/filters
const isSpicy = (ing = "") => /pikant|diavola|scharf|peperoni/i.test(ing);
const hasFish = (ing = "") => /(thunfisch|sardellen|frutti di mare|garnelen|muscheln|meer)/i.test(ing);
const hasPork = (ing = "") => /(schinken|speck|bauchspeck|salsiccia|mortadella|salami|würstchen)/i.test(ing);
const isVegetarian = (ing = "") => !(hasFish(ing) || hasPork(ing) || /(tonno|huhn|pute|hähnchen|prosciutto)/i.test(ing));

// ---- Data (aus deiner Speisekarte) ----
// Für Pizza: price32 / priceTray. Für andere: price.
const MENU = [
  { cat: "pizza", name: "Napoletana", price32: 5, priceTray: 12, ing: "Tomatensauce, Knoblauch, Oregano" },
  { cat: "pizza", name: "Margherita", price32: 7.5, priceTray: 15, ing: "Tomatensauce, Mozzarella, Oregano" },
  { cat: "pizza", name: "Salami", price32: 10, priceTray: 22, ing: "Tomatensauce, Mozzarella, Salami¹" },
  { cat: "pizza", name: "Pizza Prosciutto", price32: 10, priceTray: 22, ing: "Tomatensauce, Mozzarella, Schinken²" },
  { cat: "pizza", name: "Marinara", price32: 10, priceTray: 22, ing: "Tomatensauce, Sardellen, Oliven², Kapern" },
  { cat: "pizza", name: "Diavola", price32: 10, priceTray: 22, ing: "Tomatensauce, Mozzarella, pikante Salami¹, Öl" },
  { cat: "pizza", name: "Schinken, Pilze", price32: 10.5, priceTray: 23, ing: "Tomatensauce, Mozzarella, Schinken², Pilze" },
  { cat: "pizza", name: "Salami, Pilze", price32: 10.5, priceTray: 23, ing: "Tomatensauce, Mozzarella, Salami¹, Pilze" },
  { cat: "pizza", name: "Capricciosa", price32: 12, priceTray: 24.5, ing: "Tomatensauce, Mozzarella, pikante Salami¹, Öl, gekochter Schinken¹, Oliven², Pilze" },
  { cat: "pizza", name: "Siciliana", price32: 10, priceTray: 22, ing: "Tomatensauce, Mozzarella, Auberginen" },
  { cat: "pizza", name: "Pizza Bruschetta", price32: 8, priceTray: 18, ing: "Pizzabrot, frische Tomaten, Basilikum, Olivenöl und Knoblauch" },
  { cat: "pizza", name: "Pugliese", price32: 11, priceTray: 24, ing: "Tomatensauce, Mozzarella, Zwiebeln, Salsiccia¹" },
  { cat: "pizza", name: "Regina", price32: 12, priceTray: 25, ing: "Tomatensauce, Büffel-Mozzarella" },
  { cat: "pizza", name: "Vesuvio", price32: 13, priceTray: 26, ing: "Tomatensauce, Büffel-Mozzarella, Parmaschinken²" },
  { cat: "pizza", name: "Pizza Piena (Doppelpizza)", price32: 14.5, priceTray: 26, ing: "Tomatensauce, Mozzarella, Salami, Schinken², Pilze, Provola, Parmesan" },
  { cat: "pizza", name: "Pachino", price32: 11, priceTray: 24, ing: "Mozzarella, Cherrytomaten, Schinken², Rucola" },
  { cat: "pizza", name: "Caprese", price32: 10, priceTray: 21, ing: "Mozzarella, Cherrytomaten, Oregano" },
  { cat: "pizza", name: "Quattro Formaggi", price32: 10.5, priceTray: 23, ing: "Mozzarella, Gorgonzola, Emmentaler, Provola" },
  { cat: "pizza", name: "Primavera", price32: 12, priceTray: 24.5, ing: "Mozzarella, Speck, Rucola, Parmesankäse, Provola" },
  { cat: "pizza", name: "Tonno e Cipolle", price32: 12, priceTray: 26, ing: "Mozzarella, Thunfisch, Zwiebeln" },
  { cat: "pizza", name: "Estate", price32: 10, priceTray: 24.5, ing: "Mozzarellascheiben, grüner Salat, Cherrytomaten" },
  { cat: "pizza", name: "Mista", price32: 15, priceTray: 23, ing: "Mozzarella, Salami¹, gekochter Schinken², Bauchspeck, Salsiccia¹, Würstchen" },
  { cat: "pizza", name: "Affumicata", price32: 10, priceTray: 20, ing: "Mozzarella, Bauchspeck, Provola, Parmesankäse, pikantes Öl, Peperoni" },
  { cat: "pizza", name: "Tricolore", price32: 11, priceTray: 24.5, ing: "Mozzarella, Cherrytomaten, Rucola, Parmesankäse" },
  { cat: "pizza", name: "Broccoli e Salsiccia", price32: 12, priceTray: 24.5, ing: "Mozzarella, Broccoli, Salsiccia¹" },
  { cat: "pizza", name: "Provola e Speck", price32: 11, priceTray: 25, ing: "Mozzarella, Provola, Speck, Parmesan" },
  { cat: "pizza", name: "Frutti di Mare", price32: 14, priceTray: 24.5, ing: "Tomatensauce, Mozzarella, Garnelen, Muscheln, Meeresfrüchte" },
  { cat: "pizza", name: "Ortolana", price32: 11, priceTray: 22, ing: "Mozzarella, Auberginen, gebackene Paprika, zermahlene Kroketten" },
  { cat: "pizza", name: "Cacio e Pepe", price32: 13, priceTray: 25, ing: "Crema di Pecorino, Mozzarella, Pfeffer, Parmigiano, Basilikum" },
  { cat: "pizza", name: "Guanciata", price32: 12, priceTray: 28, ing: "Mozzarella, Guanciale¹, Patate al forno" },
  { cat: "pizza", name: "Mondiale", price32: 13, priceTray: 26, ing: "Mozzarella, Crema di Stracciatella, Pistazien-Pesto, Mortadella²" },
  { cat: "pizza", name: "Mediterranea", price32: 12.5, priceTray: 26, ing: "Mozzarella, rote Zwiebeln, getrocknete Tomaten, Sardellen, Oregano" },
  { cat: "pizza", name: "Pinsa (glutenfrei)", price32: 8.5, ing: "Tomatensauce, Mozzarella" },

  { cat: "panuozzo", name: "Pachino", price: 10, ing: "Mozzarella, Provola, Cherrytomaten, Schinken², Rucola" },
  { cat: "panuozzo", name: "Porcellino", price: 12, ing: "Mozzarella, Provola, Salami¹, Salsiccia¹, Pilze, Schinken²" },
  { cat: "panuozzo", name: "Caprese", price: 10, ing: "Mozzarella, Cherrytomaten" },
  { cat: "panuozzo", name: "Ortolana", price: 12, ing: "Mozzarella, Auberginen, gebackene Paprika, zermahlene Kroketten" },
  { cat: "panuozzo", name: "Patate e Salsiccia", price: 10, ing: "Mozzarella, Provola, Salsiccia¹, Kartoffeln" },
  { cat: "panuozzo", name: "Mangiafuoco", price: 12, ing: "Mozzarella, pikante Salami¹, Provola, pikantes Öl, Pilze" },
  { cat: "panuozzo", name: "Al Crudo", price: 11, ing: "Mozzarella, Provola, Parmaschinken" },
  { cat: "panuozzo", name: "Ngiulina", price: 12, ing: "Mozzarella, Provola, zermahlene Kroketten, Pilze, Bauchspeck" },
  { cat: "panuozzo", name: "Broccoli e Salsiccia", price: 12, ing: "Mozzarella, Provola, Salami¹, Salsiccia¹, Pilze, Schinken²" },

  { cat: "salate", name: "Italienischer Salat", price: 9, ing: "Tomaten, Schinken², Zwiebeln, Mozzarella, Oliven³" },
  { cat: "salate", name: "Chefsalat", price: 10, ing: "Tomaten, Schinken¹, Oliven³, Zwiebeln, Mozzarella, Eier, Thunfisch" },
  { cat: "salate", name: "Gemischter Salat", price: 8, ing: "Tomaten, Gurken, Zwiebeln" },
  { cat: "salate", name: "Puten Salat", price: 12, ing: "Tomaten, Gurken, Zwiebeln, Putenstreifen" },

  { cat: "pasta", name: "Spaghetti Napoli", price: 8.5, ing: "Tomatensoße" },
  { cat: "pasta", name: "Spaghetti Aglio e Olio", price: 8.5, ing: "Knoblauch, pikantes Olivenöl" },
  { cat: "pasta", name: "Spaghetti al Pesto", price: 10, ing: "Basilikum in Knoblauch-Sahne-Soße" },
  { cat: "pasta", name: "Spaghetti Carbonara", price: 12, ing: "Schinken², Eier, Sahnesoße" },
  { cat: "pasta", name: "Tortellini alla panna", price: 10.5, ing: "Schinken², Sahnesoße" },
  { cat: "pasta", name: "Tagliatelle funghi", price: 11, ing: "Champignons, Sahne" },
  { cat: "pasta", name: "Pasta Mista", price: 12.5, ing: "mit Hackfleisch-Pesto-Sahnesoße und Mozzarella überbacken" },
  { cat: "pasta", name: "Penne Arrabbiata", price: 9.5, ing: "mit pikanter Tomatensoße" },
  { cat: "pasta", name: "Penne alla Siciliana", price: 10, ing: "Tomatensoße, Auberginen, Mozzarella, Basilikum" },
  { cat: "pasta", name: "Lasagna al Forno", price: 9.5, ing: "Bolognese-Soße und Sahne mit Mozzarella überbacken" },
  { cat: "pasta", name: "Gnocchi al Panna", price: 9.5, ing: "Sahne, Käse, Basilikum" },

  { cat: "dessert", name: "Tiramisu", price: 4.5, ing: "hausgemacht" },

  { cat: "getraenk", name: "Coca Cola (0,33 l)", price: 3, ing: "Alkoholfreies Getränk" },
  { cat: "getraenk", name: "Fanta (0,33 l)", price: 3, ing: "Alkoholfreies Getränk" },
  { cat: "getraenk", name: "Sprite (0,33 l)", price: 3, ing: "Alkoholfreies Getränk" },
  { cat: "getraenk", name: "Mezzo Mix", price: 3, ing: "Alkoholfreies Getränk" },
  { cat: "getraenk", name: "Bitburger (0,5 l)", price: 2.5, ing: "Bier" },

  { cat: "vorspeise", name: "Italia", price: 15, ing: "Gemüse, Salami¹, Schinken², Broccoli, Burrata/Büffelmozzarella, Tomaten" },
  { cat: "vorspeise", name: "Caprese", price: 10, ing: "Mozzarella, Tomaten, Basilikum, Olivenöl" },
];

const CATEGORY_LABELS = {
  pizza: "Pizza",
  panuozzo: "Panuozzo",
  salate: "Salate",
  pasta: "Pasta",
  dessert: "Dessert",
  getraenk: "Getränke",
  vorspeise: "Vorspeisen",
};

// ---- State ----
let state = {
  activeCat: "pizza",
  size: "32", // "32" | "tray"
  query: "",
  filters: { veg: false, spicy: false, porkFree: false, fishFree: false },
  cart: [],
};

// ---- Init ----
document.addEventListener("DOMContentLoaded", () => {
  el("#year").textContent = new Date().getFullYear();

  buildTabs();
  bindControls();
  render();
});

// ---- Build UI ----
function buildTabs() {
  const tabs = el(".tabs");
  tabs.innerHTML = "";
  Object.entries(CATEGORY_LABELS).forEach(([key, label]) => {
    const b = document.createElement("button");
    b.className = "tab" + (state.activeCat === key ? " is-active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", state.activeCat === key ? "true" : "false");
    b.textContent = label;
    b.addEventListener("click", () => {
      state.activeCat = key;
      // Pizza-Größenumschaltung ein/aus
      const showSize = key === "pizza";
      el("#sizeToggle").setAttribute("aria-hidden", showSize ? "false" : "true");
      el("#sizeToggle").style.visibility = showSize ? "visible" : "hidden";
      el("#sizeToggle").style.opacity = showSize ? "1" : "0.4";
      tabs.querySelectorAll(".tab").forEach(t => {
        t.classList.toggle("is-active", t === b);
        t.setAttribute("aria-selected", t === b ? "true" : "false");
      });
      render();
    });
    tabs.appendChild(b);
  });

  // initial visibility of sizeToggle
  const showSize = state.activeCat === "pizza";
  el("#sizeToggle").setAttribute("aria-hidden", showSize ? "false" : "true");
  el("#sizeToggle").style.visibility = showSize ? "visible" : "hidden";
}

function bindControls() {
  // Size toggle
  els("#sizeToggle .chip").forEach(ch => {
    ch.addEventListener("click", () => {
      els("#sizeToggle .chip").forEach(x => {
        x.classList.toggle("chip-active", x === ch);
        x.setAttribute("aria-pressed", x === ch ? "true" : "false");
      });
      state.size = ch.dataset.size;
      render();
    });
  });

  // Search
  el("#searchInput").addEventListener("input", (e) => {
    state.query = e.target.value.toLowerCase();
    render();
  });

  // Filter chips
  els(".filter-chips .chip").forEach(ch => {
    ch.addEventListener("click", (e) => {
      const key = ch.dataset.filter;
      const input = ch.querySelector("input");
      input.checked = !input.checked;
      ch.classList.toggle("chip-active", input.checked);
      ch.setAttribute("aria-pressed", input.checked ? "true" : "false");
      state.filters[key] = input.checked;
      render();
      e.preventDefault();
    });
  });

  // Cart open/close
  el("#cartButton").addEventListener("click", openCart);
  els("[data-close]").forEach(btn => btn.addEventListener("click", closeCart));
  el("#checkoutBtn").addEventListener("click", () => alert("Demo: Checkout folgt."));
  el(".drawer-backdrop").addEventListener("click", closeCart);
}

function openCart() {
  const dr = el("#cartDrawer");
  dr.setAttribute("aria-hidden", "false");
}
function closeCart() {
  el("#cartDrawer").setAttribute("aria-hidden", "true");
}

// ---- Render ----
function render() {
  const list = filteredItems();
  renderCards(list);
  renderCart();
}

function filteredItems() {
  const q = state.query.trim();
  const base = MENU.filter(x => x.cat === state.activeCat).filter(x => {
    if (!q) return true;
    const hay = `${x.name} ${x.ing || ""}`.toLowerCase();
    return hay.includes(q);
  });

  const f = state.filters;
  return base
    .filter(x => (f.spicy ? isSpicy(x.ing) : true))
    .filter(x => (f.veg ? isVegetarian(x.ing) : true))
    .filter(x => (f.porkFree ? !hasPork(x.ing) : true))
    .filter(x => (f.fishFree ? !hasFish(x.ing) : true));
}

function renderCards(items) {
  const wrap = el("#cards");
  wrap.innerHTML = "";
  items.forEach(item => {
    // price logic
    let priceToShow = item.price;
    if (item.cat === "pizza") {
      priceToShow = state.size === "tray" ? item.priceTray : item.price32;
    }
    const available = priceToShow != null;

    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
        <h3>${item.name}</h3>
        <div class="price">${available ? €(priceToShow) : `<span style="color:#6b7280">nicht verfügbar</span>`}</div>
      </div>
      ${item.ing ? `<p class="meta">${item.ing}</p>` : ""}
      <div class="badges">
        ${isVegetarian(item.ing) ? `<span class="tag tag-veg">Vegetarisch</span>` : ""}
        ${isSpicy(item.ing) ? `<span class="tag tag-spicy">Scharf</span>` : ""}
        ${hasPork(item.ing) ? `<span class="tag tag-pork">Enthält Schwein</span>` : ""}
        ${hasFish(item.ing) ? `<span class="tag tag-fish">Fisch/Meeresfrüchte</span>` : ""}
      </div>
      <div class="actions">
        <button class="btn btn-primary" ${!available ? "disabled" : ""}>In den Warenkorb</button>
      </div>
    `;
    card.querySelector(".btn").addEventListener("click", () => addToCart(item));
    wrap.appendChild(card);
  });

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "meta";
    empty.textContent = "Keine Treffer mit den aktuellen Filtern.";
    wrap.appendChild(empty);
  }
}

// ---- Cart ----
function addToCart(item) {
  let price = item.price;
  let name = item.name;
  if (item.cat === "pizza") {
    price = state.size === "tray" ? item.priceTray : item.price32;
    name += state.size === "tray" ? " – Blech" : " – 32 cm";
  }
  if (price == null) return;
  state.cart.push({ name, price });
  renderCart();
  openCart();
}

function renderCart() {
  el("#cartCount").textContent = state.cart.length;

  const box = el("#cartItems");
  box.innerHTML = "";
  if (state.cart.length === 0) {
    box.innerHTML = `<p class="meta">Dein Warenkorb ist leer.</p>`;
  } else {
    state.cart.forEach((it, idx) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div>
          <div style="font-weight:600">${it.name}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="font-weight:700;color:#be123c">${€(it.price)}</div>
          <button class="btn btn-ghost btn-sm" aria-label="Entfernen">Entfernen</button>
        </div>
      `;
      row.querySelector("button").addEventListener("click", () => {
        state.cart.splice(idx, 1);
        renderCart();
      });
      box.appendChild(row);
    });
  }

  const total = state.cart.reduce((s, x) => s + (x.price || 0), 0);
  el("#cartTotal").textContent = €(total);
}


function openModal() {
  document.getElementById("impressumModal").style.display = "block";
}

function closeModal() {
  document.getElementById("impressumModal").style.display = "none";
}

// Schließen, wenn man außerhalb des Fensters klickt
window.onclick = function(event) {
  let modal = document.getElementById("impressumModal");
  if (event.target == modal) {
    modal.style.display = "none";
  }
}



document.querySelectorAll('.don-pachino-nav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
        const navbarCollapse = document.querySelector('.navbar-collapse');
        if (navbarCollapse.classList.contains('show')) {
            const bsCollapse = new bootstrap.Collapse(navbarCollapse);
            bsCollapse.hide();
        }
    });
});