import { useState, useMemo, useEffect } from "react";

/* ------------------------------------------------------------------ */
/* This is a new update frome the previous version of the HomeShelf Admin console. It includes a more detailed RBAC system, 
additional seed data for applications, products, orders, refunds, payouts, 
tickets, promos, users, and admin team members. It also introduces a hero slide manager for marketing purposes. 
The code is structured to allow for easy management of different roles and permissions within the admin console. */

/*  HomeShelf Admin — operations console with Role-Based Access        */
/*  Control (RBAC).                                                    */
/*                                                                     */
/*                         SUPER ADMIN                                 */
/*        ┌──────────┬─────────┼──────────┬───────────┐                */
/*    Operations   Stores   Finance    Support    Marketing            */
/*     Manager     Manager  Manager    Manager     Manager             */
/*        │           │        │          │           │                */
/*    Ops Admin   Store Review Finance  Support   Content Admin        */
/*    Fulfilment  Store Success Admin    Agent                         */
/*        + Product Moderator · Data Analyst · Fraud & Compliance      */
/*                                                                     */
/*  Not every admin has full access: each role carries an explicit     */
/*  permission level per module — full / limited / view / none — and   */
/*  every action is written to the audit log.                          */
/*                                                                     */
/*  Demo build: pick any role at sign-in to experience its view.       */
/*  Production would enforce these permissions server-side too.        */
/* ------------------------------------------------------------------ */

const COUNTRIES = {
  ng: { name: "Nigeria", flag: "🇳🇬" }, gh: { name: "Ghana", flag: "🇬🇭" },
  in: { name: "India", flag: "🇮🇳" }, pk: { name: "Pakistan", flag: "🇵🇰" },
  cn: { name: "China", flag: "🇨🇳" }, pl: { name: "Poland", flag: "🇵🇱" },
  ph: { name: "Philippines", flag: "🇵🇭" }, jm: { name: "Jamaica", flag: "🇯🇲" },
  ro: { name: "Romania", flag: "🇷🇴" }, et: { name: "Ethiopia", flag: "🇪🇹" },
  vn: { name: "Vietnam", flag: "🇻🇳" }, tr: { name: "Turkey", flag: "🇹🇷" },
};
const cinfo = (id) => COUNTRIES[id] || { name: id, flag: "🌍" };
const gbp = (n) => `£${Number(n).toFixed(2)}`;

/* ------------------------------ RBAC ------------------------------ */
/* Permission levels per module: "full" | "limited" | "view" | absent */

const ROLES = {
  super: {
    label: "Super Admin", team: "Leadership",
    desc: "Unrestricted access — admins, settings, commissions, everything.",
    perms: { stores: "full", products: "full", orders: "full", finance: "full", support: "full", marketing: "full", users: "full", reports: "full", audit: "full", admins: "full", settings: "full" },
  },
  ops_mgr: {
    label: "Operations Manager", team: "Operations",
    desc: "Day-to-day marketplace operations: live orders, deliveries, escalations.",
    perms: { orders: "full", stores: "view", products: "view", support: "view", reports: "full", audit: "view" },
  },
  ops_admin: {
    label: "Operations Admin", team: "Operations",
    desc: "Works under the Operations Manager: track orders, update statuses, escalate.",
    perms: { orders: "limited", stores: "view", support: "view", reports: "limited" },
  },
  fulfilment_admin: {
    label: "Fulfilment Admin", team: "Operations",
    desc: "Delivery progress and fulfilment tracking.",
    perms: { orders: "limited", reports: "limited" },
  },
  store_mgr: {
    label: "Store Team Manager", team: "Stores",
    desc: "Seller onboarding and store lifecycle: approve, reject, suspend, verify.",
    perms: { stores: "full", products: "full", orders: "view", reports: "full", audit: "view" },
  },
  store_review: {
    label: "Store Review Admin", team: "Stores",
    desc: "Reviews new seller applications: registration, hygiene, ID, documents.",
    perms: { stores: "full", reports: "limited" },
  },
  store_success: {
    label: "Store Success Manager", team: "Stores",
    desc: "Supports existing sellers: product uploads, performance, engagement.",
    perms: { stores: "view", products: "view", support: "view", reports: "limited" },
  },
  finance_mgr: {
    label: "Finance Manager", team: "Finance",
    desc: "Money movement: payments, refunds, payouts, commission, fraud watch.",
    perms: { finance: "full", orders: "view", reports: "full", audit: "view" },
  },
  finance_admin: {
    label: "Finance Admin", team: "Finance",
    desc: "Processes refunds and payouts; cannot change the commission structure.",
    perms: { finance: "limited", reports: "limited" },
  },
  support_mgr: {
    label: "Customer Support Manager", team: "Support",
    desc: "Runs customer service: tickets, response times, escalations, refund reviews.",
    perms: { support: "full", users: "view", orders: "view", finance: "view", reports: "limited" },
  },
  support_agent: {
    label: "Customer Support Agent", team: "Support",
    desc: "Responds to tickets; views customers and orders. Cannot suspend or delete.",
    perms: { support: "limited", users: "view", orders: "view" },
  },
  marketing_mgr: {
    label: "Marketing Manager", team: "Marketing & Content",
    desc: "Growth: promotions, coupons, campaigns, notifications. No financials.",
    perms: { marketing: "full", reports: "limited" },
  },
  content_admin: {
    label: "Content Admin", team: "Marketing & Content",
    desc: "Marketplace content: banners, categories, FAQs, featured stores.",
    perms: { marketing: "limited", reports: "limited" },
  },
  product_mod: {
    label: "Product Moderator", team: "Quality & Risk",
    desc: "Product quality: review listings, remove prohibited goods, flag counterfeits.",
    perms: { products: "full", reports: "limited", audit: "view" },
  },
  analyst: {
    label: "Data Analyst", team: "Quality & Risk",
    desc: "Read-only reporting across the platform. Cannot edit any data.",
    perms: { reports: "full", users: "view", stores: "view", products: "view", orders: "view", finance: "view", marketing: "view", audit: "view" },
  },
  fraud: {
    label: "Fraud & Compliance Officer", team: "Quality & Risk",
    desc: "Fake stores, suspicious payments, chargebacks, AML alerts, UK compliance.",
    perms: { users: "view", stores: "view", finance: "view", audit: "full", reports: "full" },
  },
};

const TEAMS = ["Leadership", "Operations", "Stores", "Finance", "Support", "Marketing & Content", "Quality & Risk"];

/* Permission matrix exactly as specified for the core role columns */
const MATRIX_COLS = ["Super Admin", "Operations", "Store Manager", "Finance", "Support", "Marketing", "Product Moderator", "Analyst"];
const MATRIX = [
  ["Dashboard", "✅", "✅", "✅", "✅", "✅", "✅", "✅", "✅"],
  ["Manage Users", "✅", "❌", "❌", "❌", "View", "❌", "❌", "View"],
  ["Approve Stores", "✅", "❌", "✅", "❌", "❌", "❌", "❌", "View"],
  ["Manage Products", "✅", "View", "✅", "❌", "View", "❌", "✅", "View"],
  ["Orders", "✅", "✅", "View", "View", "View", "❌", "❌", "View"],
  ["Refunds", "✅", "❌", "❌", "✅", "Limited", "❌", "❌", "View"],
  ["Seller Payouts", "✅", "❌", "❌", "✅", "❌", "❌", "❌", "View"],
  ["Promotions", "✅", "❌", "❌", "❌", "❌", "✅", "❌", "View"],
  ["Reports", "✅", "✅", "✅", "✅", "Limited", "Limited", "Limited", "✅"],
  ["Platform Settings", "✅", "❌", "❌", "❌", "❌", "❌", "❌", "❌"],
  ["Admin Management", "✅", "❌", "❌", "❌", "❌", "❌", "❌", "❌"],
  ["Audit Logs", "✅", "View", "View", "View", "❌", "❌", "View", "View"],
];

/* ------------------------------ seeds ------------------------------ */

const APPLICATIONS_SEED = [
  {
    id: "HSP-30412", store: "Addis Red Sea Market", owner: "Selam Bekele", email: "selam@addisredsea.co.uk",
    area: "Tooting", postcode: "SW17 0RT", countries: ["et"], hygiene: "5", regNo: "14893321",
    docs: ["Food hygiene certificate", "Photo ID", "Business registration document"],
    fee: 2.99, freeOver: 25, submitted: "2 days ago", status: "pending",
    blurb: "Injera baked daily, berbere ground in-house.",
  },
  {
    id: "HSP-30398", store: "Saigon Corner", owner: "Linh Tran", email: "linh@saigoncorner.uk",
    area: "Hackney", postcode: "E8 3RL", countries: ["vn"], hygiene: "4", regNo: "15102284",
    docs: ["Food hygiene certificate", "Photo ID"],
    fee: 3.49, freeOver: 30, submitted: "3 days ago", status: "pending",
    blurb: "Fresh herbs twice a week, proper fish sauce selection.",
  },
  {
    id: "HSP-30371", store: "Anatolia Pantry", owner: "Emre Yilmaz", email: "emre@anatoliapantry.co.uk",
    area: "Green Lanes", postcode: "N4 1AG", countries: ["tr"], hygiene: "pending", regNo: "—",
    docs: ["Photo ID"],
    fee: 2.49, freeOver: 25, submitted: "5 days ago", status: "pending",
    blurb: "Bakery counter with fresh simit and pide.",
  },
  {
    id: "HSP-30322", store: "Golden Dragon Supermarket", owner: "Wei Chen", email: "wei@goldendragon.uk",
    area: "Colindale", postcode: "NW9 0AS", countries: ["cn"], hygiene: "5", regNo: "13277540",
    docs: ["Food hygiene certificate", "Photo ID", "Public liability insurance"],
    fee: 2.99, freeOver: 30, submitted: "2 weeks ago", status: "approved",
    blurb: "Three aisles of sauces and the best frozen dumplings north of the river.",
  },
  {
    id: "HSP-30301", store: "Quick Bites Wholesale", owner: "D. Okafor", email: "sales@qbwholesale.biz",
    area: "Croydon", postcode: "CR0 2LX", countries: ["ng"], hygiene: "2", regNo: "09455812",
    docs: ["Photo ID"],
    fee: 4.99, freeOver: 60, submitted: "3 weeks ago", status: "rejected",
    blurb: "", rejectReason: "Hygiene rating below marketplace minimum (3).",
  },
];

