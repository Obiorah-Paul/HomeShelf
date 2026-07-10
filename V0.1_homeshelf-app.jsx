import { useState, useMemo, useEffect } from "react";

/* ------------------------------------------------------------------ */
/* This is a new update from the previous version of the users application.
It includes the AI assistant feature, which allows users to interact with an AI assistant for various tasks. */

/*  HomeShelf — a taste of home, delivered                             */
/*  v6: shopper application. Store owners have their own separate     */
/*  application — HomeShelf Partners — for store setup & products.    */
/* ------------------------------------------------------------------ */

const COUNTRIES = [
  { id: "ng", name: "Nigeria", flag: "🇳🇬" },
  { id: "gh", name: "Ghana", flag: "🇬🇭" },
  { id: "in", name: "India", flag: "🇮🇳" },
  { id: "pk", name: "Pakistan", flag: "🇵🇰" },
  { id: "cn", name: "China", flag: "🇨🇳" },
  { id: "pl", name: "Poland", flag: "🇵🇱" },
  { id: "ph", name: "Philippines", flag: "🇵🇭" },
  { id: "jm", name: "Jamaica", flag: "🇯🇲" },
  { id: "ro", name: "Romania", flag: "🇷🇴" },
];

const STORES_SEED = [
  { id: "s1", name: "Mama Ade African Foods", area: "Peckham", addr: "112 Rye Lane, SE15", miles: 1.2, fee: 2.49, freeOver: 30, rating: 4.8, hours: "Mon–Sat 8am–8pm · Sun 10am–5pm", blurb: "Family-run since 1998. Fresh plantain and stockfish arrive every Thursday.", countries: ["ng", "gh"] },
  { id: "s2", name: "Lagos Line Grocers", area: "Dalston", addr: "9 Ridley Road, E8", miles: 3.4, fee: 2.99, freeOver: 35, rating: 4.6, hours: "Daily 9am–9pm", blurb: "Ridley Road market stalwart — best garri selection in East London.", countries: ["ng"] },
  { id: "s3", name: "Accra Corner", area: "Tottenham", addr: "45 West Green Rd, N15", miles: 5.1, fee: 3.49, freeOver: 30, rating: 4.7, hours: "Mon–Sat 8:30am–7:30pm", blurb: "Ghanaian staples plus fresh kenkey made on-site every morning.", countries: ["gh"] },
  { id: "s4", name: "Spice Junction", area: "Southall", addr: "The Broadway, UB1", miles: 9.8, fee: 3.99, freeOver: 40, rating: 4.5, hours: "Daily 8am–10pm", blurb: "Three aisles of spices, 12 kinds of atta, and legendary frozen samosas.", countries: ["in", "pk"] },
  { id: "s5", name: "Bombay Bazaar", area: "Wembley", addr: "Ealing Rd, HA0", miles: 7.6, fee: 3.49, freeOver: 35, rating: 4.6, hours: "Daily 9am–9pm", blurb: "Fresh paneer delivered daily; sweets counter at the back.", countries: ["in"] },
  { id: "s6", name: "Karachi Cash & Carry", area: "Ilford", addr: "Ilford Lane, IG1", miles: 8.9, fee: 3.99, freeOver: 40, rating: 4.4, hours: "Daily 8am–11pm", blurb: "Bulk atta, halal meats and every masala kit under the sun.", countries: ["pk"] },
  { id: "s7", name: "Polski Sklep Krakus", area: "Ealing", addr: "Uxbridge Rd, W13", miles: 6.2, fee: 2.99, freeOver: 25, rating: 4.7, hours: "Mon–Sat 7am–9pm · Sun 9am–6pm", blurb: "Fresh kiełbasa counter and bread delivered from a Polish bakery daily.", countries: ["pl"] },
  { id: "s8", name: "Kabayan Mart", area: "Earl's Court", addr: "Kenway Rd, SW5", miles: 4.0, fee: 2.99, freeOver: 30, rating: 4.8, hours: "Daily 9am–8pm", blurb: "The Filipino corner shop of West London — ube everything.", countries: ["ph"] },
  { id: "s9", name: "Island Vibes Foods", area: "Brixton", addr: "Electric Ave, SW9", miles: 2.3, fee: 2.49, freeOver: 25, rating: 4.7, hours: "Mon–Sat 8am–8pm", blurb: "Brixton Market institution: fresh scotch bonnets, hard dough, saltfish.", countries: ["jm"] },
  { id: "s10", name: "Bucharest Deli", area: "Burnt Oak", addr: "Watling Ave, HA8", miles: 8.2, fee: 3.49, freeOver: 30, rating: 4.5, hours: "Daily 8am–9pm", blurb: "Romanian deli counter with telemea, mici and fresh covrigi.", countries: ["ro"] },
  { id: "s11", name: "Golden Dragon Supermarket", area: "Colindale", addr: "Bang Bang Oriental, NW9", miles: 3.1, fee: 2.99, freeOver: 30, rating: 4.6, hours: "Daily 10am–9pm", blurb: "Three aisles of sauces, fresh greens and the best frozen dumplings north of the river.", countries: ["cn"] },
];

const CATEGORIES = ["All", "Groceries", "Ready Meals", "Snacks", "Drinks", "Frozen Foods", "Beauty"];

const ITEMS_SEED = [
  { id: 1, pid: "jollof", name: "Jollof Rice (chilled, serves 2)", emoji: "🍚", c: "ng", cat: "Ready Meals", price: 7.5, unit: "650g tray", store: "s1" },
  { id: 2, name: "Egusi Seeds (ground)", emoji: "🌰", c: "ng", cat: "Groceries", price: 4.2, unit: "500g", store: "s1" },
  { id: 3, pid: "garri", name: "Garri Ijebu", emoji: "🥣", c: "ng", cat: "Groceries", price: 5.99, unit: "1.5kg", store: "s2" },
  { id: 4, pid: "plantain", name: "Sweet Plantain (ripe)", emoji: "🍌", c: "ng", cat: "Groceries", price: 2.8, unit: "bunch of 4", store: "s1" },
  { id: 5, name: "Suya Spice (yaji)", emoji: "🌶️", c: "ng", cat: "Groceries", price: 3.25, unit: "100g jar", store: "s2" },
  { id: 6, name: "Chin Chin (crunchy)", emoji: "🍪", c: "ng", cat: "Snacks", price: 2.5, unit: "250g bag", store: "s2" },
  { id: 7, name: "Zobo Hibiscus Drink", emoji: "🧃", c: "ng", cat: "Drinks", price: 1.99, unit: "500ml", store: "s1" },
  { id: 8, name: "Banku Mix", emoji: "🫓", c: "gh", cat: "Groceries", price: 4.5, unit: "1kg", store: "s3" },
  { id: 9, name: "Shito Hot Pepper Sauce", emoji: "🌶️", c: "gh", cat: "Groceries", price: 5.75, unit: "330g jar", store: "s3" },
  { id: 10, name: "Kenkey (fermented, 2 pack)", emoji: "🌽", c: "gh", cat: "Ready Meals", price: 4.0, unit: "2 × 400g", store: "s1" },
  { id: 11, name: "Fufu Flour (plantain)", emoji: "🥔", c: "gh", cat: "Groceries", price: 3.99, unit: "680g", store: "s3" },
  { id: 12, name: "Kelewele Spice Blend", emoji: "🫙", c: "gh", cat: "Groceries", price: 2.95, unit: "80g", store: "s3" },
  { id: 13, name: "Fresh Paneer", emoji: "🧀", c: "in", cat: "Groceries", price: 3.5, unit: "400g", store: "s5" },
  { id: 14, pid: "basmati", name: "Aged Basmati Rice", emoji: "🍚", c: "in", cat: "Groceries", price: 11.99, unit: "5kg", store: "s4" },
  { id: 15, name: "Garam Masala (stone-ground)", emoji: "🫙", c: "in", cat: "Groceries", price: 2.75, unit: "100g", store: "s5" },
  { id: 16, name: "Punjabi Samosas (frozen, 12)", emoji: "🥟", c: "in", cat: "Frozen Foods", price: 5.5, unit: "12 pieces", store: "s4" },
  { id: 17, name: "Mango Lassi", emoji: "🥭", c: "in", cat: "Drinks", price: 1.8, unit: "330ml", store: "s5" },
  { id: 18, name: "Glucose Tea Biscuits", emoji: "🍪", c: "in", cat: "Snacks", price: 0.99, unit: "200g", store: "s4" },
  { id: 19, name: "Nihari Masala Kit", emoji: "🍲", c: "pk", cat: "Groceries", price: 2.6, unit: "60g box", store: "s6" },
  { id: 20, name: "Chakki Atta (chapati flour)", emoji: "🌾", c: "pk", cat: "Groceries", price: 9.5, unit: "10kg", store: "s6" },
  { id: 21, name: "Rose Sharbat Syrup", emoji: "🌹", c: "pk", cat: "Drinks", price: 4.25, unit: "800ml", store: "s4" },
  { id: 22, name: "Frozen Parathas (family pack)", emoji: "🫓", c: "pk", cat: "Frozen Foods", price: 4.75, unit: "20 pieces", store: "s6" },
  { id: 23, name: "Pierogi Ruskie (frozen)", emoji: "🥟", c: "pl", cat: "Frozen Foods", price: 4.99, unit: "1kg", store: "s7" },
  { id: 24, name: "Kiełbasa Wiejska", emoji: "🌭", c: "pl", cat: "Groceries", price: 5.4, unit: "≈500g", store: "s7" },
  { id: 25, name: "Ogórki Kiszone (brined pickles)", emoji: "🥒", c: "pl", cat: "Groceries", price: 3.2, unit: "900g jar", store: "s7" },
  { id: 26, name: "Żurek Sour Rye Soup Starter", emoji: "🍜", c: "pl", cat: "Groceries", price: 2.3, unit: "500ml", store: "s7" },
  { id: 27, name: "Krówki Milk Fudge", emoji: "🍬", c: "pl", cat: "Snacks", price: 2.9, unit: "300g", store: "s7" },
  { id: 28, name: "Longganisa Sausages (sweet)", emoji: "🌭", c: "ph", cat: "Groceries", price: 6.2, unit: "500g", store: "s8" },
  { id: 29, name: "Banana Ketchup", emoji: "🍌", c: "ph", cat: "Groceries", price: 2.45, unit: "320g", store: "s8" },
  { id: 30, name: "Pancit Canton Noodles", emoji: "🍜", c: "ph", cat: "Groceries", price: 1.75, unit: "227g", store: "s8" },
  { id: 31, name: "Ube Ice Cream", emoji: "🍨", c: "ph", cat: "Frozen Foods", price: 5.99, unit: "750ml tub", store: "s8" },
  { id: 32, name: "Sinigang Tamarind Mix", emoji: "🫙", c: "ph", cat: "Groceries", price: 1.35, unit: "40g sachet", store: "s8" },
  { id: 33, name: "Ackee in Brine (tin)", emoji: "🥫", c: "jm", cat: "Groceries", price: 6.5, unit: "540g", store: "s9" },
  { id: 34, name: "Jerk Seasoning (wet rub)", emoji: "🔥", c: "jm", cat: "Groceries", price: 3.85, unit: "312g jar", store: "s9" },
  { id: 35, name: "Hard Dough Bread", emoji: "🍞", c: "jm", cat: "Groceries", price: 2.99, unit: "large loaf", store: "s9" },
  { id: 36, pid: "scotch", name: "Scotch Bonnet Peppers", emoji: "🌶️", c: "jm", cat: "Groceries", price: 1.9, unit: "100g", store: "s9" },
  { id: 37, name: "Grapefruit Sparkling Soda", emoji: "🥤", c: "jm", cat: "Drinks", price: 1.25, unit: "330ml can", store: "s9" },
  { id: 38, name: "Mici Grill Sausages (frozen)", emoji: "🥩", c: "ro", cat: "Frozen Foods", price: 6.8, unit: "800g", store: "s10" },
  { id: 39, name: "Zacuscă Vegetable Spread", emoji: "🍆", c: "ro", cat: "Groceries", price: 3.6, unit: "300g jar", store: "s10" },
  { id: 40, name: "Telemea Sheep's Cheese", emoji: "🧀", c: "ro", cat: "Groceries", price: 5.25, unit: "350g", store: "s10" },
  { id: 41, name: "Eugenia Cocoa Biscuits (6pk)", emoji: "🍫", c: "ro", cat: "Snacks", price: 2.1, unit: "6 × 36g", store: "s10" },
  { id: 42, name: "Covrigi Pretzel Rings", emoji: "🥨", c: "ro", cat: "Snacks", price: 1.85, unit: "4 pack", store: "s10" },
  /* same products at other stores (compare price & distance) */
  { id: 101, pid: "jollof", name: "Jollof Rice (chilled, serves 2)", emoji: "🍚", c: "ng", cat: "Ready Meals", price: 7.95, unit: "650g tray", store: "s2" },
  { id: 102, pid: "garri", name: "Garri Ijebu", emoji: "🥣", c: "ng", cat: "Groceries", price: 6.25, unit: "1.5kg", store: "s1" },
  { id: 103, pid: "plantain", name: "Sweet Plantain (ripe)", emoji: "🍌", c: "ng", cat: "Groceries", price: 2.95, unit: "bunch of 4", store: "s2" },
  { id: 104, pid: "basmati", name: "Aged Basmati Rice", emoji: "🍚", c: "in", cat: "Groceries", price: 11.49, unit: "5kg", store: "s6" },
  { id: 105, pid: "scotch", name: "Scotch Bonnet Peppers", emoji: "🌶️", c: "jm", cat: "Groceries", price: 2.1, unit: "100g", store: "s1" },
  /* beauty */
  { id: 106, name: "Raw Shea Butter", emoji: "🧴", c: "gh", cat: "Beauty", price: 4.95, unit: "250g tub", store: "s3" },
  { id: 107, name: "African Black Soap", emoji: "🧼", c: "ng", cat: "Beauty", price: 3.5, unit: "150g bar", store: "s1" },
  { id: 108, name: "Coconut Hair Oil", emoji: "🥥", c: "in", cat: "Beauty", price: 4.2, unit: "200ml", store: "s5" },
  /* China — Golden Dragon Supermarket */
  { id: 111, name: "Pork & Chive Dumplings (frozen)", emoji: "🥟", c: "cn", cat: "Frozen Foods", price: 5.8, unit: "600g bag", store: "s11" },
  { id: 112, name: "Light Soy Sauce", emoji: "🫙", c: "cn", cat: "Groceries", price: 2.9, unit: "500ml", store: "s11" },
  { id: 113, name: "Jasmine Rice", emoji: "🍚", c: "cn", cat: "Groceries", price: 10.5, unit: "5kg", store: "s11" },
  { id: 114, name: "Chilli Crisp Oil", emoji: "🌶️", c: "cn", cat: "Groceries", price: 3.75, unit: "280g jar", store: "s11" },
  { id: 115, name: "Milk Candies", emoji: "🍬", c: "cn", cat: "Snacks", price: 1.95, unit: "180g", store: "s11" },
  { id: 116, name: "Chrysanthemum Tea (12pk)", emoji: "🧃", c: "cn", cat: "Drinks", price: 4.5, unit: "12 × 250ml", store: "s11" },
];

const REVIEWS_SEED = {
  s1: [
    { name: "Chidinma O.", stars: 5, text: "Plantain always perfectly ripe. The jollof tray got me through my first winter here." },
    { name: "Kwame A.", stars: 5, text: "They stock proper kenkey. Delivery to Camberwell in under an hour." },
  ],
  s4: [
    { name: "Priya S.", stars: 5, text: "Samosas taste like the ones from my nani's street in Ludhiana." },
    { name: "Ahmed R.", stars: 4, text: "Huge range. Delivery fee is worth it for the 10kg atta alone." },
  ],
  s7: [
    { name: "Marta W.", stars: 5, text: "Kiełbasa jak z domu. Fresh bread if you order in the morning." },
    { name: "Tomasz K.", stars: 4, text: "Best ogórki in West London. Wish they delivered later on Sundays." },
  ],
  s8: [{ name: "Jasmine D.", stars: 5, text: "Ube ice cream arrived still frozen solid. Instant regular customer." }],
  s9: [{ name: "Marcia B.", stars: 5, text: "Scotch bonnets with real heat, hard dough still warm. Brixton's finest." }],
  s10: [{ name: "Andrei P.", stars: 4, text: "Zacuscă tastes homemade. Mici are great on the grill." }],
};

/* ----------------------------- i18n ------------------------------ */
const LANGS = [
  { id: "en", label: "English" },
  { id: "pl", label: "Polski" },
  { id: "ro", label: "Română" },
  { id: "tl", label: "Tagalog" },
];

