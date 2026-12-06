export const ROUTES = {
  home: '/',
  about: '/about/',
  rhysApproved: '/rhys-approved/',
  contact: '/contact/',
  coolingHub: '/cooling/',
  coolingHydration: '/cooling/dog-travel-hydration/',
  coolingTop: '/cooling/best-cooling-products-for-dogs/',
  coolingMats: '/cooling/cooling-mats/',
  coolingBandanas: '/cooling/cooling-bandanas/',
  coolingVests: '/cooling/cooling-vests/',
  coolingToys: '/cooling/freezable-dog-toys/',
  coolingCar: '/cooling/car-cooling-for-dogs/',
  coolingCarGuide: '/cooling/keep-dog-cool-in-car/',
  coolingSafety: '/cooling/how-hot-is-too-hot-for-dogs/',
  calmingHub: '/calming/',
  calmingTop: '/calming/best-calming-products-for-anxious-dogs/',
  calmingAlternatives: '/calming/best-thundershirt-alternatives/',
  calmingCar: '/calming/car-anxiety-for-dogs/',
  calmingLickMats: '/calming/best-lick-mats-for-dogs/',
  calmingCrateGuide: '/calming/crate-training-for-dogs/',
  calmingCbdGuide: '/calming/cbd-for-dogs/',
  calmingFireworksChecklist: '/calming/dog-fireworks-anxiety-checklist/',
  calmingFireworksRoom: '/calming/how-to-prepare-a-calm-room-for-fireworks-night/',
  calmingFireworksEvent: '/calming/should-you-take-your-dog-to-fireworks/',
  roadTrip: '/travel/dog-road-trip-gear/',
  rhysRanAway: '/travel/rhys-ran-away-cerro-san-luis-obispo/',
  // Tracking cluster
  gearHub: '/gear/',
  trackingTop: '/gear/best-dog-gps-trackers/',
  fiCollarReview: '/gear/fi-dog-collar-review/',
  aorkulerReview: '/gear/aorkuler-gps-dog-tracker-review/',
  garminTracking: '/gear/garmin-dog-tracking-collars/',
  airtagForDogs: '/gear/airtag-for-dogs/',
  dogRanAwaySafety: '/safety/what-to-do-if-your-dog-runs-away/',
  fleaTickPillar: '/safety/flea-and-tick-prevention-for-dogs/',
  naturalFleaTickPrevention: '/safety/natural-flea-and-tick-prevention-for-dogs/',
  fleaTickProducts: '/safety/best-flea-and-tick-products-for-dogs/',
  fleaSeasonBathTools: '/safety/dog-bath-tools/',
  rattlesnakeSafetyForDogs: '/safety/rattlesnake-safety-for-dogs/',
  dogSnakeBiteEmergencyKit: '/gear/dog-snake-bite-emergency-kit/',
  dogEmergencyGoBag: '/safety/dog-emergency-go-bag/',
  comfortHub: '/comforting/',
  comfortCalmingBeds: '/comforting/best-calming-dog-beds/',
  comfortOrthopedicBeds: '/comforting/best-orthopedic-dog-beds/',
  comfortChewResistantBeds: '/comforting/best-chew-resistant-dog-beds/',
  comfortTravelBeds: '/comforting/best-dog-travel-beds/',
  comfortPuppyCrates: '/comforting/best-puppy-crates/',
  comfortAnxietyCrates: '/comforting/best-anxiety-dog-crates/',
  comfortTravelCrates: '/comforting/best-travel-crates-for-road-trips/',
  comfortAirlineCrates: '/comforting/best-airline-crates-for-flying-with-your-dog/',
  comfortAirlineCarriers: '/comforting/best-airline-approved-dog-carriers/',
  comfortTravelBags: '/comforting/best-dog-travel-bags-for-flying/',
  travelFlyWithDog: '/travel/how-to-fly-with-a-dog/',
  comfortFurnitureCrates: '/comforting/best-furniture-dog-crates/',
  comfortHeavyDutyCrates: '/comforting/best-heavy-duty-dog-crates/',
  comfortSleepArticle: '/comforting/how-much-do-dogs-sleep/',
  adminHome: '/admin/',
  adminSitemap: '/admin/sitemap/',
  adminProducts: '/admin/products/',
  adminImages: '/admin/images/',
  adminLogin: '/admin/auth/login/',
  adminLogout: '/admin/auth/logout/',
  adminBasicLogin: '/admin/auth/basic/',
  shop: '/shop/',
  search: '/search/',
  articles: '/articles/',
  affiliateDisclosure: '/affiliate-disclosure/',
  privacyPolicy: '/privacy-policy/',
  terms: '/terms/',
  shelterCharities: '/shelter-dog-charities/',
  lifestyleDogTimeWithoutOwning: '/lifestyle/how-to-spend-time-with-dogs-without-owning-one/',
  subscribe: '/subscribe/',
  subscribeThanks: '/subscribe/thanks/',
  subscribeConfirmed: '/subscribe/confirmed/',
} as const;

/**
 * Admin auth routes handled entirely by root `middleware.js` at the Vercel edge.
 * They are real URLs but never build to a file in `dist/`, so link-integrity
 * checks have to skip them.
 */
export const MIDDLEWARE_ONLY_ROUTES: readonly string[] = [
  ROUTES.adminLogin,
  ROUTES.adminLogout,
  ROUTES.adminBasicLogin,
  '/admin/auth/github/',
  '/admin/auth/callback/',
];

/**
 * URL for a product's detail page.
 *
 * The `id` is the slug — see the id-stability rule in CLAUDE.md and
 * `src/__tests__/product-slugs.test.ts`. Renaming an id retires this URL.
 */
export function shopProductRoute(productId: string): string {
  return `${ROUTES.shop}${productId}/`;
}
