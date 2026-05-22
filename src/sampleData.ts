import { BusinessConfig } from "./types";

export const sampleBusinesses: BusinessConfig[] = [
  {
    id: "ankara-boutique",
    name: "Ankara Heritage Boutique",
    type: "Fashion and Textile Retailer",
    location: "Balogun Market, Lagos Island, Lagos",
    products: [
      { id: "p1", name: "Premium 6-Yards Ankara Fabric (Vlisco Grade)", price: "₦35,000" },
      { id: "p2", name: "Custom Tailored Agbada Outfit (3-piece)", price: "₦120,000" },
      { id: "p3", name: "Handcrafted Ankara Tote Bag", price: "₦12,000" },
      { id: "p4", name: "Silk Crepe Boubou Dress", price: "₦45,000" },
      { id: "p5", name: "Afrocentric Satin Bonnet / Headwrap", price: "₦5,000" }
    ],
    hours: "Monday to Saturday from 8:00 AM to 6:00 PM. Closed on Sundays.",
    delivery: "We offer flat-rate delivery across Lagos State (₦2,500 within Lagos Island, ₦4,000 to Mainland). Nationwide shipping via DHL starting from ₦8,000. Orders above ₦150,000 get free shipping!",
    faqs: [
      {
        id: "f1",
        question: "How long does custom tailoring take?",
        answer: "Our standard tailoring time is 7 to 10 working days. For urgent express orders (within 3 days), there is a 20% surcharge."
      },
      {
        id: "f2",
        question: "Can I bring my own fabric?",
        answer: "Yes, you can drop off your fabric at our Lagos location or dispatch it to us. Tailoring-only service fee starts from ₦30,000 per style."
      },
      {
        id: "f3",
        question: "Do you offer wholesale prices?",
        answer: "Yes, wholesale pricing starts for any fabrics ordered in bundles of 5 packs (30 yards total) or more. Please speak with our wholesale manager for current bulk deals!"
      }
    ]
  },
  {
    id: "yaba-tech",
    name: "Yaba Gadget & Repair Hub",
    type: "Electronics Shop & Service Center",
    location: "Herbert Macaulay Way, Yaba, Lagos (Near CC-Hub)",
    products: [
      { id: "y1", name: "Refurbished iPhone 13 Pro Max (256GB, Pristine)", price: "₦680,000" },
      { id: "y2", name: "65W GaN Fast Charger Block", price: "₦18,000" },
      { id: "y3", name: "Wireless Noise-Canceling Earbuds", price: "₦25,000" },
      { id: "y4", name: "MacBook Air screen replacement part + service", price: "₦110,000" },
      { id: "y5", name: "Tempered Glass Screen Protector + Installation", price: "₦3,500" }
    ],
    hours: "Monday to Sunday, 9:00 AM to 8:00 PM.",
    delivery: "Instant dispatch via Bolt/GIG Logistics within Lagos (delivered in 2-4 hours, actual fare paid by customer). Same-day shipping to Abuja and Port Harcourt via interstate bus dispatch (₦6,000 standard pick-up).",
    faqs: [
      {
        id: "y-f1",
        question: "Do your refurbished phones come with a warranty?",
        answer: "Yes! All our pristine grade and A-grade refurbished smartphones come with a strict 3-month comprehensive warranty covering hardware defects (excluding liquid or physical screen damage)."
      },
      {
        id: "y-f2",
        question: "How long does a typical laptop repair take?",
        answer: "Minor repairs (like screen or battery diagnostic swaps) are sorted in 2 to 4 hours. Major board-level repairs typically take 2 to 3 business days depending on parts availability."
      }
    ]
  },
  {
    id: "sweet-crumb",
    name: "The Graceful Crumb Bakery",
    type: "Artisan Bakery & Pastry Shop",
    location: "Bourdillon Road, Ikoyi, Lagos",
    products: [
      { id: "c1", name: "Signature Red Velvet Celebration Cake (8 inches)", price: "₦42,000" },
      { id: "c2", name: "Fresh Sourdough Loaf (Whole Wheat)", price: "₦5,500" },
      { id: "c3", name: "Gourmet Box of 6 Belgian Chocolate Brownies", price: "₦14,000" },
      { id: "c4", name: "Classic French Butter Croissant (Single)", price: "₦2,200" },
      { id: "c5", name: "Cold-Brew Vanilla Sweet Cream Coffee (350ml)", price: "₦3,800" }
    ],
    hours: "Tuesday to Sunday, 7:00 AM to 7:00 PM. Closed on Mondays.",
    delivery: "Chilled delivery vehicles serving Ikoyi, Victoria Island & Lekki Phase 1 for ₦2,000. Delivery to Ikeja and other mainland areas is ₦4,500. Pickups are completely free at our storefront.",
    faqs: [
      {
        id: "c-f1",
        question: "Do you bake gluten-free or sugar-free treats?",
        answer: "Yes! We bake gluten-free almond loaves on Wednesdays and Saturdays. We also offer sugar-free custom cakes using monkfruit sweetener if pre-ordered at least 48 hours in advance."
      },
      {
        id: "c-f2",
        question: "How early do I need to book a celebration cake?",
        answer: "We require at least 24 to 48 hours notice for regular celebration cakes. For highly complex multi-tier wedding cakes, please book at least 2 weeks in advance."
      }
    ]
  }
];
