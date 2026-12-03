import { ArrowUpRight } from 'lucide-react';
import { FLORAXEN_BUILDS } from '../data/floraxenBuilds';

interface FloraxenBuildsSectionProps {
  onNavigateFloraxenBuilds: () => void;
}

export function FloraxenBuildsSection({
  onNavigateFloraxenBuilds,
}: FloraxenBuildsSectionProps) {
  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigateFloraxenBuilds();
  };

  const handlePrefetchPreviews = () => {
    if (typeof window === 'undefined') return;
    FLORAXEN_BUILDS.slice(0, 6).forEach((item) => {
      if (!item.previewImage) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = item.previewImage;
    });
  };

  return (
    <section
      id="floraxen-builds"
      aria-labelledby="floraxen-builds-heading"
      className="relative mx-auto w-full max-w-[1200px] px-5 pt-2 pb-16 sm:px-7 sm:pt-4 sm:pb-20 lg:px-10 bg-transparent"
    >
      <div className="mx-auto max-w-3xl text-center">
        <a
          href="/floraxen-labs"
          onClick={handleNavigate}
          onMouseEnter={handlePrefetchPreviews}
          onFocus={handlePrefetchPreviews}
          className="group inline-flex flex-col items-center gap-3 rounded-2xl px-4 py-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0c2d48]"
        >
          <img
            src="/assets/aistudio/floraxen-labs-wordmark-color_f01dc89e.svg"
            alt="Floraxen Labs"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-9 sm:h-11 w-auto object-contain select-none drop-shadow-[0_2px_10px_rgba(17,19,24,0.08)]"
          />

          <span className="inline-flex items-center justify-center gap-2 text-[#111318] transition-colors duration-150 group-hover:text-[#0c2d48]">
            <h2
              id="floraxen-builds-heading"
              className="font-[family-name:var(--font-heading)] text-[21px] min-[380px]:text-[23px] sm:text-[28px] lg:text-[31px] font-extrabold tracking-[-0.025em] underline-offset-[6px] decoration-[#0c2d48]/40 group-hover:underline [text-wrap:balance]"
            >
              Things I Have Built with Floraxen Labs
            </h2>
            <ArrowUpRight
              className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-[#0c2d48]/75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0c2d48]"
              aria-hidden="true"
            />
          </span>
        </a>

        <p className="mt-1 text-[14px] sm:text-[15.5px] font-medium text-[#111318]/75">
          {FLORAXEN_BUILDS.length > 0
            ? `Explore ${FLORAXEN_BUILDS.length} live web previews shipped through Floraxen Labs.`
            : 'Explore live web platforms and digital products shipped through Floraxen Labs.'}
        </p>
      </div>
    </section>
  );
}
