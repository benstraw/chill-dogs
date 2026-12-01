import { describe, expect, it } from 'vitest';

import { getTrackerTypePicks, TRACKER_PICK_SLOTS } from '../data/converter-picks';
import { getTrackersByType, trackerConverterTitle } from '../data/tracking-products';

describe('getTrackerTypePicks', () => {
  it('fills each slot: the first tracker of a type, or the editor-chosen tracker', () => {
    const picks = getTrackerTypePicks();
    expect(picks.products.map((p) => p.id)).toEqual(
      TRACKER_PICK_SLOTS.map((slot) => ('type' in slot ? getTrackersByType(slot.type)[0].id : slot.id)),
    );
  });

  it('shows Aorkuler instead of the AirTag, as chosen at editorial review (#436)', () => {
    const ids = getTrackerTypePicks().products.map((p) => p.id);
    expect(ids).toContain('aorkuler-pet-tracker');
    expect(ids).not.toContain('apple-airtag-2nd-gen');
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("reuses the converter's own title for the heading and the link, so the article adds no copy", () => {
    const picks = getTrackerTypePicks();
    expect(picks.heading).toBe(trackerConverterTitle);
    expect(picks.converterTitle).toBe(trackerConverterTitle);
  });

  it('gives every pick what the lean card needs: a name, three bullets and an image', () => {
    for (const product of getTrackerTypePicks().products) {
      expect(product.name).toBeTruthy();
      expect(product.bullets).toHaveLength(3);
      expect(product.image?.src).toMatch(/^(https:\/\/|\/images\/)/);
    }
  });
});
