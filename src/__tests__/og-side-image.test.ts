import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { ogCtaFor } from '../config/og-cta.mjs';
import { buildGeneralOgRecords, renderOgSvg, ROUTE_OVERRIDES } from '../scripts/generate-og-images.mjs';

const SIDE = 'data:image/png;base64,AAAA';

describe('general share card with a side image', () => {
  it('draws the image on the right half and keeps the headline in the left column', () => {
    const svg = renderOgSvg({ headline: 'Rhys Approved Products', cta: 'Shop Top Picks Now', theme: 'rhys', sideImage: SIDE });
    expect(svg).toContain(`<image href="${SIDE}" x="650"`);
    // Narrow column: the headline wraps instead of running under the image.
    expect(svg).toContain('>Rhys Approved</tspan>');
    expect(svg).toContain('>Products</tspan>');
    expect(svg).toContain('#F6F0E4');
  });

  it('puts the subline under the last headline line, above the CTA pill', () => {
    const svg = renderOgSvg({ headline: 'A very long headline that keeps on going past two lines', cta: 'Go', theme: 'rhys', subline: 'Gear we use with Rhys', sideImage: SIDE });
    expect(svg.match(/<tspan /g)).toHaveLength(2);
    const sublineY = Number(svg.match(/<text x="80" y="(\d+)" font-size="30"/)?.[1]);
    expect(sublineY).toBe(255 + 76 + 64);
    expect(sublineY).toBeLessThan(470 - 30);
  });

  it('leaves cards without a side image or subline as they were', () => {
    const svg = renderOgSvg({ headline: 'Best Cooling Mats', cta: 'Shop Top Picks Now', theme: 'cooling' });
    expect(svg).not.toContain('<!-- Side image -->');
    expect(svg).not.toContain('<!-- Subline -->');
    expect(svg).toContain('cx="1060" cy="100" r="200"');
  });
});

describe('/rhys-approved/ share card', () => {
  const record = buildGeneralOgRecords().find((r) => r.pathname === '/rhys-approved/');

  it('uses the badge, the converter button and its own headline', () => {
    expect(record).toBeDefined();
    expect(record?.ogHeadline).toBe('Rhys Approved Products');
    expect(record?.ogTheme).toBe('rhys');
    expect(ogCtaFor(record)).toBe('Shop Top Picks Now');
  });

  it('points every ogSideImage override at a file that exists', () => {
    for (const [pathname, override] of Object.entries(ROUTE_OVERRIDES)) {
      const image = (override as { ogSideImage?: string }).ogSideImage;
      if (image) expect(existsSync(path.join(process.cwd(), image)), pathname).toBe(true);
    }
  });
});
