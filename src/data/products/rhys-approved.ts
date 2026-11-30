import { coolingProducts } from '../cooling-products';
import { ROUTES } from '../routes';

/** Products used with Rhys and recommended by Ben. Order controls the collection. */
export const RHYS_APPROVED_PRODUCT_IDS = [
  'aorkuler-pet-tracker',
  'fi-series-3-plus',
  'k9-ballistics-elevated-cooling-bed',
  'ohmo-spill-proof-dog-bowl',
  'enovoe-car-window-shades',
  'onlynew-portable-fan',
  'onetigris-travel-dog-bed',
] as const;

const approved = new Set<string>(RHYS_APPROVED_PRODUCT_IDS);
const aliases = new Map(coolingProducts.filter((p) => p.shopPageId).map((p) => [p.id, p.shopPageId!]));

export function rhysApprovedProductId(product: string | { id: string; shopPageId?: string }): string | undefined {
  const id = typeof product === 'string' ? product : product.shopPageId ?? product.id;
  const canonicalId = aliases.get(id) ?? id;
  return approved.has(canonicalId) ? canonicalId : undefined;
}

/** Only dedicated product reviews, never an entire mixed-product guide. */
export const RHYS_APPROVED_REVIEWS: Readonly<Record<string, string>> = {
  [ROUTES.aorkulerReview]: 'aorkuler-pet-tracker',
  [ROUTES.fiCollarReview]: 'fi-series-3-plus',
};
