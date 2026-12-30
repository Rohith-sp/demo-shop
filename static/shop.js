const grid = document.getElementById("products");
const category = document.getElementById("category");

function card(product) {
  const box = element("article", "", "card");
  const button = element("button", "Add to cart");
  button.type = "button";
  button.addEventListener("click", () => {
    setQuantity(product.id, (readCart()[product.id] || 0) + 1);
  });
  box.append(
    element("div", product.icon, "icon"),
    element("h2", product.name),
    element("p", product.category, "muted"),
    element("p", money(product.price), "price"),
    button,
  );
  return box;
}

async function loadProducts() {
  const query = category.value ? `?category=${encodeURIComponent(category.value)}` : "";
  try {
    const reply = await fetch(`/api/products${query}`);
    if (!reply.ok) throw new Error(reply.status);
    grid.replaceChildren(...(await reply.json()).map(card));
  } catch {
    grid.textContent = "Products could not be loaded. Please try again.";
  }
}

category.addEventListener("change", loadProducts);
loadProducts();
