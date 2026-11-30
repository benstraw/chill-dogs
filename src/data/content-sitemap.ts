import type { ImageMetadata } from 'astro';
import { resolveAutoOgImagePath } from '@utils/og';
import { resolveProvidedOgImagePath } from '@utils/og';
import { calmingConverterPages } from './calming-converter-pages';
import { calmingProducts } from './calming-products';
import { categoryMeta, getProductsByCategory, type ProductCategory } from './cooling-products';
import { relaxationProducts } from './relaxation-products';
import { relaxationConverterPages } from './relaxation-converter-pages';
import { ROUTES } from './routes';
import { trackerProducts } from './tracking-products';
import { emergencyProducts } from './emergency-products';
import { fleaTickProducts } from './flea-tick-products';
import { productCatalogItems } from './product-catalog';
import { productShareImage } from './product-share-images';
import { shopProductRoute } from './routes';
import {
  isIndexableProduct,
  productOgDescription,
  productOgTitleMap,
} from '@utils/product-meta';

export type SitemapPageType = 'converter' | 'collector' | 'attractor' | 'informer';
export type SitemapCollectorSubtype = 'section' | 'article';
export const TOPICS = [
  'cooling',
  'heat-safety',
  'car-cooling',
  'cooling-mats',
  'cooling-wearables',
  'frozen-toys',
  'hydration',
  'calming',
  'anxiety',
  'car-anxiety',
  'crate-training',
  'fireworks',
  'comfort',
  'sleep',
  'beds',
  'orthopedic',
  'crates',
  'travel',
  'road-trips',
  'flying',
  'carriers',
  'tracking',
  'gps-tracking',
  'lost-dog-safety',
  'flea-tick',
  'snake-safety',
  'trail-safety',
  'emergency-prep',
  'shelters',
  'volunteering',
  'fostering',
] as const;

export type SitemapTopic = typeof TOPICS[number];

export interface SitemapPreview {
  title: string;
  description: string;
  image: string;
}

export interface SitemapHeroProduct {
  image: string;
  badge: string;
  name: string;
  asin?: string;
}

export interface SitemapPage {
  href: string;
  baseTitle: string;
  pageType: SitemapPageType;
  collectorSubtype?: SitemapCollectorSubtype;
  topics?: SitemapTopic[];
  pinnedRelated?: string[];
  excludeRelated?: string[];
  relatedLabel?: string;
  noindex?: boolean;
  pubDate?: Date;
  lastUpdated?: Date;
  heroProduct?: SitemapHeroProduct;
  ogSummary?: string;
  preview: SitemapPreview;
}

export interface SitemapSection {
  title: string;
  description: string;
  pages: SitemapPage[];
}

export interface SitemapPageInput {
  baseTitle: string;
  description: string;
  href: string;
  pageType: SitemapPageType;
  collectorSubtype?: SitemapCollectorSubtype;
  topics?: SitemapTopic[];
  pinnedRelated?: string[];
  excludeRelated?: string[];
  relatedLabel?: string;
  ogTitle?: string;
  ogImage?: string | ImageMetadata;
  heroProduct?: SitemapHeroProduct;
  ogSummary?: string;
  noindex?: boolean;
  pubDate?: Date;
  lastUpdated?: Date;
}

interface ProductHeroSource {
  id: string;
  asin?: string;
  name: string;
  image?: {
    src: string;
  };
}

function productHero(product: ProductHeroSource | undefined, badge: string, name?: string): SitemapHeroProduct {
  if (!product) {
    throw new Error(`Missing hero product for badge: ${badge}`);
  }

  if (!product.image?.src) {
    throw new Error(`Hero product ${product.id} is missing an image`);
  }

  return {
    image: product.image.src,
    badge,
    name: name ?? product.name,
    asin: product.asin,
  };
}

function coolingHero(category: ProductCategory, productId: string, badge: string, name?: string): SitemapHeroProduct {
  return productHero(
    getProductsByCategory(category).find((product) => product.id === productId),
    badge,
    name
  );
}

function calmingHero(productId: string, badge: string, name?: string): SitemapHeroProduct {
  return productHero(
    calmingProducts.find((product) => product.id === productId),
    badge,
    name
  );
}

function comfortHero(productId: string, badge: string, name?: string): SitemapHeroProduct {
  return productHero(
    relaxationProducts.find((product) => product.id === productId),
    badge,
    name
  );
}

function emergencyHero(productId: string, badge: string, name?: string): SitemapHeroProduct {
  return productHero(
    emergencyProducts.find((product) => product.id === productId),
    badge,
    name
  );
}

function trackerHero(productId: string, badge: string, name?: string): SitemapHeroProduct {
  return productHero(
    trackerProducts.find((product) => product.id === productId),
    badge,
    name
  );
}

function safetyHero(productId: string, badge: string, name?: string): SitemapHeroProduct {
  return productHero(
    fleaTickProducts.find((product) => product.id === productId),
    badge,
    name
  );
}

function resolveShareTitle(baseTitle: string, ogTitle?: string): string {
  if (baseTitle === 'Home') {
    return 'Chill-Dogs — Cooling & Calming Products for Dogs';
  }

  return ogTitle ?? `${baseTitle} | Chill-Dogs`;
}

