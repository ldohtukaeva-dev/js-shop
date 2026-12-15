
// Select HTML elements
const productsContainer = document.getElementById("products");
const categoryFilter = document.getElementById("category-filter");
const sortFilter = document.getElementById("sort-filter");
const cartContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const totalElement = document.getElementById("total");
const checkoutButton = document.getElementById("checkout");

// Store products and cart
let products = [];
let cart = [];

// Fetch products from API
async function getProducts() {
    try {
        productsContainer.textContent = "Loading products...";

    const response = await fetch(
            "https://fakestoreapi.com/products"
        );

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        products = await response.json();

        displayCategories();
        displayProducts(products);

    } catch (error) {
        productsContainer.textContent =
            "Something went wrong: " + error.message;
    }
}

// Display categories
function displayCategories() {
    const categories = [
        ...new Set(products.map(product => product.category))
    ];

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// Display products
function displayProducts(productList) {
    productsContainer.innerHTML = "";

    if (productList.length === 0) {
        productsContainer.textContent = "No products found.";
        return;
    }

    productList.forEach(product => {
        const card = document.createElement("div");
        card.className = "product";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.title;

        const title = document.createElement("h3");
        title.textContent = product.title;

        const price = document.createElement("p");
        price.textContent = "$" + product.price.toFixed(2);

        const button = document.createElement("button");
        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {
            addToCart(product.id);
        });

        card.append(image, title, price, button);
        productsContainer.appendChild(card);
    });
}

// Filter products by category
function filterProducts() {
    const selectedCategory = categoryFilter.value;

    let filteredProducts = products;

    if (selectedCategory !== "all") {
        filteredProducts = products.filter(product =>
            product.category === selectedCategory
        );
    }

    sortProducts(filteredProducts);
}

// Sort products
function sortProducts(productList) {
    const sortValue = sortFilter.value;

    let sortedProducts = [...productList];

    if (sortValue === "low") {
        sortedProducts.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "high") {
        sortedProducts.sort((a, b) => b.price - a.price);
    }

    if (sortValue === "az") {
        sortedProducts.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    }

    displayProducts(sortedProducts);
}

// Add product to cart
function addToCart(productId) {
    const existingProduct = cart.find(item =>
        item.id === productId
    );

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        const product = products.find(item =>
            item.id === productId
        );

        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
}

// Update cart
function updateCart() {
    cartContainer.innerHTML = "";

    cart.forEach(item => {
        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const name = document.createElement("span");
        name.textContent = item.title;

        const quantity = document.createElement("span");
        quantity.textContent = "Quantity: " + item.quantity;

        const price = document.createElement("span");
        price.textContent =
            "$" + (item.price * item.quantity).toFixed(2);

        const decreaseButton = document.createElement("button");
        decreaseButton.textContent = "-";
        decreaseButton.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        const increaseButton = document.createElement("button");
        increaseButton.textContent = "+";
        increaseButton.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        cartItem.append(
            name,
            decreaseButton,
            quantity,
            increaseButton,
            price
        );

        cartContainer.appendChild(cartItem);
    });

    // Calculate total quantity
    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    // Calculate total price
    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    cartCount.textContent = count;
    totalElement.textContent = total.toFixed(2);
}

// Change product quantity
function changeQuantity(productId, amount) {
    const product = cart.find(item => item.id === productId);

    if (!product) return;

    product.quantity += amount;

    if (product.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }

    updateCart();
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    alert("Thank you for your order!");

    cart = [];
    updateCart();
}

// Event listeners
categoryFilter.addEventListener("change", filterProducts);
sortFilter.addEventListener("change", filterProducts);
checkoutButton.addEventListener("click", checkout);

// Start webshop
getProducts();
