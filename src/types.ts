export type Condition = "new" | "refurbished" | "second-hand" | "repaired" | "upcycled" | "locally-made";
export type Availability = "in_stock" | "low_stock" | "check_with_shop";

export type Store = {
  id: string;
  name: string;
  storeCode?: string;
  address: string;
  neighbourhood: string;
  lat: number;
  lng: number;
  phone?: string;
};

export type LocalOffer = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  compareAt?: number;
  currency: "EUR";
  condition: Condition;
  availability: Availability;
  quantity?: number;
  store: Store;
  art: string;
  lastUpdated: string;
  alternativeIds?: string[];
  source: "demo" | "merchant_center";
  featured?: boolean;
};

export type EventListing = {
  title: string;
  date: string;
  dateLabel: string;
  time: string;
  venue: string;
  neighbourhood: string;
  tags: string[];
  href: string;
  imageTone: string;
  imageIcon: string;
  isDemo?: boolean;
};
