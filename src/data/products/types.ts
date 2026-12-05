/** Add an Awin advertiser here, then in merchants.ts. Nothing else is required (docs/affiliate/awin.md). */
export type MerchantId = 'amazon' | 'chewy' | 'aorkuler' | 'wondercide';

/** The affiliate network a merchant's links are tracked through. */
export type MerchantNetwork = 'amazon' | 'impact' | 'awin';

export type OfferStatus = 'active' | 'candidate' | 'unavailable';

interface AffiliateOfferBase {
  merchant: MerchantId;
  url: string;
  label?: string;
  canonicalUrl?: string;
  merchantProductId?: string;
  status?: OfferStatus;
  addedAt?: string;
}

export interface AmazonOffer extends AffiliateOfferBase {
  merchant: 'amazon';
  asin: string;
}

export interface ChewyOffer extends AffiliateOfferBase {
  merchant: 'chewy';
}

/**
 * A direct-from-brand offer tracked through Awin (see docs/affiliate/awin.md). The brand
 * sells its own line, so there is no ASIN or catalog id to carry; `url` is the tracked
 * affiliate link and `canonicalUrl` the raw product page. Build one with
 * `buildAwinOffer()` in src/data/affiliate/awin.ts, never by hand.
 */
interface AwinOfferBase extends AffiliateOfferBase {
  canonicalUrl: string;
}

export interface AorkulerOffer extends AwinOfferBase {
  merchant: 'aorkuler';
}

export interface WondercideOffer extends AwinOfferBase {
  merchant: 'wondercide';
}

export type AwinOffer = AorkulerOffer | WondercideOffer;

export type AffiliateOffer = AmazonOffer | ChewyOffer | AwinOffer;

export interface ProviderMetadata {
  readonly fetchedAt: string;
  readonly provider: string;
  readonly title?: string;
  readonly imageUrl?: string;
}

export interface ProductImage {
  src: string;
  alt: string;
}

/**
 * Records that this product was genuinely used, not just researched.
 *
 * Presence of this field is what licenses first-hand copy ("we tested",
 * "in our testing") for a product; without it, copy stays research-based.
 * See docs/writing/product-copy-rules.md.
 */
export interface HandsOnReview {
  /** When the product was first used, as `YYYY-MM` or `YYYY-MM-DD`. */
  readonly since: string;
  /** What was actually done with it — the substantiation behind the claim. */
  readonly note: string;
}

export interface ProductEditorialFields {
  readonly id: string;
  readonly name: string;
  readonly bullets: readonly string[];
  readonly image?: ProductImage;
  readonly images?: readonly ProductImage[];
  readonly signalNote?: string;
  readonly subscriptionNote?: string;
  readonly note?: string;
  /** Set only when the product was actually handled. See `HandsOnReview`. */
  readonly handsOn?: HandsOnReview;
}

/**
 * The dimension a product's variants vary along. One axis per product — a
 * product that varies along two (size and scent) is out of scope for now.
 */
export interface ProductVariantAxis {
  /** Stable key: 'dog-size', 'pack-count', 'scent', 'color'. */
  readonly id: string;
  /** Selector heading, e.g. "Size". */
  readonly label: string;
  /** Optional line under the heading, e.g. "Measure back length before ordering". */
  readonly hint?: string;
}

/**
 * One buyable option of a product. Each variant is its own merchant listing, so
 * it carries its own offers — a different ASIN, and possibly a different
 * merchant mix from the default.
 */
export interface ProductVariant {
  /** Unique within the product, e.g. 'x-small'. */
  readonly id: string;
  /** Selector chip text. Keep it short — it has to fit a card at 390px. */
  readonly label: string;
  /** Fuller wording for the accessible name, e.g. "X-Small, 12 inch back length". */
  readonly longLabel?: string;
  readonly offers: readonly AffiliateOffer[];
  /** Only when the variant genuinely looks different — colorways. */
  readonly image?: ProductImage;
  /** Variant-specific caution shown while this option is selected. */
  readonly note?: string;
  readonly status?: OfferStatus;
}

export interface ProductVariantGroup {
  readonly axis: ProductVariantAxis;
  readonly defaultVariantId: string;
  readonly variants: readonly ProductVariant[];
}

export interface OfferBackedProduct extends ProductEditorialFields {
  readonly asin?: string;
  readonly amazonUrl?: string;
  /**
   * The offers for the *default* variant. Variant offers live on
   * `variantGroup.variants[].offers` and deliberately never land here — every
   * product card renders this array directly, so widening it would grow a
   * button per variant on every card on the site.
   */
  readonly offers?: readonly AffiliateOffer[];
  readonly variantGroup?: ProductVariantGroup;
}
