export interface FloraxenBuildItem {
  /** Unique slug ID */
  id: string;
  /** Project or client site title */
  title: string;
  /** Live deployed website URL used for both navigation and live web preview */
  url: string;
  /** Short category label */
  category?: string;
  /** Optional concise 1-line summary */
  summary?: string;
  /** Optional local logo fallback if screenshot fails */
  fallbackLogoPath?: string;
  /** Optimized local WebP screenshot path for instant zero-latency loading */
  previewImage?: string;
  /** ISO date added (YYYY-MM-DD) for newest-first ordering */
  dateAdded: string;
  /** Secondary display order when entries share the same dateAdded */
  displayOrder: number;
}

/**
 * CENTRALIZED FLORAXEN LABS BUILDS COLLECTION
 * -----------------------------------------------------------------------------
 * Single source of truth for `/floraxen-labs` ("Things I Have Built with Floraxen Labs").
 * Each entry points to its pre-optimized local 800x500 WebP screenshot for instant loading,
 * falling back to Microlink only if a newly added entry has no local `previewImage`.
 */
const FLORAXEN_BUILD_ENTRIES: FloraxenBuildItem[] = [
  {
    id: 'pixel-bites',
    title: 'Pixel Bites',
    url: 'https://pixelbites-website.vercel.app/',
    category: 'Food & Gaming Cafe',
    fallbackLogoPath: '/assets/companies/pixel-bites.webp',
    previewImage: '/assets/previews/pixel-bites.webp',
    dateAdded: '2026-12-02',
    displayOrder: 1,
  },
  {
    id: 'mile-high-plumbing',
    title: 'Mile High Plumbing',
    url: 'https://mile-high-plumbing-webdemo.vercel.app/',
    category: 'Home Services',
    fallbackLogoPath: '/assets/companies/mile-high-plumbing.webp',
    previewImage: '/assets/previews/mile-high-plumbing.webp',
    dateAdded: '2026-12-02',
    displayOrder: 2,
  },
  {
    id: 'roofly',
    title: 'Roofly',
    url: 'https://roofly-webdemo.vercel.app/',
    category: 'Roofing & Construction',
    fallbackLogoPath: '/assets/companies/roofly.webp',
    previewImage: '/assets/previews/roofly.webp',
    dateAdded: '2026-12-02',
    displayOrder: 3,
  },
  {
    id: 'desert-oasis',
    title: 'Desert Oasis',
    url: 'https://desert-oasis-webdemo.vercel.app/',
    category: 'Hospitality & Resort',
    previewImage: '/assets/previews/desert-oasis.webp',
    dateAdded: '2026-12-02',
    displayOrder: 4,
  },
  {
    id: 'ttto',
    title: 'TTTO',
    url: 'https://ttto-six.vercel.app/',
    category: 'Web Application',
    previewImage: '/assets/previews/ttto.webp',
    dateAdded: '2026-12-02',
    displayOrder: 5,
  },
  {
    id: 'pawsify',
    title: 'Pawsify',
    url: 'https://pawsify-ten.vercel.app/',
    category: 'Pet Care Platform',
    fallbackLogoPath: '/assets/companies/pawsify.webp',
    previewImage: '/assets/previews/pawsify.webp',
    dateAdded: '2026-12-02',
    displayOrder: 6,
  },
  {
    id: 'wrenchwork-auto-repair',
    title: 'Wrenchwork Auto Repair',
    url: 'https://wrenchwork-autorepair-webdemo.vercel.app/',
    category: 'Automotive Service',
    fallbackLogoPath: '/assets/companies/wrenchwork-auto-repair.webp',
    previewImage: '/assets/previews/wrenchwork-auto-repair.webp',
    dateAdded: '2026-12-02',
    displayOrder: 7,
  },
  {
    id: 'revive-auto-detailing',
    title: 'Revive Auto Detailing',
    url: 'https://revive-autodetailing-webdemo.vercel.app/',
    category: 'Auto Detailing',
    previewImage: '/assets/previews/revive-auto-detailing.webp',
    dateAdded: '2026-12-02',
    displayOrder: 8,
  },
  {
    id: 'canopy-nursery',
    title: 'Canopy Nursery',
    url: 'https://canopy-nursey-demoweb.vercel.app/',
    category: 'Botanical & Nursery',
    fallbackLogoPath: '/assets/companies/canopy-nursery.webp',
    previewImage: '/assets/previews/canopy-nursery.webp',
    dateAdded: '2026-12-02',
    displayOrder: 9,
  },
  {
    id: 'ironflow-gym',
    title: 'IronFlow Gym',
    url: 'https://ironflow-zymweb-demo.vercel.app/',
    category: 'Fitness & Athletics',
    fallbackLogoPath: '/assets/companies/ironflow.webp',
    previewImage: '/assets/previews/ironflow-gym.webp',
    dateAdded: '2026-12-02',
    displayOrder: 10,
  },
  {
    id: 'mallow-nail-studio',
    title: 'Mallow Nail Studio',
    url: 'https://mallownailstudio-floraxenlabs.vercel.app/',
    category: 'Beauty & Wellness',
    previewImage: '/assets/previews/mallow-nail-studio.webp',
    dateAdded: '2026-12-02',
    displayOrder: 11,
  },
  {
    id: 'groundwork',
    title: 'Groundwork',
    url: 'https://groundwork-floraxenlabs.vercel.app/',
    category: 'Landscaping & Earthworks',
    fallbackLogoPath: '/assets/companies/groundwork.webp',
    previewImage: '/assets/previews/groundwork.webp',
    dateAdded: '2026-12-02',
    displayOrder: 12,
  },
  {
    id: 'liberty-turf-co',
    title: 'Liberty Turf Co',
    url: 'https://libertyturfco.vercel.app/',
    category: 'Turf & Sports Grounds',
    fallbackLogoPath: '/assets/companies/liberty-turf.webp',
    previewImage: '/assets/previews/liberty-turf-co.webp',
    dateAdded: '2026-12-02',
    displayOrder: 13,
  },
];

function getDedupedOrderedBuilds(entries: FloraxenBuildItem[]): FloraxenBuildItem[] {
  const sorted = [...entries].sort((a, b) => {
    const bTime = Date.parse(b.dateAdded) || 0;
    const aTime = Date.parse(a.dateAdded) || 0;
    if (bTime !== aTime) return bTime - aTime;
    return a.displayOrder - b.displayOrder;
  });

  const seenUrls = new Set<string>();
  return sorted.filter((entry) => {
    const normalizedUrl = entry.url.trim().replace(/\/+$/, '').toLowerCase();
    if (!normalizedUrl || seenUrls.has(normalizedUrl)) return false;
    seenUrls.add(normalizedUrl);
    return true;
  });
}

export const FLORAXEN_BUILDS: FloraxenBuildItem[] = getDedupedOrderedBuilds(
  FLORAXEN_BUILD_ENTRIES
);
