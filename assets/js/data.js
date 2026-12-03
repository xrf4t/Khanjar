window.KHANJAR_CONFIG = {
  brandName: "KHANJAR",
  tagline: "BORN TO LUXURY",
  address: "Keraniganj, Dhaka.",
  phone: "01886676559",
  whatsappNumber: "8801886676559",
  email: "contact@khanjarperfumes.com",
  currency: "৳",
  giftBoxPrice: 50,
  freeDeliveryThreshold: 2000,
  noticeText: "KHANJAR — BORN TO LUXURY • FREE DELIVERY ON ORDERS OVER ৳ 2,000 • CALL OR WHATSAPP: 01886676559 • KERANIGANJ, DHAKA"
};

// Reusable crisp SVG artwork data URIs for bottles so the site works 100% offline & on GitHub Pages
function makeBottleSvg(accent, liquid, labelTitle) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#faf8f3"/>
        <stop offset="100%" stop-color="#efe9dc"/>
      </linearGradient>
      <linearGradient id="cap" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#8d6c28"/>
        <stop offset="50%" stop-color="#e3c16f"/>
        <stop offset="100%" stop-color="#8d6c28"/>
      </linearGradient>
      <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${liquid}" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0.98"/>
      </linearGradient>
    </defs>
    <rect width="400" height="460" fill="url(#bg)"/>
    <ellipse cx="200" cy="408" rx="95" ry="14" fill="#141612" opacity="0.12"/>
    <rect x="166" y="72" width="68" height="54" rx="6" fill="url(#cap)"/>
    <rect x="176" y="126" width="48" height="22" fill="#c9a24d"/>
    <rect x="108" y="148" width="184" height="252" rx="22" fill="#ffffff" stroke="#d9cfb8" stroke-width="4"/>
    <rect x="118" y="170" width="164" height="220" rx="16" fill="url(#liq)"/>
    <rect x="134" y="218" width="132" height="114" rx="8" fill="#141612" stroke="#d4af55" stroke-width="2"/>
    <text x="200" y="256" text-anchor="middle" font-family="Georgia, serif" font-size="13" letter-spacing="3" fill="#d4af55">KHANJAR</text>
    <line x1="154" y1="268" x2="246" y2="268" stroke="#d4af55" stroke-width="1" opacity="0.6"/>
    <text x="200" y="294" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="14" fill="#faf8f3">${labelTitle}</text>
    <text x="200" y="316" text-anchor="middle" font-family="sans-serif" font-size="10" letter-spacing="2" fill="#c9a24d">EXTRAIT DE PARFUM</text>
  </svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

window.KHANJAR_CATEGORIES = [
  { id: "male", name: "Male", slug: "male", description: "Bold woody, leather & smoky oud signatures" },
  { id: "female", name: "Female", slug: "female", description: "Elegant floral, musk & velvety vanilla blends" },
  { id: "fresh", name: "Fresh", slug: "fresh", description: "Crisp citrus, aquatic & airy everyday scents" },
  { id: "sweet-type", name: "Sweet Type", slug: "sweet-type", description: "Warm gourmand, amber, honey & caramel notes" },
  { id: "traditional-type", name: "Traditional Type", slug: "traditional-type", description: "Pure attar, aged agarwood, saffron & rose" },
  { id: "perfume-type", name: "Perfume Type", slug: "perfume-type", description: "Modern long-lasting designer-inspired extraits" }
];

