export const DESKTOP_NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/blog", label: "Journal" },
  { href: "/testimonials", label: "Reviews" },
  { href: "/about", label: "Our Story" },
  { href: "/order", label: "Track Order" },
] as const;

export const QUICK_MENU_SNACKS = [
  {
    name: "Desi Ghee Thekua",
    tag: "Wooden-Stamped",
    href: "/shop?search=Thekua",
    img: "/images/thekua.jpg",
  },
  {
    name: "Khoya Pedakiya",
    tag: "Flaky Gujiya",
    href: "/shop?search=Pedakiya",
    img: "/images/pedakiya.jpg",
  },
  {
    name: "Gaya Tilkut & Lai",
    tag: "Sesame & Gud",
    href: "/shop?search=Tilkut",
    img: "/images/tilkut-lai.jpg",
  },
  {
    name: "Nimki & Besan Sev",
    tag: "Chai-Time Crisp",
    href: "/shop?category=nimki-sev",
    img: "/images/nimki-sev.jpg",
  },
] as const;

export const FOOTER_RIBBON_ITEMS = [
  "WOODEN-STAMPED THEKUA",
  "KHOYA PEDAKIYA",
  "GAYA TILKUT",
  "MURMURA LAI",
  "KESAR MALPUA & PUA",
  "AJWAIN NIMKI & SEV",
  "100% PURE DESI GHEE",
  "PAN-INDIA AIRTIGHT SHIPPING",
] as const;

export const FOOTER_EXPLORE_LINKS = [
  { href: "/shop", label: "Shop All Snacks" },
  { href: "/blog", label: "Food & Heritage Blog" },
  { href: "/testimonials", label: "Customer Reviews" },
  { href: "/about", label: "About Our Kitchen" },
  { href: "/order", label: "Track Your Order" },
] as const;

export const FOOTER_POLICY_LINKS = [
  { href: "/policies/shipping", label: "Shipping Policy" },
  { href: "/policies/refund", label: "Refund & Return Policy" },
  { href: "/policies/privacy", label: "Privacy Policy" },
  { href: "/policies/terms", label: "Terms & Conditions" },
] as const;
