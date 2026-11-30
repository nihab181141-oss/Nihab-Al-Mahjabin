import { COMPANIES_HELPED } from '../data/companiesHelped';
import { BRAND } from '../data/portfolio';
import { SeoHead } from './SeoHead';

export function CompaniesPage() {
  return (
    <>
      <SeoHead
        title={`Companies I Helped | ${BRAND.name}`}
        description={`Visual collection of companies and brands supported by ${BRAND.name}.`}
        path="/companies"
        type="profile"
      />

      <main
        id="main-content"
        tabIndex={-1}
        aria-label="Companies I Helped"
        className="flex-1 mx-auto flex w-full max-w-[1200px] items-center justify-center px-6 py-14 sm:px-8 sm:py-20 lg:px-10 lg:py-24 focus:outline-none"
      >
        <div className="grid w-full grid-cols-2 items-center justify-items-center gap-x-8 gap-y-12 sm:grid-cols-3 sm:gap-x-12 sm:gap-y-14 lg:grid-cols-4 lg:gap-x-16 lg:gap-y-16">
          {COMPANIES_HELPED.map((company, index) => (
            <img
              key={company.id}
              src={company.logoPath}
              alt={company.alt}
              loading={index < 8 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-16 w-auto max-w-[160px] sm:h-20 sm:max-w-[200px] lg:h-24 lg:max-w-[230px] object-contain select-none"
            />
          ))}
        </div>
      </main>
    </>
  );
}
