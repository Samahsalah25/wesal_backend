
export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  image: string;
}

export interface SeedProduct {
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  categorySlug: string;
  stock: number;
  sizes: string[];
  colors: string[];
  isFeatured: boolean;
  isActive: boolean;
}

const imageUrl = (keyword: string, lock: number): string =>
  `https://loremflickr.com/1000/1200/${encodeURIComponent(keyword)}?lock=${lock}`;

export const categories: SeedCategory[] = [
  {
    name: "Fashion",
    slug: "fashion",
    description: "Discover stylish clothing and the latest fashion trends.",
    image: imageUrl("women fashion clothing", 1001),
  },
  {
    name: "Beauty",
    slug: "beauty",
    description: "Beauty, skincare, makeup and personal care products.",
    image: imageUrl("beauty skincare cosmetics", 1002),
  },
  {
    name: "Electronics",
    slug: "electronics",
    description: "Technology, gadgets and electronic essentials.",
    image: imageUrl("electronics gadgets technology", 1003),
  },
  {
    name: "Home",
    slug: "home",
    description: "Beautiful home decor and everyday living essentials.",
    image: imageUrl("modern home decor interior", 1004),
  },
  {
    name: "Kitchen",
    slug: "kitchen",
    description: "Useful kitchen tools and cooking essentials.",
    image: imageUrl("modern kitchen utensils", 1005),
  },
  {
    name: "Books",
    slug: "books",
    description: "Books, journals and inspiring reads.",
    image: imageUrl("books reading library", 1006),
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Complete your look with stylish accessories.",
    image: imageUrl("fashion jewelry accessories", 1007),
  },
  {
    name: "Shoes & Bags",
    slug: "shoes-bags",
    description: "Shoes, handbags and everyday carry essentials.",
    image: imageUrl("shoes handbags fashion", 1008),
  },
  {
    name: "Sports",
    slug: "sports",
    description: "Sports equipment and active lifestyle essentials.",
    image: imageUrl("fitness sports equipment", 1009),
  },
  {
    name: "Kids",
    slug: "kids",
    description: "Fun, practical and colorful products for kids.",
    image: imageUrl("kids toys children products", 1010),
  },
  {
    name: "Gifts",
    slug: "gifts",
    description: "Thoughtful gifts for every special occasion.",
    image: imageUrl("gift boxes gift wrapping", 1011),
  },
  {
    name: "Essentials",
    slug: "essentials",
    description: "Daily essentials for a comfortable lifestyle.",
    image: imageUrl("daily lifestyle essentials", 1012),
  },
];

interface ProductSeedGroup {
  categorySlug: string;
  imageKeyword: string;
  sizes?: string[];
  colors?: string[];
  products: [string, number, number][];
}

