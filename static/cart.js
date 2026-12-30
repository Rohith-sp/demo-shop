// The cart lives in the browser as { productId: quantity }.
const MAX_QUANTITY = 20;

function readCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || {};
  } catch {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  showCount();
}

function setQuantity(id, quantity) {
  const cart = readCart();
  if (quantity > 0) cart[id] = Math.min(quantity, MAX_QUANTITY);
  else delete cart[id];
  saveCart(cart);
}

function showCount() {
  const count = Object.values(readCart()).reduce((sum, n) => sum + n, 0);
  document.getElementById("cart-count").textContent = count;
}

function money(amount, currency = document.body.dataset.currency) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

showCount();
