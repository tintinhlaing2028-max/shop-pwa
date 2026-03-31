let products = JSON.parse(localStorage.getItem("products")) || [];

const form = document.getElementById("productForm");
const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

// Explicit input references (important fix)
const nameInput = document.getElementById("name");
const skuInput = document.getElementById("sku");
const categoryInput = document.getElementById("category");
const costInput = document.getElementById("costPrice");
const sellInput = document.getElementById("sellPrice");
const stockInput = document.getElementById("stock");
const editIndexInput = document.getElementById("editIndex");

function saveToStorage() {
  localStorage.setItem("products", JSON.stringify(products));
}

function updateDashboard() {
  document.getElementById("totalProducts").textContent = products.length;

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  document.getElementById("totalStock").textContent = totalStock;

  const totalProfit = products.reduce((sum, p) =>
    sum + ((p.sellPrice - p.costPrice) * p.stock), 0);

  document.getElementById("totalProfit").textContent =
    "$" + totalProfit.toFixed(2);

  document.getElementById("lowStockCount").textContent =
    products.filter(p => p.stock < 5).length;
}

function updateCategoryFilter() {
  const categories = [...new Set(products.map(p => p.category))];

  categoryFilter.innerHTML = `<option value="">All Categories</option>`;

  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });
}

function renderProducts(search = "", category = "") {
  productList.innerHTML = "";

  products
    .filter(p =>
      (p.name.toLowerCase().includes(search.toLowerCase()) ||
       p.sku.toLowerCase().includes(search.toLowerCase())) &&
      (category === "" || p.category === category)
    )
    .forEach((product, index) => {

      const profit = (product.sellPrice - product.costPrice) * product.stock;

      const div = document.createElement("div");
      div.className = "product-card";
      if (product.stock < 5) div.classList.add("low-stock");

      div.innerHTML = `
        <strong>${product.name}</strong><br>
        SKU: ${product.sku}<br>
        Category: ${product.category}<br>
        Cost: $${product.costPrice}<br>
        Sell: $${product.sellPrice}<br>
        Stock: ${product.stock}<br>
        Profit: $${profit.toFixed(2)}<br><br>
        <div class="product-actions">
          <button onclick="editProduct(${index})">Edit</button>
          <button onclick="deleteProduct(${index})">Delete</button>
          <button onclick="adjustStock(${index})">Adjust</button>
        </div>
      `;

      productList.appendChild(div);
    });

  updateDashboard();
  updateCategoryFilter();
}
form.addEventListener("submit", function(e) {
  e.preventDefault();

  const product = {
    name: nameInput.value,
    sku: skuInput.value,
    category: categoryInput.value,
    costPrice: Number(costInput.value),
    sellPrice: Number(sellInput.value),
    stock: Number(stockInput.value)
  };

  const editIndex = editIndexInput.value;

  if (editIndex === "") {
    products.push(product);
  } else {
    products[editIndex] = product;
    editIndexInput.value = "";
    document.getElementById("formTitle").textContent = "Add Product";
  }

  saveToStorage();
  form.reset();
  renderProducts();
});

function editProduct(index) {
  const p = products[index];

  nameInput.value = p.name;
  skuInput.value = p.sku;
  categoryInput.value = p.category;
  costInput.value = p.costPrice;
  sellInput.value = p.sellPrice;
  stockInput.value = p.stock;

  editIndexInput.value = index;
  document.getElementById("formTitle").textContent = "Edit Product";
}

function deleteProduct(index) {
  if (confirm("Delete this product?")) {
    products.splice(index, 1);
    saveToStorage();
    renderProducts();
  }
}

function adjustStock(index) {
  const amount = prompt("Enter stock adjustment (+ or -):");
  if (!amount) return;

  products[index].stock += Number(amount);
  saveToStorage();
  renderProducts();
}

searchInput.addEventListener("input", () => {
  renderProducts(searchInput.value, categoryFilter.value);
});

categoryFilter.addEventListener("change", () => {
  renderProducts(searchInput.value, categoryFilter.value);
});

renderProducts();