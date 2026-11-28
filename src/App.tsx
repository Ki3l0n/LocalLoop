import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bike,
  Blocks,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  CircleCheck,
  Clock3,
  Coffee,
  Droplets,
  Flower2,
  Heart,
  Headphones,
  LampDesk,
  Leaf,
  List as ListIcon,
  Map as MapIcon,
  MapPin,
  PackageCheck,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { areas, events, importedOffers, initialOffers, stores } from "./data";
import type { Condition, LocalOffer } from "./types";
import { productImageFor } from "./imageCatalog";
import { imageCredits } from "./imageCredits";
import type { StoreResult } from "./ResultsMap";

const ResultsMap = lazy(() => import("./ResultsMap"));

const categories = ["Everything", "Tech", "Home", "Clothing", "Bikes", "Kids", "Outdoors"];
const circularConditions: Condition[] = ["refurbished", "second-hand", "repaired", "upcycled", "locally-made"];

const conditionLabel: Record<Condition, string> = {
  new: "New",
  refurbished: "Refurbished",
  "second-hand": "Pre-loved",
  repaired: "Repaired & ready",
  upcycled: "Upcycled",
  "locally-made": "Locally made",
};

const artIcons = {
  audio: Headphones,
  coffee: Coffee,
  bike: Bike,
  clothing: Shirt,
  play: Blocks,
  home: LampDesk,
  bag: ShoppingBag,
  speaker: Headphones,
  craft: Flower2,
  bottle: Droplets,
  paper: BookOpen,
  plant: Flower2,
} as const;

