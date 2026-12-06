import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'previews');
const TMP_DIR = '/tmp/preview_raw';

const TARGETS = [
  // Featured Ventures (Homepage)
  { id: 'venture-felow-webstar', url: 'https://felow-webstar.vercel.app/' },
  { id: 'venture-sable', url: 'https://sable-for-cv.netlify.app/' },
  { id: 'venture-al-jabin-publications', url: 'https://al-jabin-publications.vercel.app/' },
  { id: 'venture-floraxen-labs', url: 'https://floraxen-labs.vercel.app' },
  { id: 'venture-lumora-studio', url: 'https://lumorastudio-two.vercel.app' },
  { id: 'venture-medprofile-bangladesh', url: 'https://medprofile-bangladesh.vercel.app' },
  { id: 'venture-al-jabin-corporation', url: 'https://aljabincorporation-psi.vercel.app/' },

  // Things I Have Built with Floraxen Labs (/floraxen-labs)
  { id: 'pixel-bites', url: 'https://pixelbites-website.vercel.app/' },
  { id: 'mile-high-plumbing', url: 'https://mile-high-plumbing-webdemo.vercel.app/' },
  { id: 'roofly', url: 'https://roofly-webdemo.vercel.app/' },
  { id: 'desert-oasis', url: 'https://desert-oasis-webdemo.vercel.app/' },
  { id: 'ttto', url: 'https://ttto-six.vercel.app/' },
  { id: 'pawsify', url: 'https://pawsify-ten.vercel.app/' },
  { id: 'wrenchwork-auto-repair', url: 'https://wrenchwork-autorepair-webdemo.vercel.app/' },
  { id: 'revive-auto-detailing', url: 'https://revive-autodetailing-webdemo.vercel.app/' },
  { id: 'canopy-nursery', url: 'https://canopy-nursey-demoweb.vercel.app/' },
  { id: 'ironflow-gym', url: 'https://ironflow-zymweb-demo.vercel.app/' },
  { id: 'mallow-nail-studio', url: 'https://mallownailstudio-floraxenlabs.vercel.app/' },
  { id: 'groundwork', url: 'https://groundwork-floraxenlabs.vercel.app/' },
  { id: 'liberty-turf-co', url: 'https://libertyturfco.vercel.app/' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function mshotsUrl(siteUrl) {
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(siteUrl)}?w=1280&h=800`;
}

async function fetchRenderedImage(siteUrl) {
  const url = mshotsUrl(siteUrl);
  for (let attempt = 1; attempt <= 6; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(url, { redirect: 'follow', signal: controller.signal });
      clearTimeout(timeout);
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      const buf = Buffer.from(await res.arrayBuffer());
      // mshots returns image/gif while generating, then image/jpeg or image/png once ready
      if (res.ok && (ct.includes('jpeg') || ct.includes('jpg') || ct.includes('png')) && buf.length > 15000) {
        return { buf, ext: ct.includes('png') ? 'png' : 'jpg' };
      }
    } catch {
      clearTimeout(timeout);
    }
    await sleep(4000);
  }
  throw new Error(`Timed out waiting for rendered screenshot of ${siteUrl}`);
}

async function warmAndCaptureMissing() {
  const force = process.argv.includes('--force');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const pending = TARGETS.filter((item) => {
    const outPath = path.join(OUT_DIR, `${item.id}.webp`);
    return force || !fs.existsSync(outPath) || fs.statSync(outPath).size < 2000;
  });

  if (pending.length === 0) {
    console.log('All 19 preview WebP assets already exist.');
    return;
  }

  console.log(`Warming up ${pending.length} screenshot renders...`);
  await Promise.all(
    pending.map((item) =>
      fetch(mshotsUrl(item.url), { redirect: 'follow' }).catch(() => null)
    )
  );
  await sleep(6000);

  let okCount = 0;
  const concurrency = 4;
  for (let i = 0; i < pending.length; i += concurrency) {
    const batch = pending.slice(i, i + concurrency);
    await Promise.all(
      batch.map(async (item) => {
        try {
          const { buf, ext } = await fetchRenderedImage(item.url);
          const rawPath = path.join(TMP_DIR, `${item.id}.${ext}`);
          const outPath = path.join(OUT_DIR, `${item.id}.webp`);
          fs.writeFileSync(rawPath, buf);

          execFileSync('convert', [
            rawPath,
            '-resize',
            '800x500^',
            '-gravity',
            'north',
            '-extent',
            '800x500',
            '-strip',
            '-quality',
            '82',
            outPath,
          ]);

          const finalKB = Math.round(fs.statSync(outPath).size / 1024);
          okCount++;
          console.log(`OK  ${item.id}: ${Math.round(buf.length / 1024)} KB -> ${finalKB} KB WebP`);
        } catch (err) {
          console.error(`ERR ${item.id}: ${err.message}`);
        }
      })
    );
  }

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log(`Captured ${okCount}/${pending.length} previews.`);
  if (okCount < pending.length) process.exitCode = 1;
}

warmAndCaptureMissing();