function resolveShareImage(href: string, options: { ogImage?: string | ImageMetadata }) {
  return resolveProvidedOgImagePath(options.ogImage)
    ?? resolveAutoOgImagePath({ pathname: href })
    ?? '/og-default.jpg';
}

export function createSitemapPage(input: SitemapPageInput): SitemapPage {
  return {
    href: input.href,
    baseTitle: input.baseTitle,
    pageType: input.pageType,
    collectorSubtype: input.collectorSubtype,
    topics: input.topics,
    pinnedRelated: input.pinnedRelated,
    excludeRelated: input.excludeRelated,
    relatedLabel: input.relatedLabel,
    noindex: input.noindex,
    pubDate: input.pubDate,
    lastUpdated: input.lastUpdated,
    heroProduct: input.heroProduct,
    ogSummary: input.ogSummary,
    preview: {
      title: resolveShareTitle(input.baseTitle, input.ogTitle),
      description: input.description,
      image: resolveShareImage(input.href, { ogImage: input.ogImage }),
    },
  };
}

/** Section title for the generated product detail pages. */
export const PRODUCT_SECTION_TITLE = 'Products';

/**
 * True for a generated `/shop/<id>/` product detail page.
 *
 * These are registered as converters — they exist to reach an offer — but they are not
 * comparison guides, and anything that surfaces "our converters" to a reader means the
 * guides. Without this the homepage's Compare picks and the section collectors both pull
 * individual products in alongside real guides.
 */
export function isProductDetailPage(page: SitemapPage): boolean {
  return page.href.startsWith(ROUTES.shop) && page.href !== ROUTES.shop;
}