function distanceFrom(origin: { lat: number; lng: number }, destination: { lat: number; lng: number }) {
  const radians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const latDelta = radians(destination.lat - origin.lat);
  const lngDelta = radians(destination.lng - origin.lng);
  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(radians(origin.lat)) * Math.cos(radians(destination.lat)) * Math.sin(lngDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(value);
}

function directionsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function statusLabel(offer: LocalOffer) {
  if (offer.availability === "check_with_shop") return "Check with shop";
  if (offer.availability === "low_stock") return offer.quantity === 1 ? "Last one" : "Low stock";
  return "In stock";
}

function OfferArt({ offer, compact = false }: { offer: LocalOffer; compact?: boolean }) {
  const Icon = artIcons[offer.art as keyof typeof artIcons] ?? PackageCheck;
  const imageSrc = productImageFor(offer);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const showImage = Boolean(imageSrc) && failedImage !== imageSrc;
  return (
    <div className={`offer-art art-${offer.art}${compact ? " art-compact" : ""}${showImage ? " has-photo" : ""}`} aria-hidden="true">
      {showImage ? (
        <img className="offer-photo" src={imageSrc} alt="" loading="lazy" decoding="async" onError={() => setFailedImage(imageSrc ?? null)} />
      ) : (
        <>
          <span className="art-sun" />
          <span className="art-circle art-circle-one" />
          <span className="art-circle art-circle-two" />
          <span className="art-leaf art-leaf-one"><Leaf size={22} strokeWidth={1.3} /></span>
          <div className="art-object"><Icon size={compact ? 33 : 52} strokeWidth={1.25} /></div>
          {!compact && <span className="art-caption">A GOOD FIND, CLOSE BY</span>}
        </>
      )}
    </div>
  );
}

function OfferCard({
  offer,
  distance,
  saved,
  onFavorite,
  onOpen,
}: {
  offer: LocalOffer;
  distance: number;
  saved: boolean;
  onFavorite: (id: string) => void;
  onOpen: (offer: LocalOffer) => void;
}) {
  return (
    <article className="offer-card">
      <div className="offer-visual-wrap">
        <OfferArt offer={offer} />
        <span className={`condition-pill condition-${offer.condition}`}>{conditionLabel[offer.condition]}</span>
        {offer.compareAt && <span className="sale-pill">LOCAL PRICE</span>}
        <button
          className={`favorite-button${saved ? " is-saved" : ""}`}
          type="button"
          onClick={() => onFavorite(offer.id)}
          aria-label={saved ? `Remove ${offer.title} from saved finds` : `Save ${offer.title}`}
          aria-pressed={saved}
        >
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="offer-card-body">
        <div className="offer-card-topline">
          <span>{offer.category}</span>
          <span className={`stock-status status-${offer.availability}`}><i />{statusLabel(offer)}</span>
        </div>
        <button className="offer-title-button" type="button" onClick={() => onOpen(offer)}>
          <h3>{offer.title}</h3>
        </button>
        <div className="price-row">
          <strong>{formatPrice(offer.price)}</strong>
          {offer.compareAt && <del>{formatPrice(offer.compareAt)}</del>}
        </div>
        <div className="offer-store-row">
          <span className="store-avatar"><Store size={14} /></span>
          <span className="store-copy"><b>{offer.store.name}</b><small>{offer.store.neighbourhood}</small></span>
          <span className="distance-label"><MapPin size={13} />{distance.toFixed(1)} km</span>
        </div>
        <div className="offer-card-actions">
          <button className="button button-card" type="button" onClick={() => onOpen(offer)}>View find <ArrowRight size={15} /></button>
          <a className="directions-link" href={directionsUrl(offer.store.address)} target="_blank" rel="noreferrer" aria-label={`Directions to ${offer.store.name}`}>
            <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </article>
  );
}

function ModalFrame({ title, eyebrow, onClose, children, className = "" }: {
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.classList.add("modal-open");
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal-panel ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-heading">
          <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
          <button className="icon-button modal-close" type="button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}

function OwnerModal({ onClose, onAdd, onImport }: {
  onClose: () => void;
  onAdd: (values: { title: string; category: string; price: number; condition: Condition; quantity: number; storeId: string }) => void;
  onImport: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Home");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<Condition>("new");
  const [quantity, setQuantity] = useState("1");
  const [storeId, setStoreId] = useState(stores[0].id);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAdd({ title: title.trim(), category, price: Number(price), condition, quantity: Number(quantity), storeId });
  }

  return (
    <ModalFrame title="Put a good find on the map" eyebrow="FOR LOCAL SHOPS" onClose={onClose} className="owner-modal">
      <p className="modal-intro">Add a sample listing to the neighbourhood catalogue. It will be visible for this session only.</p>
      <form className="owner-form" onSubmit={submit}>
        <label className="field-label">Product name<input required maxLength={70} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Repaired oak bedside table" /></label>
        <div className="form-grid-two">
          <label className="field-label">Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.filter((item) => item !== "Everything").map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="field-label">Price (€)<input required type="number" min="0.01" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="25.00" /></label>
        </div>
        <div className="form-grid-two">
          <label className="field-label">Condition<select value={condition} onChange={(event) => setCondition(event.target.value as Condition)}>{Object.entries(conditionLabel).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          <label className="field-label">Quantity<input required type="number" min="1" max="99" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
        </div>
        <label className="field-label">Demo shop<select value={storeId} onChange={(event) => setStoreId(event.target.value)}>{stores.map((store) => <option value={store.id} key={store.id}>{store.name} · {store.neighbourhood}</option>)}</select></label>
        <button className="button button-primary form-submit" type="submit"><Plus size={17} /> Add listing</button>
      </form>
      <div className="import-divider"><span>OR TRY A SAMPLE FEED</span></div>
      <button className="sample-import-button" type="button" onClick={onImport}><PackageCheck size={18} /><span><b>Load sample Merchant Center stock</b><small>3 local offers · demo only</small></span><ArrowRight size={17} /></button>
      <p className="modal-footnote">This prototype is not connected to Google or to live shop inventory.</p>
    </ModalFrame>
  );
}

function OfferModal({ offer, offers, onClose, onOpenAlternative }: {
  offer: LocalOffer;
  offers: LocalOffer[];
  onClose: () => void;
  onOpenAlternative: (offer: LocalOffer) => void;
}) {
  const alternatives = (offer.alternativeIds ?? []).map((id) => offers.find((item) => item.id === id)).filter((item): item is LocalOffer => Boolean(item));
  return (
    <ModalFrame title={offer.title} eyebrow={offer.category.toUpperCase()} onClose={onClose} className="offer-modal">
      <div className="detail-layout">
        <OfferArt offer={offer} />
        <div className="detail-copy">
          <span className={`condition-pill condition-${offer.condition}`}>{conditionLabel[offer.condition]}</span>
          <p>{offer.description}</p>
          <div className="detail-price"><strong>{formatPrice(offer.price)}</strong>{offer.compareAt && <del>{formatPrice(offer.compareAt)}</del>}</div>
          <div className={`detail-stock status-${offer.availability}`}><i />{statusLabel(offer)} <small>· sample listing</small></div>
        </div>
      </div>
      <div className="detail-store-card">
        <div className="store-avatar store-avatar-large"><Store size={18} /></div>
        <div className="detail-store-copy"><b>{offer.store.name}</b><span>{offer.store.address}</span><small>Stock is sample data. Please confirm with the shop.</small></div>
        <a className="button button-primary directions-button" href={directionsUrl(offer.store.address)} target="_blank" rel="noreferrer">Directions <ArrowUpRight size={15} /></a>
      </div>
      {offer.store.phone && <a className="call-shop-link" href={`tel:${offer.store.phone.replaceAll(" ", "")}`}>Call {offer.store.phone}</a>}
      {alternatives.length > 0 && (
        <div className="alternative-list">
          <div className="alternative-heading"><Leaf size={17} /><span>Another way to find it</span></div>
          {alternatives.map((alternative) => (
            <button className="alternative-row" type="button" key={alternative.id} onClick={() => onOpenAlternative(alternative)}>
              <OfferArt offer={alternative} compact />
              <span><b>{alternative.title}</b><small>{conditionLabel[alternative.condition]} · {alternative.store.neighbourhood}</small></span>
              <strong>{formatPrice(alternative.price)}</strong><ArrowRight size={16} />
            </button>
          ))}
        </div>
      )}
    </ModalFrame>
  );
}

function App() {
  const [offers, setOffers] = useState(initialOffers);
  const [query, setQuery] = useState("");
  const [areaName, setAreaName] = useState(areas[0].name);
  const [category, setCategory] = useState("Everything");
  const [circularOnly, setCircularOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortByPrice, setSortByPrice] = useState(false);
  const [resultsView, setResultsView] = useState<"list" | "map">("list");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<LocalOffer | null>(null);
  const [toast, setToast] = useState("");
  const [showAllCircular, setShowAllCircular] = useState(false);
  const activeArea = areas.find((area) => area.name === areaName) ?? areas[0];

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const matchingOffers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return offers
      .filter((offer) => {
        const textMatch = !normalizedQuery || `${offer.title} ${offer.description} ${offer.category} ${offer.store.name} ${offer.store.neighbourhood}`.toLowerCase().includes(normalizedQuery);
        const categoryMatch = category === "Everything" || offer.category === category;
        const circularMatch = !circularOnly || circularConditions.includes(offer.condition);
        const stockMatch = !inStockOnly || offer.availability !== "check_with_shop";
        return textMatch && categoryMatch && circularMatch && stockMatch;
      })
      .sort((first, second) => {
        if (sortByPrice) return first.price - second.price;
        return distanceFrom(activeArea, first.store) - distanceFrom(activeArea, second.store);
      });
  }, [offers, query, category, circularOnly, inStockOnly, sortByPrice, activeArea]);

  const groupedStoreResults = useMemo(() => {
    const byStore = new Map<string, StoreResult>();
    matchingOffers.forEach((offer) => {
      const existing = byStore.get(offer.store.id);
      if (existing) {
        existing.offers.push(offer);
      } else {
        byStore.set(offer.store.id, {
          store: offer.store,
          offers: [offer],
          distanceKm: distanceFrom(activeArea, offer.store),
        });
      }
    });
    return [...byStore.values()].sort((first, second) => first.distanceKm - second.distanceKm);
  }, [matchingOffers, activeArea]);

  const circularOffers = useMemo(() => {
    const circular = offers
      .filter((offer) => circularConditions.includes(offer.condition))
      .sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)) || first.price - second.price);
    return showAllCircular ? circular : circular.slice(0, 4);
  }, [offers, showAllCircular]);

  function toggleFavorite(id: string) {
    setSavedIds((ids) => ids.includes(id) ? ids.filter((savedId) => savedId !== id) : [...ids, id]);
  }

  function addOffer(values: { title: string; category: string; price: number; condition: Condition; quantity: number; storeId: string }) {
    const store = stores.find((item) => item.id === values.storeId) ?? stores[0];
    const iconByCategory: Record<string, string> = { Tech: "audio", Home: "home", Clothing: "clothing", Bikes: "bike", Kids: "play", Outdoors: "bottle" };
    const offer: LocalOffer = {
      id: `shop-item-${Date.now()}`,
      title: values.title,
      description: `${conditionLabel[values.condition]} find added by a local shop. Contact the shop to confirm availability.`,
      category: values.category,
      price: values.price,
      currency: "EUR",
      condition: values.condition,
      availability: values.quantity === 1 ? "low_stock" : "in_stock",
      quantity: values.quantity,
      store,
      art: iconByCategory[values.category] ?? "craft",
      lastUpdated: "Just now",
      source: "demo",
      featured: true,
    };
    setOffers((current) => [offer, ...current]);
    setCategory("Everything");
    setCircularOnly(false);
    setInStockOnly(false);
    setQuery("");
    setOwnerOpen(false);
    setToast("Your sample listing is live in the catalogue.");
    window.setTimeout(() => document.querySelector("#finds")?.scrollIntoView({ behavior: "smooth" }), 80);
  }

  function importSampleStock() {
    const alreadyLoaded = new Set(offers.map((offer) => offer.id));
    const additions = importedOffers.filter((offer) => !alreadyLoaded.has(offer.id));
    setOffers((current) => {
      const existing = new Set(current.map((offer) => offer.id));
      const newOffers = importedOffers.filter((offer) => !existing.has(offer.id));
      return [...newOffers, ...current];
    });
    setOwnerOpen(false);
    setToast(additions.length > 0 ? `${additions.length} sample Merchant Center listings added.` : "Sample feed already loaded.");
    window.setTimeout(() => document.querySelector("#finds")?.scrollIntoView({ behavior: "smooth" }), 80);
  }

  function openCircular() {
    setCircularOnly(true);
    setCategory("Everything");
    document.querySelector("#finds")?.scrollIntoView({ behavior: "smooth" });
  }

  function selectEvent(eventHref: string, isDemo?: boolean) {
    if (isDemo) {
      setToast("This sample event is just a demo. Event listings are not connected yet.");
      return;
    }
    window.open(eventHref, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="app-shell">
      <div className="announcement-bar">
        <span><Sparkles size={14} /> BLACK FRIDAY, MADE LOCAL</span>
        <i />
        <span>Good finds, already around the corner.</span>
      </div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Local Loop home">
          <span className="brand-mark"><Leaf size={21} /></span>
          <span className="brand-name">local<span>loop</span><small>DUBLIN, IRELAND</small></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#finds">Shop nearby</a>
          <button className={`nav-link${circularOnly ? " active" : ""}`} type="button" onClick={openCircular}>Circular finds</button>
          <a className="nav-link" href="#events">What’s on</a>
        </nav>
        <div className="header-actions">
          <label className="header-location" aria-label="Choose your area">
            <MapPin size={15} />
            <select value={areaName} onChange={(event) => setAreaName(event.target.value)}>
              {areas.map((area) => <option key={area.name}>{area.name}</option>)}
            </select>
            <ChevronDown size={13} />
          </label>
          <button className="button button-owner" type="button" onClick={() => setOwnerOpen(true)}><Plus size={16} /> For shop owners</button>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> YOUR NEIGHBOURHOOD, BETTER STOCKED</div>
            <h1>Find it nearby.<br /><em>Pick it up today.</em></h1>
            <p className="hero-description">Good stuff from good local shops. Discover what’s in stock around Dublin, with a second-life option whenever there’s one.</p>
            <form className="hero-search" onSubmit={(event) => { event.preventDefault(); document.querySelector("#finds")?.scrollIntoView({ behavior: "smooth" }); }}>
              <Search size={20} />
              <input aria-label="Search local products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘headphones’ or ‘coffee’" />
              <button type="submit" aria-label="Search"><ArrowRight size={18} /></button>
            </form>
            <div className="hero-footnote"><span className="mini-check"><Check size={12} /></span> No parcel queue. Just a good local find.</div>
          </div>
          <div className="hero-illustration" aria-label="Illustration of local shops around Dublin">
            <div className="hero-orbit orbit-large" /><div className="hero-orbit orbit-small" />
            <div className="hero-sticker sticker-top"><span className="sticker-icon"><MapPin size={17} /></span><span><b>Right around the corner</b><small>5 shops near {areaName}</small></span></div>
            <div className="hero-bag"><div className="bag-handle" /><div className="bag-face"><Leaf size={52} strokeWidth={1.2} /><span>good<br />things</span></div></div>
            <div className="hero-sprig sprig-one"><Leaf size={56} strokeWidth={1.2} /></div>
            <div className="hero-sprig sprig-two"><Leaf size={37} strokeWidth={1.2} /></div>
            <div className="hero-sticker sticker-bottom"><div className="stacked-dots"><span /><span /><span /></div><span><b>New life, same lovely stuff</b><small>Refurbished · repaired · pre-loved</small></span><ArrowUpRight size={17} /></div>
            <span className="hero-stamp">LOCAL<br />LOOP<br /><span>↗</span></span>
            <div className="hero-ground" />
          </div>
          <div className="hero-scroll-cue"><span>SCROLL FOR GOOD FINDS</span><span className="scroll-line" /></div>
        </section>

        <section className="trust-row" aria-label="Why shop with Local Loop">
          <div><span className="trust-icon"><PackageCheck size={17} /></span><span><b>Ready when you are</b><small>Find stock nearby</small></span></div>
          <i />
          <div><span className="trust-icon"><Leaf size={17} /></span><span><b>Keep good things going</b><small>New and second-life finds</small></span></div>
          <i />
          <div><span className="trust-icon"><Store size={17} /></span><span><b>Meet your local shops</b><small>Independent Dublin retailers</small></span></div>
          <div className="trust-note"><span className="demo-dot" /> SAMPLE INVENTORY FOR THIS DEMO</div>
        </section>

        <section id="finds" className="finds-section section-wrap">
          <div className="section-heading-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> THE GOOD STUFF AROUND YOU</div>
              <h2>Good finds, close by<span className="heading-period">.</span></h2>
              <p className="section-subtitle">Showing local picks around <b>{areaName}</b>. Stock details are sample data.</p>
            </div>
            <div className="heading-side-note"><span className="heading-scribble">↘</span><span>Choose local.<br /><em>Collect on your time.</em></span></div>
          </div>
          <div className="catalog-controls">
            <div className="category-scroll" role="group" aria-label="Filter by category">
              {categories.map((item) => <button key={item} type="button" className={`category-chip${category === item ? " selected" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}
            </div>
            <div className="control-actions">
              <button className={`filter-button${circularOnly ? " filter-active" : ""}`} type="button" onClick={() => setCircularOnly(!circularOnly)} aria-pressed={circularOnly}><Leaf size={16} /> Circular picks</button>
              <button className={`filter-button${inStockOnly ? " filter-active" : ""}`} type="button" onClick={() => setInStockOnly(!inStockOnly)} aria-pressed={inStockOnly}><CircleCheck size={16} /> Available</button>
              <button className="sort-button" type="button" onClick={() => setSortByPrice(!sortByPrice)} aria-label={`Sort by ${sortByPrice ? "distance" : "price"}`}><ArrowDownUp size={15} /> {sortByPrice ? "Price" : "Nearest"}</button>
            </div>
          </div>
          <div className="results-meta">
            <span><b>{matchingOffers.length}</b> nearby finds</span>
            <div className="results-meta-right">
              <span className="demo-stock-note"><span className="demo-dot" /> Demo stock · confirm with the shop</span>
              <div className="view-switch" role="group" aria-label="Search result view">
                <button className={resultsView === "list" ? "view-switch-active" : ""} type="button" aria-pressed={resultsView === "list"} onClick={() => setResultsView("list")}><ListIcon size={14} /> List</button>
                <button className={resultsView === "map" ? "view-switch-active" : ""} type="button" aria-pressed={resultsView === "map"} onClick={() => setResultsView("map")}><MapIcon size={14} /> Map</button>
              </div>
            </div>
          </div>
          {matchingOffers.length > 0 ? (
            resultsView === "map" ? (
              <Suspense fallback={<div className="map-loading-note">Loading the nearby shop map…</div>}>
                <ResultsMap areaName={areaName} center={activeArea} locations={groupedStoreResults} onOpenOffer={setSelectedOffer} />
              </Suspense>
            ) : (
              <div className="offer-grid">
                {matchingOffers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} distance={distanceFrom(activeArea, offer.store)} saved={savedIds.includes(offer.id)} onFavorite={toggleFavorite} onOpen={setSelectedOffer} />
                ))}
              </div>
            )
          ) : (
            <div className="empty-state"><span><Search size={22} /></span><h3>No finds in that search yet</h3><p>Try a different word or clear a filter to see more around {areaName}.</p><button className="button button-secondary" type="button" onClick={() => { setQuery(""); setCategory("Everything"); setCircularOnly(false); setInStockOnly(false); }}>Clear filters</button></div>
          )}
          <div className="inventory-note"><BadgeCheck size={16} /><span><b>Local stock, demo edition.</b> Listings are illustrative and haven’t been confirmed with shops.</span></div>
        </section>

        <section className="circular-section">
          <div className="section-wrap circular-inner">
            <div className="circular-copy">
              <div className="eyebrow"><Leaf size={15} /> THE SECOND-LIFE SHELF</div>
              <h2>Still good.<br /><em>Ready for you.</em></h2>
              <p>Refurbished, repaired, pre-loved and upcycled finds from nearby shops. A little less new, a lot more story.</p>
              <button className="button button-dark" type="button" onClick={openCircular}>Explore circular finds <ArrowRight size={16} /></button>
              <div className="circular-stats"><span><b>{offers.filter((offer) => circularConditions.includes(offer.condition)).length}</b> second-life picks</span><i /> <span><b>5</b> local stockists</span></div>
            </div>
            <div className="circular-shelf">
              <div className="shelf-topline"><span><span className="shelf-star">✳</span> THE LOOP EDIT</span><button type="button" onClick={() => setShowAllCircular((value) => !value)}>{showAllCircular ? "Show less" : "See all"} <ArrowRight size={14} /></button></div>
              <div className="circular-picks-grid">
                {circularOffers.slice(0, showAllCircular ? 4 : 3).map((offer, index) => {
                  const Icon = artIcons[offer.art as keyof typeof artIcons] ?? PackageCheck;
                  const imageSrc = productImageFor(offer);
                  return (
                    <button className={`circular-pick pick-${index + 1}`} type="button" key={offer.id} onClick={() => setSelectedOffer(offer)}>
                      <span className={`circular-pick-art art-${offer.art}${imageSrc ? " has-photo" : ""}`}>
                        {imageSrc && <img className="circular-pick-photo" src={imageSrc} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.remove(); event.currentTarget.parentElement?.classList.remove("has-photo"); }} />}
                        <span className="pick-art-sun" /><Icon size={36} strokeWidth={1.4} />
                      </span>
                      <span className="circular-pick-condition">{conditionLabel[offer.condition]}</span>
                      <b>{offer.title}</b>
                      <span className="circular-pick-bottom"><small>{offer.store.neighbourhood}</small><strong>{formatPrice(offer.price)}</strong></span>
                    </button>
                  );
                })}
              </div>
              <div className="shelf-footnote"><span><Sparkles size={14} /> Good things deserve a few more stories.</span><span>LOCAL LOOP · DUBLIN</span></div>
            </div>
          </div>
        </section>

        <section id="events" className="events-section section-wrap">
          <div className="section-heading-row events-heading">
            <div><div className="eyebrow"><CalendarDays size={15} /> THINGS HAPPENING NEAR YOU</div><h2>Make a day of it<span className="heading-period">.</span></h2><p className="section-subtitle">Good people, useful skills, and a little more life in the things we own.</p></div>
            <a className="text-link" href="https://www.eventbrite.ie/e/sustainable-christmas-fair-at-the-rediscovery-centre-tickets-2002999610755" target="_blank" rel="noreferrer">See the fair details <ArrowUpRight size={16} /></a>
          </div>
          <div className="event-grid">
            {events.map((event) => (
              <article className="event-card" key={event.title}>
                <button className={`event-art ${event.imageTone}`} type="button" onClick={() => selectEvent(event.href, event.isDemo)} aria-label={`Open ${event.title}`}>
                  {event.imageIcon === "sparkles" ? <Sparkles size={37} strokeWidth={1.35} /> : <Flower2 size={37} strokeWidth={1.35} />}
                  <span className="event-art-date">{event.dateLabel}</span>
                  <span className="event-art-sticker">LOCAL<br />LOOP</span>
                </button>
                <div className="event-content">
                  <div className="event-tags">{event.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  <h3>{event.title}</h3>
                  <p><MapPin size={14} /> {event.venue} · {event.neighbourhood}</p>
                  <p><Clock3 size={14} /> {event.dateLabel} · {event.time}</p>
                  <button className="event-link" type="button" onClick={() => selectEvent(event.href, event.isDemo)}>{event.isDemo ? "Demo event" : "Event details"} <ArrowUpRight size={15} /></button>
                </div>
              </article>
            ))}
          </div>
          <div className="event-source-note"><span className="demo-dot" /> One real event listing and one clearly labelled sample event.</div>
        </section>

        <section className="merchant-cta">
          <div className="merchant-cta-art"><span className="cta-circle cta-circle-one" /><span className="cta-circle cta-circle-two" /><Store size={46} strokeWidth={1.1} /><span className="cta-leaf"><Leaf size={32} /></span></div>
          <div className="merchant-cta-copy"><div className="eyebrow"><span className="eyebrow-dot" /> MADE FOR THE SHOPS THAT MAKE A PLACE</div><h2>Your good stock<br /><em>deserves a local crowd.</em></h2><p>Give nearby shoppers another reason to pop in. Add a sample listing and see how Local Loop could make your shelves easier to find.</p></div>
          <div className="merchant-cta-action"><button className="button button-primary" type="button" onClick={() => setOwnerOpen(true)}>Add your stock <ArrowRight size={17} /></button><small>Demo mode · no account needed</small></div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top"><span className="brand-mark"><Leaf size={20} /></span><span className="brand-name">local<span>loop</span><small>DUBLIN, IRELAND</small></span></a>
        <p>Small shops. Good things. Collected nearby.</p>
        <span className="footer-demo">HACKATHON PROTOTYPE · SAMPLE LISTINGS</span>
        <details className="photo-credits">
          <summary>Photo credits · Wikimedia Commons</summary>
          <p>Photos are illustrative demo images, resized and converted to WebP for this layout. They are not verified pictures of a shop’s exact stock. Listed licenses also apply to these adapted images, including ShareAlike terms where shown.</p>
          <ul className="photo-credit-list">
            {imageCredits.map((credit) => (
              <li key={credit.sourceUrl}>
                <b>{credit.product}</b>
                <span> by {credit.creator}</span>
                <a href={credit.sourceUrl} target="_blank" rel="noreferrer">Source: {credit.sourceTitle}</a>
                {credit.licenseUrl ? <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a> : <span>{credit.license}</span>}
              </li>
            ))}
          </ul>
        </details>
      </footer>

      {ownerOpen && <OwnerModal onClose={() => setOwnerOpen(false)} onAdd={addOffer} onImport={importSampleStock} />}
      {selectedOffer && <OfferModal offer={selectedOffer} offers={offers} onClose={() => setSelectedOffer(null)} onOpenAlternative={(offer) => setSelectedOffer(offer)} />}
      {toast && <div className="toast-message" role="status"><span><Check size={15} /></span>{toast}<button type="button" aria-label="Dismiss message" onClick={() => setToast("")}><X size={15} /></button></div>}
    </div>
  );
}

export default App;
