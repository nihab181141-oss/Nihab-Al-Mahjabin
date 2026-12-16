/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { BlogArticles } from './components/BlogArticles';
import { CompaniesHelpedSection } from './components/CompaniesHelpedSection';
import { CompaniesPage } from './components/CompaniesPage';
import { ContactModal } from './components/ContactModal';
import { ContactSection } from './components/ContactSection';
import { CorporateStructureTree } from './components/CorporateStructureTree';
import { EssayPage } from './components/EssayPage';
import { FeaturedProjects } from './components/FeaturedProjects';
import { FloraxenBuildsPage } from './components/FloraxenBuildsPage';
import { FloraxenBuildsSection } from './components/FloraxenBuildsSection';
import { Footer } from './components/Footer';
import { FounderBento } from './components/FounderBento';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { NotFoundPage } from './components/NotFoundPage';
import { PhotographyAdminPage } from './components/PhotographyAdminPage';
import { PhotographyErrorBoundary } from './components/PhotographyErrorBoundary';
import { PhotographyPage } from './components/PhotographyPage';
import { PhotographyShowcaseSection } from './components/PhotographyShowcaseSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SectionBarrier } from './components/SectionBarrier';
import { SeoHead } from './components/SeoHead';
import { ThingsBuilt } from './components/ThingsBuilt';
import { WorkExperience } from './components/WorkExperience';
import { BRAND, ESSAYS } from './data/portfolio';

function getEssaySlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/writing\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState('Strategy Call');
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenContact = useCallback((topic = 'Strategy Call') => {
    setContactTopic(topic);
    setContactOpen(true);
  }, []);

  const handleNavigateHome = useCallback((sectionId?: string) => {
    const targetUrl = sectionId ? `/#${sectionId}` : '/';
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', targetUrl);
      setPathname('/');
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          if (sectionId) {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 60);
      });
      return;
    }

    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleNavigateEssay = useCallback((slug: string) => {
    const nextPath = `/writing/${slug}`;
    window.history.pushState({}, '', nextPath);
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateCompanies = useCallback(() => {
    if (window.location.pathname !== '/companies') {
      window.history.pushState({}, '', '/companies');
      setPathname('/companies');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateFloraxenBuilds = useCallback(() => {
    if (window.location.pathname !== '/floraxen-labs') {
      window.history.pushState({}, '', '/floraxen-labs');
      setPathname('/floraxen-labs');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigatePhotography = useCallback(() => {
    if (window.location.pathname !== '/photography') {
      window.history.pushState({}, '', '/photography');
      setPathname('/photography');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigatePhotographyAdmin = useCallback(() => {
    if (window.location.pathname !== '/admin/photography') {
      window.history.pushState({}, '', '/admin/photography');
      setPathname('/admin/photography');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
  const activeSlug = getEssaySlugFromPath(normalizedPath);
  const activeEssay = activeSlug ? ESSAYS.find((item) => item.slug === activeSlug) : undefined;
  const isCompaniesPage = normalizedPath === '/companies';
  const isFloraxenBuildsPage =
    normalizedPath === '/floraxen-labs' || normalizedPath === '/things-built-with-floraxen-labs';
  const isPhotographyPage = normalizedPath === '/photography';
  const isPhotographyAdminPage =
    normalizedPath === '/admin' || normalizedPath === '/admin/photography';
  const isHomeRoute = normalizedPath === '/';
  const isNotFound =
    !isHomeRoute &&
    !isCompaniesPage &&
    !isFloraxenBuildsPage &&
    !isPhotographyPage &&
    !isPhotographyAdminPage &&
    !activeEssay;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full overflow-x-clip bg-[#39A9D5]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-[#111318] focus:px-5 focus:py-2.5 focus:text-[13.5px] focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>

        <ScrollProgressBar />

        {/* Full-website present sky-blue (#39A9D5) and crisp drifting cloud background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#39A9D5]"
        >
          <div className="min-h-full w-[114%] aspect-[724/2172] bg-sky-clouds bg-cover bg-top bg-no-repeat animate-cloud-drift will-change-transform" />
        </div>

        {/* Subtle pulsing top-right sun-lit glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 right-0 z-10 h-[70vmin] w-[70vmin] min-h-[300px] min-w-[300px] max-h-[720px] max-w-[720px] origin-top-right bg-sun-glare mix-blend-screen animate-sun-glare will-change-transform"
        />

        <div className="relative z-20 flex min-h-dvh flex-col">
          <Header
            onOpenContact={handleOpenContact}
            onNavigateHome={handleNavigateHome}
            onNavigateCompanies={handleNavigateCompanies}
            onNavigateFloraxenBuilds={handleNavigateFloraxenBuilds}
            onNavigatePhotography={handleNavigatePhotography}
            isEssayPage={Boolean(activeEssay)}
            isCompaniesPage={isCompaniesPage}
            isFloraxenBuildsPage={isFloraxenBuildsPage}
            isPhotographyPage={isPhotographyPage}
          />

          {activeEssay ? (
            <EssayPage
              essay={activeEssay}
              onNavigateHome={handleNavigateHome}
              onNavigateEssay={handleNavigateEssay}
              onOpenContact={handleOpenContact}
            />
          ) : isCompaniesPage ? (
            <CompaniesPage />
          ) : isFloraxenBuildsPage ? (
            <FloraxenBuildsPage
              onNavigateHome={handleNavigateHome}
              onOpenContact={handleOpenContact}
            />
          ) : isPhotographyPage ? (
            <PhotographyErrorBoundary onNavigateHome={() => handleNavigateHome()}>
              <PhotographyPage
                onNavigateHome={handleNavigateHome}
                onNavigateAdmin={handleNavigatePhotographyAdmin}
              />
            </PhotographyErrorBoundary>
          ) : isPhotographyAdminPage ? (
            <PhotographyErrorBoundary onNavigateHome={() => handleNavigateHome()}>
              <PhotographyAdminPage
                onNavigateHome={() => handleNavigateHome()}
                onNavigatePhotography={handleNavigatePhotography}
              />
            </PhotographyErrorBoundary>
          ) : isNotFound ? (
            <NotFoundPage
              pathname={pathname}
              onNavigateHome={handleNavigateHome}
              onOpenContact={handleOpenContact}
            />
          ) : (
            <>
              <SeoHead
                title={`${BRAND.name} | Founder, CEO & Software Architect`}
                description="Official portfolio of Nihab Al Mahjabin, Bangladesh-based tech entrepreneur and software architect. Founder of Floraxen Labs, MedProfile Bangladesh, SABLE, FeLoW WebStaR, Lumora Studio, and Al Jabin Publications."
                path="/"
                type="profile"
              />

              <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                <Hero onOpenContact={handleOpenContact} />

                <CompaniesHelpedSection onNavigateCompanies={handleNavigateCompanies} />

                <FloraxenBuildsSection onNavigateFloraxenBuilds={handleNavigateFloraxenBuilds} />

                <SectionBarrier index="01" label="Founder Story & Capabilities" tone="white" />
                <FounderBento onNavigatePhotography={handleNavigatePhotography} />

                <SectionBarrier index="02" label="Featured Ventures" tone="sky" />
                <FeaturedProjects
                  onOpenContact={handleOpenContact}
                  onNavigateFloraxenBuilds={handleNavigateFloraxenBuilds}
                />

                <SectionBarrier index="03" label="Corporate Structure" tone="mist" />
                <CorporateStructureTree onNavigateFloraxenBuilds={handleNavigateFloraxenBuilds} />

                <SectionBarrier index="04" label="Open Source & Tooling" tone="white" />
                <ThingsBuilt />

                <SectionBarrier index="05" label="Leadership Timeline" tone="mist" />
                <WorkExperience />

                <SectionBarrier index="06" label="Articles & Essays" tone="white" />
                <BlogArticles onNavigateEssay={handleNavigateEssay} />

                <SectionBarrier index="07" label="Beyond Code · Photography" tone="mist" />
                <PhotographyShowcaseSection onNavigatePhotography={handleNavigatePhotography} />

                <SectionBarrier index="08" label="Book a Strategy Call" tone="sky" />
                <ContactSection />
              </main>
            </>
          )}

          <Footer
            onOpenContact={handleOpenContact}
            onNavigateHome={handleNavigateHome}
            onNavigateEssay={handleNavigateEssay}
            onNavigateCompanies={handleNavigateCompanies}
            onNavigateFloraxenBuilds={handleNavigateFloraxenBuilds}
            onNavigatePhotography={handleNavigatePhotography}
            onNavigatePhotographyAdmin={handleNavigatePhotographyAdmin}
          />
        </div>

        <ContactModal
          isOpen={contactOpen}
          initialTopic={contactTopic}
          onClose={() => setContactOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
