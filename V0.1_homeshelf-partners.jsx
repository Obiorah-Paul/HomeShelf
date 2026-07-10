import { useState, useRef, useEffect } from "react";

/* ------------------------------------------------------------------ */
/* This is a new update from the previous version of the HomeShelf Partners application. 
It includes repeatable form inputs for address lines, phone numbers, and opening hours, 
allowing store owners to provide multiple entries for these fields. 
Additionally, it supports custom countries beyond the preset list, 
enabling store owners to specify countries that may not be included in the default options. 
The application also allows for certificate uploads for account verification, 
ensuring that store owners can provide necessary documentation for their business as well as an AI assistant. */
/*  HomeShelf Partners — the store owner application                   */
/*  v2: repeatable form inputs (address lines, phone numbers, opening  */
/*  hours), custom countries beyond the preset list, and certificate   */
/*  uploads for account verification.                                  */
/* ------------------------------------------------------------------ */

const PRESET_COUNTRIES = [
  { id: "ng", name: "Nigeria", flag: "🇳🇬" }, { id: "gh", name: "Ghana", flag: "🇬🇭" },
  { id: "in", name: "India", flag: "🇮🇳" }, { id: "pk", name: "Pakistan", flag: "🇵🇰" },
  { id: "pl", name: "Poland", flag: "🇵🇱" }, { id: "ph", name: "Philippines", flag: "🇵🇭" },
  { id: "jm", name: "Jamaica", flag: "🇯🇲" }, { id: "ro", name: "Romania", flag: "🇷🇴" },
  { id: "tr", name: "Turkey", flag: "🇹🇷" }, { id: "vn", name: "Vietnam", flag: "🇻🇳" },
  { id: "br", name: "Brazil", flag: "🇧🇷" }, { id: "et", name: "Ethiopia", flag: "🇪🇹" },
];

const PROD_CATS = ["Ready dishes", "Ingredients", "Snacks", "Drinks", "Household", "Fresh produce", "Frozen", "Bakery"];
const EMOJIS = ["🛒", "🍚", "🥫", "🌶️", "🫓", "🥟", "🍜", "🧀", "🍞", "🍌", "🥩", "🍬", "🧃", "🫙", "🥤", "🍨", "🥒", "🌾"];

const DOC_TYPES = [
  { key: "hygieneCert", label: "Food hygiene certificate", required: true },
  { key: "photoId", label: "Photo ID of owner", required: true },
  { key: "regDoc", label: "Business registration document", required: false },
  { key: "insurance", label: "Public liability insurance", required: false },
];

const gbp = (n) => `£${Number(n || 0).toFixed(2)}`;
const fmtSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/* Demo distance from a postcode string (production: real geocoding) */
const milesFromPostcode = (pc) => {
  let h = 0;
  for (const ch of pc.toUpperCase()) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return Math.round((0.5 + (h % 95) / 10) * 10) / 10;
};


/* Marketing slides for HomeShelf Partners. Two audiences:               */
/*   audience: "landing" — recruit new sellers                           */
/*   audience: "dashboard" — announcements & seasonal opportunities      */
const PARTNER_SLIDES = [
  { id: "p-earn", audience: "landing", theme: "brass",
    eyebrow: "88% TO YOU", title: "Keep more of every sale.",
    body: "No listing fees, weekly Stripe payouts, and full control of your delivery radius.",
  },
  { id: "p-reach", audience: "landing", theme: "green",
    eyebrow: "REACH", title: "Your community, delivered.",
    body: "Independent stores that opened on HomeShelf report an average 43% lift in weekly online orders.",
  },
  { id: "p-diwali", audience: "dashboard", theme: "oxblood",
    eyebrow: "SEASONAL", title: "Diwali is 3 weeks away.",
    body: "Shoppers are searching for sweets, ghee and gift boxes. List your seasonal stock now to be featured.",
  },
  { id: "p-china", audience: "dashboard", theme: "green",
    eyebrow: "NEW ON HOMESHELF", title: "China spotlight this month.",
    body: "Chinese kitchens are trending on the shopper app. Great time to promote sauces and frozen goods.",
  },
];

const EMPTY_STORE_FORM = {
  name: "", area: "", postcode: "",
  addressLines: [""],            // repeatable
  phones: [""],                  // repeatable
  hoursLines: ["Mon–Sat 9am–8pm"], // repeatable
  fee: "2.99", freeOver: "30", blurb: "",
  countries: [],                 // ids from presets + custom
  regNo: "", hygiene: "", confirmed: false,
  docs: {},                      // key -> {name, size}
};
const EMPTY_PROD = { name: "", emoji: "🛒", price: "", unit: "", cat: "Ingredients", country: "" };

/* Demand signals from the shopper app's AI assistant. When customers   */
/* build a recipe basket and an ingredient can't be found in stock,     */
/* the ask becomes a signal to sellers about what to stock next.        */
/* Pre-approved demo partner. Sign in as wei@goldendragon.uk / demo1234  */
/* to land directly on this store's dashboard.                            */
const DEMO_OWNER = { name: "Wei Chen", email: "wei@goldendragon.uk", password: "demo1234" };
const DEMO_STORE = {
  name: "Golden Dragon Supermarket",
  area: "Colindale",
  addressLines: ["Bang Bang Oriental", "Edgware Road"],
  postcode: "NW9 0AS",
  phones: ["020 8951 4433", "020 8951 4434"],
  hoursLines: ["Mon–Sat 10am–9pm", "Sun 11am–7pm"],
  miles: 3.1,
  fee: 2.99,
  freeOver: 30,
  blurb: "Three aisles of sauces, fresh greens, and the best frozen dumplings north of the river.",
  countries: ["cn"],
  regNo: "13277540",
  hygiene: "5",
  docs: {
    hygieneCert: { name: "food-hygiene-cert-2026.pdf", size: 1_820_000 },
    photoId: { name: "wei-chen-passport.jpg", size: 340_000 },
    insurance: { name: "public-liability-2026.pdf", size: 890_000 },
  },
  status: "Approved · Live",
};
const DEMO_ITEMS = [
  { id: 111, name: "Pork & Chive Dumplings (frozen)", emoji: "🥟", country: "cn", cat: "Frozen", price: 5.80, unit: "600g bag", published: true },
  { id: 112, name: "Light Soy Sauce", emoji: "🫙", country: "cn", cat: "Ingredients", price: 2.90, unit: "500ml", published: true },
  { id: 113, name: "Jasmine Rice", emoji: "🍚", country: "cn", cat: "Ingredients", price: 10.50, unit: "5kg", published: true },
  { id: 114, name: "Chilli Crisp Oil", emoji: "🌶️", country: "cn", cat: "Ingredients", price: 3.75, unit: "280g jar", published: false },
  { id: 115, name: "Milk Candies", emoji: "🍬", country: "cn", cat: "Snacks", price: 1.95, unit: "180g", published: true },
  { id: 116, name: "Chrysanthemum Tea (12pk)", emoji: "🧃", country: "cn", cat: "Drinks", price: 4.50, unit: "12 × 250ml", published: true },
];