const STRINGS = {
  en: {
    orders: "Orders", basket: "Basket", account: "Account",
    eyebrow: "FOR EVERYONE WHO LEFT SOMETHING BEHIND",
    t1: "Explore the ", em: "marketplace", t2: " — every taste of home, one basket.",
    heroSub: (r, p) => `Shop dishes, groceries and everyday goods from around the world — stocked by independent stores within ${r} miles of ${p}. Browse everything, or filter by country and category.`,
    searchIn: (c) => `Search ${c} items…`,
    within: (n) => `Within ${n} mi`,
    whereHome: "Where's home?",
    results: (n, m) => `${n} item${n !== 1 ? "s" : ""} from ${m} store${m !== 1 ? "s" : ""} near you`,
    addBasket: "Add to basket", favChip: "♥ Favourites",
    emptyTitle: (c, r) => c ? `No ${c} items match within ${r} miles.` : `No items match within ${r} miles.`,
    emptyHint: "Widen your distance, clear the search — or request the item below.",
    showAll: "Show everything within 15 mi",
    yourBasket: "Your basket",
    emptyBasket: "Your basket is empty. Add something that tastes like home.",
    delivery: "Delivery", freeOver: (a) => `(free over ${a})`, free: "Free",
    items: "Items", total: "Total", goCheckout: "Go to checkout",
    keepShopping: "← Keep shopping", checkout: "Checkout",
    deliveryAddress: "Delivery address", payment: "Payment",
    demoNote: "Demo checkout — no real payment is taken. In production this connects to a payment provider (e.g. Stripe) so card details never touch the app.",
    fullName: "Full name", line1: "Address line 1", city: "City", pc: "Postcode",
    cardDemo: "Card number (demo — type anything)",
    yourOrder: "Your order", pay: (a) => `Pay ${a} · demo`,
    slotTitle: "Delivery slot", today: "Today", tomorrow: "Tomorrow",
    chooseAddress: "Choose a saved address or enter a new one.", newAddress: "New address",
    confirmed: (no) => `Order ${no} is on its way`,
    confirmedBody: "Your items are being packed by your local stores. Track progress in Orders — we'll text updates too.",
    trackIt: "Track this order", backShop: "Back to shopping",
    ordersTitle: "Your orders", noOrders: "No orders yet — your deliveries will show up here.",
    statuses: ["Confirmed", "Packing", "Out for delivery", "Delivered"],
    placedAt: "Placed", from: "from", arriving: (s) => `Arriving ${s}`,
    reorder: "↻ Reorder", reordered: "Added to basket ✓",
    reqTitle: "Can't find it?",
    reqSub: "Tell us what you miss from home and we'll look for a stockist near you.",
    reqPlaceholder: "e.g. Agege bread, palm wine, ampalaya…",
    reqBtn: "Request item", reqStatus: "Looking for stockists",
    reqOk: "Request received — we'll notify you when a store near you stocks it.",
    itemsFromStore: "Items from this store",
    back: "← Back", minFree: (a) => `Free delivery over ${a}`,
    deliversIn: (m) => `${m} mi away`, langNote: "Translations are demo-quality.",
    signIn: "Sign in", signUp: "Create account", signOut: "Sign out",
    email: "Email", password: "Password",
    roleQ: "I am a…", roleShopper: "Shopper", roleOwner: "Store owner",
    haveAcct: "Already have an account? Sign in", noAcct: "New here? Create an account",
    mustSignIn: "You need an account to check out. Sign in or create one below — your basket is safe.",
    badLogin: "No account matches that email and password.",
    emailTaken: "An account with that email already exists — sign in instead.",
    shortPw: "Password must be at least 4 characters.",
    demoAuth: "Demo accounts — details live only in this session's memory, never use a real password.",
    hello: (n) => `Hi, ${n}`,
    savedAddresses: "Saved addresses", addAddress: "Save address",
    labelPh: "Label (e.g. Home)", defaultLbl: "Default", setDefault: "Set default", removeLbl: "Remove",
    noAddresses: "No saved addresses yet.",
    favourites: "Favourites", noFavs: "No favourites yet — tap the ♥ on any item.",
    reviewsLbl: "Reviews", writeReview: "Write a review", post: "Post review",
    reviewPh: "How was your order?", signInToReview: "Sign in to leave a review.",
    /* owner store & products */
    myStore: "My store", setupStore: "Set up your store",
    setupSub: "These details are what shoppers will see. You can edit them any time.",
    storeNameL: "Store name", areaL: "Area / neighbourhood", hoursL: "Opening hours",
    blurbL: "Description — what makes your store special?",
    countriesServed: "Home countries you stock for",
    deliveryFeeL: "Delivery fee (£)", freeOverL: "Free delivery over (£)",
    createStore: "Create store", saveStore: "Save changes", editStore: "Edit store details",
    storeCreatedMsg: "Store created! Add and publish products below so shoppers can order them.",
    distanceNote: "Distance to shoppers is demo-generated from your postcode; production would geocode the address.",
    myProducts: "My products", addProduct: "＋ Add product",
    productName: "Product name", emojiL: "Emoji", priceL: "Price (£)",
    unitL: "Unit (e.g. 500g)", categoryL: "Category", countryL: "Country",
    publish: "Publish", unpublish: "Unpublish", publishedL: "Published", draft: "Draft",
    edit: "Edit", saveItem: "Save", cancel: "Cancel",
    noProducts: "No products yet — add your first item above.",
    liveNote: (n) => `${n} published item${n !== 1 ? "s are" : " is"} live and visible to shoppers.`,
    newBadge: "New",
    paymentMethod: "Payment method",
    gatewayNote: (g) => `You'll be securely redirected to ${g} to complete this payment. Demo — no real payment is taken.`,
    deliverTo: "Who is this order for?",
    forMe: "Myself",
    forOther: "Someone else",
    recipName: "Recipient's full name",
    recipPhoneL: "Recipient's phone (for delivery updates)",
    giftMsgL: "Gift message (optional)",
    forLabel: (n) => `For ${n}`,
    allCountries: "All countries",
    browseCountry: "Browse by country",
    browseCategory: "Browse by category",
    searchAll: 'Search the whole marketplace… e.g. "jollof", "dumplings", "pierogi"',
    nStores: (n) => `${n} stores stock this`,
    fromPrice: (p) => `from ${p}`,
    chooseStoreBtn: "Choose store",
    chooseStore: "Select your preferred store",
    chooseStoreSub: "The same product may be stocked by several stores — pick by price or distance.",
    deliveryOption: "Delivery option",
    combined: "Combined delivery",
    combinedHint: (f) => `One courier collects from every store — flat ${f}`,
    combinedNA: "Available when buying from 2+ stores",
    separate: "Separate store deliveries",
    separateHint: "Each store delivers individually; per-store fees apply",
    subStatuses: ["Preparing", "Packed", "In transit", "Delivered"],
    inProgress: "In progress",
    rateStore: "Rate this store:",
    rated: "Thanks — rating posted ✓",
    searchCountries: "Search countries…",
    multiHint: "— pick as many as you like",
    foundIn: "Keyword found in",
  },
  pl: {
    orders: "Zamówienia", basket: "Koszyk", account: "Konto",
    eyebrow: "DLA KAŻDEGO, KTO COŚ ZOSTAWIŁ ZA SOBĄ",
    t1: "Smak ", em: "domu", t2: " — z dostawą pod Twoje drzwi.",
    heroSub: (r, p) => `Szukaj dań, składników i produktów z Twojego kraju — w niezależnych sklepach w promieniu ${r} mil od ${p}.`,
    searchIn: (c) => `Szukaj produktów: ${c}…`,
    within: (n) => `Promień: ${n} mil`,
    whereHome: "Gdzie jest dom?",
    results: (n, m) => `${n} produktów z ${m} sklepów w pobliżu`,
    addBasket: "Do koszyka", favChip: "♥ Ulubione",
    emptyTitle: (c, r) => `Brak produktów (${c}) w promieniu ${r} mil.`,
    emptyHint: "Zwiększ promień, wyczyść wyszukiwanie — albo poproś o produkt poniżej.",
    showAll: "Pokaż wszystko w promieniu 15 mil",
    yourBasket: "Twój koszyk",
    emptyBasket: "Koszyk jest pusty. Dodaj coś, co smakuje jak dom.",
    delivery: "Dostawa", freeOver: (a) => `(gratis od ${a})`, free: "Gratis",
    items: "Produkty", total: "Razem", goCheckout: "Przejdź do kasy",
    keepShopping: "← Kontynuuj zakupy", checkout: "Kasa",
    deliveryAddress: "Adres dostawy", payment: "Płatność",
    demoNote: "Kasa demo — nie pobieramy prawdziwej płatności. W wersji produkcyjnej płatność obsługuje operator (np. Stripe).",
    fullName: "Imię i nazwisko", line1: "Adres", city: "Miasto", pc: "Kod pocztowy",
    cardDemo: "Numer karty (demo — wpisz cokolwiek)",
    yourOrder: "Twoje zamówienie", pay: (a) => `Zapłać ${a} · demo`,
    slotTitle: "Termin dostawy", today: "Dziś", tomorrow: "Jutro",
    chooseAddress: "Wybierz zapisany adres lub wpisz nowy.", newAddress: "Nowy adres",
    confirmed: (no) => `Zamówienie ${no} jest w drodze`,
    confirmedBody: "Lokalne sklepy pakują Twoje produkty. Śledź postęp w Zamówieniach.",
    trackIt: "Śledź zamówienie", backShop: "Wróć do zakupów",
    ordersTitle: "Twoje zamówienia", noOrders: "Brak zamówień — tutaj pojawią się Twoje dostawy.",
    statuses: ["Potwierdzone", "Pakowanie", "W drodze", "Dostarczone"],
    placedAt: "Złożono", from: "z", arriving: (s) => `Dostawa: ${s}`,
    reorder: "↻ Zamów ponownie", reordered: "Dodano do koszyka ✓",
    reqTitle: "Nie możesz czegoś znaleźć?",
    reqSub: "Napisz, za czym tęsknisz, a poszukamy sklepu w pobliżu.",
    reqPlaceholder: "np. ogórki małosolne, oscypek…",
    reqBtn: "Poproś o produkt", reqStatus: "Szukamy sklepu",
    reqOk: "Zgłoszenie przyjęte — damy znać, gdy produkt pojawi się w pobliżu.",
    itemsFromStore: "Produkty z tego sklepu",
    back: "← Wstecz", minFree: (a) => `Darmowa dostawa od ${a}`,
    deliversIn: (m) => `${m} mil stąd`, langNote: "Tłumaczenia w wersji demo.",
    signIn: "Zaloguj się", signUp: "Załóż konto", signOut: "Wyloguj",
    email: "E-mail", password: "Hasło",
    roleQ: "Jestem…", roleShopper: "Klientem", roleOwner: "Właścicielem sklepu",
    haveAcct: "Masz już konto? Zaloguj się", noAcct: "Nowy tutaj? Załóż konto",
    mustSignIn: "Do zakupów potrzebne jest konto. Zaloguj się lub załóż konto — koszyk poczeka.",
    badLogin: "Brak konta z tym e-mailem i hasłem.",
    emailTaken: "Konto z tym adresem już istnieje — zaloguj się.",
    shortPw: "Hasło musi mieć co najmniej 4 znaki.",
    demoAuth: "Konta demo — dane istnieją tylko w pamięci tej sesji, nie używaj prawdziwego hasła.",
    hello: (n) => `Cześć, ${n}`,
    savedAddresses: "Zapisane adresy", addAddress: "Zapisz adres",
    labelPh: "Etykieta (np. Dom)", defaultLbl: "Domyślny", setDefault: "Ustaw domyślny", removeLbl: "Usuń",
    noAddresses: "Brak zapisanych adresów.",
    favourites: "Ulubione", noFavs: "Brak ulubionych — dotknij ♥ przy produkcie.",
    reviewsLbl: "Opinie", writeReview: "Napisz opinię", post: "Opublikuj",
    reviewPh: "Jak oceniasz zamówienie?", signInToReview: "Zaloguj się, aby dodać opinię.",
    myStore: "Mój sklep", setupStore: "Skonfiguruj swój sklep",
    setupSub: "Te dane zobaczą klienci. Możesz je edytować w każdej chwili.",
    storeNameL: "Nazwa sklepu", areaL: "Dzielnica / okolica", hoursL: "Godziny otwarcia",
    blurbL: "Opis — co wyróżnia Twój sklep?",
    countriesServed: "Kraje, dla których masz produkty",
    deliveryFeeL: "Opłata za dostawę (£)", freeOverL: "Darmowa dostawa od (£)",
    createStore: "Utwórz sklep", saveStore: "Zapisz zmiany", editStore: "Edytuj dane sklepu",
    storeCreatedMsg: "Sklep utworzony! Dodaj i opublikuj produkty, aby klienci mogli je zamawiać.",
    distanceNote: "Odległość do klientów jest generowana demo z kodu pocztowego; w produkcji adres byłby geokodowany.",
    myProducts: "Moje produkty", addProduct: "＋ Dodaj produkt",
    productName: "Nazwa produktu", emojiL: "Emoji", priceL: "Cena (£)",
    unitL: "Jednostka (np. 500g)", categoryL: "Kategoria", countryL: "Kraj",
    publish: "Opublikuj", unpublish: "Ukryj", publishedL: "Opublikowany", draft: "Szkic",
    edit: "Edytuj", saveItem: "Zapisz", cancel: "Anuluj",
    noProducts: "Brak produktów — dodaj pierwszy powyżej.",
    liveNote: (n) => `${n} opublikowanych produktów jest widocznych dla klientów.`,
    newBadge: "Nowy",
  },
  ro: {
    orders: "Comenzi", basket: "Coș", account: "Cont",
    eyebrow: "PENTRU TOȚI CEI CARE AU LĂSAT CEVA ÎN URMĂ",
    t1: "Gustul de ", em: "acasă", t2: ", livrat la ușa ta.",
    heroSub: (r, p) => `Caută mâncăruri, ingrediente și produse din țara ta — în magazine independente pe o rază de ${r} mile de ${p}.`,
    searchIn: (c) => `Caută produse din ${c}…`,
    within: (n) => `Pe o rază de ${n} mile`,
    whereHome: "Unde e acasă?",
    results: (n, m) => `${n} produse din ${m} magazine din apropiere`,
    addBasket: "Adaugă în coș", favChip: "♥ Favorite",
    emptyTitle: (c, r) => `Niciun produs (${c}) pe o rază de ${r} mile.`,
    emptyHint: "Mărește raza, șterge căutarea — sau cere produsul mai jos.",
    showAll: "Arată tot pe o rază de 15 mile",
    yourBasket: "Coșul tău",
    emptyBasket: "Coșul e gol. Adaugă ceva cu gust de acasă.",
    delivery: "Livrare", freeOver: (a) => `(gratuit peste ${a})`, free: "Gratuit",
    items: "Produse", total: "Total", goCheckout: "Spre plată",
    keepShopping: "← Continuă cumpărăturile", checkout: "Finalizare comandă",
    deliveryAddress: "Adresa de livrare", payment: "Plată",
    demoNote: "Plată demo — nu se percepe nicio plată reală. În producție, plata e procesată de un furnizor (ex. Stripe).",
    fullName: "Nume complet", line1: "Adresă", city: "Oraș", pc: "Cod poștal",
    cardDemo: "Număr card (demo — scrie orice)",
    yourOrder: "Comanda ta", pay: (a) => `Plătește ${a} · demo`,
    slotTitle: "Interval de livrare", today: "Azi", tomorrow: "Mâine",
    chooseAddress: "Alege o adresă salvată sau introdu una nouă.", newAddress: "Adresă nouă",
    confirmed: (no) => `Comanda ${no} e pe drum`,
    confirmedBody: "Magazinele locale îți împachetează produsele. Urmărește progresul în Comenzi.",
    trackIt: "Urmărește comanda", backShop: "Înapoi la cumpărături",
    ordersTitle: "Comenzile tale", noOrders: "Nicio comandă încă — livrările tale vor apărea aici.",
    statuses: ["Confirmată", "Se împachetează", "În livrare", "Livrată"],
    placedAt: "Plasată", from: "de la", arriving: (s) => `Sosește ${s}`,
    reorder: "↻ Comandă din nou", reordered: "Adăugat în coș ✓",
    reqTitle: "Nu găsești ceva?",
    reqSub: "Spune-ne ce îți lipsește de acasă și căutăm un magazin în apropiere.",
    reqPlaceholder: "ex. covrigi, salam de Sibiu, borș…",
    reqBtn: "Cere produsul", reqStatus: "Căutăm furnizori",
    reqOk: "Cerere primită — te anunțăm când un magazin din apropiere îl are.",
    itemsFromStore: "Produse din acest magazin",
    back: "← Înapoi", minFree: (a) => `Livrare gratuită peste ${a}`,
    deliversIn: (m) => `la ${m} mile`, langNote: "Traduceri demonstrative.",
    signIn: "Autentificare", signUp: "Creează cont", signOut: "Deconectare",
    email: "Email", password: "Parolă",
    roleQ: "Sunt…", roleShopper: "Cumpărător", roleOwner: "Proprietar de magazin",
    haveAcct: "Ai deja cont? Autentifică-te", noAcct: "Ești nou? Creează un cont",
    mustSignIn: "Ai nevoie de un cont pentru a plăti. Autentifică-te sau creează unul — coșul te așteaptă.",
    badLogin: "Niciun cont nu corespunde acestui email și parolei.",
    emailTaken: "Există deja un cont cu acest email — autentifică-te.",
    shortPw: "Parola trebuie să aibă cel puțin 4 caractere.",
    demoAuth: "Conturi demo — datele există doar în memoria acestei sesiuni, nu folosi o parolă reală.",
    hello: (n) => `Salut, ${n}`,
    savedAddresses: "Adrese salvate", addAddress: "Salvează adresa",
    labelPh: "Etichetă (ex. Acasă)", defaultLbl: "Implicită", setDefault: "Fă implicită", removeLbl: "Șterge",
    noAddresses: "Nicio adresă salvată.",
    favourites: "Favorite", noFavs: "Niciun favorit — atinge ♥ pe un produs.",
    reviewsLbl: "Recenzii", writeReview: "Scrie o recenzie", post: "Publică",
    reviewPh: "Cum a fost comanda?", signInToReview: "Autentifică-te pentru a lăsa o recenzie.",
    myStore: "Magazinul meu", setupStore: "Configurează-ți magazinul",
    setupSub: "Aceste detalii vor fi văzute de cumpărători. Le poți edita oricând.",
    storeNameL: "Numele magazinului", areaL: "Cartier / zonă", hoursL: "Program",
    blurbL: "Descriere — ce face magazinul tău special?",
    countriesServed: "Țările pentru care ai produse",
    deliveryFeeL: "Taxă de livrare (£)", freeOverL: "Livrare gratuită peste (£)",
    createStore: "Creează magazinul", saveStore: "Salvează", editStore: "Editează detaliile",
    storeCreatedMsg: "Magazin creat! Adaugă și publică produse pentru ca clienții să poată comanda.",
    distanceNote: "Distanța până la cumpărători e generată demo din codul poștal; în producție adresa ar fi geocodată.",
    myProducts: "Produsele mele", addProduct: "＋ Adaugă produs",
    productName: "Numele produsului", emojiL: "Emoji", priceL: "Preț (£)",
    unitL: "Unitate (ex. 500g)", categoryL: "Categorie", countryL: "Țară",
    publish: "Publică", unpublish: "Ascunde", publishedL: "Publicat", draft: "Ciornă",
    edit: "Editează", saveItem: "Salvează", cancel: "Anulează",
    noProducts: "Niciun produs — adaugă primul mai sus.",
    liveNote: (n) => `${n} produse publicate sunt vizibile cumpărătorilor.`,
    newBadge: "Nou",
  },
  tl: {
    orders: "Mga order", basket: "Basket", account: "Account",
    eyebrow: "PARA SA LAHAT NG MAY INIWAN SA TAHANAN",
    t1: "Lasa ng ", em: "tahanan", t2: ", hatid sa iyong pinto.",
    heroSub: (r, p) => `Maghanap ng mga pagkain, sangkap at gamit mula sa iyong bansa — mula sa mga lokal na tindahan sa loob ng ${r} milya mula ${p}.`,
    searchIn: (c) => `Maghanap ng ${c} items…`,
    within: (n) => `Sa loob ng ${n} mi`,
    whereHome: "Saan ang tahanan mo?",
    results: (n, m) => `${n} item mula sa ${m} tindahang malapit sa iyo`,
    addBasket: "Idagdag sa basket", favChip: "♥ Mga paborito",
    emptyTitle: (c, r) => `Walang ${c} item sa loob ng ${r} milya.`,
    emptyHint: "Palawakin ang distansya, burahin ang paghahanap — o i-request ang item sa ibaba.",
    showAll: "Ipakita lahat sa loob ng 15 mi",
    yourBasket: "Ang basket mo",
    emptyBasket: "Walang laman ang basket. Magdagdag ng lasang tahanan.",
    delivery: "Delivery", freeOver: (a) => `(libre kapag lagpas ${a})`, free: "Libre",
    items: "Mga item", total: "Kabuuan", goCheckout: "Mag-checkout",
    keepShopping: "← Magpatuloy mamili", checkout: "Checkout",
    deliveryAddress: "Address ng delivery", payment: "Bayad",
    demoNote: "Demo checkout — walang totoong bayad na kukunin. Sa production, dadaan ito sa payment provider (hal. Stripe).",
    fullName: "Buong pangalan", line1: "Address line 1", city: "Lungsod", pc: "Postcode",
    cardDemo: "Card number (demo — kahit ano)",
    yourOrder: "Ang order mo", pay: (a) => `Magbayad ${a} · demo`,
    slotTitle: "Oras ng delivery", today: "Ngayon", tomorrow: "Bukas",
    chooseAddress: "Pumili ng naka-save na address o maglagay ng bago.", newAddress: "Bagong address",
    confirmed: (no) => `Papunta na ang order ${no}`,
    confirmedBody: "Ini-empake na ng mga lokal na tindahan ang iyong mga item. I-track sa Mga order.",
    trackIt: "I-track ang order", backShop: "Bumalik sa pamimili",
    ordersTitle: "Mga order mo", noOrders: "Wala pang order — dito lalabas ang iyong mga delivery.",
    statuses: ["Kumpirmado", "Ini-empake", "Papunta na", "Naihatid"],
    placedAt: "Inorder", from: "mula sa", arriving: (s) => `Darating ${s}`,
    reorder: "↻ Umorder muli", reordered: "Naidagdag sa basket ✓",
    reqTitle: "Hindi mahanap?",
    reqSub: "Sabihin kung ano ang hinahanap-hanap mo at hahanapan ka namin ng tindahan.",
    reqPlaceholder: "hal. dried mangoes, bagoong, pandesal…",
    reqBtn: "I-request ang item", reqStatus: "Naghahanap ng tindahan",
    reqOk: "Natanggap ang request — sasabihan ka namin kapag may nagbebenta malapit sa iyo.",
    itemsFromStore: "Mga item mula sa tindahang ito",
    back: "← Bumalik", minFree: (a) => `Libreng delivery kapag lagpas ${a}`,
    deliversIn: (m) => `${m} mi ang layo`, langNote: "Demo lamang ang mga salin.",
    signIn: "Mag-sign in", signUp: "Gumawa ng account", signOut: "Mag-sign out",
    email: "Email", password: "Password",
    roleQ: "Ako ay…", roleShopper: "Mamimili", roleOwner: "May-ari ng tindahan",
    haveAcct: "May account na? Mag-sign in", noAcct: "Bago rito? Gumawa ng account",
    mustSignIn: "Kailangan ng account para mag-checkout. Mag-sign in o gumawa ng account — nakatago ang basket mo.",
    badLogin: "Walang account na tumutugma sa email at password.",
    emailTaken: "May account na gamit ang email na iyan — mag-sign in na lang.",
    shortPw: "Kailangan ng password na hindi bababa sa 4 na character.",
    demoAuth: "Demo accounts — nasa memory lang ng session na ito, huwag gumamit ng totoong password.",
    hello: (n) => `Kumusta, ${n}`,
    savedAddresses: "Mga naka-save na address", addAddress: "I-save ang address",
    labelPh: "Label (hal. Bahay)", defaultLbl: "Default", setDefault: "Gawing default", removeLbl: "Alisin",
    noAddresses: "Wala pang naka-save na address.",
    favourites: "Mga paborito", noFavs: "Wala pang paborito — pindutin ang ♥ sa item.",
    reviewsLbl: "Mga review", writeReview: "Sumulat ng review", post: "I-post",
    reviewPh: "Kumusta ang order mo?", signInToReview: "Mag-sign in para mag-review.",
    myStore: "Ang tindahan ko", setupStore: "I-setup ang tindahan mo",
    setupSub: "Makikita ng mga mamimili ang mga detalyeng ito. Puwede mong i-edit anumang oras.",
    storeNameL: "Pangalan ng tindahan", areaL: "Lugar", hoursL: "Oras ng bukas",
    blurbL: "Paglalarawan — ano ang espesyal sa tindahan mo?",
    countriesServed: "Mga bansang pinagbebentahan mo",
    deliveryFeeL: "Bayad sa delivery (£)", freeOverL: "Libreng delivery kapag lagpas (£)",
    createStore: "Gawin ang tindahan", saveStore: "I-save", editStore: "I-edit ang detalye",
    storeCreatedMsg: "Nagawa na ang tindahan! Magdagdag at mag-publish ng mga produkto para makapag-order ang mga mamimili.",
    distanceNote: "Demo lang ang distansya (mula sa postcode); sa production, ige-geocode ang address.",
    myProducts: "Mga produkto ko", addProduct: "＋ Magdagdag ng produkto",
    productName: "Pangalan ng produkto", emojiL: "Emoji", priceL: "Presyo (£)",
    unitL: "Unit (hal. 500g)", categoryL: "Kategorya", countryL: "Bansa",
    publish: "I-publish", unpublish: "Itago", publishedL: "Naka-publish", draft: "Draft",
    edit: "I-edit", saveItem: "I-save", cancel: "Kanselahin",
    noProducts: "Wala pang produkto — idagdag ang una sa itaas.",
    liveNote: (n) => `${n} naka-publish na produkto ang nakikita ng mga mamimili.`,
    newBadge: "Bago",
  },
};

