---
title: Analytics Events
type: canonical
domain: engineering
status: active
updated: 2026-11-28
tags:
  - chill-dogs
  - engineering
  - analytics
  - posthog
  - tracking
  - events
related:
  - architecture.md
  - build-and-test-commands.md
  - ../strategy/chill-dogs-context.md
---

# Analytics Events

PostHog setup, event definitions, data-track pattern, and tracking rules for chill-dogs.com.

## Use this when

Wiring analytics events to new components, verifying existing tracking, or understanding what events are defined.

---

## Platform

**PostHog** is the primary analytics and experimentation platform.

- A/B experiments via Feature Flags
- Funnel analysis
- Session recordings
- Keystone event: `amazon_outbound_click`

**Setup:** Set `PUBLIC_POSTHOG_KEY` in `.env` and Vercel environment variables. Optionally set `PUBLIC_POSTHOG_HOST` (defaults to `https://us.i.posthog.com`).

---

## Init rule

`src/components/Analytics.astro` calls `init()` once globally.

**Do not add per-page `init()` calls.** One global init is the pattern.

---

## How tracking works

### `data-track` pattern (click events)

Add `data-track="event_name"` to any HTML element. Additional `data-*` attributes become event properties.

```html
<button
  data-track="hero_cta_click"
  data-page="cooling"
  data-cta="primary"
>
  See Cooling Picks
</button>
```

When the element is clicked, `analytics.ts` captures the event with all `data-*` attributes (excluding `data-track`) as properties.

### `track()` function (programmatic)

Import `track` from `src/scripts/analytics.ts` for non-click events:

```typescript
import { track } from '@scripts/analytics';
track('hero_impression', { page: 'home' });
```

---

## Rhys Approved navigation

Badge links reuse `collector_to_converter_click`, with `data-link-position` set
to `rhys-approved-badge`, the current pathname in `data-from-page`, and the
collection (or About explanation when already on the collection) in `data-to-page`.
Merchant buttons on the collection retain `affiliate_outbound_click` and the
Amazon mirror event, with `page_slug` set to `rhys-approved`. Approval does not
change the merchant destination or the offer stack.

## Defined events

| Event | Trigger | Key Properties |
|---|---|---|
| `amazon_outbound_click` | Click on any `AffiliateLink` component | `asin`, `product_name`, `page_slug`, `position` |
| `hero_cta_click` | Click on a section collector or homepage hero CTA | Section collectors: `page`, `cta` (primary/secondary); homepage: `cta`, `href` |
| `hero_impression` | Homepage hero is 50% visible (IntersectionObserver) | — |
| `collector_to_converter_click` | Click on internal link from collector to converter | `from_slug`, `to_slug` |
| `toc_click` | Click on table of contents link | `anchor`, `page_slug` |
| `pinterest_save_click` | Click on an opt-in Pinterest save card or save button | `page_slug`, `pin_title`, `placement`, `media` |
| `newsletter_cta_click` | Click on a contextual article newsletter CTA | `cta_type`, `topic`, `placement`, `source_page` |
| `email_signup_view` | Email signup form is viewed (35% on screen, once per page view) | `placement`, `signup_id`, `page_slug`, `page_path`, `page_type`, `category` |
| `email_signup_start` | Email field is focused (once per page view) | same as `email_signup_view` |
| `email_signup_submit` | Form submitted; sent with `sendBeacon` so it survives the jump to Buttondown | same as `email_signup_view` |
| `search_query` | User search produces results (fired after 150 ms debounce) | `query`, `result_count`, `filter` |
| `search_result_click` | User clicks a page or product result card from `/search/` | `result_href`, `result_title`, `result_type`, `query` |
| `product_variant_select` | Click on a size/pack/colorway chip in a `ProductVariantPicker` | `product_id`, `variant_axis`, `variant_option`, `page_slug`, `position` |

**Newsletter signup placements.** Every `EmailSignup` form has a `placement` and a `signup_id` (`email-signup-<placement>-<page>`, from `src/utils/email-signup.ts`), carried on all three events and on the Buttondown subscriber's metadata:

| `placement` | Where |
|---|---|
| `footer` | Site footer, on every page except converters |
| `homepage_inline` | Homepage, below the sections |
| `subscribe_page` | `/subscribe/` |
| `article_inline` | Inside an article |

A new placement is added to `SIGNUP_PLACEMENTS`; `src/__tests__/email-signup.test.ts` fails on any `<EmailSignup>` without a valid one. The fireworks article's hand-built callout links to `/subscribe/` and fires `newsletter_cta_click` instead.

Section collector hero events emitted before August 10, 2026 include
`variant: "c"`. The section hero variant system was retired on that date, so
new `hero_cta_click` events from `/cooling/`, `/calming/`, `/comforting/`, and
`/gear/` intentionally omit `variant`. Historical PostHog events keep their
original shape.

---

## AffiliateLink tracking

`AffiliateLink.astro` automatically adds `data-affiliate="true"` to every Amazon outbound link.

Merchant links fire `affiliate_outbound_click`. Amazon links also fire `amazon_outbound_click` through
`data-track-also` during the dashboard migration. Additional properties come from `data-asin`,
`data-product-id`, `data-merchant`, and `data-product-name` attributes.

```astro
<AffiliateLink
  href="https://www.amazon.com/dp/B09XYZ/?tag=chill-dogs-20"
  data-track="affiliate_outbound_click"
  data-track-also="amazon_outbound_click"
  data-merchant="amazon"
  data-product-id="ruffwear-swamp-cooler"
  data-asin="B09XYZ"
  data-product-name="Ruffwear Swamp Cooler"
>
  Buy on Amazon
</AffiliateLink>
```

Never use a plain `<a>` for Amazon links — tracking and rel attributes are enforced by `AffiliateLink.astro`.

### Variant properties

Cards with a size/pack/colorway selector add `variant_option` and `variant_axis` to their affiliate click events, so
variant performance is a breakdown on the existing dashboards rather than a separate event.

Two naming traps: `variant` is already the CTA button style (`primary` / `secondary`), and section hero events before
August 10, 2026 used `variant` for the retired A/B system. Product variants are always `variant_option` /
`variant_axis`, never `variant`.

The selector chips themselves are plain links with no `data-track` — only the CTAs fire affiliate events, so a card
with a picker and a card without produce comparable click counts. See
[`product-variants.md`](product-variants.md).

---

## Collector-to-converter tracking

Internal links from collector pages to converter pages should include:

```html
<a
  href={ROUTES.coolingMats}
  data-track="collector_to_converter_click"
  data-from-slug="/cooling/keep-dog-cool-in-car/"
  data-to-slug="/cooling/cooling-mats/"
>
  Best Cooling Mats
</a>
```

---

## What to preserve

When editing existing components, always preserve:
- `data-track` attributes
- `data-asin` attributes
- `data-product-name` attributes
- `data-affiliate="true"` on all Amazon links
- `data-from-slug` and `data-to-slug` on collector-to-converter links

Removing tracking attributes breaks the analytics funnel.

---

## Related knowledge

- [`architecture.md`](architecture.md) — PostHog setup and environment variables
- [`../affiliate/amazon-associates-rules.md`](../affiliate/amazon-associates-rules.md) — AffiliateLink component rules
- [`../strategy/chill-dogs-context.md`](../strategy/chill-dogs-context.md) — Keystone metric context
