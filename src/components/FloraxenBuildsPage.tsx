import { ArrowLeft, ArrowUpRight, ExternalLink, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { FLORAXEN_BUILDS } from '../data/floraxenBuilds';
import { BRAND } from '../data/portfolio';
import { FadeIn } from './EditorialMotion';
import { SeoHead } from './SeoHead';

interface FloraxenBuildsPageProps {
  onNavigateHome: (sectionId?: string) => void;
  onOpenContact: (topic?: string) => void;
}

export function FloraxenBuildsPage({
  onNavigateHome,
  onOpenContact,
}: FloraxenBuildsPageProps) {
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <>
      <SeoHead
        title={`Things I Have Built with Floraxen Labs | ${BRAND.name}`}
        description={`Live web previews of software platforms, client websites, and digital products built with Floraxen Labs by ${BRAND.name}.`}
        path="/floraxen-labs"
        type="profile"
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-[1200px] px-5 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-24 focus:outline-none"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/30 backdrop-blur-sm px-4 py-2 text-[13.5px] font-semibold text-[#111318] transition-colors hover:bg-white/60"
          >
            <ArrowLeft className="h-4 w-4 text-[#0c2d48]" aria-hidden="true" />
            <span>Back to Home</span>
          </a>

          <a
            href="https://floraxen-labs.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-[13px] font-bold text-[#0c2d48] hover:underline underline-offset-4"
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>floraxen-labs.vercel.app</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <FadeIn className="mt-10 max-w-3xl">
          <img
            src="/assets/aistudio/floraxen-labs-wordmark-color_f01dc89e.svg"
            alt="Floraxen Labs"
            loading="eager"
            decoding="async"
            draggable={false}
            className="h-10 sm:h-12 w-auto object-contain select-none drop-shadow-[0_2px_10px_rgba(17,19,24,0.08)]"
          />

          <h1 className="mt-5 font-[family-name:var(--font-heading)] text-[30px] min-[380px]:text-[34px] leading-[1.14] font-extrabold tracking-[-0.03em] text-[#111318] sm:text-[46px] sm:leading-[1.08] lg:text-[52px] [text-wrap:balance]">
            Things I Have Built with{' '}
            <span className="font-[family-name:var(--font-accent)] italic font-semibold text-[#0c2d48]">
              Floraxen Labs
            </span>
          </h1>

          <p className="mt-4 text-[15.5px] leading-[1.72] font-medium text-[#111318]/80 sm:text-[17.5px]">
            Live web previews of custom web applications, brand platforms, and digital products shipped through Floraxen Labs.
          </p>
        </FadeIn>

        {FLORAXEN_BUILDS.length > 0 ? (
          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {FLORAXEN_BUILDS.map((build, idx) => {
              const screenshotUrl =
                build.previewImage ||
                `https://api.microlink.io/?url=${encodeURIComponent(build.url)}&screenshot=true&meta=false&embed=screenshot.url`;
              const hasError = imageErrors[build.id];
              const displayHost = build.url.replace(/^https?:\/\//, '').replace(/\/$/, '');

              return (
                <motion.article
                  key={build.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px', amount: 0.1 }}
                  transition={{
                    duration: 0.5,
                    delay: Math.min(idx * 0.05, 0.25),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group glass-card-sheen flex flex-col overflow-hidden rounded-[24px] border border-white/25 bg-white/15 backdrop-blur-md p-4 shadow-[0_18px_44px_-24px_rgba(12,45,72,0.28)]"
                >
                  <a
                    href={build.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${build.title} live website`}
                    className="block overflow-hidden rounded-[16px] border border-white/40 bg-white/90 shadow-[0_10px_26px_-12px_rgba(12,45,72,0.18)] transition-transform duration-300 group-hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between border-b border-[#111318]/10 bg-white/75 px-3.5 py-2.5">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                      </div>
                      <span className="font-mono text-[11px] font-medium text-[#475569] truncate max-w-[170px]">
                        {displayHost}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                    </div>

                    <div className="relative aspect-[16/10] w-full bg-[#EDF4F7] overflow-hidden flex items-center justify-center">
                      {!hasError ? (
                        <img
                          src={screenshotUrl}
                          alt={`${build.title} live web preview`}
                          width={800}
                          height={500}
                          loading={idx < 9 ? 'eager' : 'lazy'}
                          fetchPriority={idx < 3 ? 'high' : 'auto'}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => handleImageError(build.id)}
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-6 text-center gap-2">
                          {build.fallbackLogoPath && (
                            <img
                              src={build.fallbackLogoPath}
                              alt=""
                              className="h-12 w-auto max-w-[140px] object-contain"
                            />
                          )}
                          <span className="font-[family-name:var(--font-heading)] text-[15px] font-bold text-[#111318]">
                            {build.title}
                          </span>
                          <span className="text-[12px] text-[#687580]">
                            Click to open live website →
                          </span>
                        </div>
                      )}
                    </div>
                  </a>

                  <div className="mt-4 flex flex-1 flex-col justify-between px-1 pb-1">
                    <div>
                      {build.category && (
                        <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#0c2d48]">
                          {build.category}
                        </span>
                      )}
                      <h2 className="mt-1 font-[family-name:var(--font-heading)] text-[19px] font-extrabold tracking-tight text-[#111318]">
                        <a
                          href={build.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#0c2d48] transition-colors"
                        >
                          {build.title}
                        </a>
                      </h2>
                      {build.summary && (
                        <p className="mt-1.5 text-[14px] leading-[1.6] font-medium text-[#111318]/80">
                          {build.summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/25">
                      <a
                        href={build.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1.5 font-mono text-[12.5px] font-bold text-[#0c2d48] hover:underline underline-offset-4"
                      >
                        <span className="truncate">{displayHost}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <FadeIn className="mt-14 glass-card-sheen rounded-[28px] border border-white/25 bg-white/12 backdrop-blur-md p-8 sm:p-12 text-center shadow-[0_18px_44px_-24px_rgba(12,45,72,0.25)]">
            <h2 className="font-[family-name:var(--font-heading)] text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#111318]">
              Live Web Previews Showcase
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-[1.7] font-medium text-[#111318]/80">
              This gallery is ready to display interactive browser-frame previews for every project link built with Floraxen Labs.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="https://floraxen-labs.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#111318] px-7 text-[14px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(17,19,24,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#1f242d]"
              >
                <span>Visit Floraxen Labs</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onOpenContact('Floraxen Labs Project')}
                className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full border border-white/45 bg-white/40 backdrop-blur-sm px-6 text-[14px] font-semibold text-[#111318] transition-all hover:bg-white/70 cursor-pointer"
              >
                <span>Start a Project</span>
              </button>
            </div>
          </FadeIn>
        )}
      </main>
    </>
  );
}