const gbp = (n) => `£${n.toFixed(2)}`;

const SLOT_WINDOWS = { today: ["6–8pm", "8–10pm"], tomorrow: ["9–11am", "12–2pm", "4–6pm", "6–8pm"] };

const GATEWAYS = [
  { id: "card", label: "Card" },
  { id: "paypal", label: "PayPal" },
  { id: "applepay", label: "Apple Pay" },
  { id: "googlepay", label: "Google Pay" },
  { id: "klarna", label: "Klarna" },
];

const STATUS_TIMES = [0, 12, 26, 42];
const COMBINED_FEE = 4.99;
const statusIndex = (placedAt, now, speed = 1) => {
  const s = ((now - placedAt) / 1000) * speed;
  let idx = 0;
  STATUS_TIMES.forEach((tSec, i) => { if (s >= tSec) idx = i; });
  return idx;
};

const Stars = ({ n, onPick }) => (
  <span className="stars">
    {[1, 2, 3, 4, 5].map((i) => (
      <button key={i} type="button"
        className={`star ${i <= n ? "on" : ""} ${onPick ? "pickable" : ""}`}
        onClick={onPick ? () => onPick(i) : undefined}
        tabIndex={onPick ? 0 : -1} aria-label={`${i} stars`}>★</button>
    ))}
  </span>
);



/* ------------------------------------------------------------------ */
/*  Marketing hero slides — rotating campaigns shown on the home       */
/*  page. In production these live in one shared backend that Admin    */
/*  (Marketing Manager) edits and all three apps read from.            */
/* ------------------------------------------------------------------ */
const HERO_SLIDES = [
  {
    id: "sl-marketplace",
    kind: "brand",
    eyebrow: "EVERY TASTE OF HOME",
    title_1: "Explore the ",
    title_em: "marketplace",
    title_2: " — every taste of home, one basket.",
    body: "Shop dishes, groceries and everyday goods from around the world — stocked by independent stores near you.",
    theme: "brass",
    cta: { label: "Start shopping", action: "shop" },
    live: true,
  },
  {
    id: "sl-ai",
    kind: "feature",
    eyebrow: "NEW · AI SHOPPING",
    title_1: "Tell us what you want to cook, ",
    title_em: "we'll build the basket.",
    title_2: "",
    body: "\"I want jollof for six with chicken\" → recipe, ingredients, cheapest stores, one checkout.",
    theme: "green",
    cta: { label: "✨ Ask AI", action: "ai" },
    live: true,
  },
  {
    id: "sl-china",
    kind: "country",
    eyebrow: "SPOTLIGHT",
    title_1: "New this month: ",
    title_em: "China",
    title_2: ".",
    body: "Golden Dragon Supermarket — three aisles of sauces, chilli crisp, and the best frozen dumplings north of the river.",
    theme: "oxblood",
    cta: { label: "Shop China", action: "country", value: "cn" },
    live: true,
  },
  {
    id: "sl-frozen",
    kind: "category",
    eyebrow: "FRESH DROPS",
    title_1: "Straight from the freezer: ",
    title_em: "pierogi, samosas, dumplings.",
    title_2: "",
    body: "Frozen picks from every corner of the marketplace.",
    theme: "green",
    cta: { label: "Shop frozen foods", action: "category", value: "Frozen Foods" },
    live: true,
  },
];

/* ------------------------------------------------------------------ */
/*  AI SHOPPING ASSISTANT — the signature feature.                     */
/*  Customers describe a meal or event in natural language; the        */
/*  assistant plans the recipe, matches ingredients to real products   */
/*  from the marketplace, optimises the basket across stores, offers   */
/*  substitutions when a product is out, and drops everything into a   */
/*  single basket for one-tap checkout.                                */
/* ------------------------------------------------------------------ */

/* Recipe library — each dish maps to a set of ingredient concepts.    */
/* An ingredient concept has a keyword the assistant hunts for in the  */
/* live catalogue, plus quantity-per-person to size up the basket.     */
const RECIPES = [
  {
    id: "jollof",
    dish: "Jollof Rice",
    cuisine: "Nigerian",
    country: "ng",
    tags: ["jollof", "jollof rice", "nigerian rice"],
    proteinPrompt: true,
    diet: ["chicken", "beef", "fish", "veg"],
    baseIng: [
      { key: "rice",     name: "Rice",              qty: 1,  hints: ["rice"] },
      { key: "tomato",   name: "Tomato paste",       qty: 1,  hints: ["tomato paste", "tomato"] },
      { key: "pepper",   name: "Scotch bonnet peppers", qty: 1, hints: ["scotch bonnet", "pepper"] },
      { key: "onion",    name: "Onions",             qty: 1,  hints: ["onion"] },
      { key: "stock",    name: "Stock cubes",        qty: 1,  hints: ["stock", "seasoning", "maggi"] },
      { key: "oil",      name: "Vegetable oil",      qty: 1,  hints: ["oil"] },
      { key: "curry",    name: "Curry powder",       qty: 1,  hints: ["curry", "suya spice", "yaji"] },
      { key: "thyme",    name: "Dried thyme",        qty: 1,  hints: ["thyme", "seasoning"] },
    ],
    protein: {
      chicken: [{ key: "chicken", name: "Chicken",  qty: 1, hints: ["chicken"] }],
      beef:    [{ key: "beef",    name: "Beef",     qty: 1, hints: ["beef", "suya"] }],
      fish:    [{ key: "fish",    name: "Fish",     qty: 1, hints: ["fish", "stockfish"] }],
      veg:     [{ key: "mushroom",name: "Mushrooms",qty: 1, hints: ["mushroom", "plantain"] }],
    },
  },
  {
    id: "butter-chicken",
    dish: "Butter Chicken",
    cuisine: "Indian",
    country: "in",
    tags: ["butter chicken", "murgh makhani", "indian curry"],
    proteinPrompt: false,
    baseIng: [
      { key: "chicken", name: "Chicken",       qty: 1, hints: ["chicken"] },
      { key: "rice",    name: "Basmati rice",   qty: 1, hints: ["basmati", "rice"] },
      { key: "paneer",  name: "Paneer",         qty: 0.5, hints: ["paneer"] },
      { key: "tomato",  name: "Tomatoes",       qty: 1, hints: ["tomato"] },
      { key: "spice",   name: "Curry spices",   qty: 1, hints: ["curry", "spice", "garam"] },
      { key: "oil",     name: "Ghee or oil",    qty: 1, hints: ["ghee", "oil"] },
    ],
  },
  {
    id: "dumplings",
    dish: "Dumpling Night",
    cuisine: "Chinese",
    country: "cn",
    tags: ["dumplings", "chinese dinner", "jiaozi"],
    proteinPrompt: false,
    baseIng: [
      { key: "dumpling", name: "Frozen dumplings",  qty: 1, hints: ["dumpling"] },
      { key: "soy",      name: "Soy sauce",          qty: 1, hints: ["soy"] },
      { key: "chilli",   name: "Chilli crisp oil",   qty: 1, hints: ["chilli", "chilli crisp"] },
      { key: "rice",     name: "Jasmine rice",       qty: 1, hints: ["jasmine", "rice"] },
    ],
  },
  {
    id: "ackee",
    dish: "Ackee & Saltfish",
    cuisine: "Jamaican",
    country: "jm",
    tags: ["ackee", "jamaican breakfast"],
    proteinPrompt: false,
    baseIng: [
      { key: "ackee",    name: "Ackee",              qty: 1, hints: ["ackee"] },
      { key: "pepper",   name: "Scotch bonnet",      qty: 1, hints: ["scotch bonnet"] },
      { key: "onion",    name: "Onions",             qty: 1, hints: ["onion"] },
      { key: "oil",      name: "Vegetable oil",      qty: 1, hints: ["oil"] },
    ],
  },
  {
    id: "pierogi",
    dish: "Pierogi Dinner",
    cuisine: "Polish",
    country: "pl",
    tags: ["pierogi", "polish dinner"],
    proteinPrompt: false,
    baseIng: [
      { key: "pierogi",  name: "Pierogi",            qty: 1, hints: ["pierogi"] },
      { key: "sausage",  name: "Kiełbasa",            qty: 1, hints: ["kielbasa", "kiełbasa"] },
      { key: "onion",    name: "Onions",             qty: 1, hints: ["onion"] },
    ],
  },
];

/* Simple intent parser — extracts dish, servings, cuisine hint. */
const parseIntent = (raw) => {
  const q = raw.toLowerCase();
  let servings = 4;
  const m = q.match(/(\d+)\s*(people|persons?|guests?|servings?|pax)/);
  if (m) servings = Math.min(24, Math.max(1, Number(m[1])));
  const numWords = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  for (const [w, n] of Object.entries(numWords)) {
    if (new RegExp(`\\b${w}\\s*(people|guests|pax)`).test(q)) servings = n;
  }
  const recipe = RECIPES.find((r) => r.tags.some((tg) => q.includes(tg)));
  return { recipe, servings, raw };
};

/* Match one ingredient concept against live products, cheapest first.  */
const findOffers = (ing, items, storeById, isLive) => {
  const hits = items.filter((it) => {
    if (!isLive(it)) return false;
    const st = storeById[it.store]; if (!st) return false;
    const hay = (it.name + " " + it.cat).toLowerCase();
    return ing.hints.some((h) => hay.includes(h.toLowerCase()));
  });
  return hits.sort((a, b) => a.price - b.price);
};

/* Basket optimiser. Given each ingredient's list of offers, pick one   */
/* item per ingredient minimising:                                      */
/*   goal="cheapest" -> item price + delivery                           */
/*   goal="fewestStores" -> reuse the fewest stores                     */
/*   goal="fastest" -> nearest store to shopper                         */
const optimiseBasket = (matched, goal, storeById) => {
  const need = matched.filter((m) => m.offers.length > 0);
  if (goal === "fewestStores") {
    /* greedy set-cover: pick the store that covers the most ingredients */
    const remaining = new Set(need.map((n) => n.ing.key));
    const chosen = {};
    const usedStores = new Set();
    while (remaining.size > 0) {
      const stCount = {};
      for (const n of need) {
        if (!remaining.has(n.ing.key)) continue;
        for (const off of n.offers) stCount[off.store] = (stCount[off.store] || 0) + 1;
      }
      const best = Object.entries(stCount).sort((a, b) => b[1] - a[1])[0];
      if (!best) break;
      const [sid] = best;
      usedStores.add(sid);
      for (const n of need) {
        if (!remaining.has(n.ing.key)) continue;
        const off = n.offers.find((o) => o.store === sid);
        if (off) { chosen[n.ing.key] = off; remaining.delete(n.ing.key); }
      }
    }
    /* anything still unmatched: take its cheapest */
    for (const n of need) if (!chosen[n.ing.key]) chosen[n.ing.key] = n.offers[0];
    return chosen;
  }
  if (goal === "fastest") {
    const chosen = {};
    for (const n of need) {
      chosen[n.ing.key] = [...n.offers].sort((a, b) =>
        (storeById[a.store]?.miles || 99) - (storeById[b.store]?.miles || 99))[0];
    }
    return chosen;
  }
  /* cheapest by default */
  const chosen = {};
  for (const n of need) chosen[n.ing.key] = n.offers[0];
  return chosen;
};

/* Season / festival intelligence — very light seasonal picks. */
const festivalHint = () => {
  const m = new Date().getMonth() + 1;
  if (m === 12) return { name: "Christmas dinner planning?", cta: "Plan a Christmas dinner" };
  if (m >= 3 && m <= 4) return { name: "Cooking for Easter?", cta: "Plan an Easter dinner" };
  if (m >= 10 && m <= 11) return { name: "Diwali sweets & essentials", cta: "Plan for Diwali" };
  return null;
};