const PRODUCTS_SEED = [
  { id: 1, name: "Jollof Rice (chilled, serves 2)", emoji: "🍚", store: "Mama Ade African Foods", c: "ng", cat: "Ready Meals", price: 7.5, status: "published" },
  { id: 2, name: "Garri Ijebu", emoji: "🥣", store: "Lagos Line Grocers", c: "ng", cat: "Groceries", price: 5.99, status: "published" },
  { id: 3, name: "Pork & Chive Dumplings (frozen)", emoji: "🥟", store: "Golden Dragon Supermarket", c: "cn", cat: "Frozen Foods", price: 5.8, status: "published" },
  { id: 4, name: "Fresh Paneer", emoji: "🧀", store: "Bombay Bazaar", c: "in", cat: "Groceries", price: 3.5, status: "published" },
  { id: 5, name: "Miracle Slimming Tea", emoji: "🍵", store: "Bombay Bazaar", c: "in", cat: "Drinks", price: 9.99, status: "flagged", flag: "Health claims — 3 customer reports" },
  { id: 6, name: "Pierogi Ruskie (frozen)", emoji: "🥟", store: "Polski Sklep Krakus", c: "pl", cat: "Frozen Foods", price: 4.99, status: "published" },
  { id: 7, name: "Ackee in Brine (tin)", emoji: "🥫", store: "Island Vibes Foods", c: "jm", cat: "Groceries", price: 6.5, status: "published" },
  { id: 8, name: "'Duty Free' Cigarettes", emoji: "🚬", store: "Quick Bites Wholesale", c: "ng", cat: "Groceries", price: 8.0, status: "removed", flag: "Prohibited category" },
  { id: 9, name: "Ube Ice Cream", emoji: "🍨", store: "Kabayan Mart", c: "ph", cat: "Frozen Foods", price: 5.99, status: "published" },
  { id: 10, name: "Suya Spice (yaji)", emoji: "🫙", store: "Lagos Line Grocers", c: "ng", cat: "Groceries", price: 3.25, status: "unpublished" },
];

const ORDERS_SEED = [
  { id: "HS-284117", customer: "Amara N.", stores: ["Mama Ade African Foods", "Golden Dragon Supermarket", "Island Vibes Foods"], total: 43.7, placed: "Yesterday, 6:41pm", status: "In transit" },
  { id: "HS-284130", customer: "Tomasz K.", stores: ["Polski Sklep Krakus"], total: 22.15, placed: "Today, 9:12am", status: "Preparing" },
  { id: "HS-284126", customer: "Priya S.", stores: ["Bombay Bazaar", "Kabayan Mart"], total: 31.4, placed: "Today, 8:03am", status: "Packed" },
  { id: "HS-284102", customer: "Grace O.", stores: ["Lagos Line Grocers"], total: 18.99, placed: "Yesterday, 2:20pm", status: "Delivered" },
];
const ORDER_FLOW = ["Preparing", "Packed", "In transit", "Delivered"];

const REFUNDS_SEED = [
  { id: "RF-2210", order: "HS-284126", customer: "Priya S.", amount: 5.99, reason: "Item arrived melted", status: "pending" },
  { id: "RF-2208", order: "HS-284095", customer: "Marta W.", amount: 4.5, reason: "Wrong item delivered", status: "approved" },
  { id: "RF-2201", order: "HS-284061", customer: "Daniel A.", amount: 12.3, reason: "Order never arrived", status: "pending" },
];

const PAYOUTS_SEED = [
  { id: "PO-8842", store: "Mama Ade African Foods", period: "30 Jun – 6 Jul", gross: 1240.5, commission: 148.86, net: 1091.64, status: "due" },
  { id: "PO-8843", store: "Golden Dragon Supermarket", period: "30 Jun – 6 Jul", gross: 986.2, commission: 118.34, net: 867.86, status: "due" },
  { id: "PO-8830", store: "Bombay Bazaar", period: "23 – 29 Jun", gross: 1512.75, commission: 181.53, net: 1331.22, status: "paid" },
];

const TICKETS_SEED = [
  {
    id: "T-1042", from: "Amara N.", role: "Customer", subject: "Order HS-284117 — one store never delivered",
    status: "open", updated: "26 min ago",
    thread: [{ who: "Amara N.", text: "Two of my three stores delivered but Island Vibes shows 'In transit' since yesterday. Can you check?" }],
  },
  {
    id: "T-1041", from: "Wei Chen", role: "Store owner", subject: "How do I change my free-delivery threshold?",
    status: "open", updated: "1 hr ago",
    thread: [{ who: "Wei Chen", text: "We want to lower free delivery from £30 to £25 for the holidays. Where do I change this?" }],
  },
  {
    id: "T-1039", from: "Priya S.", role: "Customer", subject: "Refund for melted ube ice cream",
    status: "in_progress", updated: "3 hrs ago",
    thread: [
      { who: "Priya S.", text: "The ice cream arrived fully melted. Photos attached. I'd like a refund please." },
      { who: "Admin", text: "So sorry about that, Priya — a refund request has been raised with our Finance team." },
    ],
  },
  {
    id: "T-1035", from: "Marta W.", role: "Customer", subject: "Wrong kiełbasa delivered",
    status: "resolved", updated: "yesterday",
    thread: [
      { who: "Marta W.", text: "Ordered wiejska, received śląska." },
      { who: "Admin", text: "Refunded and the correct item is on tonight's run — sorry Marta!" },
    ],
  },
];

const PROMOS_SEED = [
  { id: "PR-51", name: "WELCOME10 — 10% off first order", type: "Coupon", status: "live", uses: 214 },
  { id: "PR-49", name: "Homepage banner: Lunar New Year picks", type: "Banner", status: "live", uses: null },
  { id: "PR-44", name: "FREEDEL25 — free delivery over £25", type: "Coupon", status: "paused", uses: 891 },
];

const USERS_SEED = [
  { id: "U-1180", name: "Amara N.", type: "Customer", joined: "Mar 2026", orders: 14, status: "active" },
  { id: "U-1034", name: "Tomasz K.", type: "Customer", joined: "Jan 2026", orders: 31, status: "active" },
  { id: "U-0721", name: "Wei Chen", type: "Store owner", joined: "Jun 2026", orders: null, status: "active" },
  { id: "U-0455", name: "D. Okafor", type: "Store owner", joined: "May 2026", orders: null, status: "suspended" },
];

const ADMIN_TEAM_SEED = [
  { id: "A-01", name: "Yemi A.", email: "yemi@homeshelf.co.uk", role: "super" },
  { id: "A-02", name: "Sarah P.", email: "sarah@homeshelf.co.uk", role: "ops_mgr" },
  { id: "A-03", name: "Kwame D.", email: "kwame@homeshelf.co.uk", role: "store_mgr" },
  { id: "A-04", name: "Ines R.", email: "ines@homeshelf.co.uk", role: "store_review" },
  { id: "A-05", name: "Raj M.", email: "raj@homeshelf.co.uk", role: "finance_mgr" },
  { id: "A-06", name: "Chloe B.", email: "chloe@homeshelf.co.uk", role: "support_mgr" },
  { id: "A-07", name: "Leo T.", email: "leo@homeshelf.co.uk", role: "support_agent" },
  { id: "A-08", name: "Nadia F.", email: "nadia@homeshelf.co.uk", role: "product_mod" },
  { id: "A-09", name: "Omar S.", email: "omar@homeshelf.co.uk", role: "analyst" },
  { id: "A-10", name: "Ada E.", email: "ada@homeshelf.co.uk", role: "fraud" },
];


/* Hero slides — the rotating marketing carousel on the shopper app's    */
/* home page, plus promo strips on the Partners app. Live edits here    */
/* fan out to both apps in production (one shared backend).             */
const HERO_SLIDES_SEED = [
  { id: "sl-marketplace", audience: "shopper", theme: "brass",
    eyebrow: "EVERY TASTE OF HOME", title: "Explore the marketplace — every taste of home, one basket.",
    body: "Shop dishes, groceries and everyday goods from around the world.",
    ctaLabel: "Start shopping", ctaAction: "shop", ctaValue: "", live: true, order: 1 },
  { id: "sl-ai", audience: "shopper", theme: "green",
    eyebrow: "NEW · AI SHOPPING", title: "Tell us what you want to cook, we'll build the basket.",
    body: "Ask HomeShelf AI — recipe, ingredients, cheapest stores, one checkout.",
    ctaLabel: "✨ Ask AI", ctaAction: "ai", ctaValue: "", live: true, order: 2 },
  { id: "sl-china", audience: "shopper", theme: "oxblood",
    eyebrow: "SPOTLIGHT", title: "New this month: China.",
    body: "Golden Dragon Supermarket — sauces, chilli crisp, frozen dumplings.",
    ctaLabel: "Shop China", ctaAction: "country", ctaValue: "cn", live: true, order: 3 },
  { id: "sl-frozen", audience: "shopper", theme: "green",
    eyebrow: "FRESH DROPS", title: "Straight from the freezer: pierogi, samosas, dumplings.",
    body: "Frozen picks from every corner of the marketplace.",
    ctaLabel: "Shop frozen foods", ctaAction: "category", ctaValue: "Frozen Foods", live: true, order: 4 },
  { id: "p-earn", audience: "partners-landing", theme: "brass",
    eyebrow: "88% TO YOU", title: "Keep more of every sale.",
    body: "No listing fees, weekly Stripe payouts, and full control of your delivery radius.",
    ctaLabel: "", ctaAction: "none", ctaValue: "", live: true, order: 1 },
  { id: "p-diwali", audience: "partners-dashboard", theme: "oxblood",
    eyebrow: "SEASONAL", title: "Diwali is 3 weeks away.",
    body: "Shoppers are searching for sweets, ghee and gift boxes. List seasonal stock now.",
    ctaLabel: "", ctaAction: "none", ctaValue: "", live: true, order: 1 },
];

