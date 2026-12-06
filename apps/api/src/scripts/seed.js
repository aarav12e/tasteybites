import "dotenv/config";
import { connectDB, disconnectDB } from "../config/db.js";
import { BlogPost } from "../models/BlogPost.js";
import { Category } from "../models/Category.js";
import { Coupon } from "../models/Coupon.js";
import { Product } from "../models/Product.js";
import { Settings } from "../models/Settings.js";
import { Testimonial } from "../models/Testimonial.js";

const LEGACY_SEED_CATEGORY_SLUGS = [
  "crisp-savouries",
  "jaggery-ghee-sweets",
  "spiced-mixtures",
  "festival-hampers",
  "hot-samosas",
  "thick-shakes",
  "chaat-bowls",
  "snack-combos",
];

const LEGACY_SEED_PRODUCT_SLUGS = [
  "hand-twisted-kai-murukku-250g",
  "karupatti-sesame-chikki-250g",
  "curry-leaf-madras-mixture-300g",
  "pure-a2-ghee-mysore-pak-250g",
  "grand-heritage-festival-hamper",
  "classic-punjabi-aloo-samosa",
  "alphonso-mango-kesar-shake",
  "belgian-chocolate-oreo-shake",
  "loaded-dahi-samosa-chaat",
  "cheese-corn-jalapeno-samosa",
  "samosa-and-thick-shake-combo",
];

const LEGACY_SEED_BLOG_SLUGS = [
  "history-of-hand-twisted-kai-murukku",
  "karupatti-palm-jaggery-traditional-sweets",
  "monsoon-tea-time-snacks-filter-kaapi",
  "secret-behind-extra-flaky-samosa-crust",
  "real-fruit-and-cocoa-in-thick-shakes",
  "samosa-and-thick-shake-evening-pairing",
];

