# Local Loop Dublin

## One-line pitch

**Local Loop helps Dublin shoppers discover what nearby independent shops have today, compare new products with circular alternatives, and turn online browsing into in-store visits and purchases.**

**Built as part of:** [Codex Community Night — Dublin Builder Night 2026](https://codex-dublin-builder-night-2026.sorrrraaaaaaaa.chatgpt.site/)

**Live demo:** [local-loop-dublin.adrian-account-638.workers.dev](https://local-loop-dublin.adrian-account-638.workers.dev)

## What we built

Local Loop is a responsive prototype for Greater Dublin that brings local product discovery, circular shopping, and community events into one place. Shoppers can search and filter a neighbourhood catalogue by category, availability, and condition; compare approximate distance and price; view refurbished, repaired, pre-loved, upcycled, or locally made alternatives; and open directions to a shop.

Shop owners can add a sample listing or load a sample Merchant Center feed. The prototype also highlights local circularity events, including the Sustainable Christmas Fair at the Rediscovery Centre in Ballymun.

Inventory and shop listings in the demo are illustrative, not verified live stock. The prototype does not connect to Google or process purchases.

## Who it is for

- **Local shoppers** who want immediate availability and the option to collect from a nearby shop.
- **Independent retailers and repair, reuse, and resale businesses** that want more local discovery and store visits, including businesses whose products are hard to find through large online marketplaces.
- **Circularity groups and event organisers** who want residents to discover repair, reuse, and sustainable shopping activities nearby.

## Why ROPO matters

ROPO means **Research Online, Purchase Offline**. A shopper researches an item online, then visits a physical store to see, collect, or buy it. Local Loop is designed to support this journey: it makes nearby stock, price, condition, and directions visible before the shopper leaves home, helping digital discovery lead to footfall and sales for local businesses.

The experience also puts circular choices alongside new products. A shopper looking for headphones, a bike, or home goods can discover a refurbished, repaired, or pre-loved option from a local business. That gives circular businesses visibility at the moment of consideration and keeps more of the shopping journey in the local economy. Local pickup can avoid an individual delivery when the customer chooses it; the demo does not claim a quantified carbon saving.

## What you can demo

1. Search for a product such as **headphones** and see nearby sample offers with prices, condition, stock labels, shop names, and approximate distances.
2. Open an offer to see its details, a linked circular alternative, and directions to the sample shop.
3. Change the neighbourhood or try category, circular-only, availability, and sort controls.
4. Open **For shop owners**, add a listing to the session, or load the three-item sample Merchant Center feed.
5. Browse the events section and open the Rediscovery Centre fair listing.

## Demo setup and next step

Run `npm install` and `npm run dev`. The sample data makes the experience demoable without merchant credentials. A future version could connect merchants’ consented inventory feeds and keep availability fresh; the current prototype does not implement live Google Merchant Center or Business Profile integration.
