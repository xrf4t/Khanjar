document.addEventListener("alpine:init", () => {
  Alpine.store("shop", {
    cart: JSON.parse(localStorage.getItem("khanjar_cart") || "[]"),
    searchOpen: false,
    cartDrawerOpen: false,
    mobileMenuOpen: false,
    searchQuery: "",

    saveCart() {
      localStorage.setItem("khanjar_cart", JSON.stringify(this.cart));
    },

    get cartCount() {
      return this.cart.reduce((sum, item) => sum + item.qty, 0);
    },

    get cartSubtotal() {
      return this.cart.reduce((sum, item) => {
        const gift = item.giftBox ? window.KHANJAR_CONFIG.giftBoxPrice : 0;
        return sum + (item.price + gift) * item.qty;
      }, 0);
    },

    addToCart(product, variant = null, qty = 1, giftBox = false, openDrawer = true) {
      if (!product.inStock) return;
      const v = variant || product.variants[1] || product.variants[0];
      const key = `${product.id}-${v.hash}`;
      const existing = this.cart.find((i) => i.key === key);
      if (existing) {
        existing.qty += qty;
        if (giftBox) existing.giftBox = true;
      } else {
        this.cart.push({
          key,
          id: product.id,
          slug: product.slug,
          name: product.name,
          size: v.size,
          sku: v.sku,
          price: v.price,
          image: product.image,
          qty,
          giftBox
        });
      }
      this.saveCart();
      if (openDrawer) this.cartDrawerOpen = true;
    },

    updateQty(key, delta) {
      const item = this.cart.find((i) => i.key === key);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        this.cart = this.cart.filter((i) => i.key !== key);
      }
      this.saveCart();
    },

    toggleGiftBox(key) {
      const item = this.cart.find((i) => i.key === key);
      if (!item) return;
      item.giftBox = !item.giftBox;
      this.saveCart();
    },

    removeItem(key) {
      this.cart = this.cart.filter((i) => i.key !== key);
      this.saveCart();
    },

    clearCart() {
      this.cart = [];
      this.saveCart();
    },

    get searchResults() {
      const q = this.searchQuery.trim().toLowerCase();
      if (!q) return { products: window.KHANJAR_PRODUCTS.slice(0, 4), categories: window.KHANJAR_CATEGORIES };
      return {
        products: window.KHANJAR_PRODUCTS.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.shortNotes.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        ),
        categories: window.KHANJAR_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q))
      };
    },

    whatsappOrderUrl(customText = "") {
      const text =
        customText ||
        `Hello KHANJAR, I would like to order:\n` +
          this.cart
            .map(
              (i) =>
                `- ${i.name} (${i.size}) x${i.qty}${i.giftBox ? " + Gift Box" : ""} = ৳ ${(i.price + (i.giftBox ? 50 : 0)) * i.qty}`
            )
            .join("\n") +
          `\nSubtotal: ৳ ${this.cartSubtotal}`;
      return `https://wa.me/${window.KHANJAR_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
    }
  });
});

window.KhanjarHome = () => ({
  config: window.KHANJAR_CONFIG,
  categories: window.KHANJAR_CATEGORIES,
  bestsellers: window.KHANJAR_PRODUCTS.filter((p) => p.bestseller),
  testimonials: window.KHANJAR_TESTIMONIALS,
  collectionNames: ["Sweet Type", "Female", "Traditional Type", "Perfume Type"],
  productsByCollection(catName) {
    return window.KHANJAR_PRODUCTS.filter((p) => p.categories.includes(catName) || p.category === catName);
  },
  init() {
    this.$nextTick(() => {
      if (window.Swiper) {
        new Swiper(".hero-swiper", {
          loop: true,
          autoplay: { delay: 4500, disableOnInteraction: false },
          pagination: { el: ".hero-pagination", clickable: true }
        });
        new Swiper(".bestsellers-swiper", {
          slidesPerView: 1.2,
          spaceBetween: 16,
          autoplay: { delay: 3800, disableOnInteraction: false },
          breakpoints: {
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 4 }
          }
        });
      }
    });
  }
});

window.KhanjarCatalog = () => ({
  config: window.KHANJAR_CONFIG,
  categories: window.KHANJAR_CATEGORIES,
  selectedCategory: new URLSearchParams(window.location.search).get("category") || "",
  searchTerm: new URLSearchParams(window.location.search).get("query") || "",
  maxPrice: 1600,
  sortBy: "default",
  get filteredProducts() {
    let list = window.KHANJAR_PRODUCTS.filter((p) => {
      const basePrice = p.variants[0].price;
      const matchesCat =
        !this.selectedCategory ||
        p.category.toLowerCase() === this.selectedCategory.toLowerCase() ||
        p.categories.some((c) => c.toLowerCase() === this.selectedCategory.toLowerCase());
      const matchesQuery =
        !this.searchTerm ||
        p.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        p.shortNotes.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesCat && matchesQuery && basePrice <= this.maxPrice;
    });
    if (this.sortBy === "price-asc") list = [...list].sort((a, b) => a.variants[0].price - b.variants[0].price);
    if (this.sortBy === "price-desc") list = [...list].sort((a, b) => b.variants[0].price - a.variants[0].price);
    return list;
  },
  countForCategory(name) {
    return window.KHANJAR_PRODUCTS.filter((p) => p.categories.includes(name) || p.category === name).length;
  }
});

window.KhanjarProduct = () => ({
  config: window.KHANJAR_CONFIG,
  product: null,
  selectedVariant: null,
  activeImage: "",
  qty: 1,
  giftBox: false,
  activeTab: "description",
  init() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug") || window.KHANJAR_PRODUCTS[0].slug;
    this.product = window.KHANJAR_PRODUCTS.find((p) => p.slug === slug) || window.KHANJAR_PRODUCTS[0];
    const vHash = params.get("variant");
    this.selectedVariant =
      this.product.variants.find((v) => v.hash === vHash) || this.product.variants[1] || this.product.variants[0];
    this.activeImage = this.product.gallery[0] || this.product.image;
  },
  selectVariant(v) {
    this.selectedVariant = v;
    const url = new URL(window.location.href);
    url.searchParams.set("variant", v.hash);
    window.history.replaceState({}, "", url);
  },
  get relatedProducts() {
    if (!this.product) return [];
    return window.KHANJAR_PRODUCTS.filter((p) => p.id !== this.product.id).slice(0, 4);
  }
});
