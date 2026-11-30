import { ArrowUpRight } from 'lucide-react';
import { COMPANIES_HELPED } from '../data/companiesHelped';

interface CompaniesHelpedSectionProps {
  onNavigateCompanies: () => void;
}

export function CompaniesHelpedSection({ onNavigateCompanies }: CompaniesHelpedSectionProps) {
  if (COMPANIES_HELPED.length === 0) return null;

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigateCompanies();
  };

  return (
    <section
      id="companies-helped"
      aria-labelledby="companies-helped-heading"
      className="relative mx-auto w-full max-w-[1200px] px-5 pt-2 pb-14 sm:px-7 sm:pt-4 sm:pb-18 lg:px-10 lg:pb-20 bg-transparent"
    >
      <div className="text-center">
        <a
          href="/companies"
          onClick={handleNavigate}
          className="group inline-flex items-center justify-center gap-2 rounded-lg px-2 py-1 text-[#111318] transition-colors duration-150 hover:text-[#0c2d48] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0c2d48]"
        >
          <h2
            id="companies-helped-heading"
            className="font-[family-name:var(--font-heading)] text-[22px] min-[380px]:text-[24px] sm:text-[30px] lg:text-[32px] font-extrabold tracking-[-0.025em] underline-offset-[6px] decoration-[#0c2d48]/40 group-hover:underline"
          >
            Companies I Helped
          </h2>
          <ArrowUpRight
            className="h-5 w-5 sm:h-6 sm:w-6 text-[#0c2d48]/75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0c2d48]"
            aria-hidden="true"
          />
        </a>
      </div>

      <div className="mt-8 sm:mt-10 marquee-edge-fade overflow-hidden">
        <div className="flex w-max flex-nowrap items-center animate-companies-marquee hover:[animation-play-state:paused] will-change-transform">
          {[0, 1].map((trackIndex) => (
            <div
              key={trackIndex}
              aria-hidden={trackIndex === 1}
              className="flex shrink-0 flex-nowrap items-center gap-10 pr-10 sm:gap-14 sm:pr-14 lg:gap-16 lg:pr-16"
            >
              {COMPANIES_HELPED.map((company) => (
                <div
                  key={`${trackIndex}-${company.id}`}
                  className="flex shrink-0 items-center justify-center"
                >
                  <img
                    src={company.logoPath}
                    alt={trackIndex === 0 ? company.alt : ''}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="h-12 w-auto max-w-[140px] sm:h-14 sm:max-w-[168px] lg:h-16 lg:max-w-[192px] object-contain select-none"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
