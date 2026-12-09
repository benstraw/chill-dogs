import type { MerchantId, MerchantNetwork } from './types';

/**
 * One entry per merchant, and the only place a merchant's facts live. The offer
 * button, the sitewide disclosure warning, the /affiliate-disclosure/ merchant list,
 * the footer and the link checks all read from here, so adding an Awin advertiser is
 * a `MerchantId`, an `AwinOffer` variant in types.ts and one entry below.
 * See docs/affiliate/awin.md.
 */
export interface MerchantConfig {
  id: MerchantId;
  label: string;
  /** Host of the merchant's own site; used for `data-destination` and link checks. */
  domain: string;
  ctaCopy: string;
  displayOrder: number;
  network: MerchantNetwork;
  /** Awin advertiser id (`awinmid`). Required when `network` is 'awin'. */
  awinAdvertiserId?: string;
  /** Raw merchant homepage, shown on /affiliate-disclosure/. Never a tracking link. */
  homepage?: string;
  /** One plain line about the partnership for /affiliate-disclosure/ (Awin merchants). */
  blurb?: string;
}

export const merchants: Record<MerchantId, MerchantConfig> = {
  // displayOrder 0 is for a direct-from-brand offer: the brand pays more on a direct
  // sale than Amazon does, so direct leads its offer stack. Awin merchants share it;
  // no product carries two of them.
  aorkuler: {
    id: 'aorkuler',
    label: 'Aorkuler',
    domain: 'aorkuler.com',
    ctaCopy: 'Buy direct from Aorkuler',
    displayOrder: 0,
    network: 'awin',
    awinAdvertiserId: '69556',
    homepage: 'https://aorkuler.com/',
    blurb: 'Maker of the Aorkuler GPS dog tracker.',
  },
  wondercide: {
    id: 'wondercide',
    label: 'Wondercide',
    domain: 'wondercide.com',
    ctaCopy: 'Buy direct from Wondercide',
    displayOrder: 0,
    network: 'awin',
    awinAdvertiserId: '102533',
    homepage: 'https://www.wondercide.com/',
    blurb: 'Maker of plant-based flea, tick and mosquito sprays and shampoos for pets.',
  },
  amazon: {
    id: 'amazon',
    label: 'Amazon',
    domain: 'amazon.com',
    ctaCopy: 'Check price on Amazon',
    displayOrder: 1,
    network: 'amazon',
  },
  chewy: {
    id: 'chewy',
    label: 'Chewy',
    domain: 'chewy.com',
    ctaCopy: 'Check price on Chewy',
    displayOrder: 2,
    network: 'impact',
  },
};

/** Every merchant on a given network, in display order. */
export function merchantsByNetwork(network: MerchantNetwork): MerchantConfig[] {
  return Object.values(merchants)
    .filter((merchant) => merchant.network === network)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.label.localeCompare(b.label));
}

/** The Awin advertisers, alphabetical so the overview list is stable. */
export function awinMerchants(): MerchantConfig[] {
  return merchantsByNetwork('awin').sort((a, b) => a.label.localeCompare(b.label));
}
