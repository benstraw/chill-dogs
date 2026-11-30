/**
 * Data for `ConverterPicks`, the module that shows a converter's top picks inside an
 * article. Each adapter reads one converter's own data, so an article never holds a
 * copied list of product ids, and reuses that converter's own headings, so placing
 * the module adds no new copy.
 *
 * Relaxation-config converters: `getConverterSectionPicks` in relaxation-converter-pages.ts.
 * GPS trackers converter: `getTrackerTypePicks` below.
 */
import type { AffiliateOffer, ProductVariantGroup } from './products/types';
import { getTrackersByType, trackerConverterTitle, trackerProducts, type TrackerType } from './tracking-products';

/** The fields the lean pick card (`RelaxationProductCard`) reads. */
export interface PickProduct {
  id: string;
  name: string;
  category: string;
  bullets: string[];
  asin?: string;
  amazonUrl?: string;
  offers?: AffiliateOffer[];
  variantGroup?: ProductVariantGroup;
  image?: { src: string; alt: string };
}

export interface ConverterPicksData {
  /** Heading over the picks: copy that already exists on the converter. */
  heading: string;
  /** The converter's title, for the "See all" link. */
  converterTitle: string;
  products: PickProduct[];
}

/** The GPS converter's sections, in page order. */
export const TRACKER_TYPE_ORDER: readonly TrackerType[] = ['cellular', 'off-grid', 'bluetooth'];

/**
 * The three trackers shown in the runaway-dog article. A slot names either a type
 * (its first tracker on the GPS converter, so a reorder there carries over) or one
 * tracker chosen by the editor. Aorkuler replaced the AirTag at editorial review (#436).
 */
export const TRACKER_PICK_SLOTS: readonly ({ type: TrackerType } | { id: string })[] = [
  { type: 'cellular' },
  { type: 'off-grid' },
  { id: 'aorkuler-pet-tracker' },
];

/** The runaway-dog article's tracker picks, slot by slot (see TRACKER_PICK_SLOTS). */
export function getTrackerTypePicks(): ConverterPicksData {
  const products = TRACKER_PICK_SLOTS.map((slot) => {
    const pick = 'type' in slot
      ? getTrackersByType(slot.type)[0]
      : trackerProducts.find((tracker) => tracker.id === slot.id);
    if (!pick) throw new Error(`GPS converter has no tracker for ${JSON.stringify(slot)}`);
    return { ...pick, category: pick.type };
  });
  return { heading: trackerConverterTitle, converterTitle: trackerConverterTitle, products };
}
