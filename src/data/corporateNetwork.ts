export interface CorporateFocusLeaf {
  id: string;
  title: string;
  summary: string;
  deliverables: string[];
  proofLinks?: Array<{ label: string; url: string }>;
}

export interface CorporateVentureNode {
  id: string;
  number: string;
  name: string;
  industry: string;
  role: string;
  period: string;
  url: string;
  logoSrc: string;
  problem: string;
  solution: string;
  techStack: string[];
  focusAreas: CorporateFocusLeaf[];
  projectAnchorId: string;
  internalRoute?: '/floraxen-labs';
}

export const PARENT_COMPANY = {
  eyebrow: 'Parent Venture Group',
  name: 'Al Jabin Corporation',
  tagline: 'Building Ventures. Creating Possibilities.',
  summary: '1 Parent Group · 6 Operating Ventures · 25 Focus Areas',
  url: 'https://aljabincorporation-psi.vercel.app',
  logoSrc: '/assets/previews/al-jabin-corporation-icon.svg',
} as const;

export const CORPORATE_VENTURES: CorporateVentureNode[] = [
  {
    id: 'floraxen-labs',
    number: '01',
    name: 'Floraxen Labs',
    industry: 'Technology & Digital Solutions',
    role: 'Founder, CEO & Owner',
    period: '2023 — Present',
    url: 'https://floraxen-labs.vercel.app',
    logoSrc: '/assets/aistudio/floraxen-labs-icon-color_1__cad83d7f.svg',
    problem:
      'Growing businesses need reliable custom web software and AI integrations without enterprise agency overhead.',
    solution:
      'Established a digital solutions company delivering production web platforms, custom software engineering, and AI automation.',
    techStack: ['React', 'TypeScript', 'Next.js', 'Node.js', 'AI Systems'],
    projectAnchorId: 'venture-floraxen-labs',
    internalRoute: '/floraxen-labs',
    focusAreas: [
      {
        id: 'floraxen-labs-0',
        title: 'Website Development',
        summary:
          'High-speed, conversion-focused business websites and web apps engineered with React, Next.js, TypeScript, and mobile-first UI architecture.',
        deliverables: [
          '13+ live production client websites shipped across food, home services, automotive, fitness, and landscaping',
          'SEO-structured semantic markup, Core Web Vitals optimization, and instant lead capture integration',
        ],
        proofLinks: [
          { label: 'Pixel Bites', url: 'https://pixelbites-website.vercel.app/' },
          { label: 'Canopy Nursery', url: 'https://canopy-nursey-demoweb.vercel.app/' },
          { label: 'Roofly', url: 'https://roofly-webdemo.vercel.app/' },
          { label: 'IronFlow Gym', url: 'https://ironflow-zymweb-demo.vercel.app/' },
        ],
      },
      {
        id: 'floraxen-labs-1',
        title: 'Digital Solutions',
        summary:
          'End-to-end digital product strategy, architecture planning, and production deployment tailored for local and global businesses.',
        deliverables: [
          'Technical scoping from business goal to production release',
          'Domain configuration, analytics tracking, and ongoing maintenance pipelines',
        ],
      },
      {
        id: 'floraxen-labs-2',
        title: 'Business Automation',
        summary:
          'Automated booking flows, enquiry routing, and WhatsApp/email lead pipelines that eliminate manual follow-up delays.',
        deliverables: [
          'Structured enquiry capture and automated customer response workflows',
          'Online appointment and quote intake integrated directly into site journeys',
        ],
      },
      {
        id: 'floraxen-labs-3',
        title: 'Custom CRM & Business Systems',
        summary:
          'Purpose-built internal operational dashboards, relational database schemas, and client portals replacing fragmented spreadsheets.',
        deliverables: [
          'PostgreSQL & Express API backends with strict TypeScript data contracts',
          'Role-based workflow management tuned to each team’s exact operations',
        ],
      },
      {
        id: 'floraxen-labs-4',
        title: 'AI-Powered Solutions',
        summary:
          'Practical artificial intelligence workflows integrated into real customer journeys and internal business operations.',
        deliverables: [
          'Custom AI-assisted document, triage, and content workflows',
          'Reliable server-side API orchestration built for daily production usage',
        ],
      },
    ],
  },
  {
    id: 'lumora-studio',
    number: '02',
    name: 'Lumora Studio',
    industry: 'Creative & Digital Services',
    role: 'Founder & CEO',
    period: '2024 — Present',
    url: 'https://lumorastudio-two.vercel.app/',
    logoSrc: '/assets/aistudio/floraxen-icon_31ae2c7f.svg',
    problem:
      'Early-stage ventures often lose credibility due to fragmented visual systems and generic templates.',
    solution:
      'Created a creative digital studio focused on cohesive brand identities, interface systems, and conversion-focused product design.',
    techStack: ['Figma', 'Design Systems', 'Frontend UI', 'Brand Strategy'],
    projectAnchorId: 'venture-lumora-studio',
    focusAreas: [
      {
        id: 'lumora-studio-0',
        title: 'Modern Digital Experiences',
        summary:
          'Calm, deliberate web interfaces combining clear typographic hierarchy, measured whitespace, and purposeful micro-interactions.',
        deliverables: [
          'Responsive multi-device layouts built for clarity and fast scanning',
          'Interactive prototypes validated before frontend engineering handoff',
        ],
      },
      {
        id: 'lumora-studio-1',
        title: 'Creative Solutions',
        summary:
          'Strategic visual direction and custom digital assets tailored to help emerging brands differentiate cleanly.',
        deliverables: [
          'Campaign landing concepts and visual storytelling systems',
          'Product showcases and editorial presentation layouts',
        ],
      },
      {
        id: 'lumora-studio-2',
        title: 'Professional Online Identities',
        summary:
          'Unified visual identities—wordmarks, icons, color systems, and typography scales built for long-term recognition.',
        deliverables: [
          'Vector logo suites optimized for both light and dark digital surfaces',
          'Consistent design tokens across web, social, and product touchpoints',
        ],
      },
      {
        id: 'lumora-studio-3',
        title: 'Digital Brand Presentation',
        summary:
          'Reusable component libraries and brand guidelines empowering teams to ship cohesive pages without visual drift.',
        deliverables: [
          'Figma design systems paired directly with Tailwind CSS specifications',
          'Conversion-oriented visual structure for high-trust landing pages',
        ],
      },
    ],
  },
  {
    id: 'medprofile-bangladesh',
    number: '03',
    name: 'MedProfile Bangladesh',
    industry: 'Healthcare Digital Identity',
    role: 'Founder & Owner',
    period: '2023 — Present',
    url: 'https://medprofile-bangladesh.vercel.app/',
    logoSrc: '/assets/aistudio/medprofile-symbol_e2b00b4b.svg',
    problem:
      'Patients lack a unified way to verify clinical credentials, chambers, and specialties online.',
    solution:
      'Built a dedicated digital identity platform providing doctors with structured portfolio sites highlighting qualifications and practice details.',
    techStack: ['React', 'TypeScript', 'SEO Architecture', 'Structured Data'],
    projectAnchorId: 'venture-medprofile-bangladesh',
    focusAreas: [
      {
        id: 'medprofile-0',
        title: 'Doctor Portfolio Websites',
        summary:
          'Dedicated, mobile-first clinical portfolio pages presenting medical degrees, fellowships, specialties, and chamber schedules clearly.',
        deliverables: [
          'Clean scannable profiles built for patients searching on mobile phones',
          'Direct chamber hours, hospital affiliations, and appointment guidance',
        ],
      },
      {
        id: 'medprofile-1',
        title: 'Professional Digital Identity',
        summary:
          'Authoritative, verified online clinical profiles replacing scattered social posts with one trustworthy reference link.',
        deliverables: [
          'Structured credential blocks highlighting academic and clinical history',
          'Shareable personal doctor URLs for clinics and patient referrals',
        ],
      },
      {
        id: 'medprofile-2',
        title: 'Digital Branding for Medical Professionals',
        summary:
          'Calm, high-legibility healthcare design language calibrated for patient reassurance and medical ethics.',
        deliverables: [
          'Trust-first typography and high-contrast information hierarchy',
          'Custom clinical presentation without noisy marketing clutter',
        ],
      },
      {
        id: 'medprofile-3',
        title: 'Online Professional Presence',
        summary:
          'Search-engine-ready profile architecture helping patients find verified specialists and chamber locations accurately.',
        deliverables: [
          'Semantic HTML and structured schema metadata for clinical search visibility',
          'Fast page loads optimized for real-world mobile networks in Bangladesh',
        ],
      },
    ],
  },
  {
    id: 'felow-webstar',
    number: '04',
    name: 'FeLoW WebStaR',
    industry: 'Education Technology',
    role: 'Founder & CEO',
    period: '2024 — Present',
    url: 'https://felow-webstar.vercel.app/',
    logoSrc: '/assets/aistudio/felow-webstar-icon-color_69459cad.svg',
    problem:
      'Students and parents struggle to locate trustworthy, subject-matched tutors without opaque middlemen.',
    solution:
      'Built a transparent tutor discovery platform connecting learners with qualified educators through structured profiles and direct discovery.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'EdTech UX'],
    projectAnchorId: 'venture-felow-webstar',
    focusAreas: [
      {
        id: 'felow-0',
        title: 'Tutor Discovery',
        summary:
          'Structured tutor search and profile browsing enabling families to filter educators by subject, academic level, and background.',
        deliverables: [
          'Clear tutor profiles showing subjects, institutions, and teaching focus',
          'Fast discovery workflows designed for busy parents and students',
        ],
      },
      {
        id: 'felow-1',
        title: 'Tuition Opportunities',
        summary:
          'Transparent platform opening genuine teaching opportunities for qualified educators and university students.',
        deliverables: [
          'Equal visibility for capable tutors without hidden brokerage barriers',
          'Structured listings tailored to academic streams and local demand',
        ],
      },
      {
        id: 'felow-2',
        title: 'Student & Guardian Support',
        summary:
          'Trust-centered discovery flow giving guardians clarity on educator credentials before initiating contact.',
        deliverables: [
          'Transparent qualification display and straightforward matching criteria',
          'Accessible mobile layout for effortless browsing across devices',
        ],
      },
      {
        id: 'felow-3',
        title: 'Direct Tutor Connections',
        summary:
          'Eliminating opaque middlemen so students, parents, and educators can coordinate directly and fairly.',
        deliverables: [
          'Direct communication paths between guardians and vetted tutors',
          'Frictionless matching model built for long-term academic mentorship',
        ],
      },
    ],
  },
  {
    id: 'sable',
    number: '05',
    name: 'SABLE',
    industry: 'Career Technology & Digital Tools',
    role: 'Founder & CEO',
    period: '2024 — Present',
    url: 'https://sable-for-cv.netlify.app/',
    logoSrc: '/assets/aistudio/sable-icon-color_0322c06c.svg',
    problem:
      'Students and job seekers in Bangladesh face paywalled or poorly formatted resume builders.',
    solution:
      'Engineered an AI-guided, zero-cost CV maker enabling fresh graduates to generate clean, ATS-ready resumes in minutes.',
    techStack: ['React', 'TypeScript', 'Print CSS', 'AI Workflows'],
    projectAnchorId: 'venture-sable',
    focusAreas: [
      {
        id: 'sable-0',
        title: 'AI-Assisted CV Creation',
        summary:
          'Guided AI workflow helping students and fresh graduates transform raw experience into crisp, action-oriented resume bullet points.',
        deliverables: [
          'Structured prompts tailored for internships, projects, and entry-level roles',
          'Instant wording refinement without forcing complex configuration',
        ],
      },
      {
        id: 'sable-1',
        title: 'Professional CV Building',
        summary:
          'Client-side print-calibrated resume layout engine exporting clean, ATS-compatible CVs with zero paywalls.',
        deliverables: [
          'Strict typographic spacing engineered for single-page recruiter readability',
          'Zero-latency instant preview and PDF export right in the browser',
        ],
      },
      {
        id: 'sable-2',
        title: 'Career Preparation',
        summary:
          'Opinionated section structure teaching applicants how to highlight measurable outcomes and technical skills clearly.',
        deliverables: [
          'Recruiter-aligned ordering of education, experience, and key competencies',
          'ATS-safe formatting free from broken multi-column parser traps',
        ],
      },
      {
        id: 'sable-3',
        title: 'Student Career Resources',
        summary:
          'Free, open-access career tooling created to remove financial and formatting barriers for emerging graduates.',
        deliverables: [
          '100% free core CV creation with no surprise export paywall at download',
          'Accessible web app working smoothly on campus laptops and smartphones',
        ],
      },
    ],
  },
  {
    id: 'al-jabin-publications',
    number: '06',
    name: 'Al Jabin Publications',
    industry: 'Publishing & Digital Publishing',
    role: 'Founder & CEO',
    period: '2026 — Present',
    url: 'https://al-jabin-publications.vercel.app/',
    logoSrc: '/assets/aistudio/al-jabin-publications-icon-color_5b7e2d55.svg',
    problem:
      'Independent authors and practical learners lack streamlined digital distribution channels.',
    solution:
      'Launched an independent publishing house delivering curated ebooks, practical guides, and streamlined digital publishing workflows.',
    techStack: ['Next.js', 'TypeScript', 'Editorial UX', 'Digital Publishing'],
    projectAnchorId: 'venture-al-jabin-publications',
    focusAreas: [
      {
        id: 'publications-0',
        title: 'Digital Publishing',
        summary:
          'Modern independent publishing pipeline bringing curated books and practical guides directly to online readers.',
        deliverables: [
          'Streamlined author-to-reader digital release and catalog management',
          'Clean web storefront and catalog architecture built with Next.js',
        ],
      },
      {
        id: 'publications-1',
        title: 'E-books',
        summary:
          'Readable, thoughtfully typeset digital editions designed for comfortable reading across phones, tablets, and desktops.',
        deliverables: [
          'Structured chapter navigation and consistent editorial formatting',
          'Instant digital access without cumbersome legacy distribution delays',
        ],
      },
      {
        id: 'publications-2',
        title: 'Educational Publications',
        summary:
          'Practical, skill-focused books and study guides crafted to help students and young builders master real concepts.',
        deliverables: [
          'Clear, structured learning materials grounded in actionable knowledge',
          'Accessible publishing format tailored to independent self-learners',
        ],
      },
      {
        id: 'publications-3',
        title: 'Digital Content',
        summary:
          'Curated editorial content and structured knowledge releases supporting lifelong learning and founder education.',
        deliverables: [
          'Long-form digital series and reader-first editorial web presentation',
          'Unified publishing identity under the Al Jabin ecosystem',
        ],
      },
    ],
  },
];
