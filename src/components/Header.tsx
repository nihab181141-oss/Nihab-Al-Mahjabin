import { ArrowUpRight, Calendar, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BRAND } from '../data/portfolio';

interface HeaderProps {
  onOpenContact: (topic?: string) => void;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateCompanies: () => void;
  onNavigateFloraxenBuilds: () => void;
  onNavigatePhotography: () => void;
  isEssayPage?: boolean;
  isCompaniesPage?: boolean;
  isFloraxenBuildsPage?: boolean;
  isPhotographyPage?: boolean;
}

interface NavLinkItem {
  key: string;
  label: string;
  mobileLabel?: string;
  sectionId?: string;
  routePath?: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { key: 'about', label: 'About', sectionId: 'about' },
  { key: 'projects', label: 'Ventures', sectionId: 'projects' },
  { key: 'open-source', label: 'Open Source', sectionId: 'open-source' },
  { key: 'experience', label: 'Experience', sectionId: 'experience' },
  { key: 'writing', label: 'Writing', sectionId: 'writing' },
  { key: 'photography', label: 'Photography', routePath: '/photography' },
  { key: 'companies', label: 'Companies I Helped', routePath: '/companies' },
  {
    key: 'floraxen-labs',
    label: 'Floraxen Labs',
    mobileLabel: 'Things I Have Built with Floraxen Labs',
    routePath: '/floraxen-labs',
  },
];

