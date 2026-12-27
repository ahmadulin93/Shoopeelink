
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("productGrid");
  const search = document.getElementById("search");

  let products = [];
  let activeCategory = "Semua";

  if (!grid) return;

  // Menyesuaikan class HTML dengan CSS
  grid.classList.add("product-grid");

  document.querySelectorAll(".categories button").forEach(btn => {
    btn.classList.add("category-btn");
  });

  if (search) search.classList.add("search-box");

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  function formatPrice(price) {
    if (price === null || price === undefined) return "Cek harga";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(price);
  }

  function renderProducts() {
    const keyword = search ? search.value.toLowerCase().trim() : "";

    const filtered = products.filter(product => {
      const matchCategory =
        activeCategory === "Semua" ||
        product.category === activeCategory;

      const matchSearch =
        (product.name || "").toLowerCase().includes(keyword);

      return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div>🛍️</div>
          <h3>Produk belum tersedia</h3>
          <p>Coba kategori atau kata pencarian lainnya.</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map(product => `
      <article class="product-card">
        <img
          class="product-image"
          src="${escapeHTML(product.image_url || "")}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
          onerror="this.style.display='none'"
        >
        <div class="product-info">
          <p class="product-category">
            ${escapeHTML(product.category || "Lainnya")}
          </p>
          <h3>${escapeHTML(product.name)}</h3>
          <p class="product-price">
            ${formatPrice(product.price)}
          </p>
          <a
            class="buy-btn"
            href="${escapeHTML(product.affiliate_url)}"
            target="_blank"
            rel="noopener noreferrer nofollow"
          >Beli di Shopee →</a>
        </div>
      </article>
    `).join("");
  }

  window.filterProducts = category => {
    activeCategory = category;
    renderProducts();
  };

  if (search) {
    search.addEventListener("input", renderProducts);
  }

  async function loadProducts() {
    try {
      if (
        typeof SUPABASE_URL === "undefined" ||
        typeof SUPABASE_KEY === "undefined" ||
        !SUPABASE_URL ||
        !SUPABASE_KEY
      ) {
        throw new Error("Konfigurasi Supabase belum diisi.");
      }

      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/products?select=id,name,description,price,image_url,affiliate_url,category,is_active,created_at&is_active=eq.true&order=created_at.desc`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil data produk.");
      }

      products = await response.json();
      renderProducts();

    } catch (error) {
      console.error("ShoopeLink:", error);

      grid.innerHTML = `
        <div class="empty-state">
          <h3>Katalog belum dapat dimuat</h3>
          <p>Silakan coba beberapa saat lagi.</p>
        </div>`;
    }
  }

  loadProducts();
});
