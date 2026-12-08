const cart = new Map();
const cartDrawer = document.querySelector(".cart-drawer");
const backdrop = document.querySelector(".drawer-backdrop");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const drawerCount = document.querySelector(".drawer-count");
const cartTotal = document.querySelector(".cart-total strong");
const toast = document.querySelector(".toast");
let toastTimer;

function openCart() {
  cartDrawer.classList.add("open");
  backdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-open");
  document.querySelector(".close-cart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  backdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-open");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2400);
}

function renderCart() {
  const entries = [...cart.entries()];
  const count = entries.reduce((sum, [, item]) => sum + item.quantity, 0);
  const total = entries.reduce((sum, [, item]) => sum + item.price * item.quantity, 0);
  cartCount.textContent = count;
  drawerCount.textContent = `(${count})`;
  cartTotal.textContent = `€${total}`;
  cartItems.replaceChildren();

  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your bag is taking a little breather.";
    cartItems.append(empty);
    return;
  }

  for (const [name, item] of entries) {
    const row = document.createElement("article");
    row.className = "cart-item";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = name;
    const quantity = document.createElement("p");
    quantity.textContent = `Qty ${item.quantity}`;
    const price = document.createElement("span");
    price.className = "cart-item-price";
    price.textContent = `€${item.price * item.quantity}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${name} from bag`);
    remove.addEventListener("click", () => {
      cart.delete(name);
      renderCart();
    });
    details.append(title, quantity);
    row.append(details, price, remove);
    cartItems.append(row);
  }
}

document.querySelectorAll(".quick-add").forEach((button) => {
  button.addEventListener("click", () => {
    const { product, price } = button.dataset;
    const item = cart.get(product) ?? { price: Number(price), quantity: 0 };
    item.quantity += 1;
    cart.set(product, item);
    renderCart();
    showToast(`${product} added to your bag`);
  });
});

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".close-cart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
});

function filterProducts(region) {
  const products = [...document.querySelectorAll(".product-card")];
  let visibleCount = 0;
  products.forEach((product) => {
    const visible = region === "All" || product.dataset.region === region;
    product.hidden = !visible;
    if (visible) visibleCount += 1;
  });
  document.querySelector(".no-products").hidden = visibleCount > 0;
  document.querySelectorAll(".filter-button").forEach((button) => {
    const active = button.dataset.filter === region;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  button.addEventListener("click", () => filterProducts(button.dataset.filter));
});

document.querySelectorAll("[data-nav-filter]").forEach((link) => {
  link.addEventListener("click", () => filterProducts(link.dataset.navFilter));
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.querySelector(".newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#email");
  document.querySelector(".newsletter-message").textContent =
    `You're on the list. Look out for a little note at ${email.value}.`;
  event.currentTarget.reset();
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (cart.size === 0) {
    showToast("Your bag is empty — find a little something you love.");
    return;
  }
  showToast("Checkout is coming soon. Your bag is saved for now.");
});
