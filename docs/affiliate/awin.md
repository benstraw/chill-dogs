---
title: Awin Affiliate Program
type: canonical
domain: affiliate
status: active
updated: 2026-12-05
tags:
  - chill-dogs
  - affiliate
  - awin
  - aorkuler
  - wondercide
related:
  - amazon-associates-rules.md
  - product-data-rules.md
  - disclosure-rules.md
---

# Awin

## Use this when

Adding or changing an Awin link (Aorkuler, Wondercide), or adding another Awin advertiser.

Awin is an affiliate network (like Impact, which carries Chewy). Chill-Dogs joined it in
November 2026 to get paid on Aorkuler sales. Live advertisers: Aorkuler (`69556`) and Wondercide
(`102533`, 5%, 30-day window, joined 2026-12-04). The list in code is `awinMerchants()` in
`src/data/products/merchants.ts`; the status of pending programs is in the KB note on Awin.

- **Publisher id** `awinaffid=3019981` (account "Chill-Dogs"). **Aorkuler advertiser id** `awinmid=69556`.
- **How a link works:** `https://www.awin1.com/cread.php?awinmid=<advertiser>&awinaffid=<publisher>&ued=<url-encoded destination>`. The `ued` value is where the reader lands.
- **Make a link:** Awin dashboard, Toolbox, Link Builder. Pick the advertiser, paste the destination page, Generate link, copy the URL tab. Any page on the advertiser's site works once the program is joined.
- **In the repo:** `src/data/affiliate/awin.ts` holds the publisher id, `awinDeepLink()` and `buildAwinOffer(merchant, destinationUrl)`. Any destination page on a joined advertiser's site works, so no Link Builder trip is needed per product. The click URL is the Awin link; the raw page is the offer's `canonicalUrl`, which is what structured data uses (never put a tracking link in schema). Aorkuler: `AORKULER_AWIN_URL` in `src/data/tracking-products.ts`. Wondercide: `wondercideOffer()` in `src/data/flea-tick-products.ts`.
- **Rendering:** `MerchantAffiliateLink` already handles it: `rel="sponsored noopener noreferrer"`, `data-merchant`, `data-network="awin"`, event `affiliate_outbound_click` (no `amazon_outbound_click` alias). Direct-brand offers sort first (`displayOrder` 0), then Amazon, then Chewy.
- **Never link an Awin merchant's own site directly.** `site-sweep.test.ts` fails on it; even a citation to the brand's page goes through `buildAwinOffer()` and `MerchantAffiliateLink` (see the Wondercide source in `safety-natural-flea-and-tick-prevention-for-dogs.mdx`).

## Adding another Awin advertiser

1. `src/data/products/types.ts`: add the id to `MerchantId` and a one-line `<Name>Offer` (`extends AwinOfferBase`) to the `AwinOffer` union.
2. `src/data/products/merchants.ts`: one entry with `network: 'awin'`, `awinAdvertiserId`, `homepage`, `blurb`, `displayOrder: 0` and `ctaCopy` ("Buy direct from X").
3. On the product record, add `buildAwinOffer('<id>', '<product page url>')` to `offers`. If the card hand-labels merchants (like `FleaTickProductCard`), make sure it falls back to `merchants[offer.merchant].ctaCopy` rather than assuming Chewy.
4. Run `bun run test`. That is all: the disclosure warning, `/affiliate-disclosure/` merchant list, footer line, button color (`data-network='awin'` in `src/styles/cta.css`) and link checks read the registry. Give a merchant its own button colors only if wanted, in `cta.css` AFTER the network block (`cta-merchant-styles.test.ts` guards the order).

Do not reuse the `aorkuler` merchant for another brand.

## Disclosure and the IAB link

Awin advertisers (Wondercide's welcome email, 2026-12-04) ask publishers to link to http://paidforadvertising.com/ . It is linked **once on `/affiliate-disclosure/` and once in the footer's affiliate block**, not in each page's `Disclosure` warning: the warning stays short and links to the full disclosure. The constant is `PAID_FOR_ADVERTISING_URL`. The link is not an affiliate link, so it is not `sponsored`.

## Publisher MasterTag

`src/components/AwinMasterTag.astro` (mounted in `BaseLayout`) loads `https://www.dwin1.com/3019981.js`. It is **off by default**: set `PUBLIC_AWIN_MASTERTAG=true` in Vercel (production) to enable it. It skips localhost, private IPs and `.vercel.app`. Before enabling, open Awin **Toolbox > Publisher MasterTag** and leave the link converter and auto-disclosure plugins off, since they could rewrite the Amazon, Chewy and Awin links built here and duplicate our own disclosure. After enabling, confirm `affiliate_outbound_click` still reports the right `merchant` in PostHog.

- **Not yet known:** commission rate, cookie window, payout threshold, and whether Awin allows the Amazon link beside it (the page shows both offers). Check the Aorkuler program terms in the Awin dashboard.

---

## Related knowledge

- [`product-data-rules.md`](product-data-rules.md) — Where product and offer data lives
- [`disclosure-rules.md`](disclosure-rules.md) — Where disclosure must appear
- [`amazon-associates-rules.md`](amazon-associates-rules.md) — The Amazon half of the Aorkuler offer stack
