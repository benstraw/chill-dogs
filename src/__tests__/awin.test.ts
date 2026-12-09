/**
 * Awin merchants are data. These tests guard the promise in docs/affiliate/awin.md:
 * adding an advertiser is a MerchantId, an offer type and one registry entry.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  AWIN_MASTERTAG_SRC,
  AWIN_PUBLISHER_ID,
  awinDeepLink,
  buildAwinOffer,
  PAID_FOR_ADVERTISING_URL,
} from '../data/affiliate/awin';
import { fleaTickProducts } from '../data/flea-tick-products';
import { awinMerchants, merchants, merchantsByNetwork } from '../data/products/merchants';
import { getOffers } from '../data/products/offers';
import { AORKULER_AWIN_URL, AORKULER_PRODUCT_URL } from '../data/tracking-products';

const read = (file: string) => readFileSync(path.join(process.cwd(), file), 'utf8');

describe('awinDeepLink', () => {
  it('builds the same Aorkuler link the Link Builder produced', () => {
    expect(AORKULER_AWIN_URL).toBe(
      'https://www.awin1.com/cread.php?awinmid=69556&awinaffid=3019981&ued=https%3A%2F%2Faorkuler.com%2Fproducts%2Faorkuler-dog-gps-tracker',
    );
  });

  it('url-encodes the destination, query string included', () => {
    const link = awinDeepLink('102533', 'https://www.wondercide.com/products/x?variant=1');
    expect(link).toContain('ued=https%3A%2F%2Fwww.wondercide.com%2Fproducts%2Fx%3Fvariant%3D1');
    expect(new URL(link).searchParams.get('ued')).toBe('https://www.wondercide.com/products/x?variant=1');
  });

  it('uses the publisher id from one constant', () => {
    expect(AWIN_PUBLISHER_ID).toBe('3019981');
    expect(AWIN_MASTERTAG_SRC).toBe('https://www.dwin1.com/3019981.js');
  });
});

describe('Awin merchants in the registry', () => {
  const awin = awinMerchants();

  it('includes Aorkuler and Wondercide', () => {
    expect(awin.map((merchant) => merchant.id)).toEqual(['aorkuler', 'wondercide']);
  });

  it.each(awin.map((merchant) => [merchant.id, merchant] as const))(
    '%s has an advertiser id, a raw homepage, a blurb and a direct-first display order',
    (_id, merchant) => {
      expect(merchant.awinAdvertiserId, 'awinAdvertiserId').toMatch(/^\d+$/);
      expect(merchant.homepage, 'homepage').toMatch(/^https:\/\//);
      expect(merchant.homepage, 'homepage must not be a tracking link').not.toContain('awin1.com');
      expect(merchant.blurb, 'blurb').toBeTruthy();
      expect(merchant.displayOrder).toBeLessThan(merchants.amazon.displayOrder);
      expect(merchant.ctaCopy).toContain(merchant.label);
    },
  );

  it('does not tag non-Awin merchants with an advertiser id', () => {
    for (const merchant of Object.values(merchants)) {
      if (merchant.network !== 'awin') expect(merchant.awinAdvertiserId).toBeUndefined();
    }
    expect(merchantsByNetwork('amazon').map((merchant) => merchant.id)).toEqual(['amazon']);
    expect(merchantsByNetwork('impact').map((merchant) => merchant.id)).toEqual(['chewy']);
  });

  it('builds offers whose click URL is tracked and whose canonical URL is the raw page', () => {
    const offer = buildAwinOffer('wondercide', 'https://www.wondercide.com/products/x');
    expect(offer.url.startsWith('https://www.awin1.com/cread.php?awinmid=102533&')).toBe(true);
    expect(offer.canonicalUrl).toBe('https://www.wondercide.com/products/x');
    expect(AORKULER_PRODUCT_URL).not.toContain('awin1.com');
  });

  it('never ships a direct merchant URL as an offer click URL', () => {
    for (const product of fleaTickProducts) {
      for (const offer of getOffers(product)) {
        if (merchants[offer.merchant].network === 'awin') {
          expect(new URL(offer.url).hostname, `${product.id}/${offer.merchant}`).toBe('www.awin1.com');
        }
      }
    }
  });
});

describe('disclosure surfaces read the registry', () => {
  it('Disclosure, the overview page and the footer name no merchant by hand', () => {
    for (const file of [
      'src/components/modules/Disclosure.astro',
      'src/pages/affiliate-disclosure.astro',
      'src/components/Footer.astro',
    ]) {
      const source = read(file);
      for (const merchant of awinMerchants()) {
        expect(source, `${file} hardcodes ${merchant.label}`).not.toMatch(
          new RegExp(`(?<![\\w'.])${merchant.label}(?![\\w'])`),
        );
      }
    }
  });

  it('the overview page and footer link to paidforadvertising.com once each', () => {
    expect(PAID_FOR_ADVERTISING_URL).toBe('http://paidforadvertising.com/');
    expect(read('src/pages/affiliate-disclosure.astro')).toContain('PAID_FOR_ADVERTISING_URL');
    expect(read('src/components/Footer.astro')).toContain('PAID_FOR_ADVERTISING_URL');
    expect(read('src/components/modules/Disclosure.astro')).not.toContain('paidforadvertising');
  });
});