const SLIDE_AUDIENCES = [
  { id: "shopper", label: "Shopper — Home hero" },
  { id: "partners-landing", label: "Partners — Landing page" },
  { id: "partners-dashboard", label: "Partners — Dashboard" },
];
const SLIDE_THEMES = ["brass", "green", "oxblood"];
const SLIDE_ACTIONS = [
  { id: "shop", label: "Scroll to shop" },
  { id: "ai", label: "Open AI assistant" },
  { id: "country", label: "Filter by country (code)" },
  { id: "category", label: "Filter by category (name)" },
  { id: "none", label: "No CTA" },
];

const EMPTY_SLIDE = { audience: "shopper", theme: "brass", eyebrow: "", title: "", body: "", ctaLabel: "", ctaAction: "shop", ctaValue: "", live: true };

const NAV = [
  { id: "overview", label: "Overview", perm: null },
  { id: "stores", label: "Store approvals", perm: "stores" },
  { id: "products", label: "Manage products", perm: "products" },
  { id: "orders", label: "Orders", perm: "orders" },
  { id: "finance", label: "Finance", perm: "finance" },
  { id: "support", label: "Customer support", perm: "support" },
  { id: "marketing", label: "Marketing", perm: "marketing" },
  { id: "users", label: "Users", perm: "users" },
  { id: "reports", label: "Analytics", perm: "reports" },
  { id: "audit", label: "Audit log", perm: "audit" },
  { id: "admins", label: "Admin team", perm: "admins" },
  { id: "settings", label: "Settings", perm: "settings" },
];

