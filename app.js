const productList = document.getElementById("product-list");
const categoryList = document.getElementById("category-list");
const sortList = document.getElementById("sort-list");
const statusBox = document.getElementById("status");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartMessage = document.getElementById("cart-message");
const orderButton = document.getElementById("order-button");

let products = [];
let cart = [];
let currentCategory = "all";
let currentSort = "default";

const USD_TO_SEK = 9.5;

const cosmeticsCategories = ["beauty", "skin-care", "fragrances"];
const categoryNames = {
  "beauty": "Smink",
  "skin-care": "Hudvård",
  "fragrances": "Parfym"
};

const sorters = {
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "title-asc": (a, b) => a.title.localeCompare(b.title, "sv"),
  "title-desc": (a, b) => b.title.localeCompare(a.title, "sv")
};

const formatPrice = (value) => `${value.toLocaleString("sv-SE")} kr`;

const isCosmetics = (product) => cosmeticsCategories.includes(product.category);

const toShopProduct = (p) => ({
  id: p.id,
  title: p.title,
  brand: p.brand ?? "",
  category: p.category,
  price: Math.round(p.price * USD_TO_SEK),
  image: p.thumbnail
});

const getVisibleProducts = (list, category, sortKey) => {
  const filtered = list.filter((p) => category === "all" || p.category === category);
  const compare = sorters[sortKey];
  return compare ? [...filtered].sort(compare) : filtered;
};

const addItem = (cartList, product) => {
  const existing = cartList.find((item) => item.id === product.id);
  if (!existing) {
    return [...cartList, { id: product.id, title: product.title, price: product.price, amount: 1 }];
  }
  return cartList.map((item) =>
    item.id === product.id ? { ...item, amount: item.amount + 1 } : item
  );
};

const reduceItem = (cartList, productId) =>
  cartList
    .map((item) => (item.id === productId ? { ...item, amount: item.amount - 1 } : item))
    .filter((item) => item.amount > 0);

const removeItem = (cartList, productId) =>
  cartList.filter((item) => item.id !== productId);

const getCartTotal = (cartList) => {
  let total = 0;
  for (const item of cartList) {
    total += item.price * item.amount;
  }
  return total;
};

const fetchProducts = async () => {
  const response = await fetch("https://dummyjson.com/products?limit=0");
  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }
  const data = await response.json();
  if (!Array.isArray(data.products)) {
    throw new Error("Unexpected response from server");
  }
  return data.products.filter(isCosmetics).map(toShopProduct);
};

const showStatus = (text, isError) => {
  statusBox.textContent = text;
  statusBox.className = isError ? "error" : "";
};

const createButton = (text, className, onClick) => {
  const button = document.createElement("button");
  button.textContent = text;
  button.className = className;
  button.addEventListener("click", onClick);
  return button;
};

const handleAdd = (productId) => {
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  cart = addItem(cart, product);
  cartMessage.textContent = "";
  renderCart();
};

const handleReduce = (productId) => {
  cart = reduceItem(cart, productId);
  renderCart();
};

const handleRemove = (productId) => {
  cart = removeItem(cart, productId);
  renderCart();
};

const createCartRow = (item) => {
  const listItem = document.createElement("li");
  listItem.className = "cart-item";
  listItem.innerHTML = `
    <p class="cart-item-title">${item.title}</p>
    <div class="cart-item-row"></div>`;

  const amount = document.createElement("span");
  amount.textContent = item.amount;
  const sum = document.createElement("span");
  sum.className = "sum";
  sum.textContent = formatPrice(item.price * item.amount);

  listItem
    .querySelector(".cart-item-row")
    .append(
      createButton("−", "qty-btn", () => handleReduce(item.id)),
      amount,
      createButton("+", "qty-btn", () => handleAdd(item.id)),
      createButton("Ta bort", "remove-btn", () => handleRemove(item.id)),
      sum
    );
  return listItem;
};

const renderCart = () => {
  cartItems.innerHTML = "";
  if (cart.length === 0) {
    cartItems.innerHTML = `<li class="cart-empty">Varukorgen är tom.</li>`;
  }
  for (const item of cart) {
    cartItems.appendChild(createCartRow(item));
  }
  cartTotal.textContent = formatPrice(getCartTotal(cart));
};

const createProductCard = (product) => {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <img src="${product.image}" alt="${product.title}" loading="lazy">
    <div class="card-body">
      ${product.brand ? `<p class="brand">${product.brand}</p>` : ""}
      <h3>${product.title}</h3>
      <p class="category">${categoryNames[product.category]}</p>
      <p class="price">${formatPrice(product.price)}</p>
    </div>`;
  card
    .querySelector(".card-body")
    .appendChild(createButton("Lägg i varukorg", "btn", () => handleAdd(product.id)));
  return card;
};

const renderProducts = () => {
  if (products.length === 0) return;
  const visible = getVisibleProducts(products, currentCategory, currentSort);
  productList.innerHTML = "";
  showStatus(visible.length === 0 ? "Inga produkter hittades." : "", false);
  for (const product of visible) {
    productList.appendChild(createProductCard(product));
  }
};

const bindFilterItem = (item, list, onSelect) => {
  item.tabIndex = 0;
  item.addEventListener("click", () => {
    list.querySelectorAll(".filter-item").forEach((li) => li.classList.remove("active"));
    item.classList.add("active");
    onSelect(item.dataset.value);
  });
  item.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      item.click();
    }
  });
};

const selectCategory = (value) => {
  currentCategory = value;
  renderProducts();
};

const selectSort = (value) => {
  currentSort = value;
  renderProducts();
};

const fillCategories = () => {
  categoryList
    .querySelectorAll(".filter-item:not([data-value='all'])")
    .forEach((item) => item.remove());

  for (const category of cosmeticsCategories) {
    const item = document.createElement("li");
    item.className = "filter-item";
    item.dataset.value = category;
    item.textContent = categoryNames[category];
    bindFilterItem(item, categoryList, selectCategory);
    categoryList.appendChild(item);
  }
};

const loadProducts = async () => {
  showStatus("Laddar produkter…", false);
  try {
    products = await fetchProducts();
    showStatus("", false);
    fillCategories();
    renderProducts();
  } catch (error) {
    console.error("Fetch failed:", error.message);
    showStatus("Kunde inte hämta produkterna. ", true);
    statusBox.appendChild(createButton("Försök igen", "btn", loadProducts));
  }
};

orderButton.addEventListener("click", () => {
  if (cart.length === 0) {
    cartMessage.textContent = "Varukorgen är tom. Lägg till en produkt först.";
    return;
  }
  const total = formatPrice(getCartTotal(cart));
  cart = [];
  renderCart();
  alert(`Tack för din beställning! Totalt: ${total}. Din varukorg är nu tömd.`);
});

categoryList.querySelectorAll(".filter-item").forEach((item) => bindFilterItem(item, categoryList, selectCategory));
sortList.querySelectorAll(".filter-item").forEach((item) => bindFilterItem(item, sortList, selectSort));

renderCart();
loadProducts();