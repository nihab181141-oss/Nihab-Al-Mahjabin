import { ArrowUpRight, Mail } from 'lucide-react';
import { BRAND } from '../data/portfolio';

interface MobileStickyContactProps {
  onOpenContact: (topic?: string) => void;
  hidden?: boolean;
}

export function MobileStickyContact({
  onOpenContact,
  hidden = false,
}: MobileStickyContactProps) {
  if (hidden) return null;

  return (
    <div
      role="region"
      aria-label="Quick contact actions"
      className="fixed inset-x-0 bottom-0 z-40 px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none md:hidden"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-2 rounded-full border border-white/55 bg-white/80 p-1.5 backdrop-blur-lg shadow-[0_14px_34px_-10px_rgba(12,45,72,0.38)]">
        <button
          type="button"
          onClick={() => onOpenContact('Strategy Call')}
          className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#111318] px-5 text-[14px] font-semibold text-white whitespace-nowrap shadow-[0_6px_16px_-6px_rgba(17,19,24,0.45)] transition-transform active:scale-[0.98] hover:bg-[#1f242d] cursor-pointer"
        >
          <span>Book a Strategy Call</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <a
          href={`mailto:${BRAND.email}`}
          aria-label={`Email ${BRAND.name} directly at ${BRAND.email}`}
          title={`Email ${BRAND.email}`}
          className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border border-[#111318]/12 bg-white/90 text-[#0c2d48] transition-colors hover:bg-white active:scale-[0.97]"
        >
          <Mail className="h-4.5 w-4.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