async function seed() {
  await connectDB();

  await Promise.all([
    Category.deleteMany({ slug: { $in: LEGACY_SEED_CATEGORY_SLUGS } }),
    Product.deleteMany({ slug: { $in: LEGACY_SEED_PRODUCT_SLUGS } }),
    BlogPost.deleteMany({ slug: { $in: LEGACY_SEED_BLOG_SLUGS } }),
  ]);

  await Settings.findOneAndUpdate(
    { key: "store" },
    {
      $set: {
        key: "store",
        shippingFee: 50,
        freeShippingAbove: 699,
        announcement: {
          enabled: true,
          text: "Handmade Thekua, Pedakiya, Tilkut, Lai, Malpua, Nimki & Sev • Free Delivery above ₹699 (Code: TASTEIY10)",
          link: "/shop",
        },
        socials: {
          instagram: "https://instagram.com/tasteiy",
          whatsapp: "919876543210",
          facebook: "https://facebook.com/tasteiy",
          youtube: "",
        },
        fssai: "10024042001234",
        supportEmail: "namaste@tasteiy.com",
        supportPhone: "+91 98765 43210",
      },
    },
    { upsert: true }
  );

  const categoryDefs = [
    {
      name: "Thekua & Pedakiya",
      slug: "thekua-pedakiya",
      description: "Traditional stamped jaggery-ghee Thekua and khoya-stuffed flaky Pedakiya.",
      image: {
        url: "/images/thekua.jpg",
        publicId: "tasteiy/local/thekua",
        alt: "Golden stamped Bihari Thekua with jaggery and fennel seeds",
      },
      order: 1,
      isActive: true,
    },
    {
      name: "Tilkut & Lai",
      slug: "tilkut-lai",
      description: "Gaya-style pounded sesame Tilkut discs and crunchy jaggery Lai ladoos.",
      image: {
        url: "/images/tilkut-lai.jpg",
        publicId: "tasteiy/local/tilkut-lai",
        alt: "Gaya Tilkut discs and puffed-rice Lai ladoos on brass plate",
      },
      order: 2,
      isActive: true,
    },
    {
      name: "Malpua & Pua",
      slug: "malpua-pua",
      description: "Golden ghee-fried lacy Malpua and wholesome jaggery Pua pancakes.",
      image: {
        url: "/images/malpua-pua.jpg",
        publicId: "tasteiy/local/malpua-pua",
        alt: "Ghee-fried saffron Malpua and Pua topped with pistachios",
      },
      order: 3,
      isActive: true,
    },
    {
      name: "Nimki & Sev",
      slug: "nimki-sev",
      description: "Flaky ajwain diamond Nimki and crispy golden Besan Sev for chai-time.",
      image: {
        url: "/images/nimki-sev.jpg",
        publicId: "tasteiy/local/nimki-sev",
        alt: "Flaky diamond Nimki and crispy golden Besan Sev in bowls",
      },
      order: 4,
      isActive: true,
    },
  ];

  const categories = {};
  for (const cat of categoryDefs) {
    const doc = await Category.findOneAndUpdate({ slug: cat.slug }, cat, {
      upsert: true,
      new: true,
    });
    categories[cat.slug] = doc._id;
  }

  const productDefs = [
    {
      name: "Desi Ghee Jaggery Thekua",
      slug: "desi-ghee-jaggery-thekua",
      shortDescription:
        "Authentic hand-stamped whole-wheat cookies crafted with pure jaggery, fennel & desi ghee.",
      description:
        "Pressed on traditional carved wooden sanchas and slow-cooked in pure desi ghee until crisp outside and crumbly inside. Scented with fennel seeds, cardamom, and grated dry coconut — zero maida, zero preservatives.",
      category: categories["thekua-pedakiya"],
      tags: ["bestseller", "thekua", "chhath-special", "jaggery"],
      price: 220,
      compareAtPrice: 260,
      weightOptions: [
        { label: "250g Box", price: 220, stock: 50, sku: "TST-THK-250" },
        { label: "500g Family Pack", price: 420, stock: 30, sku: "TST-THK-500" },
        { label: "1kg Festive Tin", price: 799, stock: 18, sku: "TST-THK-1000" },
      ],
      images: [
        {
          url: "/images/thekua.jpg",
          publicId: "tasteiy/local/thekua",
          alt: "Golden hand-stamped Desi Ghee Jaggery Thekua on brass platter",
        },
        {
          url: "/images/heritage-spread.jpg",
          publicId: "tasteiy/local/heritage-spread",
          alt: "Assorted traditional Bihari sweets and Thekua spread",
        },
      ],
      stock: 98,
      isFeatured: true,
      isPublished: true,
      ingredients:
        "Stone-Ground Whole Wheat Flour (Atta), Organic Jaggery (Gud), Pure Desi Ghee, Dry Coconut, Fennel Seeds (Saunf), Green Cardamom",
      shelfLife: "25 days in an airtight container",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 94,
      seo: {
        title: "Buy Authentic Desi Ghee Thekua Online | Tasteiy",
        description: "Crispy handmade Bihari Thekua made with pure desi ghee, atta, and jaggery.",
      },
    },
    {
      name: "Khoya Stuffed Pedakiya (Gujiya)",
      slug: "khoya-stuffed-pedakiya",
      shortDescription:
        "Flaky crescent pastries hand-braided and stuffed with roasted khoya, suji & dry fruits.",
      description:
        "Golden crisp outer shell filled generously with slow-roasted mawa (khoya), toasted semolina, grated coconut, almonds, cashews, and aromatic cardamom.",
      category: categories["thekua-pedakiya"],
      tags: ["bestseller", "pedakiya", "gujiya", "festive"],
      price: 260,
      compareAtPrice: 310,
      weightOptions: [
        { label: "250g (6 Pcs)", price: 260, stock: 40, sku: "TST-PDK-250" },
        { label: "500g (12 Pcs)", price: 499, stock: 25, sku: "TST-PDK-500" },
      ],
      images: [
        {
          url: "/images/pedakiya.jpg",
          publicId: "tasteiy/local/pedakiya",
          alt: "Flaky golden Pedakiya Gujiya with rich khoya and pistachio filling",
        },
      ],
      stock: 65,
      isFeatured: true,
      isPublished: true,
      ingredients:
        "Refined Flour, Pure Ghee, Fresh Milk Khoya (Mawa), Roasted Suji, Desiccated Coconut, Almonds, Pistachios, Cardamom, Unrefined Sugar",
      shelfLife: "15 days in a cool, dry airtight box",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 72,
    },
    {
      name: "Gaya Special Jaggery Tilkut",
      slug: "gaya-special-jaggery-tilkut",
      shortDescription:
        "Hand-pounded roasted white sesame & warm jaggery brittle discs with melt-in-mouth crunch.",
      description:
        "Crafted in authentic Gaya style by slow-pounding toasted white sesame seeds with warm caramelized jaggery until airy, flaky, and deeply nutty.",
      category: categories["tilkut-lai"],
      tags: ["bestseller", "tilkut", "winter-special", "sesame"],
      price: 240,
      compareAtPrice: 280,
      weightOptions: [
        { label: "250g Box", price: 240, stock: 45, sku: "TST-TLK-250" },
        { label: "500g Box", price: 450, stock: 22, sku: "TST-TLK-500" },
      ],
      images: [
        {
          url: "/images/tilkut-lai.jpg",
          publicId: "tasteiy/local/tilkut-lai",
          alt: "Gaya Special Jaggery Tilkut discs and sesame seeds",
        },
      ],
      stock: 67,
      isFeatured: true,
      isPublished: true,
      ingredients: "Toasted White Sesame Seeds (Til), Organic Sugarcane Jaggery (Gud), Green Cardamom",
      shelfLife: "30 days in an airtight jar",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 68,
    },
    {
      name: "Crispy Murmura Jaggery Lai",
      slug: "crispy-murmura-jaggery-lai",
      shortDescription:
        "Light roasted puffed-rice (murmura) balls bound in golden ginger-infused jaggery syrup.",
      description:
        "Crunchy, airy, and guilt-free traditional Lai made with crisp roasted murmura, dark sugarcane jaggery, and a subtle hint of dry ginger and cardamom.",
      category: categories["tilkut-lai"],
      tags: ["lai", "murmura-ladoo", "light-snack"],
      price: 160,
      compareAtPrice: 195,
      weightOptions: [
        { label: "250g Jar", price: 160, stock: 50, sku: "TST-LAI-250" },
        { label: "500g Jar", price: 299, stock: 25, sku: "TST-LAI-500" },
      ],
      images: [
        {
          url: "/images/tilkut-lai.jpg",
          publicId: "tasteiy/local/tilkut-lai",
          alt: "Crispy golden Murmura Jaggery Lai ladoo balls",
        },
      ],
      stock: 75,
      isFeatured: true,
      isPublished: true,
      ingredients: "Roasted Puffed Rice (Murmura), Organic Jaggery (Gud), Dry Ginger, Cardamom",
      shelfLife: "25 days in an airtight container",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 4.8,
      ratingCount: 44,
    },
    {
      name: "Kesar Pista Desi Ghee Malpua",
      slug: "kesar-pista-desi-ghee-malpua",
      shortDescription:
        "Rich lacy ghee-fried milk pancakes dipped in Kashmiri saffron-cardamom syrup.",
      description:
        "Soft, aromatic, and crisp-edged Malpua prepared with reduced milk (rabri) batter, fried in pure desi ghee, and soaked lightly in kesar chashni with slivered pistachios.",
      category: categories["malpua-pua"],
      tags: ["malpua", "festive-sweet", "ghee"],
      price: 250,
      compareAtPrice: 299,
      weightOptions: [
        { label: "4 Pcs Box", price: 250, stock: 30, sku: "TST-MLP-4" },
        { label: "8 Pcs Celebration Box", price: 479, stock: 18, sku: "TST-MLP-8" },
      ],
      images: [
        {
          url: "/images/malpua-pua.jpg",
          publicId: "tasteiy/local/malpua-pua",
          alt: "Golden Kesar Pista Desi Ghee Malpua garnished with pistachios",
        },
      ],
      stock: 48,
      isFeatured: true,
      isPublished: true,
      ingredients:
        "Reduced Whole Milk (Rabri), Wheat Flour, Pure Desi Ghee, Kashmiri Saffron, Cardamom, Pistachios, Almonds",
      shelfLife: "5 days refrigerated (warm slightly before serving)",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 39,
    },
    {
      name: "Traditional Jaggery Banana Pua",
      slug: "traditional-jaggery-banana-pua",
      shortDescription:
        "Soft, pillowy home-style Pua sweetened with ripe banana, jaggery & aromatic fennel.",
      description:
        "Authentic Bihari festive Pua crafted without heavy syrup — naturally sweet from ripe bananas and organic jaggery, puffed golden in pure ghee with crushed fennel and raisins.",
      category: categories["malpua-pua"],
      tags: ["pua", "homemade", "jaggery"],
      price: 199,
      compareAtPrice: 240,
      weightOptions: [
        { label: "6 Pcs Pack", price: 199, stock: 35, sku: "TST-PUA-6" },
        { label: "12 Pcs Pack", price: 379, stock: 20, sku: "TST-PUA-12" },
      ],
      images: [
        {
          url: "/images/malpua-pua.jpg",
          publicId: "tasteiy/local/malpua-pua",
          alt: "Soft golden Traditional Jaggery Banana Pua pancakes",
        },
      ],
      stock: 55,
      isFeatured: true,
      isPublished: true,
      ingredients:
        "Whole Wheat Flour, Semolina, Ripe Banana, Organic Jaggery, Milk, Fennel Seeds, Raisins, Pure Desi Ghee",
      shelfLife: "7 days refrigerated / 3 days at room temperature",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 4.8,
      ratingCount: 31,
    },
    {
      name: "Flaky Ajwain Diamond Nimki",
      slug: "flaky-ajwain-diamond-nimki",
      shortDescription:
        "Layered crisp diamond-cut namak para speckled with roasted ajwain & black pepper.",
      description:
        "Everyone's favourite evening chai companion — hand-rolled flaky pastry diamonds seasoned with carom seeds (ajwain), crushed black pepper, and rock salt.",
      category: categories["nimki-sev"],
      tags: ["bestseller", "nimki", "tea-time", "savoury"],
      price: 149,
      compareAtPrice: 179,
      weightOptions: [
        { label: "250g Jar", price: 149, stock: 60, sku: "TST-NMK-250" },
        { label: "500g Pack", price: 279, stock: 30, sku: "TST-NMK-500" },
      ],
      images: [
        {
          url: "/images/nimki-sev.jpg",
          publicId: "tasteiy/local/nimki-sev",
          alt: "Flaky golden diamond-shaped Ajwain Nimki in bowl",
        },
      ],
      stock: 90,
      isFeatured: true,
      isPublished: true,
      ingredients:
        "Refined Wheat Flour, Carom Seeds (Ajwain), Crushed Black Pepper, Rock Salt, Cold-Pressed Groundnut Oil",
      shelfLife: "30 days in an airtight jar",
      spiceLevel: "mild",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 77,
    },
    {
      name: "Crunchy Masala Besan Sev",
      slug: "crunchy-masala-besan-sev",
      shortDescription:
        "Fine golden chickpea-flour sev seasoned with hing, turmeric & black salt.",
      description:
        "Light, crispy, non-greasy Besan Sev extruded fresh in small batches using pure chana besan, asafoetida (hing), roasted cumin, and cold-pressed oil.",
      category: categories["nimki-sev"],
      tags: ["sev", "namkeen", "tea-time", "gluten-free"],
      price: 159,
      compareAtPrice: 189,
      weightOptions: [
        { label: "250g Jar", price: 159, stock: 55, sku: "TST-SEV-250" },
        { label: "500g Pack", price: 299, stock: 28, sku: "TST-SEV-500" },
      ],
      images: [
        {
          url: "/images/nimki-sev.jpg",
          publicId: "tasteiy/local/nimki-sev",
          alt: "Crispy golden Masala Besan Sev in brass tea-time bowl",
        },
      ],
      stock: 83,
      isFeatured: true,
      isPublished: true,
      ingredients:
        "Pure Chana Besan (Gram Flour), Cold-Pressed Groundnut Oil, Asafoetida (Hing), Turmeric, Black Salt, Black Pepper",
      shelfLife: "30 days in an airtight jar",
      spiceLevel: "medium",
      isVeg: true,
      ratingAvg: 4.8,
      ratingCount: 53,
    },
  ];

  for (const prod of productDefs) {
    await Product.findOneAndUpdate({ slug: prod.slug }, prod, { upsert: true, new: true });
  }

  const blogDefs = [
    {
      title: "Why Wooden-Stamped Thekua Holds Its Crunch for Weeks",
      slug: "why-wooden-stamped-thekua-stays-crunchy",
      excerpt:
        "Discover the art of kneading atta with pure desi ghee moyan and jaggery syrup for authentic Bihari Thekua.",
      content: `<h2>Hand-Pressed Tradition</h2>
<p>Every piece of <strong>Tasteiy Thekua</strong> begins with coarse stone-ground whole wheat flour rubbed slowly with pure melted desi ghee and crushed fennel seeds before pressing onto hand-carved wooden sanchas.</p>
<h3>Why Jaggery Makes All the Difference</h3>
<p>Melted organic jaggery lends deep caramel notes and natural warmth without refined white sugar.</p>`,
      coverImage: {
        url: "/images/thekua.jpg",
        publicId: "tasteiy/local/thekua",
        alt: "Traditional wooden-stamped golden Thekua cookies",
      },
      gallery: [],
      affiliateLinks: [],
      tags: ["thekua", "heritage", "desi-ghee"],
      category: "Snack Craft",
      readingTime: 3,
      status: "published",
      publishedAt: new Date("2026-10-15T09:00:00Z"),
    },
    {
      title: "Gaya Tilkut & Murmura Lai: The Winter Crunch Ritual",
      slug: "gaya-tilkut-and-murmura-lai-winter-ritual",
      excerpt:
        "How slow-pounded toasted white sesame and crisp puffed rice turn organic jaggery into timeless winter nourishment.",
      content: `<h2>Sesame & Jaggery Perfection</h2>
<p>Authentic <strong>Tilkut</strong> gets its signature flaky layers from pounding roasted til and warm jaggery in heavy stone mortars, while <strong>Lai</strong> offers an airy, crisp companion for evening snacking.</p>`,
      coverImage: {
        url: "/images/tilkut-lai.jpg",
        publicId: "tasteiy/local/tilkut-lai",
        alt: "Gaya Tilkut and crispy Murmura Lai ladoos",
      },
      gallery: [],
      affiliateLinks: [],
      tags: ["tilkut", "lai", "winter"],
      category: "Ingredient Stories",
      readingTime: 2,
      status: "published",
      publishedAt: new Date("2026-11-02T09:00:00Z"),
    },
    {
      title: "Pedakiya, Malpua & Tea-Time Nimki: Pairing Sweet with Savoury",
      slug: "pedakiya-malpua-and-nimki-pairings",
      excerpt:
        "Balance rich khoya-stuffed Pedakiya and saffron Malpua with flaky ajwain Nimki and crispy Besan Sev.",
      content: `<h2>The Classic Indian Snack Platter</h2>
<p>Whether hosting guests or packing a festive box, pairing rich <strong>Pedakiya</strong> and <strong>Pua</strong> alongside crisp peppery <strong>Nimki</strong> and <strong>Sev</strong> gives every palate its favourite crunch.</p>`,
      coverImage: {
        url: "/images/heritage-spread.jpg",
        publicId: "tasteiy/local/heritage-spread",
        alt: "Assorted platter of Pedakiya, Malpua, Thekua, and Nimki",
      },
      gallery: [],
      affiliateLinks: [],
      tags: ["pedakiya", "malpua", "nimki", "sev"],
      category: "Food Culture",
      readingTime: 2,
      status: "published",
      publishedAt: new Date("2026-11-20T09:00:00Z"),
    },
  ];

  for (const post of blogDefs) {
    await BlogPost.findOneAndUpdate({ slug: post.slug }, post, { upsert: true, new: true });
  }

  await Coupon.findOneAndUpdate(
    { code: "TASTEIY10" },
    {
      code: "TASTEIY10",
      type: "percent",
      value: 10,
      minOrder: 299,
      maxDiscount: 150,
      isActive: true,
    },
    { upsert: true }
  );

  await Coupon.findOneAndUpdate(
    { code: "HERITAGE10" },
    {
      code: "HERITAGE10",
      type: "percent",
      value: 10,
      minOrder: 499,
      maxDiscount: 200,
      isActive: true,
    },
    { upsert: true }
  );

  await Testimonial.deleteMany({
    name: {
      $in: [
        "Meenakshi Sundaram",
        "Rohan Deshmukh",
        "Ananya Nair",
        "Aarav Sharma",
        "Priya Kapoor",
        "Kabir Verma",
      ],
    },
  });

  const testimonialsCount = await Testimonial.countDocuments();
  if (testimonialsCount === 0) {
    await Testimonial.insertMany([
      {
        name: "Suman Jha",
        city: "Patna",
        rating: 5,
        message:
          "The Desi Ghee Thekua and Khoya Pedakiya taste truly homemade — flaky, aromatic with fennel, and zero refined oiliness!",
        type: "review",
        status: "approved",
        isFeatured: true,
        verifiedBuyer: true,
      },
      {
        name: "Raghavendra Singh",
        city: "Delhi",
        rating: 5,
        message:
          "Ordered Gaya Tilkut, Lai, and Ajwain Nimki for family in Delhi. Every piece arrived crisp and fresh in airtight boxes.",
        type: "review",
        status: "approved",
        isFeatured: true,
        verifiedBuyer: true,
      },
      {
        name: "Neha Kumari",
        city: "Bengaluru",
        rating: 5,
        message:
          "Finally found authentic Pua, Kesar Malpua, and crispy Besan Sev online! My evening chai feels just like home.",
        type: "review",
        status: "approved",
        isFeatured: true,
        verifiedBuyer: false,
      },
    ]);
  }

  console.log("Tasteiy Thekua, Pedakiya, Tilkut, Lai, Malpua, Pua, Nimki & Sev seeded!");
  await disconnectDB();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