export default function HomeShelfAdmin() {
  /* demo auth: pick a role to experience its permissions */
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [loginRole, setLoginRole] = useState("super");

  const [tab, setTab] = useState("overview");

  const [apps, setApps] = useState(APPLICATIONS_SEED);
  const [products, setProducts] = useState(PRODUCTS_SEED);
  const [orders, setOrders] = useState(ORDERS_SEED);
  const [refunds, setRefunds] = useState(REFUNDS_SEED);
  const [payouts, setPayouts] = useState(PAYOUTS_SEED);
  const [tickets, setTickets] = useState(TICKETS_SEED);
  const [promos, setPromos] = useState(PROMOS_SEED);
  const [users, setUsers] = useState(USERS_SEED);
  const [team, setTeam] = useState(ADMIN_TEAM_SEED);
  const [audit, setAudit] = useState([
    { who: "Kwame D. (Store Team Manager)", text: "Golden Dragon Supermarket approved and set live", when: "2 weeks ago" },
    { who: "Nadia F. (Product Moderator)", text: "Removed ''Duty Free'' Cigarettes — prohibited category", when: "3 weeks ago" },
    { who: "Raj M. (Finance Manager)", text: "Weekly payouts released — 9 stores, £8,412.66", when: "1 week ago" },
  ]);

  /* platform settings (Super Admin only) */
  const [commission, setCommission] = useState(12);
  const [gateways, setGateways] = useState({ Card: true, PayPal: true, "Apple Pay": true, "Google Pay": true, Klarna: false });

  /* per-module UI state */
  const [openAppId, setOpenAppId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [pQuery, setPQuery] = useState("");
  const [pStatus, setPStatus] = useState("all");
  const [openTicketId, setOpenTicketId] = useState(null);
  const [reply, setReply] = useState("");
  const [promoName, setPromoName] = useState("");

  /* hero-slide manager (marketing) */
  const [slides, setSlides] = useState(HERO_SLIDES_SEED);
  const [slideAudience, setSlideAudience] = useState("shopper");
  const [editingSlide, setEditingSlide] = useState(null); // slide id or "new" or null
  const [slideForm, setSlideForm] = useState(EMPTY_SLIDE);
  const [heroPreviewIdx, setHeroPreviewIdx] = useState(0);

  const audienceSlides = (aud) => slides.filter((s) => s.audience === aud).sort((a, b) => a.order - b.order);
  const openNewSlide = () => { setSlideForm({ ...EMPTY_SLIDE, audience: slideAudience }); setEditingSlide("new"); };
  const openEditSlide = (id) => {
    const s = slides.find((x) => x.id === id);
    setSlideForm({ ...s }); setEditingSlide(id);
  };
  const saveSlide = () => {
    if (editingSlide === "new") {
      const id = "sl-" + Date.now();
      const order = audienceSlides(slideForm.audience).length + 1;
      setSlides((xs) => [...xs, { ...slideForm, id, order }]);
      log(`Created hero slide: ${slideForm.title || slideForm.eyebrow}`);
    } else {
      setSlides((xs) => xs.map((x) => (x.id === editingSlide ? { ...x, ...slideForm } : x)));
      log(`Updated hero slide: ${slideForm.title || slideForm.eyebrow}`);
    }
    setEditingSlide(null);
  };
  const deleteSlide = (id) => {
    const s = slides.find((x) => x.id === id);
    setSlides((xs) => xs.filter((x) => x.id !== id));
    log(`Deleted hero slide: ${s.title || s.eyebrow}`);
    if (editingSlide === id) setEditingSlide(null);
  };
  const toggleSlideLive = (id) => {
    const s = slides.find((x) => x.id === id);
    setSlides((xs) => xs.map((x) => (x.id === id ? { ...x, live: !x.live } : x)));
    log(`${s.live ? "Paused" : "Set live"} hero slide: ${s.title || s.eyebrow}`);
  };
  const moveSlide = (id, dir) => {
    const s = slides.find((x) => x.id === id);
    const list = audienceSlides(s.audience);
    const i = list.findIndex((x) => x.id === id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const a1 = list[i], a2 = list[j];
    setSlides((xs) => xs.map((x) => {
      if (x.id === a1.id) return { ...x, order: a2.order };
      if (x.id === a2.id) return { ...x, order: a1.order };
      return x;
    }));
    log(`Reordered hero slides in ${s.audience}`);
  };

  /* auto-advance preview */
  useEffect(() => {
    const list = audienceSlides(slideAudience).filter((s) => s.live);
    if (list.length < 2) return;
    const t = setTimeout(() => setHeroPreviewIdx((i) => (i + 1) % list.length), 5000);
    return () => clearTimeout(t);
  }, [heroPreviewIdx, slideAudience, slides]);


  const role = user ? ROLES[user.role] : null;
  const can = (m) => (role ? role.perms[m] || null : null);

  const log = (text) =>
    setAudit((a) => [{ who: `${user.name} (${role.label})`, text, when: "just now" }, ...a]);

  const pendingCount = apps.filter((a) => a.status === "pending").length;
  const openTicketsCount = tickets.filter((tk) => tk.status !== "resolved").length;
  const flaggedCount = products.filter((p) => p.status === "flagged").length;
  const dueRefunds = refunds.filter((r) => r.status === "pending").length;

  /* ---------------------------- actions ---------------------------- */
  const decideApp = (id, status, reason) => {
    const app = apps.find((a) => a.id === id);
    setApps((xs) => xs.map((a) => (a.id === id ? { ...a, status, rejectReason: reason || a.rejectReason } : a)));
    log(status === "approved" ? `Approved store: ${app.store}`
      : status === "rejected" ? `Rejected store: ${app.store}${reason ? ` — ${reason}` : ""}`
        : `Moved ${app.store} back to review`);
    setOpenAppId(null); setRejectReason("");
  };

  const setProductStatus = (id, status) => {
    const p = products.find((x) => x.id === id);
    setProducts((xs) => xs.map((x) => (x.id === id ? { ...x, status, flag: status === "published" ? undefined : x.flag } : x)));
    log(`Product ${status === "published" ? "restored" : status}: ${p.name} (${p.store})`);
  };

  const advanceOrder = (id) => {
    const o = orders.find((x) => x.id === id);
    const next = ORDER_FLOW[Math.min(ORDER_FLOW.indexOf(o.status) + 1, ORDER_FLOW.length - 1)];
    setOrders((xs) => xs.map((x) => (x.id === id ? { ...x, status: next } : x)));
    log(`Order ${id} moved to ${next}`);
  };

  const decideRefund = (id, status) => {
    const r = refunds.find((x) => x.id === id);
    setRefunds((xs) => xs.map((x) => (x.id === id ? { ...x, status } : x)));
    log(`Refund ${id} ${status} — ${gbp(r.amount)} to ${r.customer}`);
  };

  const releasePayout = (id) => {
    const p = payouts.find((x) => x.id === id);
    setPayouts((xs) => xs.map((x) => (x.id === id ? { ...x, status: "paid" } : x)));
    log(`Released payout ${id} — ${gbp(p.net)} to ${p.store}`);
  };

  const sendReply = (id) => {
    if (!reply.trim()) return;
    setTickets((xs) => xs.map((tk) => tk.id !== id ? tk : {
      ...tk, thread: [...tk.thread, { who: "Admin", text: reply.trim() }],
      status: tk.status === "open" ? "in_progress" : tk.status, updated: "just now",
    }));
    log(`Replied to ticket ${id}`);
    setReply("");
  };

  const setTicketStatus = (id, status) => {
    setTickets((xs) => xs.map((tk) => (tk.id === id ? { ...tk, status, updated: "just now" } : tk)));
    log(`Ticket ${id} marked ${status.replace("_", " ")}`);
  };

  const togglePromo = (id) => {
    const p = promos.find((x) => x.id === id);
    setPromos((xs) => xs.map((x) => (x.id === id ? { ...x, status: x.status === "live" ? "paused" : "live" } : x)));
    log(`${p.status === "live" ? "Paused" : "Resumed"} promotion: ${p.name}`);
  };

  const addPromo = () => {
    if (!promoName.trim()) return;
    setPromos((xs) => [{ id: "PR-" + (60 + xs.length), name: promoName.trim(), type: "Coupon", status: "live", uses: 0 }, ...xs]);
    log(`Created promotion: ${promoName.trim()}`);
    setPromoName("");
  };

  const toggleUser = (id) => {
    const u = users.find((x) => x.id === id);
    setUsers((xs) => xs.map((x) => (x.id === id ? { ...x, status: x.status === "active" ? "suspended" : "active" } : x)));
    log(`${u.status === "active" ? "Suspended" : "Reinstated"} ${u.type.toLowerCase()}: ${u.name}`);
  };

  const changeTeamRole = (id, newRole) => {
    const m = team.find((x) => x.id === id);
    setTeam((xs) => xs.map((x) => (x.id === id ? { ...x, role: newRole } : x)));
    log(`Changed ${m.name}'s role to ${ROLES[newRole].label}`);
  };

  const filteredProducts = useMemo(() => {
    const q = pQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (pStatus !== "all" && p.status !== pStatus) return false;
      if (q && !(p.name.toLowerCase().includes(q) || p.store.toLowerCase().includes(q) ||
        cinfo(p.c).name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [products, pQuery, pStatus]);

  const STATUS_LABEL = { published: "Published", unpublished: "Unpublished", flagged: "Flagged", removed: "Removed" };
  const TICKET_LABEL = { open: "Open", in_progress: "In progress", resolved: "Resolved" };

  const viewOnlyNote = (m) => (
    <p className="ro-note">Your role has {can(m)}-only access here — actions are disabled.</p>
  );

  /* ------------------------------ login ------------------------------ */
  if (!user) {
    return (
      <div className="ad-root">
        <style>{css}</style>
        <div className="login-wrap">
          <div className="login-card">
            <p className="logo">Home<span className="logo-accent">Shelf</span> <span className="admin-tag">Admin</span></p>
            <p className="login-sub">
              Operations console with role-based access control. Pick a role to experience exactly
              what that member of the admin team can see and do.
            </p>
            <div className="demo-note">Demo sign-in — any email and password works; nothing is stored.</div>
            <div className="form">
              <label>Work email<input type="email" value={email} placeholder="you@homeshelf.co.uk"
                onChange={(e) => setEmail(e.target.value)} /></label>
              <label>Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
              <label>Sign in as
                <select value={loginRole} onChange={(e) => setLoginRole(e.target.value)}>
                  {TEAMS.map((tm) => (
                    <optgroup key={tm} label={tm}>
                      {Object.entries(ROLES).filter(([, r]) => r.team === tm).map(([id, r]) => (
                        <option key={id} value={id}>{r.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <p className="role-desc">{ROLES[loginRole].desc}</p>
              <button className="btn-green btn-full" disabled={!email.includes("@") || !pw}
                onClick={() => { setUser({ name: email.split("@")[0], role: loginRole }); setTab("overview"); }}>
                Sign in as {ROLES[loginRole].label}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- UI ------------------------------- */
  return (
    <div className="ad-root">
      <style>{css}</style>

      <div className="shell">
        {/* sidebar */}
        <aside className="side">
          <p className="logo side-logo">Home<span className="logo-accent">Shelf</span></p>
          <span className="admin-tag">Admin</span>
          <nav className="side-nav">
            {NAV.filter((n) => !n.perm || can(n.perm)).map((n) => (
              <button key={n.id} className={`side-link ${tab === n.id ? "side-on" : ""}`}
                onClick={() => { setTab(n.id); setOpenAppId(null); setOpenTicketId(null); }}>
                {n.label}
                {n.id === "stores" && pendingCount > 0 && <span className="side-badge">{pendingCount}</span>}
                {n.id === "support" && openTicketsCount > 0 && <span className="side-badge">{openTicketsCount}</span>}
                {n.id === "products" && flaggedCount > 0 && <span className="side-badge warn">{flaggedCount}</span>}
                {n.id === "finance" && dueRefunds > 0 && <span className="side-badge">{dueRefunds}</span>}
              </button>
            ))}
          </nav>
          <div className="side-foot">
            <div>
              <p className="side-user">{user.name}</p>
              <p className="side-role">{role.label}</p>
            </div>
            <button className="link ghost-link" onClick={() => setUser(null)}>Sign out</button>
          </div>
        </aside>

        {/* main */}
        <main className="main">
          {/* ---------------------------- OVERVIEW --------------------------- */}
          {tab === "overview" && (
            <>
              <h1>Overview</h1>
              <p className="lead">
                Signed in as <strong>{role.label}</strong> — {role.desc.toLowerCase()} The modules in
                your sidebar reflect your role's permissions.
              </p>
              <div className="stats">
                {can("stores") && (
                  <button className="stat" onClick={() => setTab("stores")}>
                    <p className="stat-n">{pendingCount}</p><p className="stat-l">Stores awaiting approval</p>
                  </button>
                )}
                {can("products") && (
                  <button className="stat" onClick={() => setTab("products")}>
                    <p className="stat-n">{flaggedCount}</p><p className="stat-l">Flagged products</p>
                  </button>
                )}
                {can("support") && (
                  <button className="stat" onClick={() => setTab("support")}>
                    <p className="stat-n">{openTicketsCount}</p><p className="stat-l">Open tickets</p>
                  </button>
                )}
                {can("finance") && (
                  <button className="stat" onClick={() => setTab("finance")}>
                    <p className="stat-n">{dueRefunds}</p><p className="stat-l">Refunds pending</p>
                  </button>
                )}
                <div className="stat static">
                  <p className="stat-n">{gbp(12480.5)}</p><p className="stat-l">GMV · last 7 days</p>
                </div>
                <div className="stat static">
                  <p className="stat-n">342</p><p className="stat-l">Orders · last 7 days</p>
                </div>
              </div>

              <h2 className="co-h">Recent activity</h2>
              <div className="feed">
                {audit.slice(0, 6).map((a, i) => (
                  <p className="feed-row" key={i}>
                    <span><strong className="feed-who">{a.who}</strong> — {a.text}</span>
                    <span className="unit">{a.when}</span>
                  </p>
                ))}
              </div>
            </>
          )}

          {/* ------------------------- STORE APPROVALS ------------------------ */}
          {tab === "stores" && can("stores") && (
            <>
              <h1>Store approvals</h1>
              <p className="lead">
                Verification before a store goes live: business registration, FSA hygiene rating
                (minimum 3), and required documents (hygiene certificate + photo ID).
              </p>
              {can("stores") !== "full" && viewOnlyNote("stores")}
              {apps.map((a) => {
                const open = openAppId === a.id;
                const docsOk = a.docs.includes("Food hygiene certificate") && a.docs.includes("Photo ID");
                const hygieneOk = a.hygiene !== "pending" && Number(a.hygiene) >= 3;
                return (
                  <div className={`row-card ${open ? "row-open" : ""}`} key={a.id}>
                    <button className="row-head" onClick={() => { setOpenAppId(open ? null : a.id); setRejectReason(""); }}>
                      <div className="row-title">
                        <p className="row-name">{a.store}</p>
                        <p className="unit">{a.id} · {a.owner} · {a.area}, {a.postcode} · {a.countries.map((c) => cinfo(c).flag).join(" ")} · {a.submitted}</p>
                      </div>
                      <span className={`pill ${a.status}`}>{a.status[0].toUpperCase() + a.status.slice(1)}</span>
                    </button>
                    {open && (
                      <div className="row-body">
                        <div className="kv-grid">
                          <p><span className="kv">Contact</span>{a.email}</p>
                          <p><span className="kv">Registration</span>{a.regNo}</p>
                          <p><span className="kv">Hygiene (FSA)</span>
                            <span className={hygieneOk ? "ok" : "bad"}>
                              {a.hygiene === "pending" ? "Awaiting inspection" : `${a.hygiene}/5`} {hygieneOk ? "✓" : "✗"}
                            </span>
                          </p>
                          <p><span className="kv">Delivery</span>{gbp(a.fee)} · free over {gbp(a.freeOver)}</p>
                          <p className="kv-wide"><span className="kv">Documents</span>
                            <span className={docsOk ? "ok" : "bad"}>{a.docs.join(", ") || "none"} {docsOk ? "✓" : "— missing required ✗"}</span>
                          </p>
                          {a.blurb && <p className="kv-wide"><span className="kv">Description</span>{a.blurb}</p>}
                          {a.status === "rejected" && a.rejectReason && (
                            <p className="kv-wide"><span className="kv">Rejection reason</span><span className="bad">{a.rejectReason}</span></p>
                          )}
                        </div>
                        {can("stores") === "full" && a.status === "pending" && (
                          <div className="decide">
                            <button className="btn-green btn-sm2" disabled={!docsOk || !hygieneOk}
                              title={!docsOk || !hygieneOk ? "Verification incomplete" : ""}
                              onClick={() => decideApp(a.id, "approved")}>
                              Approve &amp; set live
                            </button>
                            <input className="reject-input" placeholder="Rejection reason…"
                              value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
                            <button className="btn-red" disabled={!rejectReason.trim()}
                              onClick={() => decideApp(a.id, "rejected", rejectReason.trim())}>
                              Reject
                            </button>
                          </div>
                        )}
                        {can("stores") === "full" && a.status === "rejected" && (
                          <div className="decide">
                            <button className="btn-ghost btn-sm2" onClick={() => decideApp(a.id, "pending")}>Reopen application</button>
                          </div>
                        )}
                        {can("stores") === "full" && a.status === "approved" && (
                          <div className="decide">
                            <button className="btn-ghost btn-sm2" onClick={() => decideApp(a.id, "pending")}>Suspend &amp; re-review</button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {/* -------------------------- MANAGE PRODUCTS ----------------------- */}
          {tab === "products" && can("products") && (
            <>
              <h1>Manage products</h1>
              <p className="lead">
                Moderate listings across every store — unpublish, restore, or remove anything that
                breaks marketplace rules.
              </p>
              {can("products") !== "full" && viewOnlyNote("products")}
              <div className="p-filters">
                <input className="p-search" placeholder="Search products, stores, countries, categories…"
                  value={pQuery} onChange={(e) => setPQuery(e.target.value)} />
                {["all", "published", "flagged", "unpublished", "removed"].map((s) => (
                  <button key={s} className={`chip ${pStatus === s ? "chip-on" : ""}`} onClick={() => setPStatus(s)}>
                    {s === "all" ? "All" : STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
              <div className="prod-list">
                {filteredProducts.length === 0 && <p className="unit pad-y">No products match.</p>}
                {filteredProducts.map((p) => (
                  <div className="prod-row" key={p.id}>
                    <span className="prod-emoji">{p.emoji}</span>
                    <div className="prod-info">
                      <p className="prod-name">{p.name}</p>
                      <p className="unit">{p.store} · {cinfo(p.c).flag} {cinfo(p.c).name} · {p.cat} · {gbp(p.price)}</p>
                      {p.flag && <p className="flag-note">⚑ {p.flag}</p>}
                    </div>
                    <span className={`pill ${p.status}`}>{STATUS_LABEL[p.status]}</span>
                    {can("products") === "full" && (
                      <div className="prod-actions">
                        {p.status === "published" && (
                          <button className="link" onClick={() => setProductStatus(p.id, "unpublished")}>Unpublish</button>
                        )}
                        {(p.status === "unpublished" || p.status === "flagged") && (
                          <button className="link" onClick={() => setProductStatus(p.id, "published")}>
                            {p.status === "flagged" ? "Clear flag & keep live" : "Restore"}
                          </button>
                        )}
                        {p.status === "removed" ? (
                          <button className="link" onClick={() => setProductStatus(p.id, "unpublished")}>Reinstate as draft</button>
                        ) : (
                          <button className="link danger" onClick={() => setProductStatus(p.id, "removed")}>Remove</button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ------------------------------ ORDERS ----------------------------- */}
          {tab === "orders" && can("orders") && (
            <>
              <h1>Orders</h1>
              <p className="lead">Live orders across the marketplace, split by store at payment.</p>
              {can("orders") === "view" && viewOnlyNote("orders")}
              <div className="prod-list">
                {orders.map((o) => (
                  <div className="prod-row" key={o.id}>
                    <div className="prod-info">
                      <p className="prod-name">{o.id} · {o.customer}</p>
                      <p className="unit">{o.stores.join(" + ")} · {o.placed} · {gbp(o.total)}</p>
                    </div>
                    <span className={`pill ${o.status === "Delivered" ? "approved" : "pending"}`}>{o.status}</span>
                    {(can("orders") === "full" || can("orders") === "limited") && o.status !== "Delivered" && (
                      <button className="btn-ghost btn-sm2" onClick={() => advanceOrder(o.id)}>
                        Advance to {ORDER_FLOW[ORDER_FLOW.indexOf(o.status) + 1]}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ------------------------------ FINANCE ---------------------------- */}
          {tab === "finance" && can("finance") && (
            <>
              <h1>Finance</h1>
              <p className="lead">
                Refunds and weekly seller payouts. Commission is currently {commission}% — only the
                Super Admin can change it in Settings.
              </p>
              {can("finance") === "view" && viewOnlyNote("finance")}

              <h2 className="co-h">Refunds</h2>
              <div className="prod-list">
                {refunds.map((r) => (
                  <div className="prod-row" key={r.id}>
                    <div className="prod-info">
                      <p className="prod-name">{r.id} · {gbp(r.amount)} · {r.customer}</p>
                      <p className="unit">{r.order} · {r.reason}</p>
                    </div>
                    <span className={`pill ${r.status === "approved" ? "approved" : r.status === "declined" ? "rejected" : "pending"}`}>{r.status}</span>
                    {(can("finance") === "full" || can("finance") === "limited") && r.status === "pending" && (
                      <div className="prod-actions">
                        <button className="link" onClick={() => decideRefund(r.id, "approved")}>Approve</button>
                        <button className="link danger" onClick={() => decideRefund(r.id, "declined")}>Decline</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <h2 className="co-h">Seller payouts</h2>
              <div className="prod-list">
                {payouts.map((p) => (
                  <div className="prod-row" key={p.id}>
                    <div className="prod-info">
                      <p className="prod-name">{p.store}</p>
                      <p className="unit">{p.id} · {p.period} · gross {gbp(p.gross)} · commission {gbp(p.commission)} · net <strong>{gbp(p.net)}</strong></p>
                    </div>
                    <span className={`pill ${p.status === "paid" ? "approved" : "pending"}`}>{p.status}</span>
                    {(can("finance") === "full" || can("finance") === "limited") && p.status === "due" && (
                      <button className="btn-ghost btn-sm2" onClick={() => releasePayout(p.id)}>Release payout</button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* -------------------------- CUSTOMER SUPPORT ---------------------- */}
          {tab === "support" && can("support") && (
            <>
              <h1>Customer support</h1>
              <p className="lead">Tickets from customers and store owners across the marketplace.</p>
              {can("support") === "view" && viewOnlyNote("support")}
              {tickets.map((tk) => {
                const open = openTicketId === tk.id;
                const canReply = can("support") === "full" || can("support") === "limited";
                return (
                  <div className={`row-card ${open ? "row-open" : ""}`} key={tk.id}>
                    <button className="row-head" onClick={() => { setOpenTicketId(open ? null : tk.id); setReply(""); }}>
                      <div className="row-title">
                        <p className="row-name">{tk.subject}</p>
                        <p className="unit">{tk.id} · {tk.from} · <span className="role-tag">{tk.role}</span> · {tk.updated}</p>
                      </div>
                      <span className={`pill ${tk.status}`}>{TICKET_LABEL[tk.status]}</span>
                    </button>
                    {open && (
                      <div className="row-body">
                        <div className="thread">
                          {tk.thread.map((m, i) => (
                            <div className={`msg ${m.who === "Admin" ? "msg-admin" : ""}`} key={i}>
                              <p className="msg-who">{m.who}</p>
                              <p className="msg-text">{m.text}</p>
                            </div>
                          ))}
                        </div>
                        {canReply && (
                          <div className="reply-row">
                            <textarea rows={2} placeholder="Write a reply…" value={reply}
                              onChange={(e) => setReply(e.target.value)} />
                            <div className="reply-actions">
                              <button className="btn-green btn-sm2" disabled={!reply.trim()} onClick={() => sendReply(tk.id)}>
                                Send reply
                              </button>
                              {tk.status !== "resolved" ? (
                                <button className="btn-ghost btn-sm2" onClick={() => setTicketStatus(tk.id, "resolved")}>Mark resolved</button>
                              ) : (
                                <button className="btn-ghost btn-sm2" onClick={() => setTicketStatus(tk.id, "open")}>Reopen</button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {/* ----------------------------- MARKETING --------------------------- */}
          {tab === "marketing" && can("marketing") && (
            <>
              <h1>Marketing</h1>
              <p className="lead">Promotions, coupons and homepage content. No access to financials.</p>
              {can("marketing") === "limited" && (
                <p className="ro-note">Content Admin — you can manage content items but not create coupons.</p>
              )}
              {can("marketing") === "view" && viewOnlyNote("marketing")}

              {/* ------------------------------ HERO SLIDES ---------------------------- */}
              <h2 className="co-h">Hero slides</h2>
              <p className="lead">The rotating carousel shopper and Partners apps show at the top of their home pages. Edits here fan out to both apps.</p>

              <div className="aud-tabs">
                {SLIDE_AUDIENCES.map((au) => (
                  <button key={au.id} className={`chip ${slideAudience === au.id ? "chip-on" : ""}`}
                    onClick={() => { setSlideAudience(au.id); setHeroPreviewIdx(0); }}>
                    {au.label}
                  </button>
                ))}
              </div>

              {/* live preview */}
              {(() => {
                const list = audienceSlides(slideAudience).filter((s) => s.live);
                if (list.length === 0) return <p className="unit pad-y">No live slides for this audience yet.</p>;
                const s = list[heroPreviewIdx % list.length];
                return (
                  <div className={`slide-preview slide-${s.theme}`}>
                    <p className="sp-eyebrow">{s.eyebrow}</p>
                    <p className="sp-title">{s.title}</p>
                    <p className="sp-body">{s.body}</p>
                    {s.ctaLabel && <span className="sp-cta">{s.ctaLabel} →</span>}
                    <div className="sp-dots">
                      {list.map((x, i) => (
                        <button key={x.id} className={`p-dot ${i === (heroPreviewIdx % list.length) ? "p-dot-on" : ""}`}
                          onClick={() => setHeroPreviewIdx(i)} aria-label={`Preview slide ${i + 1}`} />
                      ))}
                    </div>
                  </div>
                );
              })()}

              {can("marketing") === "full" && !editingSlide && (
                <button className="btn-green btn-sm2" style={{ marginTop: 14 }} onClick={openNewSlide}>＋ New slide</button>
              )}

              {editingSlide && (
                <div className="row-card row-open" style={{ marginTop: 14 }}>
                  <div className="row-body">
                    <div className="form">
                      <label>Audience
                        <select value={slideForm.audience} onChange={(e) => setSlideForm({ ...slideForm, audience: e.target.value })}>
                          {SLIDE_AUDIENCES.map((au) => <option key={au.id} value={au.id}>{au.label}</option>)}
                        </select></label>
                      <label>Theme
                        <select value={slideForm.theme} onChange={(e) => setSlideForm({ ...slideForm, theme: e.target.value })}>
                          {SLIDE_THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select></label>
                      <label>Eyebrow (small caps line)
                        <input value={slideForm.eyebrow} onChange={(e) => setSlideForm({ ...slideForm, eyebrow: e.target.value })} placeholder="e.g. NEW · AI SHOPPING" /></label>
                      <label>Title
                        <input value={slideForm.title} onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })} placeholder="Explore the marketplace…" /></label>
                      <label>Body
                        <input value={slideForm.body} onChange={(e) => setSlideForm({ ...slideForm, body: e.target.value })} placeholder="One or two lines of supporting copy." /></label>
                      <label>CTA label
                        <input value={slideForm.ctaLabel} onChange={(e) => setSlideForm({ ...slideForm, ctaLabel: e.target.value })} placeholder="Start shopping" /></label>
                      <label>CTA action
                        <select value={slideForm.ctaAction} onChange={(e) => setSlideForm({ ...slideForm, ctaAction: e.target.value })}>
                          {SLIDE_ACTIONS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                        </select></label>
                      {(slideForm.ctaAction === "country" || slideForm.ctaAction === "category") && (
                        <label>CTA value
                          <input value={slideForm.ctaValue} onChange={(e) => setSlideForm({ ...slideForm, ctaValue: e.target.value })}
                            placeholder={slideForm.ctaAction === "country" ? "e.g. ng, in, cn" : "e.g. Frozen Foods"} /></label>
                      )}
                      <label className="check">
                        <input type="checkbox" checked={slideForm.live} onChange={(e) => setSlideForm({ ...slideForm, live: e.target.checked })} />
                        <span>Live — shown in the app now</span>
                      </label>
                      <div className="decide">
                        <button className="btn-green btn-sm2" disabled={!slideForm.title.trim()} onClick={saveSlide}>
                          {editingSlide === "new" ? "Create slide" : "Save changes"}
                        </button>
                        <button className="btn-ghost btn-sm2" onClick={() => setEditingSlide(null)}>Cancel</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="prod-list" style={{ marginTop: 14 }}>
                {audienceSlides(slideAudience).map((s, i, arr) => (
                  <div className="prod-row" key={s.id}>
                    <span className={`swatch swatch-${s.theme}`} />
                    <div className="prod-info">
                      <p className="prod-name">{s.title || <em>Untitled slide</em>}</p>
                      <p className="unit">
                        {s.eyebrow ? `${s.eyebrow} · ` : ""}{s.ctaLabel ? `CTA: ${s.ctaLabel}` : "No CTA"} · {s.theme}
                      </p>
                    </div>
                    <span className={`pill ${s.live ? "live" : "paused"}`}>{s.live ? "Live" : "Paused"}</span>
                    {can("marketing") === "full" && (
                      <div className="prod-actions">
                        <button className="link" onClick={() => moveSlide(s.id, -1)} disabled={i === 0}>↑</button>
                        <button className="link" onClick={() => moveSlide(s.id, 1)} disabled={i === arr.length - 1}>↓</button>
                        <button className="link" onClick={() => toggleSlideLive(s.id)}>{s.live ? "Pause" : "Set live"}</button>
                        <button className="link" onClick={() => openEditSlide(s.id)}>Edit</button>
                        <button className="link danger" onClick={() => deleteSlide(s.id)}>Delete</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <h2 className="co-h">Coupons &amp; campaigns</h2>
              {can("marketing") === "full" && (
                <div className="p-filters">
                  <input className="p-search" placeholder="New coupon or campaign name, e.g. SUMMER15 — 15% off snacks"
                    value={promoName} onChange={(e) => setPromoName(e.target.value)} />
                  <button className="btn-green btn-sm2" disabled={!promoName.trim()} onClick={addPromo}>Create</button>
                </div>
              )}
              <div className="prod-list">
                {promos.map((p) => (
                  <div className="prod-row" key={p.id}>
                    <div className="prod-info">
                      <p className="prod-name">{p.name}</p>
                      <p className="unit">{p.id} · {p.type}{p.uses !== null ? ` · ${p.uses} uses` : ""}</p>
                    </div>
                    <span className={`pill ${p.status === "live" ? "approved" : "unpublished"}`}>{p.status}</span>
                    {(can("marketing") === "full" || (can("marketing") === "limited" && p.type === "Banner")) && (
                      <button className="btn-ghost btn-sm2" onClick={() => togglePromo(p.id)}>
                        {p.status === "live" ? "Pause" : "Resume"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ------------------------------- USERS ------------------------------ */}
          {tab === "users" && can("users") && (
            <>
              <h1>Users</h1>
              <p className="lead">Customers and store owners on the platform.</p>
              {can("users") !== "full" && viewOnlyNote("users")}
              <div className="prod-list">
                {users.map((u) => (
                  <div className="prod-row" key={u.id}>
                    <div className="prod-info">
                      <p className="prod-name">{u.name}</p>
                      <p className="unit">{u.id} · {u.type} · joined {u.joined}{u.orders !== null ? ` · ${u.orders} orders` : ""}</p>
                    </div>
                    <span className={`pill ${u.status === "active" ? "approved" : "rejected"}`}>{u.status}</span>
                    {can("users") === "full" && (
                      <button className={u.status === "active" ? "btn-red btn-sm2" : "btn-ghost btn-sm2"} onClick={() => toggleUser(u.id)}>
                        {u.status === "active" ? "Suspend" : "Reinstate"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ------------------------------ ANALYTICS --------------------------- */}
          {tab === "reports" && can("reports") && (
            <>
              <h1>Analytics</h1>
              <p className="lead">
                Read-only reporting{can("reports") === "limited" ? " — your role sees a limited subset" : ""}.
              </p>
              <div className="stats">
                <div className="stat static"><p className="stat-n">{gbp(12480.5)}</p><p className="stat-l">GMV · 7 days</p></div>
                <div className="stat static"><p className="stat-n">342</p><p className="stat-l">Orders · 7 days</p></div>
                <div className="stat static"><p className="stat-n">{gbp(36.49)}</p><p className="stat-l">Avg basket</p></div>
                {can("reports") === "full" && (
                  <>
                    <div className="stat static"><p className="stat-n">{gbp(1497.66)}</p><p className="stat-l">Commission · 7 days</p></div>
                    <div className="stat static"><p className="stat-n">61%</p><p className="stat-l">Repeat customers</p></div>
                    <div className="stat static"><p className="stat-n">4.7 ★</p><p className="stat-l">Avg store rating</p></div>
                  </>
                )}
              </div>
              <h2 className="co-h">Country performance · 7 days</h2>
              <div className="prod-list">
                {[["ng", 4210.4, 118], ["cn", 2380.1, 64], ["in", 2144.75, 59], ["pl", 1688.2, 48], ["jm", 1120.9, 31], ["ph", 936.15, 22]].map(([c, rev, n]) => (
                  <div className="prod-row" key={c}>
                    <div className="prod-info">
                      <p className="prod-name">{cinfo(c).flag} {cinfo(c).name}</p>
                      <p className="unit">{n} orders</p>
                    </div>
                    <span className="prod-name">{gbp(rev)}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ------------------------------ AUDIT LOG --------------------------- */}
          {tab === "audit" && can("audit") && (
            <>
              <h1>Audit log</h1>
              <p className="lead">
                Every admin action is recorded with who did it and their role — accountability across
                the whole team.
              </p>
              <div className="feed">
                {audit.map((a, i) => (
                  <p className="feed-row" key={i}>
                    <span><strong className="feed-who">{a.who}</strong> — {a.text}</span>
                    <span className="unit">{a.when}</span>
                  </p>
                ))}
              </div>
            </>
          )}

          {/* ------------------------------ ADMIN TEAM -------------------------- */}
          {tab === "admins" && can("admins") === "full" && (
            <>
              <h1>Admin team</h1>
              <p className="lead">
                Role-based access control: not every admin has full access. Each role carries explicit
                permissions per module, organised under the Super Admin.
              </p>

              <h2 className="co-h">Role hierarchy</h2>
              <div className="tree-root">
                <div className="tree-super">Super Admin</div>
                <div className="tree-teams">
                  {TEAMS.filter((tm) => tm !== "Leadership").map((tm) => (
                    <div className="tree-team" key={tm}>
                      <p className="tree-team-name">{tm}</p>
                      {Object.entries(ROLES).filter(([, r]) => r.team === tm).map(([id, r]) => (
                        <p className="tree-role" key={id} title={r.desc}>{r.label}</p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <h2 className="co-h">Permission matrix</h2>
              <div className="matrix-wrap">
                <table className="matrix">
                  <thead>
                    <tr><th>Feature</th>{MATRIX_COLS.map((c) => <th key={c}>{c}</th>)}</tr>
                  </thead>
                  <tbody>
                    {MATRIX.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, i) => (
                          <td key={i} className={i === 0 ? "m-feature" : cell === "✅" ? "m-yes" : cell === "❌" ? "m-no" : "m-part"}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 className="co-h">Team members</h2>
              <div className="prod-list">
                {team.map((m) => (
                  <div className="prod-row" key={m.id}>
                    <div className="prod-info">
                      <p className="prod-name">{m.name}</p>
                      <p className="unit">{m.email} · {ROLES[m.role].team}</p>
                    </div>
                    <select className="role-select" value={m.role} onChange={(e) => changeTeamRole(m.id, e.target.value)}>
                      {TEAMS.map((tm) => (
                        <optgroup key={tm} label={tm}>
                          {Object.entries(ROLES).filter(([, r]) => r.team === tm).map(([id, r]) => (
                            <option key={id} value={id}>{r.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ------------------------------- SETTINGS --------------------------- */}
          {tab === "settings" && can("settings") === "full" && (
            <>
              <h1>Settings</h1>
              <p className="lead">Platform configuration — Super Admin only.</p>

              <h2 className="co-h">Commission</h2>
              <div className="set-row">
                <label className="set-label">Marketplace commission
                  <div className="set-inline">
                    <input type="number" min="0" max="30" value={commission}
                      onChange={(e) => setCommission(Math.max(0, Math.min(30, Number(e.target.value))))} />
                    <span className="unit">% of each sale — stores keep {100 - commission}%</span>
                  </div>
                </label>
                <button className="btn-ghost btn-sm2" onClick={() => log(`Commission rate set to ${commission}%`)}>Save</button>
              </div>

              <h2 className="co-h">Payment gateways</h2>
              <div className="gw-list">
                {Object.entries(gateways).map(([g, on]) => (
                  <label className="gw-row" key={g}>
                    <input type="checkbox" checked={on}
                      onChange={() => { setGateways((s) => ({ ...s, [g]: !s[g] })); log(`${on ? "Disabled" : "Enabled"} payment gateway: ${g}`); }} />
                    <span>{g}</span>
                  </label>
                ))}
              </div>
              <p className="unit" style={{ marginTop: 14 }}>
                Changes here apply to the shopper checkout. In this demo the apps run separately; in
                production all three share one backend.
              </p>
            </>
          )}
        </main>
      </div>

      <footer className="footer">
        <div className="footer-base">
          <span>© 2026 HomeShelf Admin · Demo build</span>
          <span className="f-legal">
            <span className="f-link">Moderation policy</span>
            <span className="f-link">Seller guidelines</span>
            <span className="f-link">Privacy</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

/* --------------------------- styles --------------------------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600&display=swap');

.ad-root {
  --green: #1F4635; --green-deep: #122B20; --brass: #A8823C; --oxblood: #8E3B2F;
  --paper: #F7F5EF; --card: #FFFFFF; --ink: #1A1F1B; --muted: #6E7468;
  --faint: #9AA093; --line: #E2DED1;
  --display: 'Fraunces', 'Times New Roman', serif;
  --body: 'Inter', -apple-system, 'Segoe UI', sans-serif;
  font-family: var(--body); font-size: 15px; color: var(--ink); background: var(--paper);
  min-height: 100vh; -webkit-font-smoothing: antialiased;
  display: flex; flex-direction: column;
}
.ad-root * { box-sizing: border-box; margin: 0; }
.ad-root button { font-family: var(--body); cursor: pointer; }
.ad-root input, .ad-root textarea, .ad-root select { font-family: var(--body); color: var(--ink); }
.ad-root ::placeholder { color: var(--faint); }
.ad-root :focus-visible { outline: 2px solid var(--brass); outline-offset: 2px; }
.unit { font-size: 12.5px; color: var(--muted); line-height: 1.6; }
.pad-y { padding: 14px 0; }

.logo { font-family: var(--display); font-weight: 500; font-size: 21px; letter-spacing: -0.01em; }
.logo-accent { color: var(--green); font-style: italic; }
.admin-tag {
  border: 1px solid var(--oxblood); color: var(--oxblood);
  font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
  border-radius: 4px; padding: 4px 9px; margin-left: 8px; vertical-align: middle;
}

/* ------------------------------ login ------------------------------ */
.login-wrap { flex: 1; display: grid; place-items: center; padding: 48px 20px; }
.login-card {
  background: var(--card); border: 1px solid var(--line); border-radius: 12px;
  padding: 34px 34px 36px; max-width: 430px; width: 100%;
  display: flex; flex-direction: column; gap: 16px;
}
.login-sub { color: var(--muted); font-size: 14px; line-height: 1.6; }
.demo-note { border-left: 2px solid var(--line); color: var(--muted); padding: 4px 0 4px 14px; font-size: 12.5px; line-height: 1.55; }
.role-desc { font-size: 12.5px; color: var(--green); line-height: 1.55; border-left: 2px solid #CBD8CC; padding: 2px 0 2px 12px; }

/* ------------------------------ shell ------------------------------ */
.shell { flex: 1; display: grid; grid-template-columns: 250px 1fr; max-width: 1220px; margin: 0 auto; width: 100%; gap: 40px; padding: 32px; }
.side {
  background: var(--green-deep); color: #EDEAD9; border-radius: 12px; padding: 26px 20px;
  height: fit-content; position: sticky; top: 24px; display: flex; flex-direction: column; gap: 4px;
}
.side-logo { color: #F5F2E9; }
.side .logo-accent { color: #E4C87E; }
.side .admin-tag { border-color: #E4C87E; color: #E4C87E; margin: 8px 0 18px; align-self: flex-start; }
.side-nav { display: flex; flex-direction: column; gap: 2px; }
.side-link {
  display: flex; align-items: center; gap: 10px; background: none; border: none;
  color: #7E9184; font-size: 13.5px; padding: 9px 10px; text-align: left; border-radius: 6px; width: 100%;
}
.side-link:hover { color: #F5F2E9; }
.side-on { background: #1A3428; color: #F5F2E9; font-weight: 600; }
.side-badge {
  margin-left: auto; border: 1px solid #E4C87E; color: #E4C87E;
  font-size: 10.5px; font-weight: 600; border-radius: 999px; padding: 1px 8px;
}
.side-badge.warn { border-color: #D89A8C; color: #D89A8C; }
.side-foot { border-top: 1px solid #33513F; margin-top: 18px; padding-top: 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.side-user { font-size: 13px; font-weight: 600; color: #F5F2E9; }
.side-role { font-size: 11px; color: #7E9184; margin-top: 2px; }
.ghost-link { color: #7E9184 !important; text-decoration-color: #33513F !important; }

/* ------------------------------ main ------------------------------- */
.main { min-width: 0; padding-bottom: 40px; }
.main h1 { font-family: var(--display); font-weight: 400; font-size: 32px; letter-spacing: -0.015em; margin-bottom: 8px; }
.lead { color: var(--muted); font-size: 14.5px; line-height: 1.6; margin-bottom: 24px; max-width: 620px; }
.lead strong { color: var(--ink); }
.co-h {
  font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted);
  font-weight: 600; margin: 32px 0 12px; padding-bottom: 8px; border-bottom: 1px solid var(--line);
}
.ro-note {
  border-left: 2px solid var(--brass); color: var(--brass); font-size: 13px; font-weight: 500;
  padding: 3px 0 3px 12px; margin-bottom: 18px;
}

/* stats */
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 760px; }
.stat {
  background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px;
  text-align: left; transition: border-color .15s;
}
button.stat:hover { border-color: var(--green); }
.stat.static { cursor: default; }
.stat-n { font-family: var(--display); font-weight: 500; font-size: 24px; font-variant-numeric: tabular-nums; }
.stat-l { font-size: 10.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--faint); margin-top: 5px; }

.feed { max-width: 760px; }
.feed-row { display: flex; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--line); padding: 11px 2px; font-size: 13.5px; line-height: 1.5; }
.feed-row:first-child { border-top: 1px solid var(--line); }
.feed-who { color: var(--green); font-weight: 600; }

/* row cards (applications & tickets) */
.row-card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; margin-bottom: 10px; overflow: hidden; }
.row-open { border-color: #C9C4B2; }
.row-head {
  width: 100%; background: none; border: none; padding: 15px 18px;
  display: flex; align-items: center; justify-content: space-between; gap: 14px; text-align: left;
}
.row-title { min-width: 0; }
.row-name { font-weight: 600; font-size: 14.5px; margin-bottom: 3px; }
.role-tag { color: var(--brass); font-weight: 600; }
.row-body { border-top: 1px solid var(--line); padding: 16px 18px 18px; }

.pill {
  font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
  border: 1px solid var(--line); border-radius: 4px; padding: 4px 10px; white-space: nowrap; color: var(--faint);
}
.pill.pending, .pill.open, .pill.due { border-color: var(--brass); color: var(--brass); }
.pill.approved, .pill.published, .pill.resolved, .pill.live, .pill.active, .pill.paid { border-color: #7FA88B; color: var(--green); }
.pill.rejected, .pill.flagged, .pill.removed, .pill.suspended, .pill.declined { border-color: #C99B90; color: var(--oxblood); }
.pill.in_progress, .pill.unpublished, .pill.paused { border-color: var(--line); color: var(--muted); }

.kv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; font-size: 13.5px; line-height: 1.55; }
.kv { display: block; font-size: 10.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--faint); margin-bottom: 2px; }
.kv-wide { grid-column: 1 / -1; }
.ok { color: var(--green); font-weight: 500; }
.bad { color: var(--oxblood); font-weight: 500; }

.decide { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 16px; border-top: 1px solid var(--line); padding-top: 14px; }
.reject-input { flex: 1; min-width: 180px; border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; font-size: 13.5px; background: var(--paper); }

/* lists */
.p-filters { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 16px; }
.p-search { flex: 1; min-width: 240px; border: 1px solid var(--line); border-radius: 6px; padding: 11px 14px; font-size: 13.5px; background: var(--card); }
.chip { border: none; background: transparent; border-bottom: 1.5px solid transparent; padding: 6px 4px; margin-right: 6px; font-size: 13px; color: var(--muted); }
.chip-on { color: var(--ink); border-bottom-color: var(--brass); font-weight: 600; }
.prod-list { display: flex; flex-direction: column; }
.prod-row { border-bottom: 1px solid var(--line); padding: 13px 2px; display: flex; align-items: center; gap: 14px; font-size: 14px; flex-wrap: wrap; }
.prod-row:first-child { border-top: 1px solid var(--line); }
.prod-emoji { font-size: 20px; }
.prod-info { flex: 1; min-width: 180px; }
.prod-name { font-weight: 600; font-size: 14px; }
.flag-note { font-size: 12.5px; color: var(--oxblood); font-weight: 500; margin-top: 2px; }
.prod-actions { display: flex; gap: 14px; align-items: center; }

/* support */
.thread { display: flex; flex-direction: column; gap: 10px; margin-bottom: 14px; }
.msg { max-width: 560px; }
.msg-who { font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--faint); margin-bottom: 3px; }
.msg-text { background: var(--paper); border: 1px solid var(--line); border-radius: 8px; padding: 10px 14px; font-size: 13.5px; line-height: 1.55; }
.msg-admin { margin-left: auto; }
.msg-admin .msg-who { text-align: right; color: var(--green); }
.msg-admin .msg-text { background: #EEF2EC; border-color: #CBD8CC; }
.reply-row textarea {
  width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 11px 14px;
  font-size: 13.5px; background: var(--card); resize: vertical; margin-bottom: 10px;
}
.reply-actions { display: flex; gap: 10px; }

/* admin team */
.tree-root { max-width: 860px; }
.tree-super {
  background: var(--green-deep); color: #F5F2E9; font-family: var(--display); font-size: 16px;
  border-radius: 8px; padding: 12px 22px; display: inline-block; margin-bottom: 14px;
}
.tree-teams { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.tree-team { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 14px 14px 10px; }
.tree-team-name {
  font-size: 10.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--brass); margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--line);
}
.tree-role { font-size: 13px; padding: 5px 0; border-bottom: 1px dashed var(--line); }
.tree-role:last-child { border-bottom: none; }

.matrix-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
.matrix { border-collapse: collapse; width: 100%; font-size: 12.5px; min-width: 760px; }
.matrix th {
  text-align: left; font-size: 10.5px; letter-spacing: 0.08em; text-transform: uppercase;
  color: var(--faint); font-weight: 600; padding: 12px 12px; border-bottom: 1px solid var(--line);
  white-space: nowrap;
}
.matrix td { padding: 9px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; }
.matrix tr:last-child td { border-bottom: none; }
.m-feature { font-weight: 600; }
.m-yes { color: var(--green); }
.m-no { color: var(--faint); }
.m-part { color: var(--brass); font-weight: 500; }
.role-select { border: 1px solid var(--line); border-radius: 6px; padding: 9px 12px; font-size: 13px; background: var(--card); }

/* settings */
.set-row { display: flex; align-items: flex-end; gap: 14px; flex-wrap: wrap; max-width: 560px; }
.set-label { display: flex; flex-direction: column; gap: 8px; font-size: 11.5px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--muted); flex: 1; }
.set-inline { display: flex; align-items: center; gap: 12px; }
.set-inline input { width: 90px; border: 1px solid var(--line); border-radius: 6px; padding: 11px 12px; font-size: 14px; background: var(--card); }
.gw-list { display: flex; flex-direction: column; gap: 2px; max-width: 360px; }
.gw-row { display: flex; align-items: center; gap: 12px; font-size: 14px; padding: 10px 2px; border-bottom: 1px solid var(--line); cursor: pointer; }
.gw-row input { accent-color: var(--green); width: 16px; height: 16px; }

/* buttons & form */
.form { display: flex; flex-direction: column; gap: 14px; }
.form label { display: flex; flex-direction: column; gap: 7px; font-size: 11.5px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--muted); }
.form input, .form select { border: 1px solid var(--line); border-radius: 6px; padding: 12px 14px; font-size: 14px; background: var(--card); width: 100%; letter-spacing: normal; text-transform: none; font-weight: 400; }
.btn-green { background: var(--green); color: #F5F2E9; border: none; border-radius: 6px; padding: 13px 24px; font-weight: 500; font-size: 14px; }
.btn-green:hover { background: var(--green-deep); }
.btn-green:disabled { opacity: 0.35; cursor: not-allowed; }
.btn-full { width: 100%; }
.btn-sm2 { padding: 10px 18px; font-size: 13px; }
.btn-ghost { background: transparent; border: 1px solid var(--line); border-radius: 6px; padding: 10px 18px; font-weight: 500; font-size: 13px; color: var(--muted); }
.btn-ghost:hover { border-color: var(--green); color: var(--green); }
.btn-red { background: transparent; border: 1px solid var(--oxblood); color: var(--oxblood); border-radius: 6px; padding: 10px 18px; font-weight: 500; font-size: 13px; }
.btn-red:hover { background: var(--oxblood); color: #fff; }
.btn-red:disabled { opacity: 0.35; cursor: not-allowed; }
.btn-red:disabled:hover { background: transparent; color: var(--oxblood); }
.link { background: none; border: none; padding: 0; font-size: 12.5px; color: var(--green); font-weight: 500; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: #B9C7BE; }
.link.danger { color: var(--oxblood); text-decoration-color: #D8B3AC; }

.aud-tabs { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 16px; }

.slide-preview {
  border: 1px solid var(--line); border-radius: 12px; padding: 32px 30px 40px;
  display: flex; flex-direction: column; gap: 8px; position: relative;
  max-width: 720px;
}
.sp-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; }
.sp-title { font-family: var(--display); font-weight: 400; font-size: 22px; letter-spacing: -0.01em; line-height: 1.2; }
.sp-body { font-size: 13.5px; color: var(--muted); line-height: 1.55; max-width: 520px; }
.sp-cta {
  display: inline-block; background: var(--green); color: #F5F2E9;
  padding: 8px 16px; border-radius: 6px; font-size: 12.5px; font-weight: 500; margin-top: 6px; align-self: flex-start;
}
.sp-dots { position: absolute; bottom: 14px; left: 0; right: 0; display: flex; justify-content: center; gap: 5px; }
.p-dot { width: 6px; height: 6px; border-radius: 999px; background: rgba(26,31,27,0.22); border: none; padding: 0; cursor: pointer; }
.p-dot-on { background: var(--ink); width: 16px; }

.slide-brass { background: linear-gradient(180deg, #FBF7EA, #F4EDD8); }
.slide-brass .sp-eyebrow { color: var(--brass); }
.slide-green { background: linear-gradient(180deg, #EEF3EC, #E4EDE1); }
.slide-green .sp-eyebrow { color: var(--green); }
.slide-oxblood { background: linear-gradient(180deg, #F7EEEA, #EBD9D2); }
.slide-oxblood .sp-eyebrow { color: var(--oxblood); }
.slide-oxblood .sp-cta { background: var(--oxblood); }

.swatch { width: 22px; height: 22px; border-radius: 6px; border: 1px solid var(--line); flex-shrink: 0; }
.swatch-brass { background: linear-gradient(180deg, #FBF7EA, #F4EDD8); }
.swatch-green { background: linear-gradient(180deg, #EEF3EC, #E4EDE1); }
.swatch-oxblood { background: linear-gradient(180deg, #F7EEEA, #EBD9D2); }

.check { display: flex; align-items: center; gap: 10px; flex-direction: row !important; font-weight: 400 !important; text-transform: none !important; letter-spacing: normal !important; color: var(--ink) !important; }
.check input { width: auto !important; accent-color: var(--green); }

/* footer */
.footer { border-top: 1px solid var(--line); margin-top: auto; }
.footer-base {
  max-width: 1220px; margin: 0 auto; padding: 18px 32px 22px; width: 100%;
  display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
  font-size: 11.5px; letter-spacing: 0.05em; color: var(--faint);
}
.f-legal { display: flex; gap: 20px; flex-wrap: wrap; }
.f-link { font-size: 11.5px; color: var(--faint); cursor: default; }

@media (max-width: 900px) {
  .shell { grid-template-columns: 1fr; padding: 20px; gap: 20px; }
  .side { position: static; flex-direction: row; flex-wrap: wrap; align-items: center; }
  .side-nav { flex-direction: row; flex-wrap: wrap; }
  .side-link { width: auto; }
  .side-foot { border-top: none; margin-top: 0; margin-left: auto; padding-top: 0; }
  .stats { grid-template-columns: repeat(2, 1fr); }
  .kv-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .ad-root * { transition: none !important; }
}
`;