export function Header({
  onOpenContact,
  onNavigateHome,
  onNavigateCompanies,
  onNavigateFloraxenBuilds,
  onNavigatePhotography,
  isEssayPage = false,
  isCompaniesPage = false,
  isFloraxenBuildsPage = false,
  isPhotographyPage = false,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(
    isPhotographyPage
      ? 'photography'
      : isFloraxenBuildsPage
        ? 'floraxen-labs'
        : isCompaniesPage
          ? 'companies'
          : isEssayPage
            ? 'writing'
            : null
  );

  useEffect(() => {
    const updateHeaderState = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      if (isPhotographyPage) {
        setActiveSection('photography');
        return;
      }

      if (isFloraxenBuildsPage) {
        setActiveSection('floraxen-labs');
        return;
      }

      if (isCompaniesPage) {
        setActiveSection('companies');
        return;
      }

      if (isEssayPage) {
        setActiveSection('writing');
        return;
      }

      if (y < 240) {
        setActiveSection(null);
        return;
      }

      const contactEl = document.getElementById('contact');
      if (contactEl && contactEl.getBoundingClientRect().top <= 160) {
        setActiveSection(null);
        return;
      }

      let current: string | null = null;
      for (const link of NAV_LINKS) {
        if (!link.sectionId) continue;
        const el = document.getElementById(link.sectionId);
        if (el && el.getBoundingClientRect().top <= 160) {
          current = link.sectionId;
        }
      }
      setActiveSection(current);
    };

    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });
    window.addEventListener('resize', updateHeaderState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateHeaderState);
      window.removeEventListener('resize', updateHeaderState);
    };
  }, [isEssayPage, isCompaniesPage, isFloraxenBuildsPage, isPhotographyPage]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, link?: NavLinkItem) => {
    e.preventDefault();
    setMobileOpen(false);
    if (link?.routePath === '/photography') {
      onNavigatePhotography();
      return;
    }
    if (link?.routePath === '/companies') {
      onNavigateCompanies();
      return;
    }
    if (link?.routePath === '/floraxen-labs') {
      onNavigateFloraxenBuilds();
      return;
    }
    onNavigateHome(link?.sectionId);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled
            ? 'border-b border-white/35 bg-white/25 backdrop-blur-md shadow-[0_12px_32px_-16px_rgba(12,45,72,0.28)] px-5 py-2.5 sm:px-7 xl:px-10'
            : 'px-5 pt-5 sm:px-7 sm:pt-6 xl:px-10'
        }`}
      >
        <div
          className={`mx-auto max-w-[1200px] transition-all duration-200 ${
            scrolled ? '' : 'border-b border-[#111318]/10 pb-4'
          }`}
        >
          <div className="flex h-13 items-center justify-between gap-4 xl:gap-5">
            <a
              href="/"
              onClick={(e) => handleNavClick(e)}
              className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111318]"
            >
              <img
                src="/assets/aistudio/nihab-al-mahjabin-icon-color_ca419e31.svg"
                alt="Nihab Al Mahjabin emblem"
                className="h-9 w-9 sm:h-10 sm:w-10 xl:h-11 xl:w-11 object-contain"
              />
              <img
                src="/assets/aistudio/nihab-al-mahjabin-single-line_6d36e2ba.svg"
                alt={BRAND.name}
                className="h-5 sm:h-6 xl:h-7 w-auto object-contain"
              />
            </a>

            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex items-center gap-4 2xl:gap-5 text-[13px] 2xl:text-[13.5px] font-semibold"
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.key;
                const href = link.routePath ?? `/#${link.sectionId}`;
                return (
                  <a
                    key={link.key}
                    href={href}
                    title={link.mobileLabel ?? link.label}
                    aria-label={link.mobileLabel ?? link.label}
                    aria-current={isActive ? (link.routePath ? 'page' : 'location') : undefined}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111318] ${
                      isActive ? 'text-[#0c2d48] font-bold' : 'text-[#111318]/80 hover:text-[#0c2d48]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="active-nav-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-x-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#0c2d48]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenContact('Strategy Call')}
                className="hidden sm:inline-flex h-[42px] items-center justify-center rounded-full bg-[#111318] px-5 xl:px-6 text-[13px] xl:text-[13.5px] font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_6px_18px_-6px_rgba(17,19,24,0.35)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1f242d] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111318] cursor-pointer"
              >
                Book a Strategy Call
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label="Open navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/45 backdrop-blur-md text-[#111318] shadow-[0_6px_18px_-8px_rgba(12,45,72,0.22)] transition-all duration-150 hover:bg-white/75 xl:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-[#0c2d48]/40 backdrop-blur-sm xl:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Frosted Sky-Glass Slide-in Drawer */}
            <motion.div
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[90vw] max-w-[360px] flex-col overflow-hidden rounded-l-[28px] border-l border-white/55 bg-gradient-to-b from-[#6CC2E4]/95 via-[#BBE3F4]/96 to-[#EDF6FA]/97 backdrop-blur-2xl shadow-[-20px_0_54px_-16px_rgba(12,45,72,0.42)] xl:hidden"
            >
              {/* Subtle Cloud & Sun Glare Atmosphere Matching Main Site */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-sky-clouds bg-cover bg-top opacity-25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-56 w-56 bg-sun-glare mix-blend-screen opacity-80"
              />

              <div className="relative z-10 flex h-full flex-col p-5 sm:p-6">
                {/* Drawer Header */}
                <div className="flex items-center justify-between gap-3 border-b border-white/45 pb-4">
                  <a
                    href="/"
                    onClick={(e) => handleNavClick(e)}
                    className="flex min-w-0 items-center gap-2.5"
                  >
                    <img
                      src="/assets/aistudio/nihab-al-mahjabin-icon-color_ca419e31.svg"
                      alt=""
                      className="h-9 w-9 shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#0c2d48]">
                        Menu
                      </p>
                      <p className="truncate font-[family-name:var(--font-heading)] text-[15.5px] font-extrabold tracking-tight text-[#111318]">
                        {BRAND.name}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/55 bg-white/60 text-[#111318] shadow-xs transition-colors hover:bg-white cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Numbered Frosted Navigation Items */}
                <nav
                  aria-label="Mobile navigation links"
                  className="mt-5 flex-1 space-y-2 overflow-y-auto pr-0.5"
                >
                  {NAV_LINKS.map((link, idx) => {
                    const isActive = activeSection === link.key;
                    const href = link.routePath ?? `/#${link.sectionId}`;
                    const indexLabel = `0${idx + 1}`;
                    return (
                      <a
                        key={link.key}
                        href={href}
                        aria-current={isActive ? (link.routePath ? 'page' : 'location') : undefined}
                        onClick={(e) => handleNavClick(e, link)}
                        className={`group flex min-h-[46px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-[14.5px] transition-all duration-150 ${
                          isActive
                            ? 'border-[#111318] bg-[#111318] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(17,19,24,0.45)]'
                            : 'border-white/50 bg-white/55 font-semibold text-[#111318] backdrop-blur-sm hover:border-white/85 hover:bg-white/85 hover:text-[#0c2d48]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`font-mono text-[11px] font-bold tabular-nums ${
                              isActive ? 'text-white/70' : 'text-[#0c2d48]/70'
                            }`}
                          >
                            {indexLabel}
                          </span>
                          <span className="leading-snug">{link.mobileLabel ?? link.label}</span>
                        </span>
                        <ArrowUpRight
                          className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isActive ? 'text-white/90' : 'text-[#0c2d48]/60 group-hover:text-[#0c2d48]'
                          }`}
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </nav>

                {/* Drawer Footer Action */}
                <div className="mt-4 border-t border-white/45 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenContact('Strategy Call');
                    }}
                    className="flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-5 text-[14.5px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(17,19,24,0.45)] transition-all hover:bg-[#1f242d] cursor-pointer"
                  >
                    <Calendar className="h-4 w-4 text-[#8DD0EA]" aria-hidden="true" />
                    <span>Book a Strategy Call</span>
                  </button>
                  <p className="mt-3 text-center font-mono text-[11px] font-semibold text-[#0c2d48]/80">
                    Dhaka, Bangladesh · Worldwide
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