export const staticSitemapSections: SitemapSection[] = [
  {
    title: 'Entry Points',
    description: 'The attractor and collector sections that absorb traffic and route it into conversion paths.',
    pages: [
      createSitemapPage({
        baseTitle: 'Home',
        description:
          'Curated cooling and calming picks to help your dog feel better fast — from summer heat relief to anxiety-friendly comfort.',
        href: ROUTES.home,
        pageType: 'attractor',
      }),
      createSitemapPage({
        baseTitle: 'Cooling Relief',
        ogTitle: 'Cooling Products for Dogs | Mats, Vests & Bandanas',
        description:
          'Beat the heat with our curated cooling picks for dogs — from cooling mats and vests to frozen treats and shade solutions.',
        href: ROUTES.coolingHub,
        pageType: 'collector',
        collectorSubtype: 'section',
        topics: ['cooling', 'heat-safety', 'car-cooling', 'cooling-mats', 'cooling-wearables', 'frozen-toys', 'hydration'],
        relatedLabel: 'Cooling Relief',
      }),
      createSitemapPage({
        baseTitle: 'Calm & Comfort',
        ogTitle: 'Calming Products for Dogs | ThunderShirts, Treats & More',
        description:
          'Explore Chill-Dogs calming guides for anxious dogs, including ThunderShirt, calming chews, lick mats, and snuffle mats.',
        href: ROUTES.calmingHub,
        pageType: 'collector',
        collectorSubtype: 'section',
        topics: ['calming', 'anxiety', 'car-anxiety', 'crate-training', 'fireworks', 'tracking', 'gps-tracking', 'lost-dog-safety'],
        relatedLabel: 'Calm & Comfort',
      }),
      createSitemapPage({
        baseTitle: 'Comfort & Rest',
        ogTitle: 'Dog Beds for Comfort & Rest | Calming & Orthopedic Picks',
        description:
          'Calming beds, orthopedic beds, and rest gear for dogs who need more than a mat on the floor. Browse our top picks for rest and recovery at home.',
        href: ROUTES.comfortHub,
        pageType: 'collector',
        collectorSubtype: 'section',
        topics: ['comfort', 'sleep', 'beds', 'orthopedic', 'crates', 'crate-training', 'flying', 'carriers', 'travel'],
        relatedLabel: 'Comfort & Rest',
      }),
      createSitemapPage({
        baseTitle: 'Gear, Travel & Safety',
        ogTitle: 'Dog Gear for Travel, Tracking & Safety | Top Picks',
        description:
          'GPS trackers, travel gear, and safety essentials for adventurous dogs — from Fi and Garmin collars to snake-bite kits and road-trip prep.',
        href: ROUTES.gearHub,
        pageType: 'collector',
        collectorSubtype: 'section',
        topics: [
          'tracking',
          'gps-tracking',
          'lost-dog-safety',
          'snake-safety',
          'trail-safety',
          'emergency-prep',
          'travel',
          'road-trips',
          'flying',
          'carriers',
        ],
        relatedLabel: 'Gear, Travel & Safety',
      }),
      createSitemapPage({
        baseTitle: 'All Articles',
        ogTitle: 'All Dog Care Articles | Cooling, Calming, Comfort & Gear',
        description:
          'Every Chill-Dogs guide in one place — the latest cooling, calming, comfort, and gear articles for dogs, sorted by publish date.',
        href: ROUTES.articles,
        pageType: 'collector',
        relatedLabel: 'All Articles',
      }),
      createSitemapPage({
        baseTitle: 'Search',
        description: 'Search all Chill-Dogs guides and products, then route to relevant product and guide pages.',
        href: ROUTES.search,
        pageType: 'collector',
        noindex: true,
      }),
    ],
  },
  {
    title: 'Cooling Converters',
    description: 'Commercial product pages. Each page has one job: drive an affiliate outbound click.',
    pages: [
      createSitemapPage({
        baseTitle: '10 Best Cooling Products for Dogs',
        description:
          'Beat the heat with our top picks: cooling mats, bandanas, vests, and freezable toys compared for comfort, durability, and safety all summer.',
        href: ROUTES.coolingTop,
        pageType: 'converter',
        topics: ['cooling', 'heat-safety'],
        heroProduct: coolingHero('cooling-mats', 'green-pet-shop-cooling-pad', 'Best Cooling Mat', 'Green Pet Shop Pad'),
        relatedLabel: 'Best Cooling Products',
        pubDate: new Date('2026-02-27'),
      }),
      createSitemapPage({
        baseTitle: categoryMeta['car-cooling'].title,
        description: categoryMeta['car-cooling'].description,
        href: ROUTES.coolingCar,
        pageType: 'converter',
        topics: ['cooling', 'heat-safety', 'car-cooling', 'travel', 'road-trips', 'hydration'],
        pinnedRelated: [
          ROUTES.roadTrip,
          ROUTES.coolingMats,
          ROUTES.coolingHydration,
          ROUTES.coolingTop,
        ],
        relatedLabel: 'Car Cooling Picks',
        heroProduct: coolingHero('car-cooling', 'enovoe-car-window-shades', 'Best Window Shade', 'Enovoe Window Shades'),
        pubDate: new Date('2026-03-02'),
      }),
      createSitemapPage({
        baseTitle: categoryMeta['cooling-mats'].title,
        description: categoryMeta['cooling-mats'].description,
        href: ROUTES.coolingMats,
        pageType: 'converter',
        topics: ['cooling', 'heat-safety', 'cooling-mats', 'comfort'],
        pinnedRelated: [
          ROUTES.coolingBandanas,
          ROUTES.coolingVests,
          ROUTES.coolingToys,
          ROUTES.coolingTop,
        ],
        relatedLabel: 'Best Cooling Mats',
        heroProduct: coolingHero('cooling-mats', 'green-pet-shop-cooling-pad', 'Best Cooling Mat', 'Green Pet Shop Pad'),
        pubDate: new Date('2026-02-27'),
      }),
      createSitemapPage({
        baseTitle: categoryMeta['cooling-bandanas'].title,
        description: categoryMeta['cooling-bandanas'].description,
        href: ROUTES.coolingBandanas,
        pageType: 'converter',
        topics: ['cooling', 'heat-safety', 'cooling-wearables'],
        pinnedRelated: [
          ROUTES.coolingMats,
          ROUTES.coolingVests,
          ROUTES.coolingToys,
          ROUTES.coolingTop,
        ],
        relatedLabel: 'Best Cooling Bandanas',
        heroProduct: coolingHero('cooling-bandanas', 'afp-chill-out-ice-bandana', 'Best Ice-Pack Bandana', 'AFP Chill Out Bandana'),
        pubDate: new Date('2026-02-27'),
      }),
      createSitemapPage({
        baseTitle: categoryMeta['cooling-vests'].title,
        description: categoryMeta['cooling-vests'].description,
        href: ROUTES.coolingVests,
        pageType: 'converter',
        topics: ['cooling', 'heat-safety', 'cooling-wearables'],
        pinnedRelated: [
          ROUTES.coolingMats,
          ROUTES.coolingBandanas,
          ROUTES.coolingToys,
          ROUTES.coolingTop,
        ],
        relatedLabel: 'Best Cooling Vests',
        heroProduct: coolingHero('cooling-vests', 'ruffwear-swamp-cooler', 'Best Hiking Vest', 'Ruffwear Swamp Cooler'),
        pubDate: new Date('2026-02-27'),
      }),
      createSitemapPage({
        baseTitle: categoryMeta['freezable-dog-toys'].title,
        description: categoryMeta['freezable-dog-toys'].description,
        href: ROUTES.coolingToys,
        pageType: 'converter',
        topics: ['cooling', 'heat-safety', 'frozen-toys'],
        pinnedRelated: [
          ROUTES.coolingMats,
          ROUTES.coolingBandanas,
          ROUTES.coolingVests,
          ROUTES.coolingTop,
        ],
        relatedLabel: 'Freezable Dog Toys',
        heroProduct: coolingHero('freezable-dog-toys', 'kong-classic', 'Best Freezable Toy', 'KONG Classic'),
        pubDate: new Date('2026-02-27'),
      }),
      createSitemapPage({
        baseTitle: categoryMeta['hydration'].title,
        description: categoryMeta['hydration'].description,
        href: ROUTES.coolingHydration,
        pageType: 'converter',
        topics: ['cooling', 'hydration', 'travel', 'road-trips', 'flying'],
        pinnedRelated: [
          ROUTES.travelFlyWithDog,
          ROUTES.roadTrip,
          ROUTES.coolingCar,
          ROUTES.coolingTop,
        ],
        relatedLabel: 'Portable Dog Water Bottles',
        heroProduct: coolingHero('hydration', 'ohmo-spill-proof-dog-bowl', 'Best Travel Bowl', 'OHMO Spill Proof Bowl'),
        pubDate: new Date('2026-04-29'),
      }),
    ],
  },
  {
    title: 'Calming Converters',
    description: 'Commercial product pages for anxiety and calming intent.',
    pages: [
      createSitemapPage({
        baseTitle: calmingConverterPages['best-calming-products-for-anxious-dogs'].title,
        description: calmingConverterPages['best-calming-products-for-anxious-dogs'].description,
        href: ROUTES.calmingTop,
        pageType: 'converter',
        topics: ['calming', 'anxiety'],
        pinnedRelated: [
          ROUTES.roadTrip,
          ROUTES.coolingTop,
          ROUTES.calmingHub,
          ROUTES.calmingAlternatives,
          ROUTES.trackingTop,
          ROUTES.dogRanAwaySafety,
        ],
        relatedLabel: 'Best Calming Products',
        heroProduct: calmingHero('thundershirt-classic', 'Best Overall', 'ThunderShirt Classic'),
        pubDate: new Date('2026-02-27'),
      }),
      createSitemapPage({
        baseTitle: calmingConverterPages['best-thundershirt-alternatives'].title,
        description: calmingConverterPages['best-thundershirt-alternatives'].description,
        href: ROUTES.calmingAlternatives,
        pageType: 'converter',
        topics: ['calming', 'anxiety'],
        pinnedRelated: [
          ROUTES.calmingHub,
          ROUTES.calmingTop,
        ],
        relatedLabel: 'ThunderShirt Alternatives',
        heroProduct: calmingHero('thundershirt-classic', 'Reference Pick', 'ThunderShirt Classic'),
        pubDate: new Date('2026-02-28'),
      }),
      createSitemapPage({
        baseTitle: calmingConverterPages['car-anxiety-for-dogs'].title,
        description: calmingConverterPages['car-anxiety-for-dogs'].description,
        href: ROUTES.calmingCar,
        pageType: 'converter',
        topics: ['calming', 'anxiety', 'car-anxiety', 'travel', 'road-trips'],
        pinnedRelated: [
          ROUTES.calmingHub,
          ROUTES.calmingTop,
          ROUTES.calmingAlternatives,
          ROUTES.roadTrip,
        ],
        relatedLabel: 'Car Anxiety Picks',
        heroProduct: calmingHero('thundershirt-classic', 'Best Travel Wrap', 'ThunderShirt Classic'),
        pubDate: new Date('2026-03-02'),
      }),
      createSitemapPage({
        baseTitle: calmingConverterPages['best-lick-mats-for-dogs'].title,
        description: calmingConverterPages['best-lick-mats-for-dogs'].description,
        href: ROUTES.calmingLickMats,
        pageType: 'converter',
        topics: ['calming', 'anxiety', 'fireworks', 'comfort'],
        pinnedRelated: [
          ROUTES.calmingTop,
          ROUTES.calmingFireworksRoom,
          ROUTES.calmingFireworksEvent,
          ROUTES.calmingCar,
          ROUTES.coolingToys,
        ],
        relatedLabel: 'Best Lick Mats',
        heroProduct: calmingHero('awoo-paradise-lick-mat', 'Best Overall', 'Awoo Paradise Lick Mat'),
        pubDate: new Date('2026-05-25'),
      }),
    ],
  },
  {
    title: 'Tracking & Safety',
    description: 'GPS tracker converters and safety clusters — route lost-dog, flea/tick, and emergency intent to affiliate product pages.',
    pages: [
      createSitemapPage({
        baseTitle: 'Best Dog GPS Trackers: Cellular vs Off-Grid vs Bluetooth (2026)',
        ogTitle: 'Best Dog GPS Trackers: Types Compared (2026)',
        description:
          'Compare the top dog GPS trackers — cellular (Fi, Halo, Garmin LTE), off-grid Garmin systems, and Bluetooth tags (AirTag). Honest trade-offs for each.',
        href: ROUTES.trackingTop,
        pageType: 'converter',
        topics: ['tracking', 'gps-tracking', 'lost-dog-safety'],
        pinnedRelated: [
          ROUTES.rhysRanAway,
          ROUTES.fiCollarReview,
          ROUTES.aorkulerReview,
          ROUTES.garminTracking,
          ROUTES.airtagForDogs,
          ROUTES.dogRanAwaySafety,
          ROUTES.roadTrip,
        ],
        relatedLabel: 'All GPS Trackers',
        heroProduct: trackerHero('fi-series-3-plus', 'Best Everyday GPS', 'Fi Series 3+ GPS Collar'),
        pubDate: new Date('2026-03-18'),
      }),
      createSitemapPage({
        baseTitle: 'Snake-Bite Emergency Kit for Dogs: What to Pack Before a Walk or Hike',
        ogTitle: 'Snake-Bite Emergency Kit for Dogs on Walks and Hikes',
        description:
          'Build a practical dog snake-bite emergency kit for walks, hikes, and backyards: carry slings, first aid kits, and vet-ready supplies.',
        href: ROUTES.dogSnakeBiteEmergencyKit,
        pageType: 'converter',
        topics: ['snake-safety', 'trail-safety', 'emergency-prep', 'travel', 'tracking'],
        pinnedRelated: [
          ROUTES.rattlesnakeSafetyForDogs,
          ROUTES.trackingTop,
          ROUTES.dogRanAwaySafety,
          ROUTES.roadTrip,
          ROUTES.coolingHydration,
        ],
        relatedLabel: 'Snake-Bite Emergency Kit',
        heroProduct: emergencyHero('fido-pro-airlift-rescue-sling', 'Top Rescue Sling', 'Fido Pro Airlift Rescue Sling'),
        pubDate: new Date('2026-06-26'),
      }),
      createSitemapPage({
        baseTitle: 'Dog Bath Tools',
        ogTitle: 'Dog Bath Tools: Sprayers, Brushes, and Drying Gear',
        description:
          'Compare dog bath tools that make washing realistic — sprayers, shampoo brushes and scrubbers, multi-tool grooming kits, and drying robes and towels.',
        href: ROUTES.fleaSeasonBathTools,
        pageType: 'converter',
        topics: ['flea-tick', 'travel', 'road-trips'],
        pinnedRelated: [
          ROUTES.fleaTickProducts,
          ROUTES.naturalFleaTickPrevention,
          ROUTES.fleaTickPillar,
          ROUTES.roadTrip,
        ],
        relatedLabel: 'Dog Bath Tools',
        pubDate: new Date('2026-06-30'),
        lastUpdated: new Date('2026-08-12'),
      }),
      createSitemapPage({
        baseTitle: 'Best Flea and Tick Products for Dogs',
        ogTitle: 'Best Flea and Tick Products for Dogs (2026)',
        description:
          'Compare no-prescription flea and tick products for dogs — topicals, sprays, shampoos, collars, chews, and tick tools, conventional and natural side by side.',
        href: ROUTES.fleaTickProducts,
        pageType: 'converter',
        topics: ['flea-tick', 'travel', 'road-trips'],
        pinnedRelated: [
          ROUTES.fleaTickPillar,
          ROUTES.naturalFleaTickPrevention,
          ROUTES.fleaSeasonBathTools,
          ROUTES.roadTrip,
        ],
        relatedLabel: 'Flea & Tick Products',
        heroProduct: safetyHero('cabins-flea-collar-4pack', 'Best Value Collar', 'Adjustable Flea & Tick Collar for Dogs'),
        pubDate: new Date('2026-08-14'),
      }),
      createSitemapPage({
        baseTitle: 'Aorkuler GPS Dog Tracker Review: No Subscription, No App (2026)',
        ogTitle: 'Aorkuler GPS Dog Tracker Review: No Subscription, No App',
        description:
          'We field-tested the Aorkuler GPS dog tracker with Rhys over two outings: no subscription, no app, no cell service, and a red lost-signal state that still looks live.',
        href: ROUTES.aorkulerReview,
        pageType: 'collector',
        collectorSubtype: 'article',
        topics: ['tracking', 'gps-tracking', 'lost-dog-safety'],
        pinnedRelated: [
          ROUTES.trackingTop,
          ROUTES.fiCollarReview,
          ROUTES.garminTracking,
          ROUTES.airtagForDogs,
          ROUTES.dogRanAwaySafety,
        ],
        relatedLabel: 'Aorkuler Review',
        heroProduct: trackerHero(
          'aorkuler-pet-tracker',
          'Hands-On Review',
          'Aorkuler Pet Tracker (Single Dog Kit)',
        ),
        pubDate: new Date('2026-11-07'),
      }),
      createSitemapPage({
        baseTitle: 'Fi Dog Collar Review: GPS Tracking for Everyday Dogs (2026)',
        ogTitle: 'Fi Series 3+ Dog Collar GPS Review (2026)',
        description:
          'An honest look at Fi Series 3+ — cellular GPS tracking, escape alerts, and geofencing. What it does well, what it costs, and where it fails without cell signal.',
        href: ROUTES.fiCollarReview,
        pageType: 'collector',
        collectorSubtype: 'article',
        topics: ['tracking', 'gps-tracking', 'lost-dog-safety'],
        pinnedRelated: [
          ROUTES.trackingTop,
          ROUTES.garminTracking,
          ROUTES.aorkulerReview,
          ROUTES.airtagForDogs,
          ROUTES.rhysRanAway,
          ROUTES.dogRanAwaySafety,
        ],
        relatedLabel: 'Fi Collar Review',
        heroProduct: trackerHero('fi-series-3-plus', 'Reviewed Pick', 'Fi Series 3+ GPS Collar'),
        pubDate: new Date('2026-03-18'),
      }),
      createSitemapPage({
        baseTitle: 'Garmin Dog Tracking Collars: Off-Grid GPS for Wilderness & Hiking (2026)',
        ogTitle: 'Garmin Dog Tracking: Off-Grid GPS Systems (2026)',
        description:
          'Garmin off-grid GPS systems track dogs in wilderness without any cell signal — using GPS satellites and VHF radio. Who needs it, how it works, and key trade-offs.',
        href: ROUTES.garminTracking,
        pageType: 'collector',
        collectorSubtype: 'article',
        topics: ['tracking', 'gps-tracking', 'lost-dog-safety'],
        pinnedRelated: [
          ROUTES.trackingTop,
          ROUTES.aorkulerReview,
          ROUTES.fiCollarReview,
          ROUTES.airtagForDogs,
          ROUTES.rhysRanAway,
          ROUTES.dogRanAwaySafety,
        ],
        relatedLabel: 'Garmin Off-Grid Systems',
        heroProduct: trackerHero('garmin-alpha-tt25-system', 'Best Off-Grid System', 'Garmin Alpha TT 25 + 300i'),
        pubDate: new Date('2026-03-18'),
      }),
      createSitemapPage({
        baseTitle: "AirTag for Dogs: What It Can (and Can't) Actually Do",
        description:
          'AirTag is not a GPS tracker. It uses Bluetooth crowd-sourcing — reliable in cities, unreliable in remote areas. Honest look at when it helps and when it does not.',
        href: ROUTES.airtagForDogs,
        pageType: 'collector',
        collectorSubtype: 'article',
        topics: ['tracking', 'gps-tracking', 'lost-dog-safety'],
        pinnedRelated: [
          ROUTES.trackingTop,
          ROUTES.fiCollarReview,
          ROUTES.garminTracking,
          ROUTES.rhysRanAway,
          ROUTES.dogRanAwaySafety,
        ],
        relatedLabel: 'AirTag for Dogs',
        heroProduct: trackerHero('apple-airtag-2nd-gen', 'Bluetooth Backup', 'Apple AirTag 2nd Gen'),
        pubDate: new Date('2026-03-18'),
      }),
    ],
  },
  {
    title: 'Comfort',
    description: 'Rest, Recovery, Relaxation pillar — collector path, dog bed converter pages, crate converter pages, and sleep guides.',
    pages: [
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-calming-dog-beds'].title,
        description: relaxationConverterPages['best-calming-dog-beds'].description,
        href: ROUTES.comfortCalmingBeds,
        pageType: 'converter',
        topics: ['comfort', 'sleep', 'beds', 'calming', 'anxiety'],
        pinnedRelated: [
          ROUTES.comfortOrthopedicBeds,
          ROUTES.calmingTop,
          ROUTES.calmingHub,
        ],
        relatedLabel: 'Best Calming Dog Beds',
        heroProduct: comfortHero('bedstill-donut-calming-bed', 'Best Donut Bed', 'BedStill Donut Bed'),
        pubDate: new Date('2026-03-18'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-orthopedic-dog-beds'].title,
        description: relaxationConverterPages['best-orthopedic-dog-beds'].description,
        href: ROUTES.comfortOrthopedicBeds,
        pageType: 'converter',
        topics: ['comfort', 'sleep', 'beds', 'orthopedic'],
        pinnedRelated: [
          ROUTES.comfortCalmingBeds,
          ROUTES.calmingTop,
          ROUTES.calmingHub,
        ],
        relatedLabel: 'Best Orthopedic Dog Beds',
        heroProduct: comfortHero('rainmr-memory-foam-bed', 'Best Overall', 'Rainmr Orthopedic Dog Bed for Large Dogs'),
        pubDate: new Date('2026-03-18'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-chew-resistant-dog-beds'].title,
        description: relaxationConverterPages['best-chew-resistant-dog-beds'].description,
        href: ROUTES.comfortChewResistantBeds,
        pageType: 'converter',
        topics: ['comfort', 'beds', 'crates'],
        pinnedRelated: [
          ROUTES.comfortOrthopedicBeds,
          ROUTES.comfortCalmingBeds,
          ROUTES.calmingCrateGuide,
          ROUTES.comfortTravelBeds,
        ],
        ogTitle: relaxationConverterPages['best-chew-resistant-dog-beds'].ogTitle,
        relatedLabel: 'Best Chew-Proof Dog Beds',
        heroProduct: comfortHero('k9-ballistics-armored-crate-bed', 'Toughest Padded Pick', 'K9 Ballistics Armored Crate Bed'),
        pubDate: new Date('2026-09-24'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-dog-travel-beds'].title,
        description: relaxationConverterPages['best-dog-travel-beds'].description,
        href: ROUTES.comfortTravelBeds,
        pageType: 'converter',
        topics: ['comfort', 'beds', 'travel', 'road-trips'],
        pinnedRelated: [
          ROUTES.roadTrip,
          ROUTES.travelFlyWithDog,
          ROUTES.calmingCar,
          ROUTES.comfortCalmingBeds,
        ],
        ogTitle: relaxationConverterPages['best-dog-travel-beds'].ogTitle,
        relatedLabel: 'Best Dog Travel Beds',
        heroProduct: comfortHero('chuckit-travel-bed', 'Best Overall', 'Chuckit! Outdoor Travel Bed'),
        pubDate: new Date('2026-09-24'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-puppy-crates'].title,
        description: relaxationConverterPages['best-puppy-crates'].description,
        href: ROUTES.comfortPuppyCrates,
        pageType: 'converter',
        topics: ['comfort', 'crates', 'crate-training'],
        pinnedRelated: [
          ROUTES.calmingCrateGuide,
          ROUTES.comfortCalmingBeds,
          ROUTES.comfortHub,
        ],
        relatedLabel: 'Best Puppy Crates',
        heroProduct: comfortHero('kindtail-pawd-collapsible-crate', 'Top Puppy Crate Pick', 'KindTail PAWD Crate'),
        pubDate: new Date('2026-04-09'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-anxiety-dog-crates'].title,
        description: relaxationConverterPages['best-anxiety-dog-crates'].description,
        href: ROUTES.comfortAnxietyCrates,
        pageType: 'converter',
        topics: ['comfort', 'crates', 'calming', 'anxiety'],
        pinnedRelated: [
          ROUTES.calmingCrateGuide,
          ROUTES.calmingTop,
          ROUTES.comfortHeavyDutyCrates,
          ROUTES.comfortPuppyCrates,
        ],
        relatedLabel: 'Best Anxiety Dog Crates',
        heroProduct: comfortHero('midwest-life-stages-crate', 'Best Mild-Anxiety Wire Crate', 'MidWest Life Stages Crate'),
        pubDate: new Date('2026-04-09'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-travel-crates-for-road-trips'].title,
        description: relaxationConverterPages['best-travel-crates-for-road-trips'].description,
        href: ROUTES.comfortTravelCrates,
        pageType: 'converter',
        topics: ['comfort', 'crates', 'travel', 'road-trips'],
        pinnedRelated: [
          ROUTES.roadTrip,
          ROUTES.calmingCrateGuide,
          ROUTES.comfortAirlineCrates,
          ROUTES.comfortAnxietyCrates,
        ],
        relatedLabel: 'Travel Crates for Road Trips',
        heroProduct: comfortHero('petsafe-happy-ride-travel-crate', 'Best Road-Trip Crate', 'PetSafe Happy Ride Crate'),
        pubDate: new Date('2026-04-09'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-airline-crates-for-flying-with-your-dog'].title,
        description: relaxationConverterPages['best-airline-crates-for-flying-with-your-dog'].description,
        href: ROUTES.comfortAirlineCrates,
        pageType: 'converter',
        topics: ['comfort', 'crates', 'travel', 'flying'],
        pinnedRelated: [
          ROUTES.calmingCrateGuide,
          ROUTES.comfortTravelCrates,
          ROUTES.comfortAnxietyCrates,
        ],
        relatedLabel: 'Best Airline Crates',
        heroProduct: comfortHero('petmate-sky-kennel', 'Best Airline-Style Kennel', 'Petmate Sky Kennel'),
        pubDate: new Date('2026-04-12'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-airline-approved-dog-carriers'].title,
        description: relaxationConverterPages['best-airline-approved-dog-carriers'].description,
        href: ROUTES.comfortAirlineCarriers,
        pageType: 'converter',
        topics: ['comfort', 'travel', 'flying', 'carriers'],
        pinnedRelated: [
          ROUTES.travelFlyWithDog,
          ROUTES.comfortAirlineCrates,
          ROUTES.calmingTop,
          ROUTES.calmingCar,
          ROUTES.roadTrip,
        ],
        relatedLabel: 'Best Airline-Approved Carriers',
        heroProduct: comfortHero('sherpa-original-deluxe-carrier-medium', 'Best Overall', 'Sherpa Original Deluxe'),
        pubDate: new Date('2026-04-29'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-dog-travel-bags-for-flying'].title,
        description: relaxationConverterPages['best-dog-travel-bags-for-flying'].description,
        href: ROUTES.comfortTravelBags,
        pageType: 'converter',
        topics: ['comfort', 'travel', 'flying', 'carriers'],
        pinnedRelated: [
          ROUTES.travelFlyWithDog,
          ROUTES.comfortAirlineCrates,
          ROUTES.calmingTop,
          ROUTES.roadTrip,
        ],
        relatedLabel: 'Best Dog Travel Bags',
        heroProduct: comfortHero('delomo-dog-travel-backpack', 'Best Overall', 'DELOMO Dog Travel Backpack'),
        pubDate: new Date('2026-04-29'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-furniture-dog-crates'].title,
        description: relaxationConverterPages['best-furniture-dog-crates'].description,
        href: ROUTES.comfortFurnitureCrates,
        pageType: 'converter',
        topics: ['comfort', 'crates'],
        pinnedRelated: [
          ROUTES.calmingCrateGuide,
          ROUTES.comfortHeavyDutyCrates,
          ROUTES.comfortPuppyCrates,
        ],
        relatedLabel: 'Best Furniture Dog Crates',
        heroProduct: comfortHero('amazon-basics-furniture-style-crate', 'Best Simple Furniture Crate', 'Amazon Basics Furniture Crate'),
        pubDate: new Date('2026-04-12'),
      }),
      createSitemapPage({
        baseTitle: relaxationConverterPages['best-heavy-duty-dog-crates'].title,
        description: relaxationConverterPages['best-heavy-duty-dog-crates'].description,
        href: ROUTES.comfortHeavyDutyCrates,
        pageType: 'converter',
        topics: ['comfort', 'crates', 'anxiety'],
        pinnedRelated: [
          ROUTES.comfortAnxietyCrates,
          ROUTES.calmingCrateGuide,
          ROUTES.comfortFurnitureCrates,
        ],
        relatedLabel: 'Best Heavy-Duty Dog Crates',
        heroProduct: comfortHero('impact-high-anxiety-crate', 'Best Heavy-Duty Pick', 'Impact High Anxiety Crate'),
        pubDate: new Date('2026-04-12'),
      }),
    ],
  },
  {
    title: 'Shop',
    description: 'Cross-pillar product browse page — lets visitors discover the full product catalog with pillar, category, and search filtering.',
    pages: [
      createSitemapPage({
        baseTitle: 'Rhys Approved Products',
        ogTitle: 'Rhys Approved Products | Gear We Use | Chill-Dogs',
        description: 'Explore Rhys Approved products: GPS trackers, travel beds, cooling gear, and a water bowl we’ve used with Rhys and recommend from our experience.',
        href: ROUTES.rhysApproved,
        pageType: 'converter',
        topics: ['cooling', 'comfort', 'tracking', 'travel'],
        pubDate: new Date('2026-11-28'),
      }),
      createSitemapPage({
        baseTitle: 'All Dog Products',
        ogTitle: 'Browse All Dog Products — Cooling, Comfort, and Safety',
        description:
          'Browse our full catalog of researched dog products — cooling gear, calming aids, comfort picks, GPS trackers, and flea-and-tick safety products.',
        href: ROUTES.shop,
        pageType: 'converter',
        topics: ['cooling', 'calming', 'comfort', 'tracking', 'flea-tick'],
        pubDate: new Date('2026-05-07'),
      }),
    ],
  },
  {
    title: 'Admin & Legal',
    description: 'Informer pages — compliance, trust, contact, and product inventory review. New products must flow into Product Catalog via data files, not hardcoded admin rows.',
    pages: [
      createSitemapPage({
        baseTitle: 'Admin',
        description: 'Internal Chill-Dogs administration tools for reviewing product inventory and product images.',
        href: ROUTES.adminHome,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'Sitemap (Admin)',
        description: 'Internal sitemap for reviewing current Chill-Dogs page titles, routes, page types, and share previews.',
        href: ROUTES.adminSitemap,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'Product Catalog (Admin)',
        description: 'Curated gear, gift guides, and party ideas for dogs who live the good life.',
        href: ROUTES.adminProducts,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'Image Browser (Admin)',
        description: 'Browse available Amazon cache images per product to curate the editorial images array.',
        href: ROUTES.adminImages,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'About',
        ogTitle: 'About Chill-Dogs | Curated Dog Lifestyle Products',
        description:
          'Learn about Chill-Dogs — a simple, focused resource for cooling and relaxation products that help keep dogs comfortable.',
        href: ROUTES.about,
        pageType: 'informer',
      }),
      createSitemapPage({
        baseTitle: 'Contact',
        ogTitle: 'Contact Chill-Dogs | Questions & Feedback Welcome',
        description:
          'Have a question, feedback, or a partnership inquiry? Reach out to the Chill-Dogs team — we read every message and aim to respond within 48 hours.',
        href: ROUTES.contact,
        pageType: 'informer',
      }),
      createSitemapPage({
        baseTitle: 'Affiliate Disclosure',
        ogTitle: 'Affiliate Disclosure | How Chill-Dogs Earns Revenue',
        description:
          "Full affiliate disclosure for Chill-Dogs. We earn commissions from Amazon on qualifying purchases made through links on our site — here's exactly how that works.",
        href: ROUTES.affiliateDisclosure,
        pageType: 'informer',
      }),
      createSitemapPage({
        baseTitle: 'Privacy Policy',
        description: 'Privacy policy for Chill-Dogs. Learn how we handle your data.',
        href: ROUTES.privacyPolicy,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'Subscribe to Chill-Dogs',
        ogTitle: 'Subscribe to Chill-Dogs | Dog Tips and Gear Picks',
        description:
          'Get practical tips, seasonal reminders, and researched gear picks for keeping your dog cool, calm, and comfortable. Sent occasionally.',
        href: ROUTES.subscribe,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'Check Your Email',
        ogTitle: 'Check Your Email to Confirm Your Chill-Dogs Signup',
        description:
          'Check your inbox for a confirmation email. Click the link to confirm your Chill-Dogs subscription and start getting practical tips.',
        href: ROUTES.subscribeThanks,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: "You're Subscribed",
        ogTitle: "You're Subscribed to Chill-Dogs Tips and Guides",
        description:
          'You are subscribed to Chill-Dogs. Get practical tips on keeping your dog cool, calm, and comfortable delivered to your inbox.',
        href: ROUTES.subscribeConfirmed,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'Terms of Use',
        description: 'Terms of use for Chill-Dogs website.',
        href: ROUTES.terms,
        pageType: 'informer',
        noindex: true,
      }),
      createSitemapPage({
        baseTitle: 'Dog Charities We Love',
        ogTitle: 'Dog Charities We Love | Shelter Support | Chill-Dogs',
        description:
          "Anyone can help make a dog's life more chill. These are our favorite charities working to improve the lives of dogs inside and outside of shelters.",
        href: ROUTES.shelterCharities,
        pageType: 'informer',
      }),
    ],
  },
  productSitemapSection(),
];

/**
 * One converter page per catalog product at `/shop/<id>/`.
 *
 * Generated rather than hand-listed: 214 entries would rot the moment a product is
 * added. Registering here is what puts these pages in llms.txt — `llms.txt` is built
 * from the complete inventory, and `src/__tests__/dist/llms-coverage.test.ts` fails the
 * build if it and the XML sitemap disagree on any indexable URL.
 *
 * Products under the copy bar are marked `noindex`, which keeps them out of both
 * surfaces and out of the meta-length test while still building the page.
 */
function productSitemapSection(): SitemapSection {
  const titles = productOgTitleMap(productCatalogItems);

  return {
    title: PRODUCT_SECTION_TITLE,
    description:
      'Per-product detail pages generated from the catalog. Direct-link targets for social and long-tail product search; thin products build but stay noindex.',
    pages: productCatalogItems.map((product) =>
      createSitemapPage({
        baseTitle: product.name,
        ogTitle: titles.get(product.id),
        description: productOgDescription(product),
        href: shopProductRoute(product.id),
        pageType: 'converter',
        noindex: !isIndexableProduct(product),
        ogImage: productShareImage(product.id),
      })
    ),
  };
}