const DEMAND_SEED = [
  { ing: "Ugali flour",        customers: 127, this_week: true },
  { ing: "Fresh curry leaves", customers: 84,  this_week: true },
  { ing: "Injera bread",       customers: 62,  this_week: true },
  { ing: "Fresh scotch bonnets (bulk)", customers: 41, this_week: false },
];

export default function HomeShelfPartners() {
  /* auth — demo only, held in this session's memory */
  const [registered, setRegistered] = useState([DEMO_OWNER]);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("signup");
  const [signName, setSignName] = useState("");
  const [signEmail, setSignEmail] = useState("");
  const [signPw, setSignPw] = useState("");
  const [authError, setAuthError] = useState("");

  /* one store per owner account (keyed by email) */
  const [storesByOwner, setStoresByOwner] = useState({ [DEMO_OWNER.email]: DEMO_STORE });
  const [itemsByOwner, setItemsByOwner] = useState({ [DEMO_OWNER.email]: DEMO_ITEMS });
  const [customCountries, setCustomCountries] = useState([]); // {id, name, flag}
  const [newCountry, setNewCountry] = useState("");

  const [storeForm, setStoreForm] = useState(EMPTY_STORE_FORM);
  const [editingStore, setEditingStore] = useState(false);
  const [justCreated, setJustCreated] = useState(false);

  const [prodForm, setProdForm] = useState(EMPTY_PROD);
  const [editingProdId, setEditingProdId] = useState(null);

  /* marketing slider */
  const landingSlides = PARTNER_SLIDES.filter((s) => s.audience === "landing");
  const dashSlides = PARTNER_SLIDES.filter((s) => s.audience === "dashboard");
  const [landIdx, setLandIdx] = useState(0);
  const [dashIdx, setDashIdx] = useState(0);
  useEffect(() => {
    if (landingSlides.length < 2) return;
    const t = setTimeout(() => setLandIdx((i) => (i + 1) % landingSlides.length), 6500);
    return () => clearTimeout(t);
  }, [landIdx, landingSlides.length]);
  useEffect(() => {
    if (dashSlides.length < 2) return;
    const t = setTimeout(() => setDashIdx((i) => (i + 1) % dashSlides.length), 7500);
    return () => clearTimeout(t);
  }, [dashIdx, dashSlides.length]);

  const fileInputs = useRef({});

  const allCountries = [...PRESET_COUNTRIES, ...customCountries];
  const countryById = (id) => allCountries.find((c) => c.id === id);

  const store = user ? storesByOwner[user.email] || null : null;
  const items = user ? itemsByOwner[user.email] || [] : [];
  const liveCount = items.filter((i) => i.published).length;

  /* ------------------------------ auth ------------------------------ */
  const doSignUp = () => {
    const email = signEmail.trim().toLowerCase();
    if (registered.some((r) => r.email === email)) { setAuthError("An account with that email already exists — sign in instead."); return; }
    if (signPw.length < 4) { setAuthError("Password must be at least 4 characters."); return; }
    const u = { name: signName.trim(), email, password: signPw };
    setRegistered((r) => [...r, u]);
    setUser(u);
    setSignName(""); setSignEmail(""); setSignPw(""); setAuthError("");
    setStoreForm(EMPTY_STORE_FORM);
  };

  const doSignIn = () => {
    const email = signEmail.trim().toLowerCase();
    const u = registered.find((r) => r.email === email && r.password === signPw);
    if (!u) { setAuthError("No account matches that email and password."); return; }
    setUser(u);
    setSignName(""); setSignEmail(""); setSignPw(""); setAuthError("");
  };

  const signOut = () => {
    setUser(null); setEditingStore(false); setEditingProdId(null);
    setProdForm(EMPTY_PROD); setStoreForm(EMPTY_STORE_FORM); setAuthError("");
  };

  /* -------------------- repeatable-input helpers -------------------- */
  const setListField = (field, idx, value) =>
    setStoreForm((f) => ({ ...f, [field]: f[field].map((v, i) => (i === idx ? value : v)) }));
  const addListField = (field) =>
    setStoreForm((f) => ({ ...f, [field]: [...f[field], ""] }));
  const removeListField = (field, idx) =>
    setStoreForm((f) => ({ ...f, [field]: f[field].filter((_, i) => i !== idx) }));

  /* ------------------------- custom countries ------------------------ */
  const addCustomCountry = () => {
    const name = newCountry.trim();
    if (!name) return;
    const existing = allCountries.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (!storeForm.countries.includes(existing.id))
        setStoreForm((f) => ({ ...f, countries: [...f.countries, existing.id] }));
      setNewCountry("");
      return;
    }
    const c = { id: "x" + Date.now(), name, flag: "🌍" };
    setCustomCountries((xs) => [...xs, c]);
    setStoreForm((f) => ({ ...f, countries: [...f.countries, c.id] }));
    setNewCountry("");
  };

  /* ------------------------ certificate uploads ---------------------- */
  const attachDoc = (key, file) => {
    if (!file) return;
    setStoreForm((f) => ({ ...f, docs: { ...f.docs, [key]: { name: file.name, size: file.size } } }));
  };
  const removeDoc = (key) =>
    setStoreForm((f) => {
      const docs = { ...f.docs }; delete docs[key];
      return { ...f, docs };
    });

  /* --------------------------- store setup -------------------------- */
  const requiredDocsAttached = DOC_TYPES.filter((d) => d.required).every((d) => storeForm.docs[d.key]);
  const storeFormValid =
    storeForm.name.trim() && storeForm.addressLines[0]?.trim() && storeForm.postcode.trim() &&
    storeForm.countries.length > 0 && storeForm.regNo.trim() && storeForm.hygiene !== "" &&
    storeForm.confirmed && requiredDocsAttached;

  const buildStore = () => ({
    name: storeForm.name.trim(),
    area: storeForm.area.trim() || storeForm.postcode.trim(),
    addressLines: storeForm.addressLines.map((l) => l.trim()).filter(Boolean),
    postcode: storeForm.postcode.trim(),
    phones: storeForm.phones.map((p) => p.trim()).filter(Boolean),
    hoursLines: storeForm.hoursLines.map((h) => h.trim()).filter(Boolean),
    miles: milesFromPostcode(storeForm.postcode),
    fee: Math.max(0, Number(storeForm.fee) || 0),
    freeOver: Math.max(0, Number(storeForm.freeOver) || 0),
    blurb: storeForm.blurb.trim(),
    countries: storeForm.countries,
    regNo: storeForm.regNo.trim(),
    hygiene: storeForm.hygiene,
    docs: storeForm.docs,
    status: "In review",
  });

  const createStore = () => {
    setStoresByOwner((m) => ({ ...m, [user.email]: buildStore() }));
    setJustCreated(true);
    setTimeout(() => setJustCreated(false), 6000);
    setProdForm({ ...EMPTY_PROD, country: storeForm.countries[0] || "" });
  };

  const startEditStore = () => {
    setStoreForm({
      name: store.name, area: store.area, postcode: store.postcode,
      addressLines: store.addressLines.length ? [...store.addressLines] : [""],
      phones: store.phones.length ? [...store.phones] : [""],
      hoursLines: store.hoursLines.length ? [...store.hoursLines] : [""],
      fee: String(store.fee), freeOver: String(store.freeOver),
      blurb: store.blurb, countries: [...store.countries],
      regNo: store.regNo, hygiene: store.hygiene, confirmed: true,
      docs: { ...store.docs },
    });
    setEditingStore(true);
  };

  const saveStoreEdits = () => {
    setStoresByOwner((m) => ({ ...m, [user.email]: { ...m[user.email], ...buildStore() } }));
    setEditingStore(false);
  };

  /* ---------------------- product CRUD + publish -------------------- */
  const setItems = (fn) =>
    setItemsByOwner((m) => ({ ...m, [user.email]: fn(m[user.email] || []) }));

  const saveProduct = () => {
    if (!prodForm.name.trim() || !prodForm.price || !prodForm.country) return;
    if (editingProdId) {
      setItems((xs) => xs.map((i) => i.id !== editingProdId ? i : {
        ...i, name: prodForm.name.trim(), emoji: prodForm.emoji, price: Number(prodForm.price),
        unit: prodForm.unit.trim() || "each", cat: prodForm.cat, country: prodForm.country,
      }));
      setEditingProdId(null);
    } else {
      setItems((xs) => [...xs, {
        id: Date.now(), name: prodForm.name.trim(), emoji: prodForm.emoji,
        country: prodForm.country, cat: prodForm.cat, price: Number(prodForm.price),
        unit: prodForm.unit.trim() || "each", published: false,
      }]);
    }
    setProdForm({ ...EMPTY_PROD, country: prodForm.country, cat: prodForm.cat });
  };

  const editProduct = (p) => {
    setEditingProdId(p.id);
    setProdForm({ name: p.name, emoji: p.emoji, price: String(p.price), unit: p.unit, cat: p.cat, country: p.country });
  };

  const deleteProduct = (id) => {
    setItems((xs) => xs.filter((i) => i.id !== id));
    if (editingProdId === id) { setEditingProdId(null); setProdForm({ ...EMPTY_PROD, country: prodForm.country }); }
  };

  const togglePublish = (id) =>
    setItems((xs) => xs.map((i) => (i.id === id ? { ...i, published: !i.published } : i)));

  /* ------------------------------ pieces ----------------------------- */
  /* Rendered as function calls — not <JSX components> — so React never  */
  /* remounts them between keystrokes and inputs keep focus.             */

  const footer = () => (
    <footer className="footer">
      <div className="footer-base">
        <span>© 2026 HomeShelf Partners · Demo build</span>
        <span className="f-legal">
          <span className="f-link f-static">Seller guidelines</span>
          <span className="f-link f-static">Fees &amp; payouts</span>
          <span className="f-link f-static">Support</span>
          <span className="f-link f-static">Privacy</span>
          <span className="f-link f-static">Terms</span>
        </span>
      </div>
    </footer>
  );

  const multiInput = (field, label, placeholder, addLabel, inputMode) => (
    <div className="multi">
      <p className="flabel">{label}</p>
      {storeForm[field].map((v, i) => (
        <div className="multi-row" key={`${field}-${i}`}>
          <input value={v} placeholder={i === 0 ? placeholder : `${placeholder} ${i + 1}`}
            inputMode={inputMode}
            onChange={(e) => setListField(field, i, e.target.value)} />
          {storeForm[field].length > 1 && (
            <button type="button" className="row-del" title="Remove"
              onClick={() => removeListField(field, i)}>×</button>
          )}
        </div>
      ))}
      <button type="button" className="add-line" onClick={() => addListField(field)}>＋ {addLabel}</button>
    </div>
  );

  const storeFormFields = (onSave, saveLabel, onCancel) => (
    <div className="form store-form">
      <div className="frow">
        <label>Store name<input value={storeForm.name} placeholder="e.g. Mama Ade African Foods"
          onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })} /></label>
        <label>Area / neighbourhood<input value={storeForm.area} placeholder="e.g. Peckham"
          onChange={(e) => setStoreForm({ ...storeForm, area: e.target.value })} /></label>
      </div>

      <div className="frow frow-top">
        <div className="fcol">
          {multiInput("addressLines", "Street address", "Address line", "Add address line")}
        </div>
        <label className="pc-label">Postcode<input value={storeForm.postcode} placeholder="SE15 …"
          onChange={(e) => setStoreForm({ ...storeForm, postcode: e.target.value.toUpperCase() })} /></label>
      </div>

      <div className="frow frow-top">
        <div className="fcol">
          {multiInput("phones", "Contact phone numbers", "Phone number", "Add phone number", "tel")}
        </div>
        <div className="fcol">
          {multiInput("hoursLines", "Opening hours", "e.g. Mon–Sat 9am–8pm", "Add hours line")}
        </div>
      </div>

      <div className="frow">
        <label>Delivery fee (£)<input type="number" min="0" step="0.01" value={storeForm.fee}
          onChange={(e) => setStoreForm({ ...storeForm, fee: e.target.value })} /></label>
        <label>Free delivery over (£)<input type="number" min="0" value={storeForm.freeOver}
          onChange={(e) => setStoreForm({ ...storeForm, freeOver: e.target.value })} /></label>
      </div>

      <label>Description — what makes your store special?
        <textarea rows={2} value={storeForm.blurb} placeholder="e.g. Family-run since 1998. Fresh plantain every Thursday."
          onChange={(e) => setStoreForm({ ...storeForm, blurb: e.target.value })} />
      </label>

      {/* countries: presets + custom additions */}
      <p className="flabel">Home countries you stock for</p>
      <div className="tile-row">
        {allCountries.map((c) => (
          <button key={c.id} type="button"
            className={`tile ${storeForm.countries.includes(c.id) ? "tile-on" : ""}`}
            onClick={() => setStoreForm({
              ...storeForm,
              countries: storeForm.countries.includes(c.id)
                ? storeForm.countries.filter((x) => x !== c.id)
                : [...storeForm.countries, c.id],
            })}>
            <span className="tile-flag">{c.flag}</span>{c.name}
          </button>
        ))}
      </div>
      <div className="custom-country">
        <input value={newCountry} placeholder="Country not listed? Type it here — e.g. Eritrea"
          onChange={(e) => setNewCountry(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomCountry(); } }} />
        <button type="button" className="btn-gold" disabled={!newCountry.trim()} onClick={addCustomCountry}>
          Add country
        </button>
      </div>

      {/* verification */}
      <p className="flabel">Verification</p>
      <div className="frow">
        <label>Business registration no.
          <input value={storeForm.regNo} placeholder="Companies House no. or UTR"
            onChange={(e) => setStoreForm({ ...storeForm, regNo: e.target.value })} /></label>
        <label>Food Hygiene Rating (FSA)
          <select value={storeForm.hygiene} onChange={(e) => setStoreForm({ ...storeForm, hygiene: e.target.value })}>
            <option value="">Select…</option>
            {[5, 4, 3].map((n) => <option key={n} value={n}>{n} — {n === 5 ? "Very good" : n === 4 ? "Good" : "Generally satisfactory"}</option>)}
            <option value="pending">Awaiting inspection</option>
          </select></label>
      </div>

      {/* certificate uploads */}
      <p className="flabel">Certificates &amp; documents <span className="opt">(PDF, JPG or PNG)</span></p>
      <div className="docs">
        {DOC_TYPES.map((d) => {
          const attached = storeForm.docs[d.key];
          return (
            <div className={`doc ${attached ? "doc-on" : ""}`} key={d.key}>
              <span className="doc-ico">{attached ? "✓" : "+"}</span>
              <div className="doc-info">
                <p className="doc-label">{d.label}{d.required ? " *" : ""}</p>
                {attached && <p className="unit">{attached.name} · {fmtSize(attached.size)}</p>}
              </div>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="doc-input"
                ref={(el) => { fileInputs.current[d.key] = el; }}
                onChange={(e) => { attachDoc(d.key, e.target.files[0]); e.target.value = ""; }} />
              {attached ? (
                <div className="doc-actions">
                  <button type="button" className="link" onClick={() => fileInputs.current[d.key]?.click()}>Replace</button>
                  <button type="button" className="link danger" onClick={() => removeDoc(d.key)}>Remove</button>
                </div>
              ) : (
                <button type="button" className="btn-ghost btn-sm" onClick={() => fileInputs.current[d.key]?.click()}>
                  Upload file
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="unit">* Required before your application can be reviewed. Files stay in this session's memory in the demo; production would upload them to secure, encrypted storage.</p>

      <label className="check">
        <input type="checkbox" checked={storeForm.confirmed}
          onChange={(e) => setStoreForm({ ...storeForm, confirmed: e.target.checked })} />
        <span>I confirm this food business is registered with its local authority, as required by UK law.</span>
      </label>
      <div className="payout-note">
        <strong>Payouts.</strong> After approval you'll receive a secure Stripe Connect link to set up weekly
        payouts. Bank details are entered directly with Stripe — HomeShelf never sees or stores them.
      </div>
      <p className="unit">Distance to shoppers is demo-generated from your postcode; production would geocode the address.</p>

      <div className="frow">
        <button className="btn-green" style={{ flex: 2, marginLeft: 0 }} disabled={!storeFormValid} onClick={onSave}>{saveLabel}</button>
        {onCancel && <button className="btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>}
      </div>
    </div>
  );

  /* ------------------------------- UI ------------------------------- */
  return (
    <div className="po-root">
      <style>{css}</style>

      <header className="po-nav">
        <div className="logo">Home<span className="logo-accent">Shelf</span> <span className="partners">Partners</span></div>
        {user ? (
          <div className="nav-user">
            <span className="nav-name">{user.name}</span>
            <button className="btn-ghost btn-sm" onClick={signOut}>Sign out</button>
          </div>
        ) : (
          <span className="save-hint">The application for store owners</span>
        )}
      </header>

      {/* --------------------------- signed out --------------------------- */}
      {!user && (
        <div className="landing">
          <div className="pitch">
            {landingSlides.length > 0 && (
              <div className="p-slider">
                {landingSlides.map((s, i) => (
                  <div key={s.id} className={`p-slide p-slide-${s.theme} ${i === landIdx ? "p-on" : ""}`}>
                    <p className="p-eyebrow">{s.eyebrow}</p>
                    <p className="p-title">{s.title}</p>
                    <p className="p-body">{s.body}</p>
                  </div>
                ))}
                <div className="p-dots">
                  {landingSlides.map((s, i) => (
                    <button key={s.id} className={`p-dot ${i === landIdx ? "p-dot-on" : ""}`}
                      aria-label={`Slide ${i + 1}`} onClick={() => setLandIdx(i)} />
                  ))}
                </div>
              </div>
            )}
            <p className="eyebrow">SELL ON HOMESHELF</p>
            <h1>Open your shelf to<br /><em>the whole city.</em></h1>
            <p className="pitch-sub">
              Shoppers who moved to the UK search HomeShelf for the dishes, ingredients and everyday
              goods they miss from home — and buy them from independent stores like yours, nearby.
            </p>
            <ul className="pitch-list">
              <li>Independent stores keep 88% of every sale</li>
              <li>No listing fees — publish as many products as you like</li>
              <li>You set your delivery fee, radius and free-delivery threshold</li>
              <li>Weekly payouts via Stripe Connect</li>
            </ul>
          </div>

          <div className="auth-card">
            <div className="auth-toggle">
              <button className={authMode === "signup" ? "at-on" : ""} onClick={() => { setAuthMode("signup"); setAuthError(""); }}>Create account</button>
              <button className={authMode === "signin" ? "at-on" : ""} onClick={() => { setAuthMode("signin"); setAuthError(""); }}>Sign in</button>
            </div>
            <div className="demo-note">
              Demo accounts — details live only in this session's memory.
              <br /><br />
              <strong>Try an approved partner:</strong> sign in as <code>wei@goldendragon.uk</code> / <code>demo1234</code>
              to land directly on Golden Dragon Supermarket's live dashboard.
            </div>
            <div className="form">
              {authMode === "signup" && (
                <label>Your name<input value={signName} placeholder="Full name"
                  onChange={(e) => setSignName(e.target.value)} /></label>
              )}
              <label>Email<input type="email" value={signEmail} placeholder="you@store.co.uk"
                onChange={(e) => setSignEmail(e.target.value)} /></label>
              <label>Password<input type="password" value={signPw}
                onChange={(e) => setSignPw(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (authMode === "signup" ? doSignUp() : doSignIn())} /></label>
              {authError && <p className="auth-err">{authError}</p>}
              {authMode === "signup" ? (
                <button className="btn-green btn-full" disabled={!signName.trim() || !signEmail.includes("@") || !signPw} onClick={doSignUp}>
                  Create owner account
                </button>
              ) : (
                <button className="btn-green btn-full" disabled={!signEmail.includes("@") || !signPw} onClick={doSignIn}>
                  Sign in
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --------------------- signed in, no store yet --------------------- */}
      {user && !store && (
        <main className="panel single">
          <h1>Set up your store</h1>
          <p className="lead">
            These details are what shoppers will see in the HomeShelf app, and what our team uses to
            verify your business. Add as many address lines, phone numbers and hours as you need —
            you can edit everything later.
          </p>
          {storeFormFields(createStore, "Create store")}
        </main>
      )}

      {/* ------------------------ signed in, dashboard --------------------- */}
      {user && store && (
        <main className="panel single">
          {justCreated && (
            <div className="ok-note">
              Store created — it's now in review. Add and publish products below; once approved they
              go live to shoppers in the HomeShelf app.
            </div>
          )}

          <div className="dash-head">
            <h1>{store.name}</h1>
            <span className={`status-pill ${store.status.includes("Approved") ? "status-approved" : ""}`}>{store.status}</span>
          </div>

          {dashSlides.length > 0 && (
            <div className="p-slider p-slider-dash">
              {dashSlides.map((s, i) => (
                <div key={s.id} className={`p-slide p-slide-${s.theme} ${i === dashIdx ? "p-on" : ""}`}>
                  <p className="p-eyebrow">{s.eyebrow}</p>
                  <p className="p-title">{s.title}</p>
                  <p className="p-body">{s.body}</p>
                </div>
              ))}
              <div className="p-dots">
                {dashSlides.map((s, i) => (
                  <button key={s.id} className={`p-dot ${i === dashIdx ? "p-dot-on" : ""}`}
                    aria-label={`Slide ${i + 1}`} onClick={() => setDashIdx(i)} />
                ))}
              </div>
            </div>
          )}

          <div className="stats">
            <div className="stat"><p className="stat-n">{items.length}</p><p className="stat-l">Products</p></div>
            <div className="stat"><p className="stat-n">{liveCount}</p><p className="stat-l">Published</p></div>
            <div className="stat"><p className="stat-n">{gbp(store.fee)}</p><p className="stat-l">Delivery fee</p></div>
            <div className="stat"><p className="stat-n">{store.miles} mi</p><p className="stat-l">From shoppers</p></div>
          </div>

          <h2 className="co-h">Store details</h2>
          {!editingStore ? (
            <div className="store-card">
              <div>
                <p className="unit">{[...store.addressLines, store.postcode].join(", ")} · {store.area}</p>
                {store.phones.length > 0 && <p className="unit">{store.phones.join(" · ")}</p>}
                <p className="unit">{store.hoursLines.join(" · ")}</p>
                <p className="unit">Delivery {gbp(store.fee)} · Free over {gbp(store.freeOver)}</p>
                {store.blurb && <p className="sc-blurb">{store.blurb}</p>}
                <p className="unit">
                  {store.countries.map((id) => {
                    const c = countryById(id);
                    return c ? `${c.flag} ${c.name}` : null;
                  }).filter(Boolean).join(" · ")}
                </p>
                <p className="unit">
                  Reg {store.regNo} · Hygiene {store.hygiene === "pending" ? "awaiting inspection" : `${store.hygiene}/5`} ·
                  Documents: {DOC_TYPES.filter((d) => store.docs[d.key]).map((d) => d.label).join(", ") || "none"}
                </p>
              </div>
              <button className="btn-ghost btn-sm" onClick={startEditStore}>Edit details</button>
            </div>
          ) : (
            storeFormFields(saveStoreEdits, "Save changes", () => setEditingStore(false))
          )}

          <h2 className="co-h">Demand from shoppers</h2>
          <p className="live-note">What customers asked the HomeShelf AI for and couldn&apos;t find. Stock these and you&apos;ll be the first store to answer that demand.</p>
          <div className="demand-list">
            {DEMAND_SEED.map((d) => (
              <div className="demand-row" key={d.ing}>
                <div className="demand-info">
                  <p className="demand-name">✨ {d.ing}</p>
                  <p className="unit">{d.customers} customers this {d.this_week ? "week" : "month"} · no stores currently stock it</p>
                </div>
                <button className="btn-gold" onClick={() => { setProdForm({ ...EMPTY_PROD, name: d.ing, country: store.countries[0] || "" }); window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }); }}>
                  Add to my products
                </button>
              </div>
            ))}
          </div>

          <h2 className="co-h">Products</h2>
          <p className="live-note">
            {liveCount} published product{liveCount !== 1 ? "s are" : " is"} visible to shoppers.
            New products start as drafts until you publish them.
          </p>

          <div className="prod-form">
            <input className="pf-name" placeholder="Product name, e.g. Garri Ijebu" value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} />
            <select className="pf-emoji" value={prodForm.emoji} title="Emoji"
              onChange={(e) => setProdForm({ ...prodForm, emoji: e.target.value })}>
              {EMOJIS.map((e) => <option key={e}>{e}</option>)}
            </select>
            <input className="pf-price" type="number" min="0" step="0.01" placeholder="Price £" value={prodForm.price}
              onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} />
            <input className="pf-unit" placeholder="Unit, e.g. 500g" value={prodForm.unit}
              onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })} />
            <select value={prodForm.cat} title="Category"
              onChange={(e) => setProdForm({ ...prodForm, cat: e.target.value })}>
              {PROD_CATS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={prodForm.country} title="Country"
              onChange={(e) => setProdForm({ ...prodForm, country: e.target.value })}>
              <option value="">Country…</option>
              {store.countries.map((id) => {
                const c = countryById(id);
                return c ? <option key={id} value={id}>{c.flag} {c.name}</option> : null;
              })}
            </select>
            <button className="btn-gold" onClick={saveProduct}
              disabled={!prodForm.name.trim() || !prodForm.price || !prodForm.country}>
              {editingProdId ? "Save" : "Add product"}
            </button>
            {editingProdId && (
              <button className="btn-ghost btn-sm" onClick={() => { setEditingProdId(null); setProdForm({ ...EMPTY_PROD, country: prodForm.country }); }}>
                Cancel
              </button>
            )}
          </div>

          <div className="prod-list">
            {items.length === 0 && <p className="unit pad-y">No products yet — add your first item above.</p>}
            {items.map((p) => (
              <div className={`prod-row ${editingProdId === p.id ? "prod-editing" : ""}`} key={p.id}>
                <span className="prod-emoji">{p.emoji}</span>
                <div className="prod-info">
                  <p className="prod-name">{p.name}</p>
                  <p className="unit">
                    {countryById(p.country)?.flag} {p.unit} · {p.cat} · {gbp(p.price)}
                  </p>
                </div>
                <span className={`pub-pill ${p.published ? "pub-live" : ""}`}>
                  {p.published ? "Published" : "Draft"}
                </span>
                <div className="prod-actions">
                  <button className={p.published ? "btn-ghost pbtn" : "btn-gold pbtn"} onClick={() => togglePublish(p.id)}>
                    {p.published ? "Unpublish" : "Publish"}
                  </button>
                  <button className="link" onClick={() => editProduct(p)}>Edit</button>
                  <button className="link danger" onClick={() => deleteProduct(p.id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div className="payout-note sync-note">
            Published products appear to shoppers in the HomeShelf consumer app. In this demo the two
            applications run separately and don't share a live database — in production, both connect
            to a single backend so publishing here goes live for shoppers instantly.
          </div>
        </main>
      )}

      {footer()}
    </div>
  );
}

/* --------------------------- styles --------------------------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600&display=swap');

.po-root {
  --green: #1F4635; --green-deep: #122B20; --brass: #A8823C; --oxblood: #8E3B2F;
  --paper: #F7F5EF; --card: #FFFFFF; --ink: #1A1F1B; --muted: #6E7468;
  --faint: #9AA093; --line: #E2DED1;
  --display: 'Fraunces', 'Times New Roman', serif;
  --body: 'Inter', -apple-system, 'Segoe UI', sans-serif;
  font-family: var(--body); font-size: 15px; color: var(--ink); background: var(--paper);
  min-height: 100vh; -webkit-font-smoothing: antialiased;
  display: flex; flex-direction: column;
}
.po-root * { box-sizing: border-box; margin: 0; }
.po-root button { font-family: var(--body); cursor: pointer; }
.po-root input, .po-root select, .po-root textarea { font-family: var(--body); color: var(--ink); }
.po-root ::placeholder { color: var(--faint); }
.po-root :focus-visible { outline: 2px solid var(--brass); outline-offset: 2px; }
.unit { font-size: 12.5px; color: var(--muted); line-height: 1.6; }
.pad-y { padding: 14px 0; }

.po-nav {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 32px; border-bottom: 1px solid var(--line); background: var(--paper);
}
.logo { font-family: var(--display); font-weight: 500; font-size: 21px; letter-spacing: -0.01em; }
.logo-accent { color: var(--green); font-style: italic; }
.partners {
  border: 1px solid var(--brass); color: var(--brass); font-family: var(--body);
  font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
  border-radius: 4px; padding: 4px 9px; margin-left: 10px; vertical-align: middle;
}
.save-hint { font-size: 12.5px; color: var(--faint); letter-spacing: 0.04em; }
.nav-user { display: flex; align-items: center; gap: 14px; }
.nav-name { font-size: 13.5px; font-weight: 500; }

/* -------------------------- partner slider ------------------------- */
.p-slider {
  position: relative; border-radius: 12px; overflow: hidden;
  margin-bottom: 24px; padding: 22px 26px 32px; min-height: 130px;
  border: 1px solid var(--line);
}
.p-slider-dash { margin: 22px 0 26px; }
.p-slide {
  position: absolute; inset: 0; padding: 22px 26px 30px;
  opacity: 0; transform: translateY(8px); transition: opacity 0.55s ease, transform 0.55s ease;
  pointer-events: none; display: flex; flex-direction: column; gap: 6px; justify-content: center;
}
.p-slide.p-on { opacity: 1; transform: translateY(0); pointer-events: auto; }
.p-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; }
.p-title { font-family: var(--display); font-weight: 400; font-size: 22px; letter-spacing: -0.01em; }
.p-body { font-size: 13.5px; line-height: 1.55; color: var(--muted); max-width: 520px; }
.p-slide-brass { background: linear-gradient(180deg, #FBF7EA, #F4EDD8); }
.p-slide-brass .p-eyebrow { color: var(--brass); }
.p-slide-green { background: linear-gradient(180deg, #EEF3EC, #E4EDE1); }
.p-slide-green .p-eyebrow { color: var(--green); }
.p-slide-oxblood { background: linear-gradient(180deg, #F7EEEA, #EBD9D2); }
.p-slide-oxblood .p-eyebrow { color: var(--oxblood); }
.p-dots {
  position: absolute; bottom: 12px; left: 0; right: 0;
  display: flex; justify-content: center; gap: 5px;
}
.p-dot { width: 6px; height: 6px; border-radius: 999px; background: rgba(26, 31, 27, 0.22); border: none; padding: 0; cursor: pointer; }
.p-dot-on { background: var(--ink); width: 16px; }

/* ----------------------------- landing ----------------------------- */
.landing {
  flex: 1; display: grid; grid-template-columns: 1.15fr 1fr; gap: 56px;
  max-width: 1040px; margin: 0 auto; padding: 72px 32px 88px; align-items: start; width: 100%;
}
.eyebrow {
  letter-spacing: 0.22em; font-size: 11px; font-weight: 600; color: var(--brass);
  display: inline-flex; align-items: center; gap: 14px;
}
.eyebrow::after { content: ""; width: 32px; height: 1px; background: var(--line); }
.pitch h1 {
  font-family: var(--display); font-weight: 400; font-size: clamp(36px, 4.5vw, 52px);
  line-height: 1.06; letter-spacing: -0.015em; margin: 20px 0 18px;
}
.pitch h1 em { color: var(--green); font-style: italic; font-weight: 500; }
.pitch-sub { color: var(--muted); font-size: 15.5px; line-height: 1.65; max-width: 460px; margin-bottom: 26px; }
.pitch-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 11px; }
.pitch-list li { font-size: 14px; padding-left: 22px; position: relative; color: #3B423C; }
.pitch-list li::before { content: "—"; position: absolute; left: 0; color: var(--brass); }

.auth-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 28px 28px 30px; }
.auth-toggle { display: flex; gap: 24px; border-bottom: 1px solid var(--line); margin-bottom: 18px; }
.auth-toggle button {
  border: none; background: none; padding: 10px 2px; font-weight: 500; font-size: 14px;
  color: var(--muted); border-bottom: 2px solid transparent; margin-bottom: -1px;
}
.auth-toggle .at-on { color: var(--ink); border-bottom-color: var(--brass); font-weight: 600; }
.auth-err { color: var(--oxblood); font-size: 13px; font-weight: 500; }
.demo-note {
  border-left: 2px solid var(--line); color: var(--muted); padding: 4px 0 4px 14px;
  font-size: 12.5px; line-height: 1.55; margin-bottom: 16px;
}

/* ------------------------------ panel ------------------------------ */
.panel.single { flex: 1; max-width: 860px; margin: 0 auto; padding: 40px 32px 80px; width: 100%; }
.panel h1 { font-family: var(--display); font-weight: 400; font-size: 34px; letter-spacing: -0.015em; margin-bottom: 10px; }
.lead { color: var(--muted); font-size: 15px; line-height: 1.6; margin-bottom: 28px; max-width: 580px; }
.co-h {
  font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted);
  font-weight: 600; margin: 34px 0 14px; padding-bottom: 8px; border-bottom: 1px solid var(--line);
}
.dash-head { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.status-pill {
  border: 1px solid var(--brass); color: var(--brass);
  border-radius: 4px; padding: 5px 12px; font-weight: 600; font-size: 10.5px;
  letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap;
}
.ok-note { border-left: 2px solid var(--green); color: var(--green); padding: 4px 0 4px 14px; font-size: 13.5px; font-weight: 500; margin-bottom: 20px; line-height: 1.55; }

.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 20px; max-width: 640px; }
.stat { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px; }
.stat-n { font-family: var(--display); font-weight: 500; font-size: 22px; font-variant-numeric: tabular-nums; }
.stat-l { font-size: 10.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--faint); margin-top: 4px; }

.store-card {
  background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 18px 22px;
  display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; flex-wrap: wrap;
}
.store-card .unit { margin-bottom: 3px; }
.sc-blurb { font-size: 14px; margin: 8px 0; max-width: 520px; line-height: 1.55; }

/* ------------------------------- forms ------------------------------ */
.form { display: flex; flex-direction: column; gap: 18px; }
.form label {
  display: flex; flex-direction: column; gap: 7px; flex: 1;
  font-size: 11.5px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--muted);
}
.form input, .form select, .form textarea {
  border: 1px solid var(--line); border-radius: 6px; padding: 12px 14px;
  font-size: 14px; background: var(--card); width: 100%; font-weight: 400;
  letter-spacing: normal; text-transform: none; resize: vertical;
}
.frow { display: flex; gap: 14px; }
.frow-top { align-items: flex-start; }
.fcol { flex: 1; min-width: 0; }
.pc-label { max-width: 180px; }
.store-form { max-width: 720px; }
.flabel { font-size: 11.5px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--muted); }
.opt { font-weight: 400; color: var(--faint); text-transform: none; letter-spacing: normal; }

/* repeatable inputs */
.multi { display: flex; flex-direction: column; gap: 8px; }
.multi-row { display: flex; gap: 8px; align-items: center; }
.multi-row input { flex: 1; }
.row-del {
  background: none; border: none; font-size: 17px; color: var(--faint);
  width: 26px; height: 26px; line-height: 1; flex-shrink: 0;
}
.row-del:hover { color: var(--oxblood); }
.add-line {
  background: none; border: none; padding: 2px 0; align-self: flex-start;
  font-size: 12.5px; font-weight: 500; color: var(--green);
  text-decoration: underline; text-underline-offset: 3px; text-decoration-color: #B9C7BE;
}
.add-line:hover { text-decoration-color: var(--green); }

/* countries */
.tile-row { display: flex; flex-wrap: wrap; gap: 8px; }
.tile {
  border: 1px solid var(--line); background: var(--card); border-radius: 6px;
  padding: 9px 15px; display: flex; align-items: center; gap: 8px;
  font-size: 13px; font-weight: 500; color: var(--ink);
}
.tile-flag { font-size: 15px; }
.tile:hover { border-color: var(--green); }
.tile-on { background: var(--green); color: #F5F2E9; border-color: var(--green); }
.custom-country { display: flex; gap: 10px; max-width: 480px; }
.custom-country input {
  flex: 1; border: 1px dashed var(--line); border-radius: 6px; padding: 11px 14px;
  font-size: 13.5px; background: var(--card);
}

/* document uploads */
.docs { display: flex; flex-direction: column; gap: 8px; max-width: 560px; }
.doc {
  border: 1px dashed var(--line); background: var(--card); border-radius: 8px; padding: 12px 16px;
  display: flex; align-items: center; gap: 14px; font-size: 13.5px;
}
.doc-on { border-style: solid; border-color: #BBCDB9; }
.doc-ico {
  width: 26px; height: 26px; border: 1px solid var(--line); border-radius: 999px;
  display: grid; place-items: center; font-size: 13px; color: var(--faint); flex-shrink: 0;
}
.doc-on .doc-ico { border-color: var(--green); color: var(--green); }
.doc-info { flex: 1; min-width: 0; }
.doc-label { font-weight: 500; font-size: 13.5px; }
.doc-input { display: none; }
.doc-actions { display: flex; gap: 14px; align-items: center; }

.check {
  flex-direction: row !important; align-items: flex-start; gap: 10px !important;
  font-weight: 400 !important; font-size: 14px !important; max-width: 560px;
  text-transform: none !important; letter-spacing: normal !important; color: var(--ink) !important;
  line-height: 1.55;
}
.check input { width: auto !important; margin-top: 3px; accent-color: var(--green); }
.payout-note {
  border-left: 2px solid var(--green); padding: 4px 0 4px 16px;
  font-size: 13px; line-height: 1.6; color: var(--muted); max-width: 640px;
}
.payout-note strong { color: var(--ink); }
.demand-list { display: flex; flex-direction: column; margin-bottom: 8px; }
.demand-row {
  border-bottom: 1px solid var(--line); padding: 13px 2px;
  display: flex; align-items: center; gap: 14px; font-size: 14px; flex-wrap: wrap;
}
.demand-row:first-child { border-top: 1px solid var(--line); }
.demand-info { flex: 1; min-width: 160px; }
.demand-name { font-weight: 600; font-size: 14px; }
.sync-note { margin-top: 32px; border-left-color: var(--brass); }

/* --------------------------- product manager ------------------------ */
.live-note { font-size: 13px; color: var(--green); font-weight: 500; margin-bottom: 14px; }
.prod-form { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.prod-form input, .prod-form select { border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; font-size: 13.5px; background: var(--card); }
.pf-name { flex: 2; min-width: 180px; }
.pf-emoji { width: 60px; }
.pf-price { width: 96px; }
.pf-unit { width: 130px; }
.prod-list { margin-top: 18px; display: flex; flex-direction: column; }
.prod-row {
  border-bottom: 1px solid var(--line); padding: 13px 2px;
  display: flex; align-items: center; gap: 14px; font-size: 14px; flex-wrap: wrap;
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
.pbtn { padding: 6px 12px !important; font-size: 12px !important; border-radius: 5px !important; }

/* ------------------------------ buttons ----------------------------- */
.btn-green {
  background: var(--green); color: #F5F2E9; border: none; border-radius: 6px;
  padding: 14px 28px; font-weight: 500; font-size: 14px; letter-spacing: 0.02em;
}
.btn-green:hover { background: var(--green-deep); }
.btn-green:disabled { opacity: 0.35; cursor: not-allowed; }
.btn-full { width: 100%; }
.btn-ghost { background: transparent; border: 1px solid var(--line); border-radius: 6px; padding: 13px 20px; font-weight: 500; font-size: 13.5px; color: var(--muted); }
.btn-ghost:hover { border-color: var(--green); color: var(--green); }
.btn-sm { padding: 8px 14px; font-size: 13px; }
.btn-gold {
  background: transparent; border: 1px solid var(--green); color: var(--green);
  font-weight: 500; font-size: 13px; border-radius: 6px; padding: 10px 18px; white-space: nowrap;
}
.btn-gold:hover { background: var(--green); color: #F5F2E9; }
.btn-gold:disabled { opacity: 0.35; cursor: not-allowed; }
.btn-gold:disabled:hover { background: transparent; color: var(--green); }
.link { background: none; border: none; padding: 0; font-size: 12.5px; color: var(--green); font-weight: 500; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: #B9C7BE; }
.link.danger { color: var(--oxblood); text-decoration-color: #D8B3AC; }

/* ------------------------------ footer ------------------------------ */
.footer { border-top: 1px solid var(--line); margin-top: auto; }
.footer-base {
  max-width: 1080px; margin: 0 auto; padding: 18px 32px 22px; width: 100%;
  display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
  font-size: 11.5px; letter-spacing: 0.05em; color: var(--faint);
}
.f-legal { display: flex; gap: 20px; flex-wrap: wrap; }
.f-link { font-size: 11.5px; color: var(--faint); }
.f-static { cursor: default; }

@media (max-width: 820px) {
  .landing { grid-template-columns: 1fr; padding: 40px 20px 56px; gap: 36px; }
  .panel.single { padding: 28px 20px 64px; }
  .frow { flex-direction: column; }
  .pc-label { max-width: none; }
  .stats { grid-template-columns: repeat(2, 1fr); }
  .prod-actions { width: 100%; justify-content: flex-end; }
}
@media (prefers-reduced-motion: reduce) {
  .po-root * { transition: none !important; }
}
`;
