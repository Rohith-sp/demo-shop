const list = document.getElementById("cart-items");
const totalLine = document.getElementById("cart-total");
const converted = document.getElementById("converted");
const checkout = document.getElementById("checkout");
const message = document.getElementById("message");
let products = [];
let rates = {};

function render() {
  const cart = readCart();
  const lines = products.filter((p) => cart[p.id]);
  list.replaceChildren(...lines.map((product) => {
    const row = element("li");
    const remove = element("button", "Remove", "plain");
    remove.type = "button";
    remove.addEventListener("click", () => {
      setQuantity(product.id, 0);
      render();
    });
    const cost = money(product.price * cart[product.id]);
    row.append(element("span", `${product.name} × ${cart[product.id]}`), element("span", cost), remove);
    return row;
  }));
  const total = lines.reduce((sum, p) => sum + p.price * cart[p.id], 0);
  totalLine.textContent = lines.length ? `Total: ${money(total)}` : "Your cart is empty.";
  converted.textContent = total && rates.USD ? `About ${money(total * rates.USD, "USD")}` : "";
  checkout.hidden = !lines.length;
}

checkout.addEventListener("click", async () => {
  checkout.disabled = true;
  const items = Object.entries(readCart()).map(([id, quantity]) => ({ id: Number(id), quantity }));
  try {
    const reply = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const order = await reply.json();
    if (!reply.ok) throw new Error(order.error);
    saveCart({});
    render();
    message.textContent = `Order placed. Total ${money(order.total, order.currency)}.`;
  } catch (error) {
    message.textContent = error.message || "The order could not be placed.";
  } finally {
    checkout.disabled = false;
  }
});

async function start() {
  try {
    products = await (await fetch("/api/products")).json();
    render();
  } catch {
    message.textContent = "The cart could not be loaded. Please try again.";
    return;
  }
  const reply = await fetch("/api/rates").catch(() => null);
  if (reply?.ok) {
    rates = await reply.json();
    render();
  }
}

start();
