# Local Loop

A hackathon prototype for discovering nearby Dublin stock, circular alternatives, and local sustainability events. All inventory in the prototype is demo data and is not connected to Google or verified with shops.

See [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) for the hackathon pitch, audience, ROPO rationale, and demo walkthrough.

**Built as part of:** [Codex Community Night — Dublin Builder Night 2026](https://codex-dublin-builder-night-2026.sorrrraaaaaaaa.chatgpt.site/)

**Live demo:** [local-loop-dublin.adrian-account-638.workers.dev](https://local-loop-dublin.adrian-account-638.workers.dev)

![Local Loop demo showing nearby Dublin products and shops](https://github.com/user-attachments/assets/c1c24439-da89-4a73-88d3-d8d4809bb55c)

## Run locally

```sh
npm install
npm run dev
```

## Deploy to Cloudflare Workers Static Assets

The demo is a static single-page app, so Cloudflare Workers Static Assets can host it without a backend. Static asset requests are free on Cloudflare's Workers Free plan. Sign in once with the Cloudflare CLI, then deploy:

```sh
npm run deploy:cf
```

The deploy command builds `dist/` and publishes it as an assets-only Worker named `local-loop-dublin`. The first deployment requires `cf auth login`; Cloudflare prints the public `workers.dev` URL after deployment.

## Prototype notes

- Search and filters work against a local product catalogue.
- The neighbourhood selector recalculates approximate distances from sample shop coordinates.
- Search results can switch between product cards and an interactive nearby-shop map, with matching finds, distances, and directions for each stockist.
- The map uses MapLibre GL JS with OpenFreeMap vector tiles and visible OpenStreetMap attribution.
- Product details include a Google Maps directions link and any explicitly linked circular alternatives.
- “Add stock” adds a listing in the current browser session; “Load sample Merchant Center stock” adds a fixture and does not connect to an account.
- Product photos are representative Wikimedia Commons images for the demo. Open the “Photo credits” list in the footer for source and license details; images have been resized and converted to WebP under their listed license terms.
- Google Merchant API integration, authentication, live inventory, bookings, checkout, and event ingestion are not implemented.
