import type { LocalOffer } from "./types";

const productImages: Record<string, string> = {
  "headphones-new": "/products/headphones-new.webp",
  "headphones-refurb": "/products/headphones-refurb.webp",
  "coffee-kit": "/products/coffee-kit.webp",
  "moka-pot-loved": "/products/moka-pot-loved.webp",
  "city-bike-new": "/products/city-bike-new.webp",
  "city-bike-renewed": "/products/city-bike-renewed.webp",
  "wool-beanie": "/products/wool-beanie.webp",
  "denim-jacket": "/products/denim-jacket.webp",
  "wooden-blocks-new": "/products/wooden-blocks-new.webp",
  "wooden-blocks-loved": "/products/wooden-blocks-loved.webp",
  "desk-lamp": "/products/desk-lamp.webp",
  "woven-tote": "/products/woven-tote.webp",
  "speaker-renewed": "/products/speaker-renewed.webp",
  "repair-kit": "/products/repair-kit.webp",
  "thermos-loved": "/products/thermos-loved.webp",
  "sample-feed-journal": "/products/sample-feed-journal.webp",
  "sample-feed-carryall": "/products/sample-feed-carryall.webp",
  "sample-feed-planter": "/products/sample-feed-planter.webp",
};

const categoryImages: Record<string, string> = {
  Tech: productImages["headphones-new"],
  Home: productImages["desk-lamp"],
  Clothing: productImages["wool-beanie"],
  Bikes: productImages["city-bike-new"],
  Kids: productImages["wooden-blocks-new"],
  Outdoors: productImages["thermos-loved"],
};

export function productImageFor(offer: LocalOffer) {
  return productImages[offer.id] ?? categoryImages[offer.category];
}
