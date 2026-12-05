import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { emergencyProducts } from '../data/emergency-products';
import { fleaTickConverterPages } from '../data/flea-tick-converter-pages';
import { fleaTickProducts } from '../data/flea-tick-products';
import { productCatalogItems, type ProductCatalogItem } from '../data/product-catalog';
import { buildProductPageMap } from '../data/product-page-map';
import { getAmazonOfferEntries, getOffers, getPrimaryOffer, getRequiredPrimaryOffer } from '../data/products/offers';
import { ROUTES } from '../data/routes';
import { RHYS_APPROVED_PRODUCT_IDS, RHYS_APPROVED_REVIEWS, rhysApprovedProductId } from '../data/products/rhys-approved';
import type { AffiliateOffer, ProviderMetadata } from '../data/products/types';

describe('multi-merchant product offers', () => {
  it('resolves the approved collection against real products and canonical aliases', () => {
    expect(new Set(RHYS_APPROVED_PRODUCT_IDS).size).toBe(7);
    for (const id of RHYS_APPROVED_PRODUCT_IDS) {
      const product = productCatalogItems.find((p) => p.id === id);
      expect(product, id).toBeDefined();
      expect(getOffers(product!)).not.toHaveLength(0);
      expect(rhysApprovedProductId(product!)).toBe(id);
    }
    expect(rhysApprovedProductId('ohmo-spill-proof-bowl')).toBe('ohmo-spill-proof-dog-bowl');
    expect(rhysApprovedProductId({ id: 'second-card', shopPageId: 'ohmo-spill-proof-dog-bowl' })).toBe('ohmo-spill-proof-dog-bowl');
    for (const id of ['thundershirt-classic', 'greenies-calming-chews', 'lukito-licking-mat', 'k9-ballistics-armored-crate-bed', 'k9-ballistics-ripstop-oval-bolster-bed', 'missing-product']) {
      expect(rhysApprovedProductId(id)).toBeUndefined();
    }
    expect(RHYS_APPROVED_REVIEWS[ROUTES.fiCollarReview]).toBe('fi-series-3-plus');
    expect(RHYS_APPROVED_REVIEWS[ROUTES.aorkulerReview]).toBe('aorkuler-pet-tracker');
    expect(RHYS_APPROVED_REVIEWS[ROUTES.roadTrip]).toBeUndefined();
  });
  it('gives every catalog product at least one offer', () => {
    for (const product of productCatalogItems) {
      expect(getOffers(product), `${product.id} has no offers`).not.toHaveLength(0);
    }
  });

  it('keeps the Amazon affiliate tag on every Amazon offer', () => {
    const amazonOffers = productCatalogItems.flatMap((product) =>
      getOffers(product)
        .filter((offer) => offer.merchant === 'amazon')
        .map((offer) => ({ id: product.id, url: offer.url }))
    );
    expect(amazonOffers.length, 'no Amazon offers to check').toBeGreaterThan(0);
    for (const { id, url } of amazonOffers) {
      expect(url, `${id} missing Amazon tag`).toContain('tag=chill-dogs-20');
    }
  });

  it('keeps Chewy product IDs optional while requiring a Chewy URL shape when present', () => {
    for (const product of productCatalogItems) {
      for (const offer of getOffers(product)) {
        if (offer.merchant === 'chewy') {
          expect(() => new URL(offer.url)).not.toThrow();
          const { hostname } = new URL(offer.url);
          expect(hostname.endsWith('chewy.com') || hostname.endsWith('chewy.sjv.io')).toBe(true);
        }
      }
    }
  });

  it('prefers Amazon when a product has Amazon and Chewy offers', () => {
    const offers: AffiliateOffer[] = [
      { merchant: 'chewy', url: 'https://www.chewy.com/example/dp/123', status: 'active' },
      {
        merchant: 'amazon',
        asin: 'B000TEST',
        merchantProductId: 'B000TEST',
        url: 'https://www.amazon.com/dp/B000TEST/?tag=chill-dogs-20',
        status: 'active',
      },
    ];

    const product = {
      id: 'dual-offer-product',
      name: 'Dual Offer Product',
      bullets: ['One'],
      offers,
    };

    expect(getPrimaryOffer(product)?.merchant).toBe('amazon');
  });

  it('supports Chewy-only products without ASINs or Amazon URLs', () => {
    const product = {
      id: 'chewy-only-product',
      name: 'Chewy Only Product',
      bullets: ['One', 'Two', 'Three'],
      offers: [
        {
          merchant: 'chewy' as const,
          url: 'https://www.chewy.com/example/dp/123',
          canonicalUrl: 'https://www.chewy.com/example/dp/123',
          status: 'active' as const,
        },
      ],
    };

    expect(getOffers(product)).toHaveLength(1);
    expect(getPrimaryOffer(product)?.merchant).toBe('chewy');
    expect(getRequiredPrimaryOffer(product).url).toBe('https://www.chewy.com/example/dp/123');
    expect(getAmazonOfferEntries([product])).toEqual([]);
  });

  it('returns the same Amazon ASIN set as the legacy catalog fields', () => {
    const legacyAsins = [
      ...new Set(productCatalogItems.map((product) => product.asin).filter((asin): asin is string => Boolean(asin))),
    ].sort((a, b) => a.localeCompare(b));
    const offerAsins = getAmazonOfferEntries(productCatalogItems).map((entry) => entry.asin);

    expect(offerAsins).toEqual(legacyAsins);
  });

  it('tracks which products have Chewy offers', () => {
    const withChewy = productCatalogItems.filter(
      (product) => getOffers(product).some((offer) => offer.merchant === 'chewy'),
    );

    expect(withChewy.length).toBeGreaterThanOrEqual(1);
    for (const product of withChewy) {
      const chewyOffer = getOffers(product).find((o) => o.merchant === 'chewy');
      expect(() => new URL(chewyOffer!.url)).not.toThrow();
    }
  });

  it('wires the requested snake-bite kit Chewy offers into the emergency catalog with affiliate URLs', () => {
    const expectedChewyCanonicalUrlsById = {
      'canine-canyon-rover-rescue-carry-harness': 'https://www.chewy.com/canine-canyon-rover-rescue-dog-carry/dp/2103910',
      'ruffwear-backtrak-evacuation-kit': 'https://www.chewy.com/ruffwear-backtrak-evacuation-kit-dog/dp/3588422',
      'non-stop-dogwear-dog-rescue-sling': 'https://www.chewy.com/non-stop-dogwear-dog-rescue-sling/dp/3598582',
      'adventure-dog-medical-kit-vet-in-a-box': 'https://www.chewy.com/adventure-medical-kits-adventure-dog/dp/250995',
      'adventure-medical-me-and-my-dog-kit': 'https://www.chewy.com/adventure-medical-kits-dog-series-me/dp/250997',
      'adventure-medical-trail-dog-kit': 'https://www.chewy.com/adventure-medical-kits-dog-series/dp/250999',
      'kurgo-50-piece-dog-first-aid-kit': 'https://www.chewy.com/kurgo-first-aid-kit-dogs-cats/dp/56782',
      'kurgo-rsg-first-aid-kit': 'https://www.chewy.com/kurgo-rsg-first-aid-kit-dogs/dp/207876',
      'mendota-products-large-slip-lead': 'https://www.chewy.com/mendota-products-large-slip-confetti/dp/144722',
      'water-woods-braided-rope-slip-dog-lead': 'https://www.chewy.com/water-woods-braided-rope-slip-dog/dp/650214',
    } satisfies Record<string, string>;

    for (const [productId, canonicalUrl] of Object.entries(expectedChewyCanonicalUrlsById)) {
      const product = emergencyProducts.find((entry) => entry.id === productId);
      expect(product, `${productId} missing from emergency products`).toBeTruthy();
      const chewyOffer = product && getOffers(product).find((offer) => offer.merchant === 'chewy');
      expect(chewyOffer, `${productId} missing Chewy offer`).toBeTruthy();
      expect(() => new URL(chewyOffer!.url), `${productId} Chewy url is not a valid URL`).not.toThrow();
      expect(chewyOffer!.url, `${productId} Chewy url must be an affiliate link, not a raw chewy.com URL`).toMatch(/^https:\/\/chewy\.sjv\.io\//);
      expect(chewyOffer!.canonicalUrl, `${productId} canonicalUrl must be the raw Chewy product URL`).toBe(canonicalUrl);
    }
  });

  it('wires flea-and-tick offers into the safety catalog with valid affiliate URLs', () => {
    const expectedOfferIds = [
      'vectra-3d-xl-95-plus',
      'udyoude-flea-collar-large-2pack',
      'wondercide-spray-lemongrass-32oz',
      'natures-dome-peppermint-spray',
      'isabellas-clearly-natural-spray',
      'pure-natural-pet-spray',
      'wondercide-shampoo-amazon',
      'trihood-flea-tick-tag',
      'rinseroo-original',
    ];

    for (const productId of expectedOfferIds) {
      const product = fleaTickProducts.find((entry) => entry.id === productId);
      expect(product, `${productId} missing from flea/tick products`).toBeTruthy();
      expect(getOffers(product!), `${productId} has no offers`).not.toHaveLength(0);

      for (const offer of getOffers(product!)) {
        expect(() => new URL(offer.url), `${productId} has invalid offer url`).not.toThrow();
        if (offer.merchant === 'amazon') {
          expect(offer.url).toContain('tag=chill-dogs-20');
        }
        if (offer.merchant === 'chewy') {
          expect(offer.url).toMatch(/^https:\/\/chewy\.sjv\.io\//);
          expect(offer.canonicalUrl).toContain('https://www.chewy.com/');
        }
      }
    }
  });

  it('wires the requested Chewy grooming and tick-tool offers into the flea/tick catalog', () => {
    const expectedChewyCanonicalUrlsById = {
      'natures-dome-peppermint-spray': 'https://www.chewy.com/natures-dome-peppermint-flea-tick/dp/3684310',
      'duty-mitt-flea-tick-mitt': 'https://www.chewy.com/duty-mitt-tick-flea-repellent-mitt/dp/3976198',
      'tweezerman-precision-flea-comb': 'https://www.chewy.com/tweezerman-precision-single-row-flea/dp/3969334',
      'wahl-flea-finishing-comb': 'https://www.chewy.com/wahl-flea-finishing-dog-comb/dp/3514926',
      'tweezerman-tick-removal-kit': 'https://www.chewy.com/tweezerman-tick-removal-kit-dogs/dp/3969342',
      'tweezerman-tick-tweezer': 'https://www.chewy.com/tweezerman-tick-removal-tweezer-pets/dp/1522510',
      'tickcheck-premium-tick-kit': 'https://www.chewy.com/tickcheck-premium-dog-tick-removal/dp/352001',
      'tickcheck-remover-spoon': 'https://www.chewy.com/tickcheck-remover-spoon-tick-id-card/dp/352007',
    } satisfies Record<string, string>;

    // Chewy-listed products that also carry an Amazon offer. Everything else in the
    // map above must stay Chewy-only.
    const alsoOnAmazonById = {
      'tweezerman-precision-flea-comb': 'B0GK34GTCC',
      'wahl-flea-finishing-comb': 'B079SYNQQ5',
      'tweezerman-tick-removal-kit': 'B0GK3BSK56',
      'tweezerman-tick-tweezer': 'B0D236JZGJ',
      'tickcheck-premium-tick-kit': 'B075DKL3Z6',
      'tickcheck-remover-spoon': 'B07K4F66LH',
    } satisfies Record<string, string>;

    const config = fleaTickConverterPages['best-flea-and-tick-products-for-dogs'];

    for (const [productId, canonicalUrl] of Object.entries(expectedChewyCanonicalUrlsById)) {
      const product = fleaTickProducts.find((entry) => entry.id === productId);
      expect(product, `${productId} missing from flea/tick products`).toBeTruthy();
      expect(productCatalogItems.find((entry) => entry.id === productId), `${productId} missing from product catalog`).toBeTruthy();
      expect(product?.image?.src, `${productId} missing product image`).toMatch(/^https:\/\//);
      expect(product?.image?.alt, `${productId} missing image alt text`).not.toBe('');
      expect(config.itemListSchema?.productIds, `${productId} missing from ItemList schema`).toContain(productId);

      const offers = getOffers(product!);
      const chewyOffer = offers.find((offer) => offer.merchant === 'chewy');
      expect(chewyOffer, `${productId} missing Chewy offer`).toBeTruthy();
      expect(chewyOffer!.url, `${productId} Chewy url must be an affiliate link`).toMatch(/^https:\/\/chewy\.sjv\.io\//);
      expect(chewyOffer!.canonicalUrl, `${productId} canonicalUrl must be the raw Chewy product URL`).toBe(canonicalUrl);

      const expectedAsin = (alsoOnAmazonById as Record<string, string | undefined>)[productId];

      if (expectedAsin) {
        expect(offers, `${productId} should offer both Amazon and Chewy`).toHaveLength(2);
        expect(offers[0]?.merchant, `${productId} should lead with the Amazon offer`).toBe('amazon');
        expect(product?.asin, `${productId} should carry its Amazon ASIN`).toBe(expectedAsin);
      } else {
        expect(offers, `${productId} should be a Chewy-only offer`).toHaveLength(1);
        expect(product?.asin, `${productId} should not carry an ASIN`).toBeUndefined();
      }
    }
  });

  it('leads the bath-tools page with Rinseroo on its Amazon offer alone', () => {
    const config = fleaTickConverterPages['dog-bath-tools'];
    const rinseSetups = config.blocks.find(
      (block) => block.kind === 'product_section' && block.id === 'rinse-setups'
    );

    if (rinseSetups?.kind !== 'product_section') {
      throw new Error('Missing rinse-setups product section');
    }

    expect(rinseSetups.productIds[0]).toBe('rinseroo-original');
    expect(config.itemListSchema?.productIds[0]).toBe('rinseroo-original');

    const rinseroo = fleaTickProducts.find((entry) => entry.id === 'rinseroo-original');
    expect(rinseroo, 'rinseroo-original missing from flea/tick products').toBeTruthy();

    // The Chewy listing is the showerhead version, not the tub-faucet slip-on the card shows,
    // so per issue #348 this record stands on its Amazon offer alone.
    const offers = getOffers(rinseroo!);
    expect(offers.map((offer) => offer.merchant)).toEqual(['amazon']);
    expect(offers.find((offer) => offer.merchant === 'amazon')?.asin).toBe('B0CSF2LLS3');

    // Carried by both the bath-tools converter and the inline article link.
    expect(buildProductPageMap()['rinseroo-original']).toEqual([
      { label: 'Dog Bath Tools', href: ROUTES.fleaSeasonBathTools },
      { label: 'Natural Flea and Tick Prevention for Dogs', href: ROUTES.naturalFleaTickPrevention },
    ]);
  });

  it('keeps every bath-tools product image-backed, merchant-linked, and in the ItemList schema', () => {
    const config = fleaTickConverterPages['dog-bath-tools'];
    const sectionIds = config.blocks
      .filter((block) => block.kind === 'product_section')
      .flatMap((block) => (block.kind === 'product_section' ? block.productIds : []));

    expect(sectionIds).toHaveLength(27);
    expect(new Set(sectionIds).size, 'bath-tools products must be unique across sections').toBe(sectionIds.length);
    expect(config.itemListSchema?.productIds).toEqual(sectionIds);

    for (const id of sectionIds) {
      const product = fleaTickProducts.find((entry) => entry.id === id);
      expect(product, `${id} missing from flea/tick products`).toBeTruthy();
      // Chewy-exclusive records are image-backed from Chewy's CDN rather than Amazon's.
      expect(product!.image?.src, `${id} needs an image`).toMatch(
        /^https:\/\/(m\.media-amazon\.com\/images|image\.chewy\.com)\//
      );
      expect(product!.image?.alt, `${id} needs image alt text`).toBeTruthy();
      expect(product!.bullets.length, `${id} needs bullets`).toBeGreaterThan(0);

      const offers = getOffers(product!);
      expect(offers.length, `${id} needs at least one merchant offer`).toBeGreaterThan(0);

      const amazon = offers.find((offer) => offer.merchant === 'amazon');
      if (amazon) {
        expect(amazon.url, `${id} needs a tagged Amazon offer`).toContain('tag=chill-dogs-20');
        expect(amazon.asin, `${id} needs an ASIN`).toBe(product!.asin);
      } else {
        // No Amazon listing we could match exactly, so the record must stand on its Chewy offer
        // and must not carry a stray ASIN or legacy Amazon URL.
        expect(
          offers.some((offer) => offer.merchant === 'chewy'),
          `${id} has no Amazon offer, so it needs a Chewy offer`
        ).toBe(true);
        expect(product!.asin, `${id} is Chewy-only and must not carry an ASIN`).toBeUndefined();
        expect(product!.amazonUrl, `${id} is Chewy-only and must not carry an Amazon URL`).toBeUndefined();
      }
    }
  });

  it('starts each bath-tools section at the running product position', () => {
    const config = fleaTickConverterPages['dog-bath-tools'];
    let expectedOffset = 0;

    for (const block of config.blocks) {
      if (block.kind !== 'product_section') continue;
      expect(block.positionOffset, `${block.id} positionOffset`).toBe(expectedOffset);
      expectedOffset += block.productIds.length;
    }
  });

  it('offers the Wondercide shampoo direct (Awin), on Amazon and on Chewy', () => {
    const shampoo = fleaTickProducts.find((entry) => entry.id === 'wondercide-shampoo-amazon');
    expect(shampoo, 'wondercide-shampoo-amazon missing from flea/tick products').toBeTruthy();

    const offers = getOffers(shampoo!);
    expect(offers.map((offer) => offer.merchant)).toEqual(['wondercide', 'amazon', 'chewy']);
    expect(offers.find((offer) => offer.merchant === 'amazon')?.asin).toBe('B09WLSNZZC');

    const direct = offers.find((offer) => offer.merchant === 'wondercide');
    expect(direct!.url).toMatch(/^https:\/\/www\.awin1\.com\/cread\.php\?awinmid=102533&awinaffid=3019981&ued=/);
    expect(direct!.canonicalUrl).toMatch(/^https:\/\/www\.wondercide\.com\/products\//);

    const chewy = offers.find((offer) => offer.merchant === 'chewy');
    expect(chewy!.url).toMatch(/^https:\/\/chewy\.sjv\.io\//);
    expect(chewy!.canonicalUrl).toBe('https://www.chewy.com/wondercide-flea-tick-peppermint-cat/dp/639662');
  });

  it('keeps the refreshed natural spray and oil lineup complete and image-backed', () => {
    const expectedProductIds = [
      'wondercide-spray-lemongrass-32oz',
      'natures-dome-peppermint-spray',
      'isabellas-clearly-natural-spray',
      'pure-natural-pet-spray',
      'ortho-pawz-natural-flea-tick-spray',
      'duty-mitt-flea-tick-mitt',
    ];
    const config = fleaTickConverterPages['best-flea-and-tick-products-for-dogs'];
    const spraySection = config.blocks.find((block) => block.kind === 'product_section' && block.id === 'sprays');

    expect(spraySection?.kind).toBe('product_section');
    if (spraySection?.kind !== 'product_section') {
      throw new Error('Missing natural spray and oil product section');
    }

    expect(spraySection.productIds).toEqual(expectedProductIds);
    expect(config.itemListSchema?.productIds).not.toContain('kates-rosemary-spray');
    expect(fleaTickProducts.find((product) => product.id === 'kates-rosemary-spray')).toBeUndefined();

    for (const productId of expectedProductIds) {
      const product = fleaTickProducts.find((entry) => entry.id === productId);
      expect(product, `${productId} missing from flea/tick products`).toBeTruthy();
      expect(productCatalogItems.find((entry) => entry.id === productId), `${productId} missing from product catalog`).toBeTruthy();
      expect(product?.image?.src, `${productId} missing product image`).toMatch(/^https:\/\//);
      expect(product?.image?.alt, `${productId} missing image alt text`).not.toBe('');
    }

    expect(fleaTickProducts.find((product) => product.id === 'wondercide-spray-lemongrass-32oz')?.name)
      .toBe('Wondercide Flea, Tick & Mosquito Spray');
    expect(fleaTickProducts.find((product) => product.id === 'isabellas-clearly-natural-spray')?.badge)
      .toBe('Natural oil');
  });

  it('keeps the refreshed shampoo, wearable, chew, home, and grooming lineups complete and image-backed', () => {
    const expectedSectionProductIds = {
      shampoo: [
        'wondercide-shampoo-amazon',
        'hartz-natures-shield-shampoo',
        'earth-animal-apothecary-shampoo',
        'lillian-ruff-flea-tick-shampoo',
        'top-performance-natural-shampoo',
        'tevrapet-naturals-flea-tick-shampoo',
        'we-love-doodles-flea-tick-shampoo',
      ],
      collar: [
        'udyoude-flea-collar-large-2pack',
        'cabins-flea-collar-4pack',
        'amdeiur-natural-flea-collar',
        'solpetti-botanical-flea-collar',
        'tenerolike-essential-oil-collar-5pack',
        'trihood-flea-tick-tag',
        'crobirware-natural-flea-collar-6pack',
        'njkpuyt-flea-collar-small-4pack',
        'routade-flea-tick-pendant',
      ],
      chews: [
        'lkdhfjc-flea-tick-chews-200',
        'geynaw-flea-tick-chews',
        'yotango-flea-tick-chews',
        'beloved-pets-flea-tick-chews',
        'dr-woow-flea-tick-chews',
        'lkdhfjc-natural-defense-chews-200',
        'petrivium-flea-tick-chews-150',
      ],
    } satisfies Record<string, string[]>;

    const config = fleaTickConverterPages['best-flea-and-tick-products-for-dogs'];

    for (const [sectionId, productIds] of Object.entries(expectedSectionProductIds)) {
      const section = config.blocks.find((block) => block.kind === 'product_section' && block.id === sectionId);
      expect(section?.kind, `missing ${sectionId} product section`).toBe('product_section');
      if (section?.kind !== 'product_section') {
        throw new Error(`Missing ${sectionId} product section`);
      }

      expect(section.productIds).toEqual(productIds);

      for (const productId of productIds) {
        const product = fleaTickProducts.find((entry) => entry.id === productId);
        expect(product, `${productId} missing from flea/tick products`).toBeTruthy();
        expect(productCatalogItems.find((entry) => entry.id === productId), `${productId} missing from product catalog`).toBeTruthy();
        expect(product?.image?.src, `${productId} missing product image`).toMatch(/^https:\/\//);
        expect(product?.image?.alt, `${productId} missing image alt text`).not.toBe('');
        expect(config.itemListSchema?.productIds, `${productId} missing from ItemList schema`).toContain(productId);
      }
    }

    expect(
      config.blocks.some((block) => block.kind === 'product_section' && block.id === 'home-support'),
      'home-support section should be removed',
    ).toBe(false);
    expect((config.toc ?? []).some((entry) => entry.anchor === 'home-support')).toBe(false);

    const groomingTools = config.blocks.find((block) => block.kind === 'product_section' && block.id === 'grooming-tools');

    if (groomingTools?.kind !== 'product_section') {
      throw new Error('Missing grooming-tools product section');
    }

    expect(groomingTools.productIds).toEqual([
      'green-pet-double-sided-flea-comb',
      'ikkab-flea-comb-set',
      'vomroju-flea-lice-comb-set',
      'tweezerman-precision-flea-comb',
      'wahl-flea-finishing-comb',
      'anrundar-grooming-kit',
      'homesake-tick-remover-kit',
      'ahhomatata-tick-twister-set',
      'tweezerman-tick-removal-kit',
      'tweezerman-tick-tweezer',
      'tickcheck-premium-tick-kit',
      'tickcheck-remover-spoon',
      'tick-key-original-7pack',
    ]);

    for (const productId of groomingTools.productIds) {
      const product = fleaTickProducts.find((entry) => entry.id === productId);
      expect(product, `${productId} missing from flea/tick products`).toBeTruthy();
      expect(productCatalogItems.find((entry) => entry.id === productId), `${productId} missing from product catalog`).toBeTruthy();
      expect(product?.image?.src, `${productId} missing product image`).toMatch(/^https:\/\//);
      expect(config.itemListSchema?.productIds, `${productId} missing from ItemList schema`).toContain(productId);
    }

    for (const removedId of [
      'crobirware-natural-collar',
      'lkdhfjc-flea-tick-chews',
      'rinseroo-shark-tank',
      'natures-dome-cedarwood-spray',
      'skouts-honor-flea-tick-shampoo',
      'only-natural-pet-barrier-bites',
      'wondercide-rescue-ear-drops',
      'wondercide-surface-disinfectant',
      'tropiclean-flea-spray-home',
    ]) {
      expect(fleaTickProducts.find((product) => product.id === removedId), `${removedId} should be removed`).toBeUndefined();
      expect(config.itemListSchema?.productIds).not.toContain(removedId);
    }

    for (const removedAsin of ['B0GSZH4JWF', 'B0H6B7W86G', 'B0CSF14JZZ', 'B0CFYJM6HN', 'B0DWZLB7LX', 'B0FVZJ1S1Z', 'B01DS73GTI']) {
      expect(
        fleaTickProducts.some((product) =>
          getOffers(product).some((offer) => offer.merchant === 'amazon' && offer.asin === removedAsin),
        ),
        `${removedAsin} should no longer be offered`,
      ).toBe(false);
    }
  });

  it('keeps provider caches out of every public rendering path', () => {
    // Rule: Amazon/Chewy provider metadata is diagnostic only and must never overwrite
    // editorial copy or images. The provider caches live in src/data/amazon-products/ and
    // src/data/chewy-products/; only the cache tooling and the noindex /admin/ pages may
    // read them. (The old test built objects from a fixture and compared them to
    // themselves, so it could not fail.)
    const allowed = [/^src\/scripts\/(chewy-cache|amazon-cache-freshness)\.ts$/, /^src\/scripts\/maintenance\/inventory\.ts$/, /^src\/pages\/admin\//, /^src\/data\/products\/types\.ts$/];
    const provider = /amazon-products\/|chewy-products\/|chewy-cache|amazon-cache-freshness|providerMetadata|scripts\/maintenance\//;
    const root = path.resolve(__dirname, '../..');
    const offenders = globSync('src/**/*.{ts,tsx,astro,mdx,mjs}', { cwd: root })
      .filter((file) => !file.startsWith('src/__tests__/') && !allowed.some((re) => re.test(file)))
      .filter((file) => provider.test(readFileSync(path.join(root, file), 'utf8')));

    expect(offenders, 'render editorial fields from the product records, not provider caches').toEqual([]);
  });
});

describe('Wondercide spray offers', () => {
  it('leads with the direct Awin offer, then Amazon, then Chewy', () => {
    const spray = fleaTickProducts.find((entry) => entry.id === 'wondercide-spray-lemongrass-32oz');
    expect(getOffers(spray!).map((offer) => offer.merchant)).toEqual(['wondercide', 'amazon', 'chewy']);
  });
});
