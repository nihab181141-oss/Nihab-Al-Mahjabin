import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PRODUCTION_ORIGIN = 'https://nihab-al-mahjabin.vercel.app';

const EXCLUDED_PREFIXES = ['/admin', '/auth', '/login', '/api', '/private', '/preview', '/draft'];

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function normalizeRoute(routePath) {
  if (!routePath || routePath === '/') return '/';
  const cleaned = routePath.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function isEligibleRoute(routePath) {
  if (!routePath) return false;
  if (routePath.includes('?') || routePath.includes('#')) return false;
  return !EXCLUDED_PREFIXES.some((prefix) => routePath.toLowerCase().startsWith(prefix));
}

function extractEssays(portfolioSource) {
  const essaysMatch = portfolioSource.match(/export const ESSAYS\b[\s\S]*?=\s*\[([\s\S]*?)\n\];/);
  if (!essaysMatch) return [];

  const block = essaysMatch[1];
  const entries = [];
  const itemRegex = /slug:\s*'([^']+)'[\s\S]*?isoDate:\s*'(\d{4}-\d{2}-\d{2})'/g;
  let match;
  while ((match = itemRegex.exec(block)) !== null) {
    entries.push({
      slug: match[1].trim(),
      isoDate: match[2].trim(),
    });
  }
  return entries;
}

export function generateSitemap(rootDir = ROOT_DIR) {
  const portfolioPath = path.join(rootDir, 'src', 'data', 'portfolio.ts');
  const companiesPath = path.join(rootDir, 'src', 'data', 'companiesHelped.ts');
  const floraxenPath = path.join(rootDir, 'src', 'data', 'floraxenBuilds.ts');
  const appPath = path.join(rootDir, 'src', 'App.tsx');
  const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');

  const portfolioSource = fs.readFileSync(portfolioPath, 'utf8');
  const portfolioStat = fs.statSync(portfolioPath);
  const companiesStat = fs.existsSync(companiesPath) ? fs.statSync(companiesPath) : portfolioStat;
  const floraxenStat = fs.existsSync(floraxenPath) ? fs.statSync(floraxenPath) : portfolioStat;
  const appStat = fs.existsSync(appPath) ? fs.statSync(appPath) : portfolioStat;

  const essays = extractEssays(portfolioSource);
  const latestSourceDate = toIsoDate(
    new Date(Math.max(portfolioStat.mtimeMs, companiesStat.mtimeMs, floraxenStat.mtimeMs, appStat.mtimeMs))
  );
  const companiesLastMod = toIsoDate(new Date(Math.max(companiesStat.mtimeMs, appStat.mtimeMs)));
  const floraxenLastMod = toIsoDate(new Date(Math.max(floraxenStat.mtimeMs, appStat.mtimeMs)));
  const latestEssayDate = essays.reduce(
    (maxDate, essay) => (essay.isoDate > maxDate ? essay.isoDate : maxDate),
    '2026-09-24'
  );
  const homeLastMod = latestSourceDate > latestEssayDate ? latestSourceDate : latestEssayDate;

  const urlMap = new Map();

  const registerUrl = (routePath, lastmod, changefreq, priority) => {
    const normalized = normalizeRoute(routePath);
    if (!isEligibleRoute(normalized)) return;
    const loc = normalized === '/' ? `${PRODUCTION_ORIGIN}/` : `${PRODUCTION_ORIGIN}${normalized}`;
    if (!urlMap.has(loc)) {
      urlMap.set(loc, { loc, lastmod, changefreq, priority });
    }
  };

  // Primary canonical homepage route (App.tsx: pathname === '/')
  registerUrl('/', homeLastMod, 'weekly', '1.0');

  // Dedicated Companies I Helped page (App.tsx: pathname === '/companies')
  if (fs.existsSync(companiesPath)) {
    registerUrl('/companies', companiesLastMod, 'weekly', '0.9');
  }

  // Dedicated Things I Have Built with Floraxen Labs page (App.tsx: pathname === '/floraxen-labs')
  if (fs.existsSync(floraxenPath)) {
    registerUrl('/floraxen-labs', floraxenLastMod, 'weekly', '0.9');
  }

  // Public Personal Photography Collection (App.tsx: pathname === '/photography'; /admin/photography stays excluded)
  registerUrl('/photography', homeLastMod, 'weekly', '0.9');

  // All discovered essay routes (App.tsx: /writing/:slug from ESSAYS)
  for (const essay of essays) {
    if (!essay.slug) continue;
    registerUrl(`/writing/${essay.slug}`, essay.isoDate, 'monthly', '0.8');
  }

  const urls = Array.from(urlMap.values());
  const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.flatMap((entry) => [
      '  <url>',
      `    <loc>${escapeXml(entry.loc)}</loc>`,
      `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`,
      `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`,
      `    <priority>${escapeXml(entry.priority)}</priority>`,
      '  </url>',
    ]),
    '</urlset>',
    '',
  ];

  fs.mkdirSync(path.dirname(sitemapPath), { recursive: true });
  fs.writeFileSync(sitemapPath, xmlLines.join('\n'), 'utf8');

  return { sitemapPath, urls };
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  const { sitemapPath, urls } = generateSitemap();
  console.log(`Generated ${sitemapPath} with ${urls.length} canonical URLs:`);
  for (const item of urls) {
    console.log(` - ${item.loc} (lastmod: ${item.lastmod})`);
  }
}
