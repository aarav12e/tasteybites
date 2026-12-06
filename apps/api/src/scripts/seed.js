import "dotenv/config";
import { connectDB, disconnectDB } from "../config/db.js";
import { BlogPost } from "../models/BlogPost.js";
import { Category } from "../models/Category.js";
import { Coupon } from "../models/Coupon.js";
import { Product } from "../models/Product.js";
import { Settings } from "../models/Settings.js";
import { Testimonial } from "../models/Testimonial.js";

async function seed() {
  await connectDB();

  await Settings.findOneAndUpdate(
    { key: "store" },
    {
      $setOnInsert: {
        key: "store",
        shippingFee: 60,
        freeShippingAbove: 799,
        announcement: {
          enabled: true,
          text: "Free Pan-India Delivery on orders above ₹799 • Use code HERITAGE10 for 10% off!",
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
      name: "Crisp Savouries",
      slug: "crisp-savouries",
      description: "Hand-pressed murukku, chakli, and ribbon pakoda fried in cold-pressed oil.",
      image: {
        url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
        publicId: "tasteiy/seed/cat-savouries",
        alt: "Traditional South Indian crisp murukku and chakli snacks",
      },
      order: 1,
      isActive: true,
    },
    {
      name: "Jaggery & Ghee Sweets",
      slug: "jaggery-ghee-sweets",
      description: "Pure palm jaggery, A2 ghee laddoos, mysore pak, and sesame chikki.",
      image: {
        url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
        publicId: "tasteiy/seed/cat-sweets",
        alt: "Handmade Indian jaggery and ghee traditional sweets",
      },
      order: 2,
      isActive: true,
    },
    {
      name: "Spiced Mixtures & Namkeen",
      slug: "spiced-mixtures",
      description: "Roast-spiced Madras mixture, garlic sev, and curry-leaf boondi.",
      image: {
        url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
        publicId: "tasteiy/seed/cat-mixtures",
        alt: "Spiced Madras mixture and traditional namkeen",
      },
      order: 3,
      isActive: true,
    },
    {
      name: "Festival Hampers",
      slug: "festival-hampers",
      description: "Curated gift boxes for Diwali, Pongal, and family celebrations.",
      image: {
        url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
        publicId: "tasteiy/seed/cat-hampers",
        alt: "Tasteiy traditional festival snack gift hamper",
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
      name: "Hand-Twisted Kai Murukku",
      slug: "hand-twisted-kai-murukku-250g",
      shortDescription: "Artisan stone-ground rice flour spirals with cumin and white sesame.",
      description:
        "Crafted in small batches using heirloom ponni rice flour, freshly pounded cumin, and cold-pressed groundnut oil. Every spiral is hand-twisted for that unmistakable crunch.",
      category: categories["crisp-savouries"],
      tags: ["bestseller", "no-preservatives", "south-indian"],
      price: 220,
      compareAtPrice: 260,
      weightOptions: [
        { label: "250g", price: 220, stock: 35, sku: "TST-KM-250" },
        { label: "500g", price: 410, stock: 20, sku: "TST-KM-500" },
        { label: "1kg", price: 780, stock: 12, sku: "TST-KM-1000" },
      ],
      images: [
        {
          url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
          publicId: "tasteiy/seed/kai-murukku",
          alt: "Golden hand-twisted Kai Murukku in a brass bowl",
        },
      ],
      stock: 67,
      isFeatured: true,
      isPublished: true,
      ingredients: "Ponni Rice Flour, Roasted Urad Dal Flour, Butter, Cumin, Sesame, Rock Salt, Cold-Pressed Groundnut Oil",
      shelfLife: "30 days in an airtight jar",
      spiceLevel: "mild",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 42,
      seo: {
        title: "Buy Hand-Twisted Kai Murukku Online | Tasteiy",
        description: "Authentic handmade Kai Murukku prepared in cold-pressed groundnut oil with zero preservatives.",
      },
    },
    {
      name: "Karupatti Sesame Chikki",
      slug: "karupatti-sesame-chikki-250g",
      shortDescription: "Roasted black & white sesame brittle sweetened with pure palm jaggery.",
      description:
        "Slow-caramelized Udangudi karupatti palm jaggery folded with dry-roasted sesame seeds and aromatic dry ginger. Zero refined sugar, rich in iron and warmth.",
      category: categories["jaggery-ghee-sweets"],
      tags: ["jaggery", "healthy-snack", "bestseller"],
      price: 240,
      compareAtPrice: 280,
      weightOptions: [
        { label: "250g", price: 240, stock: 40, sku: "TST-KSC-250" },
        { label: "500g", price: 450, stock: 18, sku: "TST-KSC-500" },
      ],
      images: [
        {
          url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
          publicId: "tasteiy/seed/sesame-chikki",
          alt: "Palm jaggery sesame chikki squares on banana leaf",
        },
      ],
      stock: 58,
      isFeatured: true,
      isPublished: true,
      ingredients: "Udangudi Palm Jaggery (Karupatti), Roasted Sesame Seeds, Cardamom, Dry Ginger",
      shelfLife: "45 days",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 4.8,
      ratingCount: 29,
      seo: {
        title: "Karupatti Sesame Chikki (Palm Jaggery) | Tasteiy",
        description: "Traditional palm jaggery ellu urundai & chikki with zero refined sugar.",
      },
    },
    {
      name: "Curry Leaf Madras Mixture",
      slug: "curry-leaf-madras-mixture-300g",
      shortDescription: "Crunchy omapodi, boondi, roasted peanuts & crisply fried curry leaves.",
      description:
        "Our signature evening tea companion — crispy chickpea sev blended with roasted cashews, peanuts, puffed poha, garlic-infused spice dust, and fragrant curry leaves.",
      category: categories["spiced-mixtures"],
      tags: ["tea-time", "spicy", "bestseller"],
      price: 195,
      compareAtPrice: 230,
      weightOptions: [
        { label: "300g", price: 195, stock: 50, sku: "TST-MM-300" },
        { label: "600g", price: 370, stock: 25, sku: "TST-MM-600" },
      ],
      images: [
        {
          url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
          publicId: "tasteiy/seed/madras-mixture",
          alt: "Spicy Madras mixture with roasted peanuts and curry leaves",
        },
      ],
      stock: 75,
      isFeatured: true,
      isPublished: true,
      ingredients: "Besan, Rice Flour, Peanuts, Cashews, Curry Leaves, Garlic, Chilli Powder, Asafoetida, Groundnut Oil",
      shelfLife: "30 days",
      spiceLevel: "medium",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 54,
    },
    {
      name: "Pure A2 Ghee Mysore Pak",
      slug: "pure-a2-ghee-mysore-pak-250g",
      shortDescription: "Melt-in-mouth royal gram flour fudge steeped in slow-churned A2 cow ghee.",
      description:
        "Prepared in heavy cast-iron urulis using slow-roasted besan and fragrant A2 bilona ghee. Soft, rich, and aromatic without any artificial essence.",
      category: categories["jaggery-ghee-sweets"],
      tags: ["ghee-sweet", "festival", "premium"],
      price: 340,
      compareAtPrice: 390,
      weightOptions: [
        { label: "250g", price: 340, stock: 24, sku: "TST-MP-250" },
        { label: "500g", price: 650, stock: 14, sku: "TST-MP-500" },
      ],
      images: [
        {
          url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
          publicId: "tasteiy/seed/mysore-pak",
          alt: "Golden ghee mysore pak cubes",
        },
      ],
      stock: 38,
      isFeatured: true,
      isPublished: true,
      ingredients: "Roasted Bengal Gram Flour, A2 Cow Ghee, Unrefined Cane Sugar, Cardamom",
      shelfLife: "21 days",
      spiceLevel: "sweet",
      isVeg: true,
      ratingAvg: 5.0,
      ratingCount: 19,
    },
    {
      name: "Grand Heritage Festival Hamper",
      slug: "grand-heritage-festival-hamper",
      shortDescription: "4-jar gift box featuring Kai Murukku, Madras Mixture, Mysore Pak & Chikki.",
      description:
        "A festive brass-accented keepsake box packed with four signature Tasteiy classics, ideal for Diwali gifting, housewarmings, and family reunions.",
      category: categories["festival-hampers"],
      tags: ["gift-box", "combo", "festival"],
      price: 949,
      compareAtPrice: 1150,
      weightOptions: [{ label: "1kg Assorted Box", price: 949, stock: 15, sku: "TST-HAMP-1KG" }],
      images: [
        {
          url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
          publicId: "tasteiy/seed/festival-hamper",
          alt: "Tasteiy Grand Heritage Festival Gift Box",
        },
      ],
      stock: 15,
      isFeatured: true,
      isPublished: true,
      ingredients: "Assorted traditional sweets and savouries (100% preservative-free)",
      shelfLife: "25 days",
      spiceLevel: "mild",
      isVeg: true,
      ratingAvg: 4.9,
      ratingCount: 16,
    },
  ];

  for (const prod of productDefs) {
    await Product.findOneAndUpdate({ slug: prod.slug }, prod, { upsert: true, new: true });
  }

  const blogDefs = [
    {
      title: "The Forgotten Craft of Hand-Twisted Kai Murukku",
      slug: "history-of-hand-twisted-kai-murukku",
      excerpt:
        "Why machine-extruded snacks can never match the airy crunch and toasted sesame aroma of hand-twisted Kai Murukku.",
      content: `<h2>A Spiral Born of Patience</h2>
<p>Long before stainless steel presses entered Indian kitchens, grandmothers shaped <strong>Kai Murukku</strong> purely with thumb and forefinger — twisting soft rice-urad dough into concentric rings over clean cotton cloth.</p>
<h3>Why Cold-Pressed Groundnut Oil Matters</h3>
<p>Traditional snack-making relies on unrefined wood-pressed oil heated slowly to keep the crust delicate without greasiness. Combined with stone-ground ponni rice flour, every bite stays crisp for weeks without artificial preservatives.</p>
<h3>Storage Tips for Monsoon Humidity</h3>
<ul>
  <li>Wait until snacks cool completely before sealing.</li>
  <li>Store in thick glass or food-grade steel dabbas.</li>
  <li>Keep away from direct stove steam.</li>
</ul>`,
      coverImage: {
        url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
        publicId: "tasteiy/seed/blog-murukku",
        alt: "Artisan hands shaping Kai Murukku spirals",
      },
      gallery: [],
      affiliateLinks: [
        {
          label: "Traditional Brass Murukku Press",
          url: "https://example.com/brass-murukku-press",
          merchant: "Artisan Kitchen Store",
          imageUrl: "",
        },
      ],
      tags: ["murukku", "heritage", "cooking-craft"],
      category: "Snack History",
      readingTime: 3,
      status: "published",
      publishedAt: new Date("2026-10-15T09:00:00Z"),
      seo: {
        title: "History of Hand-Twisted Kai Murukku | Tasteiy Journal",
        description: "Discover the craft behind authentic South Indian hand-twisted Kai Murukku.",
      },
    },
    {
      title: "Karupatti vs Refined Sugar: Why Palm Jaggery Rules Traditional Sweets",
      slug: "karupatti-palm-jaggery-traditional-sweets",
      excerpt:
        "From Udangudi palm groves to your evening sweet plate — the minerals, smoky notes, and warmth of real karupatti.",
      content: `<h2>Sweetness Straight from the Palmyra Palm</h2>
<p>Unlike bleached white sugar, <strong>Udangudi Karupatti</strong> (palm jaggery) is boiled gently from fresh neera sap in open pans, preserving trace iron, potassium, and a deep caramel aroma.</p>
<h3>How to Spot Pure Palm Jaggery</h3>
<p>Authentic karupatti has a dark earthy hue, breaks with a slightly grainy snap, and melts cleanly without chemical aftertaste.</p>`,
      coverImage: {
        url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
        publicId: "tasteiy/seed/blog-karupatti",
        alt: "Blocks of natural palm jaggery with sesame seeds",
      },
      gallery: [],
      affiliateLinks: [],
      tags: ["jaggery", "nutrition", "ingredients"],
      category: "Ingredient Stories",
      readingTime: 2,
      status: "published",
      publishedAt: new Date("2026-11-02T09:00:00Z"),
    },
    {
      title: "5 Monsoon Tea-Time Snacks That Pair Best with Filter Kaapi",
      slug: "monsoon-tea-time-snacks-filter-kaapi",
      excerpt:
        "From spicy Madras mixture to warm sesame chikki, discover timeless evening pairings from Indian kitchens.",
      content: `<h2>Rain Outside, Crunch Inside</h2>
<p>Nothing beats a brass davara tumbler of frothy filter kaapi alongside crisp handmade savouries. Try pairing medium-spiced <strong>Curry Leaf Madras Mixture</strong> with sweet <strong>A2 Ghee Mysore Pak</strong> for the classic sweet-and-savoury balance.</p>`,
      coverImage: {
        url: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
        publicId: "tasteiy/seed/blog-kaapi",
        alt: "South Indian filter coffee paired with crispy traditional snacks",
      },
      gallery: [],
      affiliateLinks: [],
      tags: ["tea-time", "pairings", "filter-coffee"],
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

  const testimonialsCount = await Testimonial.countDocuments();
  if (testimonialsCount === 0) {
    await Testimonial.insertMany([
      {
        name: "Meenakshi Sundaram",
        city: "Chennai",
        rating: 5,
        message:
          "The Kai Murukku tastes exactly like my grandmother used to make for Krishna Jayanthi. Zero oiliness and wonderful crunch!",
        type: "review",
        status: "approved",
        isFeatured: true,
        verifiedBuyer: true,
      },
      {
        name: "Rohan Deshmukh",
        city: "Pune",
        rating: 5,
        message:
          "Ordered the Grand Heritage Festival Hamper for my parents. Packaging kept every snack intact and fresh.",
        type: "review",
        status: "approved",
        isFeatured: true,
        verifiedBuyer: true,
      },
      {
        name: "Ananya Nair",
        city: "Bengaluru",
        rating: 5,
        message:
          "Finally found Karupatti Sesame Chikki made without refined sugar. My kids finish a jar every week!",
        type: "review",
        status: "approved",
        isFeatured: true,
        verifiedBuyer: false,
      },
    ]);
  }

  console.log("Tasteiy database seeded successfully!");
  await disconnectDB();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
