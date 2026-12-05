import { merchants } from '../products/merchants';
import type { AwinOffer } from '../products/types';

/**
 * Awin links for every Awin advertiser. Our publisher id is in each public link, so it
 * is not a secret. The advertiser id lives on the merchant in
 * src/data/products/merchants.ts. How-to: docs/affiliate/awin.md.
 */
export const AWIN_PUBLISHER_ID = '3019981';

/** The Publisher MasterTag script. One tag covers every advertiser (Awin Toolbox). */
export const AWIN_MASTERTAG_SRC = `https://www.dwin1.com/${AWIN_PUBLISHER_ID}.js`;

/** IAB disclosure site every Awin advertiser asks publishers to link to. */
export const PAID_FOR_ADVERTISING_URL = 'http://paidforadvertising.com/';

/**
 * Deep link into an advertiser's site. `ued` is where the reader lands, and any page on
 * the advertiser's domain works once its program is joined.
 */
export function awinDeepLink(advertiserId: string, destinationUrl: string): string {
  return `https://www.awin1.com/cread.php?awinmid=${advertiserId}&awinaffid=${AWIN_PUBLISHER_ID}&ued=${encodeURIComponent(destinationUrl)}`;
}

/**
 * An offer for an Awin advertiser. `url` is the tracked link readers click;
 * `canonicalUrl` is the raw page, for structured data (never put a tracking link in schema).
 */
export function buildAwinOffer(
  merchant: AwinOffer['merchant'],
  destinationUrl: string,
  label?: string,
): AwinOffer {
  const config = merchants[merchant];
  if (!config.awinAdvertiserId) {
    throw new Error(`${merchant} has no awinAdvertiserId in src/data/products/merchants.ts`);
  }
  return {
    merchant,
    url: awinDeepLink(config.awinAdvertiserId, destinationUrl),
    canonicalUrl: destinationUrl,
    label,
    status: 'active',
  };
}