export default function HomeShelf() {
  const [lang, setLang] = useState("en");
  const t = { ...STRINGS.en, ...STRINGS[lang] };  // new keys fall back to English

  const [stores, setStores] = useState(STORES_SEED);
  const [items, setItems] = useState(ITEMS_SEED);
  const storeById = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s])), [stores]);

  const [selCountries, setSelCountries] = useState([]);   // empty = whole marketplace
  const [countryQuery, setCountryQuery] = useState("");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [favOnly, setFavOnly] = useState(false);
  const [radius, setRadius] = useState(10);
  const [postcode, setPostcode] = useState("SE15 4QL");
  const [basket, setBasket] = useState({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState("shop");
  const [storeId, setStoreId] = useState(null);
  const [productKey, setProductKey] = useState(null);
  const [deliveryMode, setDeliveryMode] = useState("separate");
  const [rated, setRated] = useState({});

  /* auth — demo only, in-memory */
  const [registered, setRegistered] = useState([]);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("signup");
  const [signName, setSignName] = useState("");
  const [signEmail, setSignEmail] = useState("");
  const [signPw, setSignPw] = useState("");
  const [authError, setAuthError] = useState("");
  const [pendingCheckout, setPendingCheckout] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [defaultAddrId, setDefaultAddrId] = useState(null);
  const [newAddr, setNewAddr] = useState({ label: "", line1: "", city: "London", postcode: "" });
  const [favs, setFavs] = useState([]);

  const [address, setAddress] = useState({ name: "", line1: "", city: "London", postcode: "" });
  const [addrChoice, setAddrChoice] = useState("new");
  const [slot, setSlot] = useState({ day: "today", win: SLOT_WINDOWS.today[0] });
  const [payMethod, setPayMethod] = useState("card");
  const [sendToOther, setSendToOther] = useState(false);   // buying for someone else
  const [recipPhone, setRecipPhone] = useState("");
  const [giftMsg, setGiftMsg] = useState("");

  const [orders, setOrders] = useState([]);

  /* AI shopping assistant state */
  const [aiOpen, setAiOpen] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiStage, setAiStage] = useState("prompt"); // prompt | clarify | basket | notfound
  const [aiPlan, setAiPlan] = useState(null);       // { recipe, servings, protein, have }
  const [aiGoal, setAiGoal] = useState("cheapest"); // cheapest | fewestStores | fastest
  const [demandAlerts, setDemandAlerts] = useState([]);

  /* marketing slider */
  const liveSlides = HERO_SLIDES.filter((s) => s.live);
  const [slideIdx, setSlideIdx] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  useEffect(() => {
    if (sliderPaused || liveSlides.length < 2) return;
    const t = setTimeout(() => setSlideIdx((i) => (i + 1) % liveSlides.length), 6000);
    return () => clearTimeout(t);
  }, [slideIdx, sliderPaused, liveSlides.length]);

  const runSlide = (cta) => {
    if (!cta) return;
    if (cta.action === "ai") { startAi(""); return; }
    if (cta.action === "country") {
      setSelCountries([cta.value]); setCat("All"); setQuery("");
      window.scrollTo({ top: 320, behavior: "smooth" }); return;
    }
    if (cta.action === "category") {
      setSelCountries([]); setCat(cta.value); setQuery("");
      window.scrollTo({ top: 320, behavior: "smooth" }); return;
    }
    if (cta.action === "shop") {
      window.scrollTo({ top: 320, behavior: "smooth" }); return;
    }
  }; // ingredient names we couldn't stock
  const [lastOrderNo, setLastOrderNo] = useState(null);
  const [reorderedNo, setReorderedNo] = useState(null);
  const [requests, setRequests] = useState([]);
  const [reqText, setReqText] = useState("");
  const [reqJustSent, setReqJustSent] = useState(false);
  const [reviews, setReviews] = useState(REVIEWS_SEED);
  const [revStars, setRevStars] = useState(5);
  const [revText, setRevText] = useState("");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (orders.length === 0) return;
    const id = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(id);
  }, [orders.length]);

  const toggleFav = (id) =>
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  /* shoppers only ever see published items (seed items are published) */
  const isLive = (it) => it.published !== false;


  /* ---------------------- AI ASSISTANT actions ---------------------- */
  const startAi = (seed) => {
    setAiText(seed || "");
    setAiPlan(null);
    setAiStage("prompt");
    setAiOpen(true);
  };

  const aiSubmit = () => {
    const intent = parseIntent(aiText);
    if (!intent.recipe) { setAiStage("notfound"); setAiPlan({ raw: aiText, servings: intent.servings }); return; }
    const plan = { recipe: intent.recipe, servings: intent.servings, protein: null, have: {} };
    setAiPlan(plan);
    if (intent.recipe.proteinPrompt) setAiStage("clarify");
    else setAiStage("basket");
  };

  const aiPickProtein = (p) => { setAiPlan((pl) => ({ ...pl, protein: p })); setAiStage("basket"); };
  const aiToggleHave = (k) => setAiPlan((pl) => ({ ...pl, have: { ...pl.have, [k]: !pl.have[k] } }));

  /* Assemble the ingredient list including protein choice */
  const aiIngredients = (plan) => {
    if (!plan?.recipe) return [];
    const list = [...plan.recipe.baseIng];
    if (plan.recipe.protein && plan.protein) list.push(...plan.recipe.protein[plan.protein]);
    return list.filter((ing) => !plan.have[ing.key]);
  };

  /* Match each ingredient concept against real products */
  const aiMatched = useMemo(() => {
    if (!aiPlan?.recipe) return [];
    return aiIngredients(aiPlan).map((ing) => ({
      ing,
      offers: findOffers(ing, items, storeById, isLive),
    }));
  }, [aiPlan, items, storeById]);

  const aiChosen = useMemo(() => optimiseBasket(aiMatched, aiGoal, storeById), [aiMatched, aiGoal, storeById]);

  const aiSubstitute = (k, offer) =>
    setAiPlan((pl) => ({ ...pl, subs: { ...(pl.subs || {}), [k]: offer } }));

  const aiUnavailable = aiMatched.filter((m) => m.offers.length === 0);

  const aiAcceptBasket = () => {
    const next = { ...basket };
    for (const m of aiMatched) {
      const off = aiPlan?.subs?.[m.ing.key] || aiChosen[m.ing.key];
      if (off) next[off.id] = (next[off.id] || 0) + 1;
    }
    /* record demand signals — items we couldn't stock become alerts to sellers */
    if (aiUnavailable.length > 0) {
      setDemandAlerts((d) => [
        ...aiUnavailable.map((m) => ({ ing: m.ing.name, dish: aiPlan.recipe.dish, at: Date.now() })),
        ...d,
      ]);
    }
    setBasket(next);
    setAiOpen(false);
    setDrawerOpen(true);
  };

  /* "Usual basket" heuristic: top items from past orders */
  const usualBasket = useMemo(() => {
    if (!user || orders.length < 2) return [];
    const c = {};
    for (const o of orders)
      for (const g of o.groups)
        for (const l of g.lines) c[l.item.id] = (c[l.item.id] || 0) + l.qty;
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4)
      .map(([id]) => items.find((x) => x.id === Number(id))).filter(Boolean);
  }, [user, orders, items]);

  const addUsualBasket = () => {
    const next = { ...basket };
    for (const it of usualBasket) next[it.id] = (next[it.id] || 0) + 1;
    setBasket(next);
    setDrawerOpen(true);
  };

  const seasonHint = festivalHint();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      const st = storeById[it.store];
      if (!st || !isLive(it)) return false;
      if (st.miles > radius) return false;
      if (favOnly && !favs.includes(it.id)) return false;
      if (q) {
        // a keyword overrides country & category filters: matches are shown
        // from every country and category that contains the keyword
        const cn = COUNTRIES.find((c) => c.id === it.c);
        return (
          it.name.toLowerCase().includes(q) ||
          it.cat.toLowerCase().includes(q) ||
          (cn && cn.name.toLowerCase().includes(q))
        );
      }
      if (selCountries.length > 0 && !selCountries.includes(it.c)) return false;
      if (cat !== "All" && it.cat !== cat) return false;
      return true;
    });
  }, [items, storeById, selCountries, query, cat, radius, favOnly, favs]);

  /* which countries & categories the keyword was found in */
  const matchSummary = useMemo(() => {
    if (!query.trim()) return null;
    const byC = {}, byCat = {};
    for (const it of results) {
      byC[it.c] = (byC[it.c] || 0) + 1;
      byCat[it.cat] = (byCat[it.cat] || 0) + 1;
    }
    return {
      countries: Object.entries(byC).map(([id, n]) => ({ c: COUNTRIES.find((x) => x.id === id), n })).filter((x) => x.c),
      cats: Object.entries(byCat).map(([name, n]) => ({ name, n })),
    };
  }, [query, results]);

  /* one card per product; several stores may stock the same product */
  const grouped = useMemo(() => {
    const m = new Map();
    for (const it of results) {
      const k = it.pid || it.id;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(it);
    }
    return [...m.values()].map((offers) => offers.sort((a, b) => a.price - b.price));
  }, [results]);

  const basketLines = Object.entries(basket)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ item: items.find((i) => i.id === Number(id)), qty }))
    .filter((l) => l.item);

  const byStore = useMemo(() => {
    const groups = {};
    for (const line of basketLines) {
      const sid = line.item.store;
      if (!storeById[sid]) continue;
      groups[sid] = groups[sid] || { store: storeById[sid], lines: [], subtotal: 0 };
      groups[sid].lines.push(line);
      groups[sid].subtotal += line.item.price * line.qty;
    }
    return Object.values(groups);
  }, [basket, items, storeById]);

  const itemsTotal = byStore.reduce((tt, g) => tt + g.subtotal, 0);
  const separateDelivery = byStore.reduce((tt, g) => tt + (g.subtotal >= g.store.freeOver ? 0 : g.store.fee), 0);
  const combinedAvailable = byStore.length > 1;
  const deliveryTotal = deliveryMode === "combined" && combinedAvailable ? COMBINED_FEE : separateDelivery;
  const grandTotal = itemsTotal + deliveryTotal;
  const basketCount = basketLines.reduce((tt, l) => tt + l.qty, 0);

  const add = (id) => setBasket((b) => ({ ...b, [id]: (b[id] || 0) + 1 }));
  const remove = (id) => setBasket((b) => ({ ...b, [id]: Math.max(0, (b[id] || 0) - 1) }));
  const removeLine = (id) =>
    setBasket((b) => { const nb = { ...b }; delete nb[id]; return nb; });

  const activeCountry = selCountries.length === 1 ? COUNTRIES.find((c) => c.id === selCountries[0]) : null;

  const toggleCountry = (id) => {
    setCat("All");
    setSelCountries((cs) => (cs.includes(id) ? cs.filter((x) => x !== id) : [...cs, id]));
  };
  const nearbyStoreCount = new Set(results.map((i) => i.store)).size;

  const openProduct = (k) => { setProductKey(k); setView("product"); window.scrollTo(0, 0); };

  const openStore = (sid) => {
    setStoreId(sid); setRevStars(5); setRevText(""); setView("store"); window.scrollTo(0, 0);
  };

  const prepCheckout = (u) => {
    const who = u || user;
    if (who && addresses.length > 0) {
      const def = addresses.find((a) => a.id === defaultAddrId) || addresses[0];
      setAddrChoice(def.id);
      setAddress({ name: who.name, line1: def.line1, city: def.city, postcode: def.postcode });
    } else {
      setAddrChoice("new");
      setAddress({ name: who ? who.name : "", line1: "", city: "London", postcode: "" });
    }
    if (byStore.length < 2) setDeliveryMode("separate");
    setDrawerOpen(false); setView("checkout"); window.scrollTo(0, 0);
  };

  const goCheckout = () => prepCheckout();  // guests can order — no account needed

  const afterAuth = (u) => {
    setUser(u);
    setSignName(""); setSignEmail(""); setSignPw(""); setAuthError("");
    if (pendingCheckout && basketCount > 0) {
      setPendingCheckout(false); prepCheckout(u);
    } else {
      setPendingCheckout(false);
    }
  };

  const doSignUp = () => {
    const email = signEmail.trim().toLowerCase();
    if (registered.some((r) => r.email === email)) { setAuthError(t.emailTaken); return; }
    if (signPw.length < 4) { setAuthError(t.shortPw); return; }
    const u = { name: signName.trim(), email, password: signPw, role: "shopper" };
    setRegistered((r) => [...r, u]);
    afterAuth(u);
  };

  const doSignIn = () => {
    const email = signEmail.trim().toLowerCase();
    const u = registered.find((r) => r.email === email && r.password === signPw);
    if (!u) { setAuthError(t.badLogin); return; }
    afterAuth(u);
  };

  const pickSavedAddr = (a) => {
    setAddrChoice(a.id);
    setAddress({ name: user ? user.name : address.name, line1: a.line1, city: a.city, postcode: a.postcode });
  };

  const slotLabel = (s) => `${s.day === "today" ? t.today : t.tomorrow}, ${s.win}`;

  const placeOrder = () => {
    const no = "HS-" + Math.floor(100000 + Math.random() * 900000);
    setOrders((o) => [
      { no, placedAt: Date.now(),
        groups: byStore.map((g) => ({ ...g, speed: 0.7 + Math.random() * 0.9 })),
        total: grandTotal, addr: { ...address }, slot: { ...slot }, deliveryMode,
        method: GATEWAYS.find((g) => g.id === payMethod).label, gift: sendToOther, recipPhone, giftMsg },
      ...o,
    ]);
    setLastOrderNo(no);
    setBasket({});
    setNow(Date.now());
    setSendToOther(false); setRecipPhone(""); setGiftMsg("");
    setView("confirmed");
  };

  const reorder = (o) => {
    setBasket((b) => {
      const nb = { ...b };
      o.groups.forEach((g) => g.lines.forEach((l) => {
        if (items.some((i) => i.id === l.item.id && isLive(i))) {
          nb[l.item.id] = (nb[l.item.id] || 0) + l.qty;
        }
      }));
      return nb;
    });
    setReorderedNo(o.no);
    setTimeout(() => setReorderedNo(null), 2500);
  };

  const submitRequest = () => {
    if (!reqText.trim()) return;
    setRequests((r) => [{ text: reqText.trim(), country: activeCountry || { name: "Any", flag: "🌍" }, at: Date.now() }, ...r]);
    setReqText(""); setReqJustSent(true);
    setTimeout(() => setReqJustSent(false), 4000);
  };

  const rateStoreOrder = (key, sid, stars) => {
    setRated((r) => ({ ...r, [key]: true }));
    setReviews((r) => ({
      ...r,
      [sid]: [{ name: user ? user.name : "Verified buyer", stars, text: "" }, ...(r[sid] || [])],
    }));
  };

  const postReview = () => {
    if (!user || !revText.trim() || !storeId) return;
    setReviews((r) => ({
      ...r,
      [storeId]: [{ name: user.name, stars: revStars, text: revText.trim() }, ...(r[storeId] || [])],
    }));
    setRevText(""); setRevStars(5);
  };

  const saveAddress = () => {
    if (!newAddr.line1.trim() || !newAddr.postcode.trim()) return;
    const id = "a" + Date.now();
    setAddresses((a) => [...a, { id, ...newAddr, label: newAddr.label.trim() || "Home" }]);
    if (!defaultAddrId) setDefaultAddrId(id);
    setNewAddr({ label: "", line1: "", city: "London", postcode: "" });
  };

  const searchHint = { ng: "egusi", gh: "shito", in: "paneer", pk: "atta", cn: "dumplings", pl: "pierogi", ph: "ube", jm: "ackee", ro: "zacuscă" }[activeCountry?.id] || "jollof";

  const ProductCard = ({ offers, showCountry }) => {
    const it = offers[0]; // cheapest offer
    const multi = offers.length > 1;
    const st = storeById[it.store];
    const inBasket = basket[it.id] || 0;
    const cc = COUNTRIES.find((c) => c.id === it.c);
    const pkey = it.pid || it.id;
    const nearest = Math.min(...offers.map((o) => storeById[o.store].miles));
    return (
      <article className="card">
        <div className="card-img clickable" onClick={() => openProduct(pkey)}>
          {it.emoji}
          <button className={`fav ${favs.includes(it.id) ? "fav-on" : ""}`}
            onClick={(e) => { e.stopPropagation(); toggleFav(it.id); }} aria-label="Toggle favourite">♥</button>
        </div>
        <div className="card-body">
          <h3 className="clickable" onClick={() => openProduct(pkey)}>{it.name}</h3>
          <p className="unit">{showCountry && cc ? `${cc.flag} ${cc.name} · ` : ""}{it.unit} · {it.cat}</p>
          <p className="store-line">
            {multi ? (
              <button className="store-link" onClick={() => openProduct(pkey)}>{t.nStores(offers.length)}</button>
            ) : (
              <button className="store-link" onClick={() => openStore(st.id)}>{st.name}</button>
            )}
            <span className="miles">{nearest} mi</span>
          </p>
          <div className="card-foot">
            <span className="price">{multi ? t.fromPrice(gbp(it.price)) : gbp(it.price)}</span>
            {multi ? (
              <button className="add" onClick={() => openProduct(pkey)}>{t.chooseStoreBtn}</button>
            ) : inBasket === 0 ? (
              <button className="add" onClick={() => add(it.id)}>{t.addBasket}</button>
            ) : (
              <div className="qty">
                <button onClick={() => remove(it.id)}>−</button>
                <span>{inBasket}</span>
                <button onClick={() => add(it.id)}>+</button>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  };

  const AuthPanel = () => (
    <div className="signin-card">
      {pendingCheckout && <div className="gate-note">{t.mustSignIn}</div>}
      <div className="auth-toggle">
        <button className={authMode === "signup" ? "at-on" : ""} onClick={() => { setAuthMode("signup"); setAuthError(""); }}>{t.signUp}</button>
        <button className={authMode === "signin" ? "at-on" : ""} onClick={() => { setAuthMode("signin"); setAuthError(""); }}>{t.signIn}</button>
      </div>
      <div className="demo-note">{t.demoAuth}</div>
      <div className="form">
        {authMode === "signup" && (
          <>
            <input placeholder={t.fullName} value={signName} onChange={(e) => setSignName(e.target.value)} />
          </>
        )}
        <input placeholder={t.email} type="email" value={signEmail} onChange={(e) => setSignEmail(e.target.value)} />
        <input placeholder={t.password} type="password" value={signPw} onChange={(e) => setSignPw(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (authMode === "signup" ? doSignUp() : doSignIn())} />
        {authError && <p className="auth-err">{authError}</p>}
        {authMode === "signup" ? (
          <button className="pay" disabled={!signName.trim() || !signEmail.includes("@") || !signPw} onClick={doSignUp}>
            {t.signUp}
          </button>
        ) : (
          <button className="pay" disabled={!signEmail.includes("@") || !signPw} onClick={doSignIn}>
            {t.signIn}
          </button>
        )}
        <button className="store-link auth-switch"
          onClick={() => { setAuthMode(authMode === "signup" ? "signin" : "signup"); setAuthError(""); }}>
          {authMode === "signup" ? t.haveAcct : t.noAcct}
        </button>
      </div>
    </div>
  );

  /* ------------------------------- UI ------------------------------ */
  return (
    <div className="hs-root">
      <style>{css}</style>

      <header className="nav">
        <div className="logo" onClick={() => setView("shop")}>
          Home<span className="logo-accent">Shelf</span>
        </div>
        <div className="nav-right">
          <select className="lang" value={lang} onChange={(e) => setLang(e.target.value)}
            aria-label="Language" title={t.langNote}>
            {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
          <div className="nav-loc">
            
            <input className="postcode" value={postcode}
              onChange={(e) => setPostcode(e.target.value.toUpperCase())} aria-label="Your postcode" />
          </div>
          <button className="ghost" onClick={() => { setAuthError(""); setView("account"); }}>
            {user ? user.name.split(" ")[0] : t.signIn}
          </button>
          <button className="ghost" onClick={() => setView("orders")}>
            {t.orders}{orders.length > 0 && <span className="mini-badge">{orders.length}</span>}
          </button>
          <button className="basket-btn" onClick={() => setDrawerOpen(true)}>
            {t.basket}
            {basketCount > 0 && <span className="badge">{basketCount}</span>}
          </button>
        </div>
              <button className="ai-nav-btn" onClick={() => startAi("")} title="Ask HomeShelf AI"><span className="ai-spark">✨</span> Ask AI</button>
</header>

      {/* ------------------------------ SHOP ----------------------------- */}
      {view === "shop" && (
        <>
          <section className="hero"
            onMouseEnter={() => setSliderPaused(true)}
            onMouseLeave={() => setSliderPaused(false)}>
            <div className="slider">
              <div className="slides-track" style={{ transform: `translateX(-${slideIdx * 100}%)` }}>
                {liveSlides.map((s) => (
                  <div className={`slide slide-${s.theme}`} key={s.id}>
                    <p className="eyebrow">{s.eyebrow}</p>
                    <h1>
                      {s.title_1}{s.title_em && <em>{s.title_em}</em>}{s.title_2}
                    </h1>
                    <p className="hero-sub">{s.body}</p>
                    {s.cta && (
                      <button className="slide-cta" onClick={() => runSlide(s.cta)}>
                        {s.cta.label} →
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {liveSlides.length > 1 && (
                <>
                  <button className="slider-arrow left" aria-label="Previous"
                    onClick={() => setSlideIdx((i) => (i - 1 + liveSlides.length) % liveSlides.length)}>‹</button>
                  <button className="slider-arrow right" aria-label="Next"
                    onClick={() => setSlideIdx((i) => (i + 1) % liveSlides.length)}>›</button>
                  <div className="slider-dots">
                    {liveSlides.map((s, i) => (
                      <button key={s.id} className={`dot ${i === slideIdx ? "dot-on" : ""}`}
                        aria-label={`Slide ${i + 1}`} onClick={() => setSlideIdx(i)} />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="searchbar">
              <input placeholder={activeCountry ? `${t.searchIn(activeCountry.name)} "${searchHint}"` : t.searchAll}
                value={query} onChange={(e) => setQuery(e.target.value)} />
              <div className="radius">
                <label>{t.within(radius)}</label>
                <input type="range" min="1" max="15" value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))} />
              </div>
            </div>

            <div className="ai-strip">
              <span className="ai-or">or</span>
              <button className="ai-cta" onClick={() => startAi("")}>
                <span className="ai-spark">✨</span>
                <span className="ai-cta-t">
                  <strong>Ask AI</strong>
                  <span className="unit">Tell us what you want to cook — we&apos;ll build the basket.</span>
                </span>
              </button>
              <div className="ai-examples">
                {[
                  "I want to cook Jollof Rice for six",
                  "Plan a dumpling night for four",
                  "Ackee and saltfish, mild",
                  "Butter chicken dinner for two",
                ].map((ex) => (
                  <button key={ex} className="ai-ex" onClick={() => startAi(ex)}>{ex}</button>
                ))}
              </div>
            </div>

            {(usualBasket.length > 0 || seasonHint) && (
              <div className="ai-companion">
                {usualBasket.length > 0 && (
                  <button className="ai-chip" onClick={addUsualBasket}>
                    <span className="ai-chip-lbl">Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""}</span>
                    <span className="ai-chip-t">Add your usual basket · {usualBasket.map((x) => x.emoji).join(" ")}</span>
                  </button>
                )}
                {seasonHint && (
                  <button className="ai-chip" onClick={() => startAi(seasonHint.cta)}>
                    <span className="ai-chip-lbl">Seasonal</span>
                    <span className="ai-chip-t">{seasonHint.name}</span>
                  </button>
                )}
              </div>
            )}
          </section>

          <section className="countries">
            <div className="country-head">
              <p className="section-label">{t.browseCountry} <span className="opt-hint">{t.multiHint}</span></p>
              <input className="country-search" placeholder={t.searchCountries} value={countryQuery}
                onChange={(e) => setCountryQuery(e.target.value)} />
            </div>
            <div className="country-row">
              <button className={`country-tile ${selCountries.length === 0 ? "active" : ""}`}
                onClick={() => { setSelCountries([]); setCat("All"); setCountryQuery(""); }}>
                <span className="flag">🌍</span>
                <span>{t.allCountries}</span>
              </button>
              {COUNTRIES
                .filter((c) => c.name.toLowerCase().includes(countryQuery.trim().toLowerCase()))
                .map((c) => (
                  <button key={c.id}
                    className={`country-tile ${selCountries.includes(c.id) ? "active" : ""}`}
                    onClick={() => toggleCountry(c.id)}>
                    <span className="flag">{c.flag}</span>
                    <span>{c.name}</span>
                  </button>
                ))}
            </div>
          </section>

          <section className="cats">
            <p className="section-label cats-label">{t.browseCategory}</p>
            {CATEGORIES.map((c) => (
              <button key={c} className={`chip ${cat === c && !favOnly ? "chip-on" : ""}`}
                onClick={() => { setCat(c); setFavOnly(false); }}>{c}</button>
            ))}
            <button className={`chip chip-fav ${favOnly ? "chip-on" : ""}`}
              onClick={() => setFavOnly((f) => !f)}>{t.favChip}</button>
            <span className="result-note">{t.results(results.length, nearbyStoreCount)}</span>
          </section>

          {matchSummary && results.length > 0 && (
            <section className="match-note">
              <span className="section-label">{t.foundIn}</span>
              {matchSummary.countries.map(({ c, n }) => (
                <button className="match-pill" key={c.id}
                  onClick={() => { setSelCountries([c.id]); setQuery(""); }}>
                  {c.flag} {c.name} ({n})
                </button>
              ))}
              <span className="match-sep">·</span>
              {matchSummary.cats.map(({ name, n }) => (
                <button className="match-pill" key={name}
                  onClick={() => { setCat(name); setQuery(""); }}>
                  {name} ({n})
                </button>
              ))}
            </section>
          )}

          <section className="grid">
            {grouped.map((offers) => <ProductCard offers={offers} showCountry={!activeCountry || !!query.trim()} key={offers[0].pid || offers[0].id} />)}
            {results.length === 0 && (
              <div className="empty">
                <p>{favOnly ? t.noFavs : t.emptyTitle(activeCountry ? activeCountry.name : "", radius)}</p>
                {!favOnly && <>
                  <p className="empty-hint">{t.emptyHint}</p>
                  <button className="add" onClick={() => { setRadius(15); setQuery(""); setCat("All"); }}>
                    {t.showAll}
                  </button>
                </>}
              </div>
            )}
          </section>

          <section className="request">
            <div className="req-card">
              <div>
                <h2>{t.reqTitle}</h2>
                <p>{t.reqSub}</p>
              </div>
              <div className="req-form">
                <input value={reqText} placeholder={t.reqPlaceholder}
                  onChange={(e) => setReqText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitRequest()} />
                <button className="add" onClick={submitRequest}>{t.reqBtn}</button>
              </div>
              {reqJustSent && <p className="req-ok">✓ {t.reqOk}</p>}
              {requests.length > 0 && (
                <div className="req-list">
                  {requests.map((r, i) => (
                    <span className="req-pill" key={i}>
                      {r.country.flag} {r.text} <em>· {t.reqStatus}</em>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* --------------------------- STORE PAGE -------------------------- */}
      {view === "store" && storeId && storeById[storeId] && (() => {
        const st = storeById[storeId];
        const stItems = items.filter((i) => i.store === storeId && isLive(i));
        const stReviews = reviews[storeId] || [];
        const avg = stReviews.length
          ? stReviews.reduce((a, r) => a + r.stars, 0) / stReviews.length
          : st.rating;
        return (
          <section className="storepage">
            <button className="back" onClick={() => setView("shop")}>{t.back}</button>
            <div className="store-hero">
              <div>
                <h2>{st.name}</h2>
                <p className="store-meta">
                  {avg ? `★ ${avg.toFixed(1)} (${stReviews.length || "—"})` : `${t.newBadge}`} · {st.area} · {st.addr} · <strong>{t.deliversIn(st.miles)}</strong>
                </p>
                <p className="store-blurb">{st.blurb}</p>
                <p className="store-meta">{st.hours}</p>
              </div>
              <div className="store-delivery">
                <p><strong>{t.delivery}:</strong> {gbp(st.fee)}</p>
                <p className="unit">{t.minFree(gbp(st.freeOver))}</p>
              </div>
            </div>

            <h3 className="co-h">{t.itemsFromStore}</h3>
            <div className="grid grid-tight">
              {stItems.map((it) => <ProductCard offers={[it]} key={it.id} showCountry />)}
            </div>

            <h3 className="co-h">{t.reviewsLbl} ({stReviews.length})</h3>
            <div className="reviews">
              <div className="review-form">
                {user ? (
                  <>
                    <p className="rf-title">{t.writeReview}</p>
                    <Stars n={revStars} onPick={setRevStars} />
                    <textarea rows={3} value={revText} placeholder={t.reviewPh}
                      onChange={(e) => setRevText(e.target.value)} />
                    <button className="add" disabled={!revText.trim()} onClick={postReview}>{t.post}</button>
                  </>
                ) : (
                  <p className="rf-signin">
                    {t.signInToReview}{" "}
                    <button className="store-link" onClick={() => setView("account")}>{t.signIn}</button>
                  </p>
                )}
              </div>
              {stReviews.map((r, i) => (
                <div className="review" key={i}>
                  <div className="review-head">
                    <strong>{r.name}</strong>
                    <Stars n={r.stars} />
                  </div>
                  {r.text ? <p>{r.text}</p> : null}
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* -------------------------- PRODUCT PAGE ------------------------- */}
      {view === "product" && productKey && (() => {
        const offers = items
          .filter((i) => (i.pid || i.id) === productKey && isLive(i) && storeById[i.store] && storeById[i.store].miles <= radius)
          .sort((a, b) => a.price - b.price);
        if (offers.length === 0) return (
          <section className="storepage">
            <button className="back" onClick={() => setView("shop")}>{t.back}</button>
            <p className="empty-basket">{t.emptyTitle("", radius)}</p>
          </section>
        );
        const it = offers[0];
        const cc = COUNTRIES.find((c) => c.id === it.c);
        return (
          <section className="storepage">
            <button className="back" onClick={() => setView("shop")}>{t.back}</button>
            <div className="prod-hero">
              <div className="prod-hero-img">{it.emoji}</div>
              <div>
                <h2 className="prod-hero-name">{it.name}</h2>
                <p className="store-meta">{cc?.flag} {cc?.name} · {it.unit} · {it.cat}</p>
                {offers.length > 1 && <p className="unit">{t.chooseStoreSub}</p>}
              </div>
            </div>
            <h3 className="co-h">{t.chooseStore} ({offers.length})</h3>
            <div className="offer-list">
              {offers.map((o) => {
                const st = storeById[o.store];
                const q = basket[o.id] || 0;
                return (
                  <div className="offer-row" key={o.id}>
                    <div className="offer-info">
                      <button className="store-link" onClick={() => openStore(st.id)}>{st.name}</button>
                      <p className="unit">{st.area} · {st.miles} mi · {t.delivery} {gbp(st.fee)} · {t.minFree(gbp(st.freeOver))}</p>
                    </div>
                    <span className="price">{gbp(o.price)}</span>
                    {q === 0 ? (
                      <button className="add" onClick={() => add(o.id)}>{t.addBasket}</button>
                    ) : (
                      <div className="qty">
                        <button onClick={() => remove(o.id)}>−</button>
                        <span>{q}</span>
                        <button onClick={() => add(o.id)}>+</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* ---------------------------- ACCOUNT ---------------------------- */}
      {view === "account" && (
        <section className="checkout">
          <button className="back" onClick={() => { setPendingCheckout(false); setView("shop"); }}>{t.keepShopping}</button>
          <h2>{t.account}</h2>

          {!user ? (
            AuthPanel()
          ) : (
            <>
              <div className="acct-head">
                <p className="acct-hello">
                  {t.hello(user.name.split(" ")[0])}{" "}
                  <span className="unit">· {user.email}</span>
                </p>
                <button className="ghost" onClick={() => setUser(null)}>{t.signOut}</button>
              </div>

              {/* ------------ shared: addresses & favourites ------------ */}
              <h3 className="co-h">{t.savedAddresses}</h3>
              {addresses.length === 0 && <p className="unit" style={{ marginBottom: 10 }}>{t.noAddresses}</p>}
              <div className="addr-list">
                {addresses.map((a) => (
                  <div className={`addr-card ${a.id === defaultAddrId ? "addr-default" : ""}`} key={a.id}>
                    <p className="addr-label">
                      {a.label} {a.id === defaultAddrId && <span className="miles">{t.defaultLbl}</span>}
                    </p>
                    <p className="unit">{a.line1}, {a.city}, {a.postcode}</p>
                    <div className="addr-actions">
                      {a.id !== defaultAddrId && (
                        <button className="store-link" onClick={() => setDefaultAddrId(a.id)}>{t.setDefault}</button>
                      )}
                      <button className="store-link danger"
                        onClick={() => {
                          setAddresses((x) => x.filter((y) => y.id !== a.id));
                          if (defaultAddrId === a.id) setDefaultAddrId(null);
                        }}>
                        {t.removeLbl}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="form addr-form">
                <div className="form-row">
                  <input placeholder={t.labelPh} value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} />
                  <input placeholder={t.line1} value={newAddr.line1}
                    onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} />
                </div>
                <div className="form-row">
                  <input placeholder={t.city} value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                  <input placeholder={t.pc} value={newAddr.postcode}
                    onChange={(e) => setNewAddr({ ...newAddr, postcode: e.target.value.toUpperCase() })} />
                  <button className="add" onClick={saveAddress}
                    disabled={!newAddr.line1.trim() || !newAddr.postcode.trim()}>
                    {t.addAddress}
                  </button>
                </div>
              </div>

              <h3 className="co-h">{t.favourites} ({favs.length})</h3>
              {favs.length === 0 ? (
                <p className="unit">{t.noFavs}</p>
              ) : (
                <div className="grid grid-tight">
                  {favs.map((id) => {
                    const it = items.find((i) => i.id === id);
                    return it ? <ProductCard offers={[it]} key={id} showCountry /> : null;
                  })}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* --------------------------- CHECKOUT ---------------------------- */}
      {view === "checkout" && (
        <section className="checkout">
          <button className="back" onClick={() => setView("shop")}>{t.keepShopping}</button>
          <h2>{t.checkout}</h2>
          <div className="co-grid">
            <div>
              <h3 className="co-h">{t.deliverTo}</h3>
              <div className="role-row" style={{ maxWidth: 420 }}>
                <button className={`role-opt ${!sendToOther ? "role-on" : ""}`}
                  onClick={() => setSendToOther(false)}>{t.forMe}</button>
                <button className={`role-opt ${sendToOther ? "role-on" : ""}`}
                  onClick={() => setSendToOther(true)}>{t.forOther}</button>
              </div>

              <h3 className="co-h">{t.deliveryAddress}</h3>
              {addresses.length > 0 && (
                <>
                  <p className="unit" style={{ marginBottom: 8 }}>{t.chooseAddress}</p>
                  <div className="addr-pick">
                    {addresses.map((a) => (
                      <button key={a.id}
                        className={`addr-opt ${addrChoice === a.id ? "addr-opt-on" : ""}`}
                        onClick={() => pickSavedAddr(a)}>
                        <strong>{a.label}</strong>
                        <span className="unit">{a.line1}, {a.postcode}</span>
                      </button>
                    ))}
                    <button className={`addr-opt ${addrChoice === "new" ? "addr-opt-on" : ""}`}
                      onClick={() => { setAddrChoice("new"); setAddress({ name: user ? user.name : "", line1: "", city: "London", postcode: "" }); }}>
                      <strong>＋ {t.newAddress}</strong>
                    </button>
                  </div>
                </>
              )}
              <div className="form">
                <input placeholder={sendToOther ? t.recipName : t.fullName} value={address.name}
                  onChange={(e) => setAddress({ ...address, name: e.target.value })} />
                <input placeholder={t.line1} value={address.line1}
                  onChange={(e) => { setAddress({ ...address, line1: e.target.value }); setAddrChoice("new"); }} />
                <div className="form-row">
                  <input placeholder={t.city} value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                  <input placeholder={t.pc} value={address.postcode}
                    onChange={(e) => setAddress({ ...address, postcode: e.target.value.toUpperCase() })} />
                </div>
                {sendToOther && (
                  <>
                    <input placeholder={t.recipPhoneL} inputMode="tel" value={recipPhone}
                      onChange={(e) => setRecipPhone(e.target.value)} />
                    <textarea rows={2} placeholder={t.giftMsgL} value={giftMsg}
                      onChange={(e) => setGiftMsg(e.target.value)} />
                  </>
                )}
              </div>

              <h3 className="co-h">{t.deliveryOption}</h3>
              <div className="addr-pick">
                <button className={`addr-opt ${deliveryMode === "separate" ? "addr-opt-on" : ""}`}
                  onClick={() => setDeliveryMode("separate")}>
                  <strong>{t.separate}</strong>
                  <span className="unit">{t.separateHint}</span>
                </button>
                <button className={`addr-opt ${deliveryMode === "combined" ? "addr-opt-on" : ""} ${!combinedAvailable ? "addr-opt-dis" : ""}`}
                  disabled={!combinedAvailable}
                  onClick={() => setDeliveryMode("combined")}>
                  <strong>{t.combined}</strong>
                  <span className="unit">{combinedAvailable ? t.combinedHint(gbp(COMBINED_FEE)) : t.combinedNA}</span>
                </button>
              </div>

              <h3 className="co-h">{t.slotTitle}</h3>
              <div className="slots">
                {["today", "tomorrow"].map((day) => (
                  <div className="slot-day" key={day}>
                    <p className="slot-day-label">{day === "today" ? t.today : t.tomorrow}</p>
                    <div className="slot-row">
                      {SLOT_WINDOWS[day].map((win) => (
                        <button key={win}
                          className={`slot-btn ${slot.day === day && slot.win === win ? "slot-on" : ""}`}
                          onClick={() => setSlot({ day, win })}>{win}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="co-h">{t.paymentMethod}</h3>
              <div className="gateways">
                {GATEWAYS.map((g) => (
                  <button key={g.id} className={`gw ${payMethod === g.id ? "gw-on" : ""}`}
                    onClick={() => setPayMethod(g.id)}>{g.label}</button>
                ))}
              </div>
              {payMethod === "card" ? (
                <>
                  <div className="demo-note">{t.demoNote}</div>
                  <div className="form">
                    <input placeholder={t.cardDemo} inputMode="numeric" />
                    <div className="form-row">
                      <input placeholder="MM / YY" />
                      <input placeholder="CVC" />
                    </div>
                  </div>
                </>
              ) : (
                <div className="demo-note">{t.gatewayNote(GATEWAYS.find((g) => g.id === payMethod).label)}</div>
              )}
            </div>

            <div className="summary">
              <h3 className="co-h">{t.yourOrder}</h3>
              {byStore.map((g) => (
                <div className="sum-store" key={g.store.id}>
                  <p className="sum-store-name">{g.store.name} <span className="miles">{g.store.miles} mi</span></p>
                  {g.lines.map((l) => (
                    <p className="sum-line" key={l.item.id}>
                      <span>{l.qty} × {l.item.name}</span>
                      <span>{gbp(l.item.price * l.qty)}</span>
                    </p>
                  ))}
                  {deliveryMode !== "combined" && (
                    <p className="sum-line fee">
                      <span>{t.delivery}</span>
                      <span>{g.subtotal >= g.store.freeOver ? t.free : gbp(g.store.fee)}</span>
                    </p>
                  )}
                </div>
              ))}
              <p className="sum-line"><span>{t.slotTitle}</span><span>{slotLabel(slot)}</span></p>
              {deliveryMode === "combined" && combinedAvailable && (
                <p className="sum-line"><span>{t.combined}</span><span>{gbp(COMBINED_FEE)}</span></p>
              )}
              <p className="sum-total"><span>{t.total}</span><span>{gbp(grandTotal)}</span></p>
              <button className="pay"
                disabled={!address.name || !address.line1 || !address.postcode || byStore.length === 0 || (sendToOther && !recipPhone.trim())}
                onClick={placeOrder}>
                {t.pay(gbp(grandTotal))}
              </button>
              <p className="eta">{t.arriving(slotLabel(slot))}</p>
            </div>
          </div>
        </section>
      )}

      {/* -------------------------- CONFIRMATION ------------------------- */}
      {view === "confirmed" && (
        <section className="confirm">
          <div className="confirm-card">
            <div className="confirm-mark">✓</div>
            <h2>{t.confirmed(lastOrderNo)}</h2>
            <p>{t.confirmedBody}</p>
            <div className="confirm-actions">
              <button className="pay" onClick={() => setView("orders")}>{t.trackIt}</button>
              <button className="ghost" onClick={() => setView("shop")}>{t.backShop}</button>
            </div>
          </div>
        </section>
      )}

      {/* ---------------------------- ORDERS ----------------------------- */}
      {/* One payment, split automatically into a sub-order per store, each  */}
      {/* preparing and delivering on its own timeline.                      */}
      {view === "orders" && (
        <section className="checkout">
          <button className="back" onClick={() => setView("shop")}>{t.keepShopping}</button>
          <h2>{t.ordersTitle}</h2>
          {orders.length === 0 && <p className="empty-basket">{t.noOrders}</p>}
          {orders.map((o) => {
            const gStatuses = o.groups.map((g) => statusIndex(o.placedAt, now, g.speed || 1));
            const allDone = gStatuses.every((x) => x === 3);
            return (
              <div className="order-card" key={o.no}>
                <div className="order-head">
                  <div>
                    <p className="order-no">{o.no}</p>
                    <p className="unit">
                      {t.placedAt} {new Date(o.placedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
                      {t.arriving(slotLabel(o.slot))} · {o.method}
                      {o.deliveryMode === "combined" ? " · " + t.combined : ""}
                      {o.gift ? " · " + t.forLabel(o.addr.name) : ""}
                    </p>
                  </div>
                  <div className="order-head-actions">
                    <button className="reorder-btn" onClick={() => reorder(o)}>
                      {reorderedNo === o.no ? t.reordered : t.reorder}
                    </button>
                    <span className={`status-pill ${allDone ? "done" : ""}`}>
                      {allDone ? t.subStatuses[3] : t.inProgress}
                    </span>
                  </div>
                </div>

                {o.groups.map((g, gi) => {
                  const si = gStatuses[gi];
                  const key = o.no + "-" + g.store.id;
                  return (
                    <div className="sub-order" key={key}>
                      <div className="sub-head">
                        <button className="store-link" onClick={() => openStore(g.store.id)}>{g.store.name}</button>
                        <span className="miles">{g.store.miles} mi</span>
                        <span className={`status-pill sub-pill ${si === 3 ? "done" : ""}`}>{t.subStatuses[si]}</span>
                      </div>
                      <div className="sub-bar">
                        <span className="sub-bar-fill" style={{ width: `${(si / 3) * 100}%` }} />
                      </div>
                      {g.lines.map((l) => (
                        <p className="sum-line" key={l.item.id}>
                          <span>{l.item.emoji} {l.qty} × {l.item.name}</span>
                          <span className="line-right">
                            {gbp(l.item.price * l.qty)}
                            <button className="line-add" title={t.addBasket} onClick={() => add(l.item.id)}>＋</button>
                          </span>
                        </p>
                      ))}
                      {si === 3 && (
                        rated[key] ? (
                          <p className="rate-done">{t.rated}</p>
                        ) : (
                          <div className="rate-row">
                            <span className="unit">{t.rateStore}</span>
                            <span className="stars">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button key={n} className="star pickable"
                                  onClick={() => rateStoreOrder(key, g.store.id, n)}>★</button>
                              ))}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
                <p className="sum-total"><span>{t.total}</span><span>{gbp(o.total)}</span></p>
              </div>
            );
          })}
        </section>
      )}

      {/* ------------------------- BASKET DRAWER ------------------------- */}
      {drawerOpen && (
        <div className="scrim" onClick={() => setDrawerOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>{t.yourBasket}</h2>
              <button className="close" onClick={() => setDrawerOpen(false)}>✕</button>
            </div>
            {byStore.length === 0 && <p className="empty-basket">{t.emptyBasket}</p>}
            {byStore.map((g) => (
              <div className="d-store" key={g.store.id}>
                <p className="d-store-name">
                  <button className="store-link" onClick={() => { setDrawerOpen(false); openStore(g.store.id); }}>
                    {g.store.name}
                  </button>
                  <span className="miles">{g.store.miles} mi</span>
                </p>
                {g.lines.map((l) => (
                  <div className="d-line" key={l.item.id}>
                    <span className="d-emoji">{l.item.emoji}</span>
                    <div className="d-info">
                      <p>{l.item.name}</p>
                      <p className="unit">{gbp(l.item.price)} · {l.item.unit}</p>
                    </div>
                    <div className="qty">
                      <button onClick={() => remove(l.item.id)}>−</button>
                      <span>{l.qty}</span>
                      <button onClick={() => add(l.item.id)}>+</button>
                    </div>
                    <button className="line-del" title={t.removeLbl}
                      onClick={() => removeLine(l.item.id)}>×</button>
                  </div>
                ))}
                <p className="sum-line fee">
                  <span>{t.delivery} {g.subtotal < g.store.freeOver && t.freeOver(gbp(g.store.freeOver))}</span>
                  <span>{g.subtotal >= g.store.freeOver ? t.free : gbp(g.store.fee)}</span>
                </p>
              </div>
            ))}
            {byStore.length > 0 && (
              <div className="drawer-foot">
                <p className="sum-line"><span>{t.items}</span><span>{gbp(itemsTotal)}</span></p>
                <p className="sum-line"><span>{t.delivery}</span><span>{gbp(deliveryTotal)}</span></p>
                <p className="sum-total"><span>{t.total}</span><span>{gbp(grandTotal)}</span></p>
                <button className="pay" onClick={goCheckout}>{t.goCheckout}</button>
              </div>
            )}
          </aside>
        </div>
      )}

      <footer className="footer">
        <div className="footer-inner">
          <div className="f-brand">
            <p className="f-logo">Home<span className="logo-accent">Shelf</span></p>
            <p className="f-tag">{t.t1}{t.em}{t.t2}</p>
            <p className="f-note">Supporting independent world-food stores across the United Kingdom.</p>
          </div>
          <div className="f-col">
            <p className="f-head">Shop</p>
            <button className="f-link" onClick={() => { setView("shop"); window.scrollTo(0, 0); }}>{t.whereHome}</button>
            <button className="f-link" onClick={() => setView("orders")}>{t.orders}</button>
            <button className="f-link" onClick={() => setDrawerOpen(true)}>{t.basket}</button>
            <button className="f-link" onClick={() => setView("account")}>{t.favourites}</button>
          </div>
          <div className="f-col">
            <p className="f-head">Store owners</p>
            <span className="f-link f-static">Open your store — HomeShelf Partners ↗</span>
            <span className="f-link f-static">Seller guidelines</span>
            <span className="f-link f-static">Fees &amp; payouts</span>
          </div>
          <div className="f-col">
            <p className="f-head">Support</p>
            <span className="f-link f-static">Help centre</span>
            <span className="f-link f-static">Delivery areas</span>
            <span className="f-link f-static">Contact us</span>
          </div>
        </div>
        <div className="footer-base">
          <span>© 2026 HomeShelf · Demo build</span>
          <span className="f-legal">
            <span className="f-link f-static">Privacy</span>
            <span className="f-link f-static">Terms</span>
            <span className="f-link f-static">Cookies</span>
          </span>
        </div>
      </footer>

      {/* --------------------------- AI ASSISTANT --------------------------- */}
      {aiOpen && (
        <div className="ai-scrim" onClick={() => setAiOpen(false)}>
          <div className="ai-panel" onClick={(e) => e.stopPropagation()}>
            <div className="ai-head">
              <p className="ai-title"><span className="ai-spark">✨</span> HomeShelf AI</p>
              <button className="ai-x" onClick={() => setAiOpen(false)} aria-label="Close">×</button>
            </div>

            {aiStage === "prompt" && (
              <>
                <p className="ai-lead">What would you like to cook or plan?</p>
                <textarea rows={3} className="ai-input" placeholder="e.g. I want to cook Nigerian Jollof Rice for six people"
                  value={aiText} onChange={(e) => setAiText(e.target.value)} autoFocus />
                <div className="ai-actions">
                  <button className="ai-btn primary" disabled={!aiText.trim()} onClick={aiSubmit}>Plan my basket</button>
                </div>
              </>
            )}

            {aiStage === "notfound" && (
              <>
                <p className="ai-lead">I couldn&apos;t match that to a recipe yet.</p>
                <p className="unit">Try one of these instead:</p>
                <div className="ai-examples ai-examples-block">
                  {RECIPES.map((r) => (
                    <button key={r.id} className="ai-ex" onClick={() => { setAiText(`Cook ${r.dish} for ${aiPlan?.servings || 4}`); setAiStage("prompt"); }}>
                      {r.cuisine} · {r.dish}
                    </button>
                  ))}
                </div>
              </>
            )}

            {aiStage === "clarify" && aiPlan && (
              <>
                <p className="ai-lead">
                  <strong>{aiPlan.recipe.dish}</strong> · {aiPlan.recipe.cuisine} · {aiPlan.servings} servings
                </p>
                <p className="ai-eyebrow">Which protein?</p>
                <div className="ai-choices">
                  {aiPlan.recipe.diet.map((d) => (
                    <button key={d} className="ai-choice" onClick={() => aiPickProtein(d)}>
                      {d === "chicken" ? "🍗 Chicken" : d === "beef" ? "🥩 Beef" : d === "fish" ? "🐟 Fish" : "🍄 Vegetarian"}
                    </button>
                  ))}
                </div>
              </>
            )}

            {aiStage === "basket" && aiPlan && (() => {
              const chosen = Object.values(aiChosen);
              const bySt = {};
              for (const off of chosen) {
                if (!off) continue;
                const sid = off.store;
                bySt[sid] = bySt[sid] || { store: storeById[sid], items: [], subtotal: 0 };
                bySt[sid].items.push(off);
                bySt[sid].subtotal += off.price;
              }
              const groups = Object.values(bySt);
              const productTotal = groups.reduce((t, g) => t + g.subtotal, 0);
              const delivery = groups.reduce((t, g) => t + (g.subtotal >= g.store.freeOver ? 0 : g.store.fee), 0);
              const eta = Math.round(20 + Math.min(...groups.map((g) => g.store.miles)) * 6);
              return (
                <>
                  <p className="ai-lead">
                    <strong>{aiPlan.recipe.dish}</strong> · {aiPlan.recipe.cuisine} · {aiPlan.servings} servings
                    {aiPlan.protein ? ` · ${aiPlan.protein}` : ""}
                  </p>

                  <p className="ai-eyebrow">Anything you already have?</p>
                  <div className="ai-have">
                    {aiIngredients({ ...aiPlan, have: {} }).map((ing) => (
                      <label key={ing.key} className={`ai-have-item ${aiPlan.have[ing.key] ? "ai-have-on" : ""}`}>
                        <input type="checkbox" checked={!!aiPlan.have[ing.key]} onChange={() => aiToggleHave(ing.key)} />
                        <span>{ing.name}</span>
                      </label>
                    ))}
                  </div>

                  <p className="ai-eyebrow">Optimise for</p>
                  <div className="ai-goals">
                    {[["cheapest", "Cheapest total"], ["fewestStores", "Fewest stores"], ["fastest", "Fastest nearby"]].map(([g, lbl]) => (
                      <button key={g} className={`ai-goal ${aiGoal === g ? "ai-goal-on" : ""}`} onClick={() => setAiGoal(g)}>{lbl}</button>
                    ))}
                  </div>

                  {aiUnavailable.length > 0 && (
                    <div className="ai-alert">
                      <strong>Out of stock:</strong> {aiUnavailable.map((m) => m.ing.name).join(", ")}.
                      <span className="unit"> These will be reported to sellers as demand — {aiUnavailable.length} item{aiUnavailable.length !== 1 ? "s" : ""} customers want.</span>
                    </div>
                  )}

                  <div className="ai-basket">
                    {groups.map((g) => (
                      <div className="ai-store" key={g.store.id}>
                        <p className="ai-store-h">
                          <span className="ai-store-name">{g.store.name}</span>
                          <span className="unit">{g.store.miles} mi · {g.subtotal >= g.store.freeOver ? "Free delivery" : `Delivery ${gbp(g.store.fee)}`}</span>
                        </p>
                        {g.items.map((it) => {
                          const m = aiMatched.find((x) => x.offers.includes(it) || x.offers[0]?.id === it.id);
                          const alts = m ? m.offers.filter((o) => o.id !== it.id).slice(0, 2) : [];
                          return (
                            <div className="ai-line" key={it.id}>
                              <span className="ai-line-e">{it.emoji}</span>
                              <div className="ai-line-info">
                                <p className="ai-line-name">{it.name}</p>
                                <p className="unit">{it.unit} · {it.cat}</p>
                                {alts.length > 0 && (
                                  <p className="ai-alts">
                                    <span className="unit">Alternatives:&nbsp;</span>
                                    {alts.map((a) => (
                                      <button key={a.id} className="ai-sub" onClick={() => aiSubstitute(m.ing.key, a)}>
                                        {a.name.split(" ")[0]} · {gbp(a.price)}
                                      </button>
                                    ))}
                                  </p>
                                )}
                              </div>
                              <span className="ai-line-p">{gbp(it.price)}</span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  <div className="ai-summary">
                    <p className="sum-line"><span>Products</span><span>{gbp(productTotal)}</span></p>
                    <p className="sum-line"><span>Delivery</span><span>{gbp(delivery)}</span></p>
                    <p className="sum-line"><span>ETA</span><span>~{eta} min</span></p>
                    <p className="sum-total"><span>Estimated total</span><span>{gbp(productTotal + delivery)}</span></p>
                  </div>

                  <div className="ai-actions">
                    <button className="ai-btn ghost" onClick={() => setAiStage("prompt")}>Back</button>
                    <button className="ai-btn primary" onClick={aiAcceptBasket} disabled={groups.length === 0}>
                      Add to basket &amp; continue
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------------- styles --------------------------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600&display=swap');

.hs-root {
  --green: #1F4635;
  --green-deep: #122B20;
  --brass: #A8823C;
  --oxblood: #8E3B2F;
  --paper: #F7F5EF;
  --card: #FFFFFF;
  --tile: #F1EFE7;
  --ink: #1A1F1B;
  --muted: #6E7468;
  --faint: #9AA093;
  --line: #E2DED1;
  --display: 'Fraunces', 'Times New Roman', serif;
  --body: 'Inter', -apple-system, 'Segoe UI', sans-serif;
  font-family: var(--body); font-size: 15px; color: var(--ink);
  background: var(--paper); min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}
.hs-root * { box-sizing: border-box; margin: 0; }
.hs-root button { font-family: var(--body); cursor: pointer; }
.hs-root input, .hs-root select, .hs-root textarea { font-family: var(--body); color: var(--ink); }
.hs-root ::placeholder { color: var(--faint); }
.hs-root :focus-visible { outline: 2px solid var(--brass); outline-offset: 2px; }

/* ------------------------------ nav ------------------------------ */
.nav {
  display: flex; align-items: center; gap: 14px; padding: 16px 32px;
  background: var(--paper); border-bottom: 1px solid var(--line);
  position: sticky; top: 0; z-index: 20; flex-wrap: wrap;
}
.logo { font-family: var(--display); font-weight: 500; font-size: 22px; letter-spacing: -0.01em; cursor: pointer; }
.logo-accent { color: var(--green); font-style: italic; }
.nav-right { margin-left: auto; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.lang {
  border: none; background: transparent; font-size: 13px; color: var(--muted);
  padding: 8px 6px; cursor: pointer;
}
.nav-loc { display: flex; align-items: center; }
.postcode {
  border: 1px solid var(--line); border-radius: 6px; background: var(--card);
  padding: 8px 12px; width: 104px; font-size: 13px; letter-spacing: 0.03em;
}
.ghost {
  background: transparent; border: none; padding: 8px 10px;
  font-weight: 500; font-size: 13.5px; color: var(--ink); position: relative;
}
.ghost:hover { color: var(--green); }
.mini-badge { color: var(--brass); font-size: 12px; margin-left: 4px; font-weight: 600; }
.basket-btn {
  position: relative; background: var(--green); color: #F5F2E9; border: none;
  border-radius: 6px; padding: 10px 20px; font-weight: 500; font-size: 13.5px;
  letter-spacing: 0.02em;
}
.basket-btn:hover { background: var(--green-deep); }
.badge {
  position: absolute; top: -7px; right: -7px; background: var(--oxblood); color: #fff;
  border-radius: 999px; min-width: 19px; height: 19px; font-size: 11px; font-weight: 600;
  display: grid; place-items: center; padding: 0 5px;
}

/* --------------------------- hero slider --------------------------- */
.slider { position: relative; max-width: 960px; margin: 0 auto 34px; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; background: var(--card); }
.slides-track { display: flex; transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1); }
.slide {
  flex: 0 0 100%; padding: 54px 60px 58px;
  display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px;
  background-repeat: no-repeat; background-position: center;
}
.slide h1 {
  font-family: var(--display); font-weight: 400; font-size: clamp(30px, 4.5vw, 46px);
  line-height: 1.08; letter-spacing: -0.015em; max-width: 720px;
}
.slide h1 em { font-style: italic; font-weight: 500; }
.slide .eyebrow {
  letter-spacing: 0.22em; font-size: 11px; font-weight: 600;
  display: inline-flex; align-items: center; gap: 12px;
}
.slide .eyebrow::after { content: ""; width: 26px; height: 1px; background: currentColor; opacity: 0.4; }
.slide .hero-sub { max-width: 560px; margin: 0; font-size: 15px; line-height: 1.6; }
.slide-cta {
  margin-top: 12px; background: var(--green); color: #F5F2E9; border: none; border-radius: 8px;
  padding: 12px 26px; font-family: var(--body); font-weight: 500; font-size: 14px;
  letter-spacing: 0.02em; cursor: pointer;
}
.slide-cta:hover { background: var(--green-deep); }

.slide-brass { background: linear-gradient(180deg, #FBF7EA, #F4EDD8); }
.slide-brass .eyebrow { color: var(--brass); }
.slide-brass h1 em { color: var(--brass); }
.slide-brass .hero-sub { color: var(--muted); }

.slide-green { background: linear-gradient(180deg, #EEF3EC, #E4EDE1); }
.slide-green .eyebrow { color: var(--green); }
.slide-green h1 em { color: var(--green); }
.slide-green .hero-sub { color: #3B443B; }

.slide-oxblood { background: linear-gradient(180deg, #F7EEEA, #EBD9D2); }
.slide-oxblood .eyebrow { color: var(--oxblood); }
.slide-oxblood h1 em { color: var(--oxblood); }
.slide-oxblood .hero-sub { color: #574238; }
.slide-oxblood .slide-cta { background: var(--oxblood); }
.slide-oxblood .slide-cta:hover { background: #6C2C22; }

.slider-arrow {
  position: absolute; top: 50%; transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.85); border: 1px solid var(--line);
  width: 36px; height: 36px; border-radius: 999px; cursor: pointer;
  font-size: 22px; line-height: 1; color: var(--ink); display: grid; place-items: center;
}
.slider-arrow:hover { background: #fff; }
.slider-arrow.left { left: 14px; }
.slider-arrow.right { right: 14px; }
.slider-dots {
  position: absolute; bottom: 16px; left: 0; right: 0;
  display: flex; justify-content: center; gap: 6px;
}
.dot { width: 7px; height: 7px; border-radius: 999px; background: rgba(26, 31, 27, 0.25); border: none; padding: 0; cursor: pointer; }
.dot-on { background: var(--ink); width: 20px; }
@media (max-width: 640px) {
  .slide { padding: 40px 24px 52px; }
  .slider-arrow { display: none; }
}

/* ----------------------------- hero ------------------------------ */
.hero { padding: 76px 32px 56px; text-align: center; border-bottom: 1px solid var(--line); }
.eyebrow {
  letter-spacing: 0.22em; font-size: 11px; font-weight: 600; color: var(--brass);
  display: inline-flex; align-items: center; gap: 14px;
}
.eyebrow::before, .eyebrow::after { content: ""; width: 32px; height: 1px; background: var(--line); }
.hero h1 {
  font-family: var(--display); font-weight: 400; font-size: clamp(38px, 5.5vw, 64px);
  line-height: 1.04; letter-spacing: -0.015em; margin: 22px auto 16px; max-width: 760px;
  color: var(--ink);
}
.hero h1 em { color: var(--green); font-style: italic; font-weight: 500; }
.hero-sub { max-width: 520px; margin: 0 auto 34px; color: var(--muted); font-size: 15px; line-height: 1.6; }
.searchbar {
  display: flex; gap: 14px; max-width: 620px; margin: 0 auto;
  background: var(--card); border: 1px solid var(--line); border-radius: 8px;
  padding: 8px 8px 8px 18px; align-items: center; flex-wrap: wrap;
  box-shadow: 0 1px 2px rgba(26,31,27,0.04);
}
.searchbar > input { flex: 1; min-width: 200px; border: none; font-size: 15px; padding: 10px 0; background: transparent; }
.searchbar > input:focus { outline: none; }
.radius {
  display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--muted);
  border-left: 1px solid var(--line); padding: 4px 8px 4px 14px;
}
.radius label { white-space: nowrap; letter-spacing: 0.04em; }
.radius input { accent-color: var(--green); width: 96px; }

/* --------------------------- countries ---------------------------- */
.countries { padding: 36px 32px 4px; max-width: 1080px; margin: 0 auto; }
.section-label {
  font-size: 11px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--muted); margin-bottom: 14px;
}
.country-row { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; }
.country-tile {
  border: 1px solid var(--line); background: var(--card); border-radius: 6px;
  padding: 9px 16px; display: flex; flex-direction: row; align-items: center; gap: 8px;
  font-size: 13.5px; font-weight: 500; white-space: nowrap; color: var(--ink);
  transition: border-color .15s, background .15s;
}
.country-tile .flag { font-size: 16px; }
.country-tile:hover { border-color: var(--green); }
.country-tile.active { background: var(--green); color: #F5F2E9; border-color: var(--green); }

/* -------------------------- filter chips -------------------------- */
.cats { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; padding: 20px 32px 4px; max-width: 1080px; margin: 0 auto; }
.chip {
  border: none; background: transparent; border-bottom: 1.5px solid transparent;
  border-radius: 0; padding: 6px 4px; margin-right: 10px; font-size: 13.5px; color: var(--muted);
}
.chip:hover { color: var(--ink); }
.chip-on { color: var(--ink); border-bottom-color: var(--brass); font-weight: 600; }
.chip-fav { color: var(--oxblood); }
.chip-fav.chip-on { color: var(--oxblood); border-bottom-color: var(--oxblood); }
.result-note { margin-left: auto; font-size: 12.5px; color: var(--faint); font-variant-numeric: tabular-nums; }

/* ----------------------------- grid ------------------------------- */
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(236px, 1fr)); gap: 14px; padding: 20px 32px 28px; max-width: 1080px; margin: 0 auto; }
.grid-tight { padding: 14px 0 28px; }
.card {
  background: var(--card); border: 1px solid var(--line); border-radius: 10px;
  overflow: hidden; display: flex; flex-direction: column; transition: border-color .15s;
}
.card:hover { border-color: #C9C4B2; }
.card-img { height: 88px; display: grid; place-items: center; font-size: 34px; background: var(--tile); position: relative; }
.fav {
  position: absolute; top: 10px; right: 12px; background: none; border: none;
  font-size: 15px; color: #C6C1AF; line-height: 1; padding: 2px;
}
.fav:hover { color: var(--oxblood); }
.fav-on { color: var(--oxblood); }
.card-body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
.card-body h3 { font-size: 14.5px; font-weight: 600; line-height: 1.3; letter-spacing: -0.005em; }
.unit { font-size: 12px; color: var(--muted); line-height: 1.5; }
.store-line { font-size: 12px; color: var(--muted); margin-top: 2px; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.store-link {
  background: none; border: none; padding: 0; font-size: 12px; color: var(--green);
  font-weight: 500; text-decoration: underline; text-decoration-color: #B9C7BE;
  text-underline-offset: 3px;
}
.store-link:hover { text-decoration-color: var(--green); }
.store-link.danger { color: var(--oxblood); text-decoration-color: #D8B3AC; }
.miles {
  font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
  color: var(--muted); border: 1px solid var(--line); border-radius: 4px;
  padding: 2px 7px; white-space: nowrap; background: var(--paper);
}
.card-foot { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 12px; gap: 8px; }
.price { font-family: var(--display); font-weight: 500; font-size: 17px; color: var(--ink); font-variant-numeric: tabular-nums; }
.add {
  background: transparent; border: 1px solid var(--green); color: var(--green);
  font-weight: 500; font-size: 12.5px; border-radius: 6px; padding: 8px 14px;
  letter-spacing: 0.01em; transition: background .15s, color .15s;
}
.add:hover { background: var(--green); color: #F5F2E9; }
.add:disabled { opacity: 0.35; cursor: not-allowed; }
.add:disabled:hover { background: transparent; color: var(--green); }
.qty { display: flex; align-items: center; gap: 10px; border: 1px solid var(--green); color: var(--green); border-radius: 6px; padding: 3px 5px; }
.qty button { background: none; color: var(--green); border: none; width: 24px; height: 24px; font-size: 15px; line-height: 1; }
.qty button:hover { color: var(--green-deep); }
.qty span { font-weight: 600; font-size: 13.5px; min-width: 16px; text-align: center; font-variant-numeric: tabular-nums; }

.empty { grid-column: 1 / -1; text-align: center; padding: 48px 16px; color: var(--muted); display: flex; flex-direction: column; gap: 8px; align-items: center; }
.empty-hint { font-size: 13px; color: var(--faint); margin-bottom: 8px; }

/* --------------------------- request ------------------------------ */
.request { max-width: 1080px; margin: 0 auto; padding: 8px 32px 64px; }
.req-card {
  background: var(--green-deep); color: #EDEAD9; border-radius: 12px; padding: 34px 38px;
  display: flex; flex-direction: column; gap: 16px;
}
.req-card h2 { font-family: var(--display); font-weight: 400; font-size: 26px; letter-spacing: -0.01em; }
.req-card p { font-size: 14px; color: #B9C2AF; line-height: 1.6; max-width: 520px; }
.req-form { display: flex; gap: 10px; flex-wrap: wrap; }
.req-form input {
  flex: 1; min-width: 220px; border: 1px solid #33513F; background: #1A3428;
  color: #EDEAD9; border-radius: 6px; padding: 12px 14px; font-size: 14px;
}
.req-form input::placeholder { color: #7E9184; }
.req-form .add { border-color: var(--brass); color: #E4C87E; }
.req-form .add:hover { background: var(--brass); color: var(--green-deep); }
.req-ok { color: #E4C87E; font-weight: 500; font-size: 13.5px; }
.req-list { display: flex; gap: 8px; flex-wrap: wrap; }
.req-pill { border: 1px solid #33513F; border-radius: 999px; padding: 6px 14px; font-size: 12.5px; color: #CFD6C4; }
.req-pill em { color: #7E9184; font-style: normal; font-size: 12px; }

/* --------------------------- store page --------------------------- */
.storepage { max-width: 1080px; margin: 0 auto; padding: 28px 32px 56px; }
.store-hero {
  border-top: 2px solid var(--ink); background: transparent;
  padding: 26px 0 22px; display: flex; justify-content: space-between; gap: 24px;
  flex-wrap: wrap; margin: 14px 0 4px;
}
.store-hero h2 { font-family: var(--display); font-weight: 400; font-size: 34px; letter-spacing: -0.015em; margin-bottom: 8px; }
.store-meta { font-size: 13px; color: var(--muted); margin-bottom: 5px; letter-spacing: 0.01em; }
.store-blurb { font-size: 15.5px; margin: 10px 0; max-width: 560px; line-height: 1.6; }
.store-delivery {
  border: 1px solid var(--line); background: var(--card); border-radius: 10px;
  padding: 18px 20px; height: fit-content; font-size: 14px; min-width: 210px;
}

/* ---------------------------- reviews ----------------------------- */
.reviews { display: flex; flex-direction: column; gap: 10px; max-width: 660px; }
.review-form { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px; }
.rf-title { font-weight: 600; font-size: 13.5px; }
.rf-signin { font-size: 14px; color: var(--muted); }
.rf-signin .store-link { font-size: 14px; }
.review-form textarea { border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; font-size: 14px; resize: vertical; background: var(--paper); }
.review-form .add { align-self: flex-start; }
.review { border-bottom: 1px solid var(--line); padding: 16px 4px; }
.review-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; gap: 10px; }
.review-head strong { font-size: 13.5px; font-weight: 600; }
.review p { font-size: 14px; color: #454C44; line-height: 1.6; }
.stars { display: inline-flex; gap: 1px; }
.star { background: none; border: none; padding: 0; font-size: 13px; color: #D6D1BF; cursor: default; }
.star.on { color: var(--brass); }
.star.pickable { cursor: pointer; font-size: 20px; }

/* ------------------------------ auth ------------------------------ */
.signin-card { max-width: 420px; }
.auth-toggle { display: flex; gap: 24px; border-bottom: 1px solid var(--line); margin-bottom: 18px; }
.auth-toggle button {
  border: none; background: none; padding: 10px 2px; font-weight: 500; font-size: 14px;
  color: var(--muted); border-bottom: 2px solid transparent; margin-bottom: -1px;
}
.auth-toggle .at-on { color: var(--ink); border-bottom-color: var(--brass); font-weight: 600; }
.gate-note, .gate-hint {
  border-left: 2px solid var(--brass); background: transparent; color: #6E5A2C;
  padding: 4px 0 4px 14px; font-size: 13.5px; line-height: 1.55; margin-bottom: 14px;
}
.flabel { font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
.role-row { display: flex; gap: 8px; }
.role-opt { flex: 1; border: 1px solid var(--line); background: var(--card); border-radius: 6px; padding: 12px; font-size: 13.5px; font-weight: 500; color: var(--muted); }
.role-on { border-color: var(--green); color: var(--green); font-weight: 600; background: #F0F3EE; }
.auth-err { color: var(--oxblood); font-size: 13px; font-weight: 500; }
.auth-switch { align-self: flex-start; font-size: 13px !important; }

/* ----------------------------- account ---------------------------- */
.acct-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; border-bottom: 1px solid var(--line); padding-bottom: 16px; }
.acct-hello { font-family: var(--display); font-size: 24px; font-weight: 500; }
.acct-head .ghost { border: 1px solid var(--line); border-radius: 6px; padding: 8px 14px; font-size: 13px; }
.addr-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; margin-bottom: 14px; }
.addr-card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 15px 17px; }
.addr-default { border-color: var(--green); }
.addr-label { font-weight: 600; font-size: 13.5px; margin-bottom: 4px; display: flex; gap: 8px; align-items: center; }
.addr-actions { display: flex; gap: 16px; margin-top: 10px; }
.addr-actions .store-link { font-size: 12.5px; }
.addr-form { max-width: 640px; margin-bottom: 8px; }

/* --------------------------- owner zone --------------------------- */
.owner-zone { border-top: 2px solid var(--ink); margin-top: 26px; padding-top: 4px; }
.ok-note { border-left: 2px solid var(--green); color: var(--green); padding: 4px 0 4px 14px; font-size: 13.5px; font-weight: 500; margin-top: 16px; }
.store-form { max-width: 680px; }
.store-form textarea { border: 1px solid var(--line); border-radius: 6px; padding: 12px 14px; font-size: 14px; resize: vertical; width: 100%; background: var(--card); }
.tile-row { display: flex; flex-wrap: wrap; gap: 8px; }
.ctile { border: 1px solid var(--line); background: var(--card); border-radius: 6px; padding: 8px 14px; font-size: 13px; font-weight: 500; color: var(--muted); }
.ctile-on { background: var(--green); color: #F5F2E9; border-color: var(--green); }
.owner-store-card {
  background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 20px 22px;
  display: flex; justify-content: space-between; gap: 18px; flex-wrap: wrap;
}
.oc-name { font-family: var(--display); font-weight: 500; font-size: 21px; display: flex; align-items: center; gap: 10px; margin-bottom: 5px; }
.oc-blurb { font-size: 14px; margin: 8px 0; max-width: 480px; line-height: 1.55; }
.oc-actions { display: flex; flex-direction: column; gap: 8px; }
.oc-actions .ghost { border: 1px solid var(--line); border-radius: 6px; padding: 9px 16px; font-size: 13px; text-align: center; }
.oc-actions .ghost:hover { border-color: var(--green); }
.live-note { font-size: 13px; color: var(--green); font-weight: 500; margin-bottom: 12px; }
.prod-form { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.prod-form input, .prod-form select { border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; font-size: 13.5px; background: var(--card); }
.pf-name { flex: 2; min-width: 180px; }
.pf-emoji { width: 60px; }
.pf-price { width: 100px; }
.pf-unit { width: 130px; }
.prod-form .ghost { border: 1px solid var(--line); border-radius: 6px; padding: 9px 14px; font-size: 13px; }
.prod-list { margin-top: 16px; display: flex; flex-direction: column; }
.prod-row {
  background: transparent; border: none; border-bottom: 1px solid var(--line);
  padding: 13px 2px; display: flex; align-items: center; gap: 14px; font-size: 14px; flex-wrap: wrap;
}
.prod-row:first-child { border-top: 1px solid var(--line); }
.prod-editing { background: #FBF7EC; }
.prod-emoji { font-size: 20px; }
.prod-info { flex: 1; min-width: 160px; }
.prod-name { font-weight: 600; font-size: 14px; }
.pub-pill {
  font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
  border: 1px solid var(--line); border-radius: 4px; padding: 3px 9px; color: var(--faint); white-space: nowrap;
}
.pub-live { border-color: #BBCDB9; color: var(--green); }
.prod-actions { display: flex; gap: 14px; align-items: center; }
.prod-actions .store-link { font-size: 12.5px; }
.pbtn { padding: 6px 12px !important; font-size: 12px !important; border-radius: 5px !important; }
.prod-actions .ghost.pbtn { border: 1px solid var(--line); }

/* ------------------- checkout pickers & slots --------------------- */
.addr-pick { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.addr-opt {
  background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 11px 15px;
  display: flex; flex-direction: column; gap: 2px; text-align: left; font-size: 13px; min-width: 150px;
}
.addr-opt strong { font-size: 13px; font-weight: 600; }
.addr-opt-on { border-color: var(--green); box-shadow: inset 0 0 0 1px var(--green); }
.slots { display: flex; flex-direction: column; gap: 12px; }
.slot-day-label { font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin-bottom: 7px; }
.slot-row { display: flex; gap: 8px; flex-wrap: wrap; }
.slot-btn { background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 8px 16px; font-size: 13px; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
.slot-on { background: var(--green); color: #F5F2E9; border-color: var(--green); font-weight: 600; }
.gateways { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
.gw { background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 9px 18px; font-size: 13px; font-weight: 500; color: var(--muted); }
.gw-on { border-color: var(--green); color: var(--green); font-weight: 600; box-shadow: inset 0 0 0 1px var(--green); }
.form textarea { border: 1px solid var(--line); border-radius: 6px; padding: 12px 14px; font-size: 14px; background: var(--card); width: 100%; resize: vertical; font-family: var(--body); }

/* --------------------------- AI ASSISTANT ---------------------------- */
.ai-strip {
  margin-top: 24px; max-width: 780px; margin-left: auto; margin-right: auto;
  display: grid; gap: 12px;
}
.ai-or { font-size: 11.5px; letter-spacing: 0.14em; color: var(--faint); text-transform: uppercase; }
.ai-cta {
  display: flex; align-items: center; gap: 14px; text-align: left;
  background: linear-gradient(180deg, #FBF7EA, #F4EDDA);
  border: 1px solid #D9C89A; border-radius: 12px; padding: 14px 18px; cursor: pointer;
  transition: border-color .15s, transform .05s;
}
.ai-cta:hover { border-color: var(--brass); }
.ai-cta:active { transform: translateY(1px); }
.ai-spark { font-size: 18px; }
.ai-cta-t { display: flex; flex-direction: column; gap: 2px; }
.ai-cta-t strong { font-size: 15px; color: var(--ink); }
.ai-cta-t .unit { font-size: 12.5px; color: var(--muted); }
.ai-examples { display: flex; flex-wrap: wrap; gap: 6px; }
.ai-examples-block { margin-top: 10px; }
.ai-ex {
  border: 1px solid var(--line); background: var(--card); border-radius: 999px;
  padding: 6px 12px; font-size: 12.5px; color: var(--muted); cursor: pointer;
}
.ai-ex:hover { border-color: var(--brass); color: var(--brass); }
.ai-companion { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 14px; }
.ai-chip {
  display: inline-flex; align-items: center; gap: 10px; background: var(--card);
  border: 1px solid var(--line); border-radius: 999px; padding: 8px 16px;
  font-size: 13px; cursor: pointer;
}
.ai-chip:hover { border-color: var(--green); }
.ai-chip-lbl { font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--brass); }
.ai-chip-t { color: var(--ink); }

.ai-nav-btn {
  background: linear-gradient(180deg, #FBF7EA, #F4EDDA); border: 1px solid #D9C89A;
  border-radius: 999px; padding: 7px 14px; font-size: 12.5px; font-weight: 600; color: var(--ink);
  display: inline-flex; align-items: center; gap: 6px; cursor: pointer;
}
.ai-nav-btn:hover { border-color: var(--brass); }

/* overlay */
.ai-scrim {
  position: fixed; inset: 0; background: rgba(17, 22, 18, 0.55);
  display: flex; align-items: flex-start; justify-content: center;
  padding: 40px 20px; z-index: 200; overflow-y: auto;
}
.ai-panel {
  background: var(--card); border: 1px solid var(--line); border-radius: 14px;
  max-width: 640px; width: 100%; padding: 26px 28px 24px;
  display: flex; flex-direction: column; gap: 14px;
}
.ai-head { display: flex; align-items: center; justify-content: space-between; }
.ai-title { font-family: var(--display); font-weight: 500; font-size: 20px; letter-spacing: -0.01em; }
.ai-x { background: none; border: none; font-size: 24px; color: var(--faint); cursor: pointer; line-height: 1; }
.ai-x:hover { color: var(--ink); }
.ai-lead { font-size: 14px; color: var(--muted); line-height: 1.55; }
.ai-lead strong { color: var(--ink); }
.ai-eyebrow { font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-top: 4px; }
.ai-input {
  border: 1px solid var(--line); border-radius: 8px; padding: 14px 16px; font-size: 15px;
  background: var(--paper); font-family: var(--body); resize: vertical; width: 100%;
}
.ai-input:focus { outline: 2px solid var(--brass); outline-offset: 1px; }
.ai-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 4px; }
.ai-btn {
  border-radius: 6px; padding: 12px 22px; font-size: 14px; font-weight: 500; cursor: pointer;
}
.ai-btn.primary { background: var(--green); color: #F5F2E9; border: none; }
.ai-btn.primary:hover { background: var(--green-deep); }
.ai-btn.primary:disabled { opacity: 0.35; cursor: not-allowed; }
.ai-btn.ghost { background: transparent; border: 1px solid var(--line); color: var(--muted); }
.ai-btn.ghost:hover { border-color: var(--green); color: var(--green); }

.ai-choices, .ai-goals, .ai-have { display: flex; flex-wrap: wrap; gap: 8px; }
.ai-choice, .ai-goal {
  border: 1px solid var(--line); background: var(--card); border-radius: 8px;
  padding: 10px 16px; font-size: 13.5px; cursor: pointer; font-weight: 500;
}
.ai-choice:hover { border-color: var(--green); color: var(--green); }
.ai-goal-on { background: var(--green); color: #F5F2E9; border-color: var(--green); }
.ai-have-item {
  display: inline-flex; align-items: center; gap: 8px;
  border: 1px solid var(--line); background: var(--card); border-radius: 999px;
  padding: 6px 14px; font-size: 13px; cursor: pointer;
}
.ai-have-item input { accent-color: var(--green); }
.ai-have-on { background: #EEF2EC; border-color: #CBD8CC; text-decoration: line-through; color: var(--muted); }

.ai-alert {
  border-left: 2px solid var(--oxblood); padding: 6px 0 6px 14px; font-size: 13.5px;
  color: var(--ink); line-height: 1.5;
}
.ai-alert strong { color: var(--oxblood); }

.ai-basket { display: flex; flex-direction: column; gap: 12px; margin-top: 6px; }
.ai-store { border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; background: var(--paper); }
.ai-store-h { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
.ai-store-name { font-weight: 600; font-size: 14px; }
.ai-line { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); }
.ai-line:first-of-type { border-top: none; }
.ai-line-e { font-size: 20px; }
.ai-line-info { flex: 1; min-width: 0; }
.ai-line-name { font-weight: 500; font-size: 14px; }
.ai-line-p { font-weight: 600; font-variant-numeric: tabular-nums; }
.ai-alts { margin-top: 4px; display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.ai-sub { background: none; border: 1px dashed var(--line); border-radius: 6px; padding: 3px 8px; font-size: 12px; color: var(--muted); cursor: pointer; }
.ai-sub:hover { border-color: var(--green); color: var(--green); }

.ai-summary { border-top: 1px solid var(--line); padding-top: 12px; margin-top: 6px; display: flex; flex-direction: column; gap: 6px; }
.ai-summary .sum-line, .ai-summary .sum-total { display: flex; justify-content: space-between; }
.ai-summary .sum-total { font-family: var(--display); font-size: 18px; font-weight: 500; padding-top: 8px; border-top: 1px solid var(--line); margin-top: 4px; }

@media (max-width: 640px) {
  .ai-panel { padding: 20px 18px; }
}

/* marketplace additions */
.country-head { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 14px; }
.country-head .section-label { margin-bottom: 0; }
.opt-hint { font-weight: 400; text-transform: none; letter-spacing: 0.02em; color: var(--faint); }
.country-search { border: 1px solid var(--line); border-radius: 6px; padding: 8px 12px; font-size: 13px; background: var(--card); width: 210px; }
.match-note { max-width: 1080px; margin: 0 auto; padding: 16px 32px 0; display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.match-note .section-label { margin-bottom: 0; margin-right: 4px; }
.match-pill { border: 1px solid var(--line); background: var(--card); border-radius: 999px; padding: 5px 13px; font-size: 12.5px; color: var(--muted); cursor: pointer; }
.match-pill:hover { border-color: var(--green); color: var(--green); }
.match-sep { color: var(--faint); }

.clickable { cursor: pointer; }
.cats-label { width: 100%; margin-bottom: 2px; }
.prod-hero { display: flex; gap: 22px; align-items: center; border-top: 2px solid var(--ink); padding: 26px 0 8px; margin-top: 14px; flex-wrap: wrap; }
.prod-hero-img { width: 96px; height: 96px; background: var(--tile); border: 1px solid var(--line); border-radius: 12px; display: grid; place-items: center; font-size: 44px; flex-shrink: 0; }
.prod-hero-name { font-family: var(--display); font-weight: 400; font-size: 30px; letter-spacing: -0.015em; margin-bottom: 6px; }
.offer-list { display: flex; flex-direction: column; max-width: 720px; }
.offer-row { display: flex; align-items: center; gap: 16px; border-bottom: 1px solid var(--line); padding: 14px 2px; flex-wrap: wrap; }
.offer-row:first-child { border-top: 1px solid var(--line); }
.offer-info { flex: 1; min-width: 200px; }
.offer-info .store-link { font-size: 13.5px; }
.sub-order { border-top: 1px solid var(--line); padding: 14px 0 8px; margin-top: 8px; }
.sub-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; }
.sub-head .store-link { font-size: 13.5px; }
.sub-pill { margin-left: auto; }
.sub-bar { height: 3px; background: var(--line); border-radius: 2px; margin-bottom: 10px; overflow: hidden; }
.sub-bar-fill { display: block; height: 100%; background: var(--green); transition: width .6s ease; }
.rate-row { display: flex; align-items: center; gap: 10px; padding: 6px 0 2px; }
.rate-done { font-size: 12.5px; color: var(--green); font-weight: 500; padding: 6px 0 2px; }
.addr-opt-dis { opacity: 0.45; cursor: not-allowed; }

/* ----------------------------- drawer ----------------------------- */
.scrim { position: fixed; inset: 0; background: rgba(18,43,32,0.35); z-index: 40; }
.drawer {
  position: fixed; top: 0; right: 0; bottom: 0; width: min(440px, 100%); background: var(--paper);
  z-index: 50; padding: 24px; overflow-y: auto; box-shadow: -8px 0 32px rgba(18,43,32,0.18);
  display: flex; flex-direction: column; border-left: 1px solid var(--line);
}
.drawer-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.drawer-head h2 { font-family: var(--display); font-weight: 500; font-size: 24px; }
.close { background: none; border: none; font-size: 18px; color: var(--muted); width: 32px; height: 32px; }
.close:hover { color: var(--ink); }
.empty-basket { color: var(--muted); padding: 24px 0; font-size: 14px; line-height: 1.6; }
.d-store { border-top: 1px solid var(--line); padding: 16px 0; }
.d-store-name { font-weight: 600; font-size: 13.5px; margin-bottom: 12px; display: flex; align-items: center; gap: 10px; }
.d-store-name .store-link { font-size: 13.5px; }
.d-line { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
.d-emoji { font-size: 20px; }
.d-info { flex: 1; font-size: 14px; }
.d-info p:first-child { font-weight: 500; }
.line-del { background: none; border: none; font-size: 17px; color: var(--faint); width: 26px; height: 26px; flex-shrink: 0; line-height: 1; }
.line-del:hover { color: var(--oxblood); }
.drawer-foot { margin-top: auto; border-top: 2px solid var(--ink); padding-top: 14px; }
.sum-line { display: flex; justify-content: space-between; font-size: 13.5px; padding: 3px 0; gap: 12px; font-variant-numeric: tabular-nums; }
.sum-line.fee { color: var(--muted); font-size: 12.5px; }
.sum-total {
  display: flex; justify-content: space-between; font-family: var(--display);
  font-weight: 500; font-size: 20px; padding: 10px 0 14px; font-variant-numeric: tabular-nums;
}
.pay {
  width: 100%; background: var(--green); color: #F5F2E9; border: none;
  border-radius: 6px; padding: 14px; font-weight: 500; font-size: 14px; letter-spacing: 0.02em;
}
.pay:hover { background: var(--green-deep); }
.pay:disabled { opacity: 0.35; cursor: not-allowed; }

/* ------------------------ checkout / orders ----------------------- */
.checkout { max-width: 960px; margin: 0 auto; padding: 32px 32px 72px; }
.back { background: none; border: none; color: var(--muted); font-weight: 500; font-size: 13.5px; margin-bottom: 10px; padding: 0; }
.back:hover { color: var(--green); }
.checkout h2, .storepage > h2 { font-family: var(--display); font-weight: 400; font-size: 36px; letter-spacing: -0.015em; margin-bottom: 24px; }
.co-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 40px; }
.co-h {
  font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted);
  font-weight: 600; margin: 26px 0 12px; padding-bottom: 8px; border-bottom: 1px solid var(--line);
}
.form { display: flex; flex-direction: column; gap: 10px; }
.form input { border: 1px solid var(--line); border-radius: 6px; padding: 12px 14px; font-size: 14px; background: var(--card); width: 100%; }
.form-row { display: flex; gap: 10px; }
.demo-note {
  border-left: 2px solid var(--line); color: var(--muted); padding: 4px 0 4px 14px;
  font-size: 12.5px; line-height: 1.55; margin-bottom: 12px;
}
.summary { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 8px 22px 22px; height: fit-content; }
.sum-store { border-bottom: 1px solid var(--line); padding: 12px 0; }
.sum-store-name { font-weight: 600; font-size: 13.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
.eta { font-size: 12px; color: var(--faint); text-align: center; margin-top: 12px; }

/* --------------------------- order cards -------------------------- */
.order-card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 22px 26px; margin-bottom: 16px; }
.order-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
.order-head-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.order-no { font-family: var(--display); font-weight: 500; font-size: 20px; }
.reorder-btn {
  background: transparent; border: 1px solid var(--green); color: var(--green);
  font-weight: 500; font-size: 12.5px; border-radius: 6px; padding: 7px 14px;
}
.reorder-btn:hover { background: var(--green); color: #F5F2E9; }
.status-pill {
  border: 1px solid var(--brass); color: var(--brass); background: transparent;
  border-radius: 4px; padding: 5px 12px; font-weight: 600; font-size: 10.5px;
  letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap;
}
.status-pill.done { border-color: var(--green); color: var(--green); }
.tracker { display: flex; align-items: center; margin: 22px 0 8px; }
.step { display: flex; align-items: center; flex: 1; position: relative; }
.step:last-child { flex: 0; }
.step-dot {
  width: 18px; height: 18px; border-radius: 999px; border: 1.5px solid var(--line);
  background: var(--card); display: grid; place-items: center; font-size: 9px; color: #fff;
  flex-shrink: 0; z-index: 1;
}
.step.on .step-dot { background: var(--green); border-color: var(--green); }
.step-label {
  position: absolute; top: 24px; left: 0; font-size: 10px; letter-spacing: 0.05em;
  color: var(--faint); white-space: nowrap; transform: translateX(calc(-50% + 9px));
}
.step.on .step-label { color: var(--green); font-weight: 600; }
.step-bar { flex: 1; height: 1.5px; background: var(--line); margin: 0 5px; }
.step-bar.on { background: var(--green); }
.order-lines { margin-top: 32px; border-top: 1px solid var(--line); padding-top: 12px; }
.order-lines .sum-line em { color: var(--faint); font-size: 12px; font-style: normal; }
.line-right { display: inline-flex; align-items: center; gap: 10px; }
.line-add { background: none; color: var(--green); border: 1px solid var(--line); border-radius: 4px; width: 22px; height: 22px; font-size: 13px; font-weight: 600; line-height: 1; }
.line-add:hover { border-color: var(--green); }

/* -------------------------- confirmation -------------------------- */
.confirm { display: grid; place-items: center; padding: 72px 32px; }
.confirm-card {
  background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 48px 44px;
  text-align: center; max-width: 460px; display: flex; flex-direction: column; gap: 16px; align-items: center;
}
.confirm-mark {
  width: 56px; height: 56px; border: 1.5px solid var(--green); border-radius: 999px;
  display: grid; place-items: center; font-size: 24px; color: var(--green);
  font-family: var(--display);
}
.confirm-card h2 { font-family: var(--display); font-weight: 400; font-size: 27px; letter-spacing: -0.01em; }
.confirm-card p { color: var(--muted); font-size: 14px; line-height: 1.65; }
.confirm-actions { display: flex; gap: 10px; width: 100%; }
.confirm-actions .pay { flex: 1.4; }
.confirm-actions .ghost { flex: 1; border: 1px solid var(--line); border-radius: 6px; }

.footer { border-top: 1px solid var(--line); margin-top: 32px; }
.footer-inner {
  max-width: 1080px; margin: 0 auto; padding: 52px 32px 40px;
  display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 32px;
}
.f-logo { font-family: var(--display); font-weight: 500; font-size: 20px; margin-bottom: 10px; }
.f-tag { font-family: var(--display); font-style: italic; font-size: 15px; color: var(--green); margin-bottom: 12px; }
.f-note { font-size: 12.5px; color: var(--muted); line-height: 1.6; max-width: 260px; }
.f-head {
  font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase;
  color: var(--faint); margin-bottom: 14px;
}
.f-col { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.f-link { background: none; border: none; padding: 0; font-size: 13.5px; color: var(--muted); text-align: left; }
button.f-link:hover { color: var(--green); }
.f-static { cursor: default; }
.footer-base {
  border-top: 1px solid var(--line); max-width: 1080px; margin: 0 auto; padding: 18px 32px 22px;
  display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
  font-size: 11.5px; letter-spacing: 0.05em; color: var(--faint);
}
.f-legal { display: flex; gap: 20px; }
.f-legal .f-link { font-size: 11.5px; color: var(--faint); }
@media (max-width: 760px) {
  .footer-inner { grid-template-columns: 1fr 1fr; padding: 40px 20px 32px; }
  .footer-base { padding: 16px 20px; }
}

@media (max-width: 760px) {
  .nav { padding: 12px 18px; }
  .hero { padding: 52px 20px 40px; }
  .countries, .cats, .grid, .request, .storepage, .checkout { padding-left: 20px; padding-right: 20px; }
  .co-grid { grid-template-columns: 1fr; }
  .result-note { width: 100%; margin-left: 0; }
  .step-label { font-size: 9px; }
  .prod-actions { width: 100%; justify-content: flex-end; }
}
@media (prefers-reduced-motion: reduce) {
  .hs-root * { transition: none !important; }
}
`;
