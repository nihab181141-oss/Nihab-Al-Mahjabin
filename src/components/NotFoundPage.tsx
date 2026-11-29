import { ArrowLeft, Compass, Mail } from 'lucide-react';
import { useEffect } from 'react';
import { BRAND } from '../data/portfolio';

interface NotFoundPageProps {
  pathname: string;
  onNavigateHome: (sectionId?: string) => void;
  onOpenContact: (topic?: string) => void;
}

export function NotFoundPage({ pathname, onNavigateHome, onOpenContact }: NotFoundPageProps) {
  useEffect(() => {
    document.title = `Page Not Found | ${BRAND.name}`;
  }, []);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 mx-auto flex w-full max-w-[820px] items-center justify-center px-5 py-20 sm:px-7 sm:py-28"
    >
      <div className="glass-card-sheen w-full rounded-[32px] border border-white/25 bg-white/12 backdrop-blur-md p-8 sm:p-12 text-center shadow-[0_22px_50px_-24px_rgba(12,45,72,0.28)]">
        <p className="font-mono text-[13px] font-bold uppercase tracking-[0.2em] text-[#0c2d48]">
          Error 404
        </p>

        <h1 className="mt-3 font-[family-name:var(--font-heading)] text-[32px] sm:text-[46px] leading-[1.1] font-extrabold tracking-[-0.03em] text-[#111318]">
          This page isn&apos;t in the{' '}
          <span className="font-[family-name:var(--font-accent)] italic font-semibold text-[#0c2d48]">
            cloud
          </span>{' '}
          yet.
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-[15.5px] sm:text-[17px] leading-[1.7] font-medium text-[#111318]/85">
          The route <code className="rounded-md bg-white/35 px-2 py-0.5 font-mono text-[13.5px] text-[#0c2d48]">{pathname}</code>{' '}
          could not be found. Return to the main portfolio to explore ventures, open-source work, and essays.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#111318] px-7 text-[14.5px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(17,19,24,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#1f242d]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </a>

          <a
            href="/#projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('projects');
            }}
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full border border-white/40 bg-white/45 backdrop-blur-sm px-6 text-[14.5px] font-semibold text-[#111318] transition-all hover:bg-white/75"
          >
            <Compass className="h-4 w-4 text-[#0c2d48]" aria-hidden="true" />
            <span>Explore Ventures</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenContact('General Inquiry')}
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full border border-white/40 bg-white/30 backdrop-blur-sm px-6 text-[14.5px] font-semibold text-[#111318] transition-all hover:bg-white/60 cursor-pointer"
          >
            <Mail className="h-4 w-4 text-[#0c2d48]" aria-hidden="true" />
            <span>Contact {BRAND.name.split(' ')[0]}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
