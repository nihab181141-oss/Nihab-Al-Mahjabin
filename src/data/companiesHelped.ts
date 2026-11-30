export interface CompanyHelpedEntry {
  /** Unique slug ID used to prevent duplicate entries */
  id: string;
  /** Internal company metadata */
  companyName: string;
  /** Path under /public (served at /assets/companies/...) */
  logoPath: string;
  /** Accessible alternative text */
  alt: string;
  /** ISO date string (YYYY-MM-DD or full ISO timestamp) for automatic newest-first sorting */
  dateAdded: string;
  /** Secondary tie-breaker when multiple logos share the same dateAdded (lower number renders earlier) */
  displayOrder: number;
}

/**
 * CENTRALIZED COMPANY LOGO COLLECTION
 * -----------------------------------------------------------------------------
 * Single source of truth for BOTH:
 *   1. Homepage "Companies I Helped" infinite marquee
 *   2. Dedicated "/companies" page logo grid
 *
 * HOW TO ADD A NEW COMPANY LOGO IN THE FUTURE:
 *   1. Place the logo file inside `public/assets/companies/` (prefer transparent .webp/.svg/.png).
 *   2. Insert the new entry AT THE TOP (index 0) of `COMPANIES_HELPED_ENTRIES` below
 *      with today's `dateAdded` (YYYY-MM-DD) and `displayOrder: 0` (or lower than existing same-day entries).
 *   3. Both the homepage marquee and `/companies` page will automatically place it first
 *      while keeping all previous logos intact and preventing duplicates.
 */
const COMPANIES_HELPED_ENTRIES: CompanyHelpedEntry[] = [
  {
    id: 'indoor-park-rajshahi',
    companyName: 'Indoor Park Rajshahi',
    logoPath: '/assets/companies/indoor-park-rajshahi.webp',
    alt: 'Indoor Park Rajshahi company logo',
    dateAdded: '2026-11-30',
    displayOrder: 1,
  },
  {
    id: 'rajshahi-turf',
    companyName: 'Rajshahi Turf',
    logoPath: '/assets/companies/rajshahi-turf.webp',
    alt: 'Rajshahi Turf company logo',
    dateAdded: '2026-11-30',
    displayOrder: 2,
  },
  {
    id: 'crowd-zone',
    companyName: 'Crowd Zone',
    logoPath: '/assets/companies/crowd-zone.webp',
    alt: 'Crowd Zone Juices, Shakes & Snacks company logo',
    dateAdded: '2026-11-30',
    displayOrder: 3,
  },
  {
    id: 'pixel-bites',
    companyName: 'Pixel Bites',
    logoPath: '/assets/companies/pixel-bites.webp',
    alt: 'Pixel Bites Play Eat Repeat company logo',
    dateAdded: '2026-11-30',
    displayOrder: 4,
  },
  {
    id: 'roofly',
    companyName: 'Roofly',
    logoPath: '/assets/companies/roofly.webp',
    alt: 'Roofly company logo',
    dateAdded: '2026-11-30',
    displayOrder: 5,
  },
  {
    id: 'groundwork',
    companyName: 'Groundwork',
    logoPath: '/assets/companies/groundwork.webp',
    alt: 'Groundwork company logo',
    dateAdded: '2026-11-30',
    displayOrder: 6,
  },
  {
    id: 'canopy-nursery',
    companyName: 'Canopy Nursery',
    logoPath: '/assets/companies/canopy-nursery.webp',
    alt: 'Canopy Nursery company logo',
    dateAdded: '2026-11-30',
    displayOrder: 7,
  },
  {
    id: 'wrenchwork-auto-repair',
    companyName: 'Wrenchwork Auto Repair',
    logoPath: '/assets/companies/wrenchwork-auto-repair.webp',
    alt: 'Wrenchwork Auto Repair company logo',
    dateAdded: '2026-11-30',
    displayOrder: 8,
  },
  {
    id: 'mile-high-plumbing',
    companyName: 'Mile High Plumbing',
    logoPath: '/assets/companies/mile-high-plumbing.webp',
    alt: 'Mile High Plumbing company logo',
    dateAdded: '2026-11-30',
    displayOrder: 9,
  },
  {
    id: 'liberty-turf',
    companyName: 'Liberty Turf',
    logoPath: '/assets/companies/liberty-turf.webp',
    alt: 'Liberty Turf company logo',
    dateAdded: '2026-11-30',
    displayOrder: 10,
  },
  {
    id: 'ironflow',
    companyName: 'IronFlow',
    logoPath: '/assets/companies/ironflow.webp',
    alt: 'IronFlow company logo',
    dateAdded: '2026-11-30',
    displayOrder: 11,
  },
  {
    id: 'pawsify',
    companyName: 'Pawsify',
    logoPath: '/assets/companies/pawsify.webp',
    alt: 'Pawsify company logo',
    dateAdded: '2026-11-30',
    displayOrder: 12,
  },
  {
    id: 'wanderlust-travels',
    companyName: 'Wanderlust Travels',
    logoPath: '/assets/companies/wanderlust-travels.webp',
    alt: 'Wanderlust Travels company logo',
    dateAdded: '2026-11-30',
    displayOrder: 13,
  },
  {
    id: 'crumb-and-co',
    companyName: 'Crumb & Co',
    logoPath: '/assets/companies/crumb-and-co.webp',
    alt: 'Crumb & Co Artisan Bakery company logo',
    dateAdded: '2026-11-30',
    displayOrder: 14,
  },
  {
    id: 'green-harvest',
    companyName: 'Green Harvest',
    logoPath: '/assets/companies/green-harvest.webp',
    alt: 'Green Harvest company logo',
    dateAdded: '2026-11-30',
    displayOrder: 15,
  },
  {
    id: 'velvet-rose',
    companyName: 'Velvet Rose',
    logoPath: '/assets/companies/velvet-rose.webp',
    alt: 'Velvet Rose company logo',
    dateAdded: '2026-11-30',
    displayOrder: 16,
  },
];

function parseDateWeight(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Returns deduplicated company logos sorted strictly newest-first.
 * - Primary key: `dateAdded` descending (newest first)
 * - Secondary key: `displayOrder` ascending (lower order first)
 * - Tertiary key: original source order preserved
 */
export function getOrderedCompaniesHelped(
  entries: CompanyHelpedEntry[] = COMPANIES_HELPED_ENTRIES
): CompanyHelpedEntry[] {
  const indexed = entries.map((entry, originalIndex) => ({ entry, originalIndex }));

  indexed.sort((a, b) => {
    const dateDiff = parseDateWeight(b.entry.dateAdded) - parseDateWeight(a.entry.dateAdded);
    if (dateDiff !== 0) return dateDiff;

    const orderDiff = a.entry.displayOrder - b.entry.displayOrder;
    if (orderDiff !== 0) return orderDiff;

    return a.originalIndex - b.originalIndex;
  });

  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();
  const result: CompanyHelpedEntry[] = [];

  for (const { entry } of indexed) {
    const normalizedId = entry.id.trim().toLowerCase();
    const normalizedPath = entry.logoPath.trim().toLowerCase();
    if (!normalizedId || !normalizedPath) continue;
    if (seenIds.has(normalizedId) || seenPaths.has(normalizedPath)) continue;

    seenIds.add(normalizedId);
    seenPaths.add(normalizedPath);
    result.push(entry);
  }

  return result;
}

export const COMPANIES_HELPED: CompanyHelpedEntry[] = getOrderedCompaniesHelped();