window.KHANJAR_PRODUCTS = [
  {
    id: 1,
    slug: "oud-vanilla-royal",
    name: "Oud Vanilla Royal",
    skuPrefix: "KHJ-OVR",
    category: "Sweet Type",
    categories: ["Sweet Type", "Male", "Traditional Type"],
    tags: ["Bestseller", "Long Lasting", "Winter"],
    bestseller: true,
    inStock: true,
    rating: 4.9,
    reviewCount: 42,
    shortNotes: "Smoky Cambodian Oud, Madagascar Vanilla, Warm Amber",
    longevity: "10–14 Hours",
    projection: "Strong",
    description: "Oud Vanilla Royal balances deep aged oud wood with creamy Madagascar vanilla and golden amber resin, crafted for evening wear and special occasions.",
    image: makeBottleSvg("#4b2e16", "#b57c3c", "OUD VANILLA"),
    gallery: [
      makeBottleSvg("#4b2e16", "#b57c3c", "OUD VANILLA"),
      makeBottleSvg("#2c1b0e", "#9a6328", "6 ML / 12 ML"),
      makeBottleSvg("#633e1f", "#cfa058", "ROYAL EXTRAIT")
    ],
    variants: [
      { hash: "ovr-6ml", size: "6 ML", price: 550, oldPrice: 650, sku: "KHJ-OVR-6" },
      { hash: "ovr-12ml", size: "12 ML", price: 950, oldPrice: 1150, sku: "KHJ-OVR-12" },
      { hash: "ovr-15ml", size: "15 ML", price: 1190, oldPrice: 1390, sku: "KHJ-OVR-15" }
    ],
    reviews: [
      { author: "Tanvir Ahmed", date: "Nov 18, 2026", rating: 5, comment: "Amazing longevity! Easily lasts 12+ hours on clothes." },
      { author: "Farhana Islam", date: "Nov 04, 2026", rating: 5, comment: "Rich vanilla and smooth oud without being harsh." }
    ]
  },
  {
    id: 2,
    slug: "sultan-amber-musk",
    name: "Sultan Amber Musk",
    skuPrefix: "KHJ-SAM",
    category: "Traditional Type",
    categories: ["Traditional Type", "Male"],
    tags: ["Attar", "Traditional", "Gift"],
    bestseller: true,
    inStock: true,
    rating: 4.8,
    reviewCount: 31,
    shortNotes: "Golden Amber, White Musk, Saffron, Sandalwood",
    longevity: "12+ Hours",
    projection: "Moderate to Strong",
    description: "A regal traditional attar oil blending Kashmiri saffron and silky white musk over a warm sandalwood base.",
    image: makeBottleSvg("#6b4410", "#d49a3a", "SULTAN AMBER"),
    gallery: [
      makeBottleSvg("#6b4410", "#d49a3a", "SULTAN AMBER"),
      makeBottleSvg("#4f3109", "#b87f24", "PURE ATTAR")
    ],
    variants: [
      { hash: "sam-6ml", size: "6 ML", price: 480, oldPrice: 550, sku: "KHJ-SAM-6" },
      { hash: "sam-12ml", size: "12 ML", price: 890, oldPrice: 1020, sku: "KHJ-SAM-12" },
      { hash: "sam-15ml", size: "15 ML", price: 1090, oldPrice: 1250, sku: "KHJ-SAM-15" }
    ],
    reviews: [
      { author: "Mahmud Hasan", date: "Oct 29, 2026", rating: 5, comment: "Classic Jummah & festive fragrance. Very refined." }
    ]
  },
  {
    id: 3,
    slug: "velvet-rose-elixir",
    name: "Velvet Rose Elixir",
    skuPrefix: "KHJ-VRE",
    category: "Female",
    categories: ["Female", "Sweet Type"],
    tags: ["Floral", "Gift", "Evening"],
    bestseller: true,
    inStock: true,
    rating: 4.9,
    reviewCount: 27,
    shortNotes: "Damask Rose, Praline, Pink Pepper, Cashmere Wood",
    longevity: "8–12 Hours",
    projection: "Moderate",
    description: "Velvet Rose Elixir pairs lush Damask rose petals with delicate praline sweetness and soft cashmere musk.",
    image: makeBottleSvg("#6b1d36", "#c24b6e", "VELVET ROSE"),
    gallery: [
      makeBottleSvg("#6b1d36", "#c24b6e", "VELVET ROSE"),
      makeBottleSvg("#4d1225", "#a63657", "ELIXIR")
    ],
    variants: [
      { hash: "vre-6ml", size: "6 ML", price: 520, oldPrice: 600, sku: "KHJ-VRE-6" },
      { hash: "vre-12ml", size: "12 ML", price: 920, oldPrice: 1050, sku: "KHJ-VRE-12" },
      { hash: "vre-15ml", size: "15 ML", price: 1150, oldPrice: 1300, sku: "KHJ-VRE-15" }
    ],
    reviews: [
      { author: "Nusrat Jahan", date: "Nov 12, 2026", rating: 5, comment: "Soft, classy and not overpowering. Perfect gift box too." }
    ]
  },
  {
    id: 4,
    slug: "ocean-bergamot-breeze",
    name: "Ocean Bergamot Breeze",
    skuPrefix: "KHJ-OBB",
    category: "Fresh",
    categories: ["Fresh", "Male", "Perfume Type"],
    tags: ["Daily Wear", "Summer", "Office"],
    bestseller: true,
    inStock: true,
    rating: 4.7,
    reviewCount: 19,
    shortNotes: "Calabrian Bergamot, Sea Salt, Ambroxan, Cedar",
    longevity: "7–9 Hours",
    projection: "Crisp & Airy",
    description: "Built for Dhaka heat and everyday office wear, Ocean Bergamot Breeze opens with sparkling citrus and settles into clean ambroxan.",
    image: makeBottleSvg("#164a5b", "#3d97b5", "OCEAN BREEZE"),
    gallery: [
      makeBottleSvg("#164a5b", "#3d97b5", "OCEAN BREEZE")
    ],
    variants: [
      { hash: "obb-6ml", size: "6 ML", price: 420, oldPrice: 480, sku: "KHJ-OBB-6" },
      { hash: "obb-12ml", size: "12 ML", price: 780, oldPrice: 890, sku: "KHJ-OBB-12" },
      { hash: "obb-15ml", size: "15 ML", price: 960, oldPrice: 1100, sku: "KHJ-OBB-15" }
    ],
    reviews: []
  },
  {
    id: 5,
    slug: "midnight-leather-oud",
    name: "Midnight Leather Oud",
    skuPrefix: "KHJ-MLO",
    category: "Male",
    categories: ["Male", "Perfume Type"],
    tags: ["Bold", "Signature", "Winter"],
    bestseller: false,
    inStock: true,
    rating: 4.9,
    reviewCount: 24,
    shortNotes: "Tuscan Leather, Black Cardamom, Smoky Oud, Vetiver",
    longevity: "12–16 Hours",
    projection: "Beast Mode",
    description: "A commanding masculine extrait combining spiced cardamom, supple dark leather, and earthy vetiver.",
    image: makeBottleSvg("#1c1f24", "#4d5563", "MIDNIGHT OUD"),
    gallery: [
      makeBottleSvg("#1c1f24", "#4d5563", "MIDNIGHT OUD")
    ],
    variants: [
      { hash: "mlo-6ml", size: "6 ML", price: 590, oldPrice: 690, sku: "KHJ-MLO-6" },
      { hash: "mlo-12ml", size: "12 ML", price: 1050, oldPrice: 1220, sku: "KHJ-MLO-12" },
      { hash: "mlo-15ml", size: "15 ML", price: 1290, oldPrice: 1490, sku: "KHJ-MLO-15" }
    ],
    reviews: []
  },
  {
    id: 6,
    slug: "honey-tonka-noir",
    name: "Honey Tonka Noir",
    skuPrefix: "KHJ-HTN",
    category: "Sweet Type",
    categories: ["Sweet Type", "Perfume Type"],
    tags: ["Sweet", "Date Night", "Winter"],
    bestseller: false,
    inStock: true,
    rating: 4.8,
    reviewCount: 15,
    shortNotes: "Wild Honey, Roasted Tonka Bean, Cinnamon, Tobacco Leaf",
    longevity: "10–12 Hours",
    projection: "Strong",
    description: "Warm golden honey drizzled over roasted tonka bean and spiced tobacco leaf for an unforgettable evening trail.",
    image: makeBottleSvg("#5e3611", "#c97d28", "HONEY TONKA"),
    gallery: [
      makeBottleSvg("#5e3611", "#c97d28", "HONEY TONKA")
    ],
    variants: [
      { hash: "htn-6ml", size: "6 ML", price: 540, oldPrice: null, sku: "KHJ-HTN-6" },
      { hash: "htn-12ml", size: "12 ML", price: 960, oldPrice: 1080, sku: "KHJ-HTN-12" },
      { hash: "htn-15ml", size: "15 ML", price: 1180, oldPrice: 1320, sku: "KHJ-HTN-15" }
    ],
    reviews: []
  },
  {
    id: 7,
    slug: "jasmine-white-tea",
    name: "Jasmine White Tea",
    skuPrefix: "KHJ-JWT",
    category: "Female",
    categories: ["Female", "Fresh"],
    tags: ["Floral", "Office", "Daily Wear"],
    bestseller: false,
    inStock: true,
    rating: 4.8,
    reviewCount: 14,
    shortNotes: "Sambac Jasmine, White Tea, Pear Blossom, Clean Musk",
    longevity: "7–10 Hours",
    projection: "Moderate",
    description: "Delicate white tea leaves steeped with fresh jasmine blossoms and crisp pear for effortless daytime elegance.",
    image: makeBottleSvg("#4c5b3e", "#8fa679", "JASMINE TEA"),
    gallery: [
      makeBottleSvg("#4c5b3e", "#8fa679", "JASMINE TEA")
    ],
    variants: [
      { hash: "jwt-6ml", size: "6 ML", price: 460, oldPrice: 520, sku: "KHJ-JWT-6" },
      { hash: "jwt-12ml", size: "12 ML", price: 840, oldPrice: 950, sku: "KHJ-JWT-12" },
      { hash: "jwt-15ml", size: "15 ML", price: 1020, oldPrice: 1150, sku: "KHJ-JWT-15" }
    ],
    reviews: []
  },
  {
    id: 8,
    slug: "royal-mukhallat-reserve",
    name: "Royal Mukhallat Reserve",
    skuPrefix: "KHJ-RMR",
    category: "Traditional Type",
    categories: ["Traditional Type", "Sweet Type"],
    tags: ["Attar", "Traditional", "Gift"],
    bestseller: false,
    inStock: true,
    rating: 5.0,
    reviewCount: 22,
    shortNotes: "Taif Rose, Aged Dehn Al Oud, Red Saffron, Labdanum",
    longevity: "14+ Hours",
    projection: "Strong",
    description: "An opulent Middle Eastern mukhallat crafted with Taif rose and aged oud oil for ceremonial elegance.",
    image: makeBottleSvg("#4a2511", "#a85d2e", "MUKHALLAT"),
    gallery: [
      makeBottleSvg("#4a2511", "#a85d2e", "MUKHALLAT")
    ],
    variants: [
      { hash: "rmr-6ml", size: "6 ML", price: 650, oldPrice: 750, sku: "KHJ-RMR-6" },
      { hash: "rmr-12ml", size: "12 ML", price: 1180, oldPrice: 1350, sku: "KHJ-RMR-12" },
      { hash: "rmr-15ml", size: "15 ML", price: 1450, oldPrice: 1650, sku: "KHJ-RMR-15" }
    ],
    reviews: []
  },
  {
    id: 9,
    slug: "azure-neroli-elixir",
    name: "Azure Neroli Elixir",
    skuPrefix: "KHJ-ANE",
    category: "Perfume Type",
    categories: ["Perfume Type", "Fresh", "Female"],
    tags: ["Summer", "Fresh", "Daily Wear"],
    bestseller: false,
    inStock: true,
    rating: 4.7,
    reviewCount: 11,
    shortNotes: "Tunisian Neroli, Mandarin Zest, White Cedar, Musk",
    longevity: "8–10 Hours",
    projection: "Moderate",
    description: "Sun-drenched neroli and sparkling mandarin over clean white cedarwood.",
    image: makeBottleSvg("#2b4b6f", "#5e8ec2", "AZURE NEROLI"),
    gallery: [
      makeBottleSvg("#2b4b6f", "#5e8ec2", "AZURE NEROLI")
    ],
    variants: [
      { hash: "ane-6ml", size: "6 ML", price: 470, oldPrice: 540, sku: "KHJ-ANE-6" },
      { hash: "ane-12ml", size: "12 ML", price: 860, oldPrice: 980, sku: "KHJ-ANE-12" },
      { hash: "ane-15ml", size: "15 ML", price: 1050, oldPrice: 1200, sku: "KHJ-ANE-15" }
    ],
    reviews: []
  },
  {
    id: 10,
    slug: "imperial-saffron-wood",
    name: "Imperial Saffron Wood",
    skuPrefix: "KHJ-ISW",
    category: "Perfume Type",
    categories: ["Perfume Type", "Male", "Traditional Type"],
    tags: ["Signature", "Long Lasting"],
    bestseller: false,
    inStock: false,
    rating: 4.9,
    reviewCount: 18,
    shortNotes: "Saffron, Guaiac Wood, Violet Leaf, Dry Amber",
    longevity: "11–13 Hours",
    projection: "Strong",
    description: "A refined woody-spicy signature centered on red saffron and smoky guaiac wood.",
    image: makeBottleSvg("#592318", "#a8442f", "SAFFRON WOOD"),
    gallery: [
      makeBottleSvg("#592318", "#a8442f", "SAFFRON WOOD")
    ],
    variants: [
      { hash: "isw-6ml", size: "6 ML", price: 580, oldPrice: 660, sku: "KHJ-ISW-6" },
      { hash: "isw-12ml", size: "12 ML", price: 1040, oldPrice: 1180, sku: "KHJ-ISW-12" },
      { hash: "isw-15ml", size: "15 ML", price: 1280, oldPrice: 1450, sku: "KHJ-ISW-15" }
    ],
    reviews: []
  }
];

window.KHANJAR_TESTIMONIALS = [
  {
    name: "Rashedul Karim",
    location: "Dhaka",
    rating: 5,
    quote: "Ordered Oud Vanilla Royal with the gift box — packaging and projection both feel truly luxury."
  },
  {
    name: "Sadia Rahman",
    location: "Keraniganj, Dhaka",
    rating: 5,
    quote: "Velvet Rose Elixir lasts all day without being overpowering. Fast delivery and great support."
  },
  {
    name: "Mehedi Hasan",
    location: "Uttara, Dhaka",
    rating: 5,
    quote: "Sultan Amber Musk is my go-to traditional attar now. Clean bottle and authentic aroma."
  }
];
