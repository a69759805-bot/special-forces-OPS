(() => {
  const STORAGE_KEY = "oqtepa-products-v1";
  const categories = window.OQTEPA_CATEGORIES;
  const defaults = window.OQTEPA_DEFAULT_PRODUCTS;
  const elements = {
    dashboardView: document.getElementById("dashboardView"),
    productsView: document.getElementById("productsView"),
    pageCrumb: document.getElementById("pageCrumb"),
    totalProducts: document.getElementById("totalProducts"),
    activeProducts: document.getElementById("activeProducts"),
    totalCategories: document.getElementById("totalCategories"),
    recentProducts: document.getElementById("recentProducts"),
    productsTable: document.getElementById("productsTable"),
    categoryFilter: document.getElementById("categoryFilter"),
    statusFilter: document.getElementById("statusFilter"),
    productSearch: document.getElementById("productSearch"),
    resultsCount: document.getElementById("resultsCount"),
    emptyState: document.getElementById("emptyState"),
    modal: document.getElementById("productModal"),
    form: document.getElementById("productForm"),
    toast: document.getElementById("toast")
  };
  let products = [];
  let toastTimer;

  function showToast(message, isError) {
    elements.toast.textContent = message;
    elements.toast.classList.toggle("error", Boolean(isError));
    elements.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => elements.toast.classList.remove("show"), 3200);
  }

  function loadProducts() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) {
        products = defaults.map(product => ({ ...product }));
        saveProducts();
        return;
      }
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error("Saqlangan mahsulotlar ro‘yxati noto‘g‘ri.");
      products = parsed;
    } catch (error) {
      products = defaults.map(product => ({ ...product }));
      showToast("Saqlangan ma’lumotlarni o‘qib bo‘lmadi. Standart menyu yuklandi: " + error.message, true);
    }
  }

  function saveProducts(nextProducts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProducts || products));
      return true;
    } catch (error) {
      showToast("O‘zgarishlarni brauzerda saqlab bo‘lmadi: " + error.message, true);
      return false;
    }
  }

  function formatPrice(price) {
    return new Intl.NumberFormat("uz-UZ").format(Number(price)) + " so‘m";
  }

  function categoryName(categoryId) {
    const category = categories.find(item => item.id === categoryId);
    return category ? category.name : "Noma’lum kategoriya";
  }

  function createProductRow(product, includeActions) {
    const row = document.createElement("tr");
    const productCell = document.createElement("td");
    const wrapper = document.createElement("div");
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = "";
    image.loading = "lazy";
    image.onerror = () => { image.hidden = true; };
    const name = document.createElement("span");
    name.textContent = product.name;
    wrapper.className = "product-cell";
    wrapper.append(image, name);
    productCell.appendChild(wrapper);

    const categoryCell = document.createElement("td");
    categoryCell.textContent = categoryName(product.category);
    const priceCell = document.createElement("td");
    priceCell.className = "price-cell";
    priceCell.textContent = formatPrice(product.price);
    const statusCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge " + (product.available ? "active" : "inactive");
    badge.textContent = product.available ? "Faol" : "Nofaol";
    statusCell.appendChild(badge);
    row.append(productCell, categoryCell, priceCell, statusCell);

    if (includeActions) {
      const actionsCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "row-action";
      edit.title = "Tahrirlash";
      edit.setAttribute("aria-label", product.name + " mahsulotini tahrirlash");
      edit.textContent = "✎";
      edit.addEventListener("click", () => openModal(product));
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "row-action";
      toggle.title = product.available ? "Nofaol qilish" : "Faol qilish";
      toggle.setAttribute("aria-label", toggle.title);
      toggle.textContent = product.available ? "◉" : "○";
      toggle.addEventListener("click", () => toggleProduct(product.id));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "row-action delete";
      remove.title = "O‘chirish";
      remove.setAttribute("aria-label", product.name + " mahsulotini o‘chirish");
      remove.textContent = "⌫";
      remove.addEventListener("click", () => deleteProduct(product.id));
      actions.append(edit, toggle, remove);
      actionsCell.appendChild(actions);
      row.appendChild(actionsCell);
    }
    return row;
  }

  function render() {
    const activeCount = products.filter(product => product.available).length;
    elements.totalProducts.textContent = products.length;
    elements.activeProducts.textContent = activeCount;
    elements.totalCategories.textContent = categories.length;
    elements.recentProducts.replaceChildren(...products.slice(-5).reverse().map(product => createProductRow(product, true)));

    const search = elements.productSearch.value.trim().toLocaleLowerCase();
    const category = elements.categoryFilter.value;
    const status = elements.statusFilter.value;
    const filtered = products.filter(product => {
      const matchesSearch = product.name.toLocaleLowerCase().includes(search);
      const matchesCategory = !category || product.category === category;
      const matchesStatus = !status || (status === "active" ? product.available : !product.available);
      return matchesSearch && matchesCategory && matchesStatus;
    });
    elements.productsTable.replaceChildren(...filtered.map(product => createProductRow(product, true)));
    elements.resultsCount.textContent = "Jami " + filtered.length + " ta mahsulot";
    elements.emptyState.hidden = filtered.length !== 0;
  }

  function setView(viewName) {
    const showProducts = viewName === "products";
    elements.dashboardView.classList.toggle("active", !showProducts);
    elements.productsView.classList.toggle("active", showProducts);
    elements.pageCrumb.textContent = showProducts ? "Mahsulotlar" : "Umumiy ko‘rinish";
    document.querySelectorAll(".nav-link").forEach(button => {
      button.classList.toggle("active", button.dataset.view === viewName);
    });
    document.getElementById("adminSidebar").classList.remove("open");
  }

  function fillCategorySelect(select, includeAll) {
    if (!includeAll) select.replaceChildren();
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.icon + " " + category.name;
      select.appendChild(option);
    });
  }

  function openModal(product) {
    elements.form.reset();
    document.getElementById("productId").value = product ? product.id : "";
    document.getElementById("productName").value = product ? product.name : "";
    document.getElementById("productCategory").value = product ? product.category : categories[0].id;
    document.getElementById("productPrice").value = product ? product.price : "";
    document.getElementById("productImage").value = product ? product.image : "";
    document.getElementById("productAvailable").checked = product ? product.available : true;
    document.getElementById("modalTitle").textContent = product ? "Mahsulotni tahrirlash" : "Yangi mahsulot";
    elements.modal.hidden = false;
    document.getElementById("productName").focus();
  }

  function closeModal() {
    elements.modal.hidden = true;
  }

  function toggleProduct(productId) {
    const updatedProducts = products.map(product => product.id === productId ? { ...product, available: !product.available } : product);
    if (saveProducts(updatedProducts)) {
      products = updatedProducts;
      render();
      showToast("Mahsulot holati yangilandi.");
    }
  }

  function deleteProduct(productId) {
    const product = products.find(item => item.id === productId);
    if (!product || !window.confirm("“" + product.name + "” mahsulotini o‘chirmoqchimisiz?")) return;
    const updatedProducts = products.filter(item => item.id !== productId);
    if (saveProducts(updatedProducts)) {
      products = updatedProducts;
      render();
      showToast("Mahsulot o‘chirildi.");
    }
  }

  document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
  document.querySelectorAll("[data-show-products]").forEach(button => button.addEventListener("click", () => setView("products")));
  document.querySelectorAll("[data-open-product]").forEach(button => button.addEventListener("click", () => openModal()));
  elements.productSearch.addEventListener("input", render);
  elements.categoryFilter.addEventListener("change", render);
  elements.statusFilter.addEventListener("change", render);
  document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("adminSidebar").classList.toggle("open"));
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("cancelModal").addEventListener("click", closeModal);
  elements.modal.addEventListener("click", event => { if (event.target === elements.modal) closeModal(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
  elements.form.addEventListener("submit", event => {
    event.preventDefault();
    if (!elements.form.reportValidity()) return;
    const id = document.getElementById("productId").value;
    const product = {
      id: id || "product-" + Date.now().toString(36),
      name: document.getElementById("productName").value.trim(),
      category: document.getElementById("productCategory").value,
      price: Number(document.getElementById("productPrice").value),
      image: document.getElementById("productImage").value.trim(),
      available: document.getElementById("productAvailable").checked
    };
    if (!product.name || !Number.isFinite(product.price) || product.price < 1 || !categories.some(item => item.id === product.category)) {
      showToast("Mahsulot ma’lumotlarini tekshirib qayta kiriting.", true);
      return;
    }
    const updatedProducts = id ? products.map(item => item.id === id ? product : item) : [...products, product];
    if (saveProducts(updatedProducts)) {
      products = updatedProducts;
      render();
      closeModal();
      showToast(id ? "Mahsulot ma’lumotlari saqlandi." : "Yangi mahsulot qo‘shildi.");
    }
  });

  fillCategorySelect(elements.categoryFilter, true);
  fillCategorySelect(document.getElementById("productCategory"), false);
  loadProducts();
  render();
})();