const groups: ProductSeedGroup[] = [
  {
    categorySlug: "fashion",
    imageKeyword: "women fashion clothing",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "White", "Beige"],
    products: [
      ["Classic Cotton T-Shirt", 350, 40],
      ["Oversized Graphic T-Shirt", 420, 25],
      ["Elegant Summer Dress", 950, 15],
      ["Casual Denim Jacket", 1250, 12],
      ["High Waist Jeans", 890, 20],
      ["Basic Everyday Hoodie", 780, 18],
      ["Linen Wide Leg Pants", 850, 16],
      ["Classic Women's Blazer", 1450, 10],
      ["Ribbed Knit Top", 480, 30],
      ["Casual Summer Skirt", 650, 22],
    ],
  },
  {
    categorySlug: "beauty",
    imageKeyword: "beauty skincare cosmetics",
    products: [
      ["Daily Hydrating Face Cream", 320, 35],
      ["Gentle Facial Cleanser", 250, 40],
      ["Vitamin C Face Serum", 480, 20],
      ["Refreshing Face Toner", 290, 25],
      ["Daily Sunscreen SPF 50", 390, 30],
      ["Nourishing Hair Mask", 350, 22],
      ["Soft Matte Lipstick", 220, 45],
      ["Volumizing Mascara", 280, 28],
      ["Body Moisturizing Lotion", 310, 32],
      ["Makeup Brush Set", 450, 15],
    ],
  },
  {
    categorySlug: "electronics",
    imageKeyword: "consumer electronics gadgets",
    products: [
      ["Wireless Bluetooth Headphones", 1250, 18],
      ["Portable Bluetooth Speaker", 950, 20],
      ["Fast Charging Adapter", 380, 45],
      ["USB-C Charging Cable", 180, 60],
      ["Wireless Mouse", 420, 25],
      ["Mechanical Gaming Keyboard", 1650, 10],
      ["Smart Watch", 1450, 16],
      ["Power Bank 20000mAh", 1100, 22],
      ["Laptop Stand", 650, 18],
      ["LED Desk Lamp", 550, 24],
    ],
  },
  {
    categorySlug: "home",
    imageKeyword: "modern home decor",
    products: [
      ["Decorative Ceramic Vase", 420, 18],
      ["Minimalist Wall Clock", 580, 15],
      ["Soft Decorative Cushion", 290, 35],
      ["Modern Table Lamp", 850, 12],
      ["Artificial Indoor Plant", 350, 28],
      ["Cotton Throw Blanket", 750, 16],
      ["Decorative Wall Frame", 390, 20],
      ["Scented Candle Set", 320, 30],
      ["Storage Organizer Basket", 280, 25],
      ["Minimalist Table Mirror", 490, 14],
    ],
  },
  {
    categorySlug: "kitchen",
    imageKeyword: "kitchen cooking utensils",
    products: [
      ["Stainless Steel Water Bottle", 350, 30],
      ["Ceramic Coffee Mug Set", 420, 25],
      ["Non Stick Frying Pan", 780, 12],
      ["Kitchen Knife Set", 950, 10],
      ["Glass Food Storage Set", 550, 20],
      ["Wooden Cutting Board", 280, 22],
      ["Digital Kitchen Scale", 490, 18],
      ["Manual Coffee Grinder", 650, 12],
      ["Silicone Cooking Utensils", 390, 26],
      ["Insulated Lunch Box", 320, 24],
    ],
  },
  {
    categorySlug: "books",
    imageKeyword: "books notebooks journals",
    products: [
      ["The Art of Productivity", 280, 20],
      ["Modern Business Guide", 350, 15],
      ["Creative Thinking Journal", 220, 30],
      ["Personal Growth Workbook", 290, 25],
      ["The Power of Habits", 320, 18],
      ["Classic Literature Collection", 450, 12],
      ["Daily Planner Notebook", 180, 40],
      ["Beginner's Technology Guide", 380, 14],
      ["Mindfulness and Wellbeing", 260, 22],
      ["Creative Sketchbook", 210, 28],
    ],
  },
  {
    categorySlug: "accessories",
    imageKeyword: "fashion jewelry accessories",
    colors: ["Gold", "Silver", "Black"],
    products: [
      ["Minimalist Pendant Necklace", 350, 25],
      ["Classic Hoop Earrings", 220, 35],
      ["Elegant Bracelet", 290, 30],
      ["Fashion Sunglasses", 420, 20],
      ["Classic Wrist Watch", 850, 12],
      ["Leather Card Holder", 320, 18],
      ["Minimalist Hair Clip Set", 150, 40],
      ["Elegant Silk Scarf", 390, 16],
      ["Everyday Belt", 280, 22],
      ["Fashion Ring Set", 250, 28],
    ],
  },
  {
    categorySlug: "shoes-bags",
    imageKeyword: "fashion shoes handbags",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: ["Black", "White", "Beige"],
    products: [
      ["Classic White Sneakers", 1150, 20],
      ["Everyday Casual Flats", 750, 18],
      ["Elegant Women's Heels", 1250, 12],
      ["Comfortable Running Shoes", 1450, 15],
      ["Minimalist Crossbody Bag", 850, 22],
      ["Everyday Tote Bag", 650, 25],
      ["Classic Shoulder Bag", 950, 14],
      ["Travel Backpack", 1100, 16],
      ["Small Evening Clutch", 520, 20],
      ["Casual Slip On Shoes", 890, 18],
    ],
  },
  {
    categorySlug: "sports",
    imageKeyword: "fitness sports equipment",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Blue", "Gray"],
    products: [
      ["Yoga Exercise Mat", 550, 20],
      ["Adjustable Dumbbell", 1250, 12],
      ["Resistance Bands Set", 280, 35],
      ["Sports Water Bottle", 250, 30],
      ["Training Gym Gloves", 320, 22],
      ["Jump Rope", 180, 40],
      ["Sports Gym Bag", 650, 15],
      ["Fitness Yoga Blocks", 290, 25],
      ["Running Waist Bag", 350, 20],
      ["Workout T-Shirt", 420, 28],
    ],
  },
  {
    categorySlug: "kids",
    imageKeyword: "kids toys children products",
    sizes: ["2Y", "4Y", "6Y", "8Y"],
    colors: ["Blue", "Pink", "Yellow"],
    products: [
      ["Kids Cotton T-Shirt", 220, 30],
      ["Colorful Building Blocks", 450, 18],
      ["Kids School Backpack", 550, 15],
      ["Soft Plush Teddy Bear", 350, 20],
      ["Kids Drawing Set", 280, 25],
      ["Educational Puzzle Game", 320, 22],
      ["Kids Water Bottle", 190, 35],
      ["Colorful Lunch Bag", 250, 24],
      ["Kids Casual Sneakers", 650, 16],
      ["Story Book Collection", 390, 20],
    ],
  },
  {
    categorySlug: "gifts",
    imageKeyword: "gift boxes presents",
    products: [
      ["Premium Gift Box", 450, 20],
      ["Personalized Photo Frame", 320, 18],
      ["Luxury Scented Candle", 390, 25],
      ["Elegant Gift Mug", 220, 30],
      ["Gift Hamper Set", 850, 12],
      ["Decorative Flower Vase", 480, 15],
      ["Special Occasion Card Set", 120, 40],
      ["Miniature Desk Decor", 280, 22],
      ["Premium Notebook Gift Set", 350, 20],
      ["Elegant Jewelry Gift Box", 290, 18],
    ],
  },
  {
    categorySlug: "essentials",
    imageKeyword: "everyday lifestyle products",
    products: [
      ["Reusable Shopping Bag", 120, 50],
      ["Daily Travel Water Bottle", 250, 35],
      ["Compact Umbrella", 320, 22],
      ["Everyday Storage Pouch", 180, 30],
      ["Microfiber Cleaning Set", 150, 40],
      ["Travel Organizer Kit", 350, 20],
      ["Reusable Food Containers", 280, 25],
      ["Portable Mini Fan", 420, 18],
      ["Multi Purpose Desk Organizer", 290, 24],
      ["Everyday Essential Pouch", 160, 35],
    ],
  },
];

const makeSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const products: SeedProduct[] = groups.flatMap((group, groupIndex) =>
  group.products.map(([name, price, stock], index) => {
    const slug = makeSlug(name);
    const imageKeyword = `${group.imageKeyword} ${name}`;

    const product: SeedProduct = {
      name,
      slug,
      description: `${name}. A carefully selected WESAL product designed to bring quality, style and everyday convenience. Discover its details and enjoy shopping with WESAL.`,
      price,
      images: [
        imageUrl(imageKeyword, 2000 + groupIndex * 100 + index),
        imageUrl(imageKeyword, 3000 + groupIndex * 100 + index),
      ],
      categorySlug: group.categorySlug,
      stock,
      sizes: group.sizes ?? [],
      colors: group.colors ?? [],
      isFeatured: index === 0,
      isActive: true,
    };

    if (index % 3 === 0) {
      product.compareAtPrice = Math.round(price * 1.2);
    }

    return product;
  })
);

export const seedSummary = {
  categoriesCount: categories.length,
  productsCount: products.length,
};
