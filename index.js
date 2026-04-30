let cart = JSON.parse(localStorage.getItem("miniCart") || "[]");

// ── Cart open / close ────────────────────────────────────────────
// These two functions just add/remove the "open" class on the drawer and overlay
// The CSS handles the actual sliding animation

function openCart() {
  document.getElementById("cart-drawer").classList.add("open");
  document.getElementById("overlay").classList.add("open");
}

function closeCart() {
  document.getElementById("cart-drawer").classList.remove("open");
  document.getElementById("overlay").classList.remove("open");
}

// ── Fetch products from API ──────────────────────────────────────

async function loadProducts() {
  const url = "https://dummyjson.com/products";

  try {
    const res = await fetch(url);

    if (!res.ok) return;
    const data = await res.json();

    let products = data.products || data;

    products = products.filter(
      (item) =>
        item.title !== "Fish Steak" &&
        item.title !== "Chicken Meat" &&
        item.title !== "Beef Steak" &&
        item.title !== "Eggs"
    );

    if (products && products.length) {
      showProducts(products);
      return;
    }
  } catch (e) {
    document.getElementById("loading").textContent =
      "Could not load products. Please check your internet connection.";
  }
}

// ── Render product cards ─────────────────────────────────────────

function showProducts(products) {
  document.getElementById("loading").remove();
  const grid = document.getElementById("product-grid");

  products.forEach((p) => {
    const card = document.createElement("div");
    card.className = "card";

    // Show "Top item" badge on highly rated products
    const isTop = p.rating >= 4.5;

    // The card HTML structure matches the CSS we wrote
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${p.thumbnail}" alt="${p.title}"/>
        ${isTop ? '<div class="badge">Top item</div>' : ""}
        <button class="heart-btn" onclick="this.classList.toggle('liked')">♥</button>
      </div>
      <div class="card-body">
        <div class="name">${p.title}</div>
        <div class="desc">${p.description}</div>
        <div class="price">$${p.price.toFixed(2)}</div>
        <button class="price-chip" onclick="addToCart('${p.id}', this)">
          🛒 $${p.price.toFixed(2)}
        </button>
      </div>
    `;

    // card.data = p;
    grid.appendChild(card);
  });
}

// ── Add item to cart ─────────────────────────────────────────────
// NOTE: cart does NOT open here — user clicks the navbar button when ready

function addToCart(id, btn) {
  id = String(id);
  const card = btn.closest(".card");
  const name = card.querySelector(".name").textContent;
  const img = card.querySelector("img").getAttribute("src");

  const price = parseFloat(
    card.querySelector(".price").textContent.replace("$", "")
  );

  const found = cart.find((i) => i.id === id);
  console.log(found);

  if (found) {
    found.qty++;
  } else {
    cart.push({ id, name, price, qty: 1, img });
  }
  save();
  renderCart();
  // Only update the count badge — do NOT open the cart drawer
  updateCartCount();
}

// ── Update the count badge on the navbar button ──────────────────

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-count").textContent = total;
}

// ── Change quantity of a cart item ───────────────────────────────

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  save();
  renderCart();
}

// ── Remove item from cart ────────────────────────────────────────

function removeItem(id) {
  cart = cart.filter((i) => i.id !== id);
  save();
  renderCart();
}

// ── Save cart to localStorage ────────────────────────────────────

function save() {
  localStorage.setItem("miniCart", JSON.stringify(cart));
}

// ── Render cart items in the drawer ─────────────────────────────

function renderCart() {
  const container = document.getElementById("cart-items");
  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = '<p id="empty-msg">No items in cart.</p>';
    document.getElementById("total").textContent = "0.00";
    updateCartCount();
    return;
  }

  let total = 0;
  cart.forEach((item) => {
    const totalCost = item.price * item.qty;
    total += totalCost;
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src=${item.img}>
      <div class="cart-item-info">
        <div class="item-name">${item.name}</div>
        <div class="item-controls">
          <div class="qty-row">
            <button class="qntbtn" onclick="changeQty('${item.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button class="qntbtn" onclick="changeQty('${item.id}', 1)">+</button>
          </div>
          <span class="line-total">$${totalCost.toFixed(2)}</span>
        </div>
        <button class="remove-btn" onclick="removeItem('${item.id}')">Remove</button>
      </div>
    `;
    container.appendChild(div);
  });

  document.getElementById("total").textContent = total.toFixed(2);
  updateCartCount();
}

// ── Init ─────────────────────────────────────────────────────────

loadProducts();
renderCart();
