export type ServiceCategory =
  | 'all'
  | 'web-dev'
  | 'vps-panels'
  | 'ai-vibe'
  | 'growth-security';

export interface ServiceItem {
  id: string;
  number: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  title: string;
  summary: string;
  deliverables: string[];
  stackFocus: string;
  turnaround: string;
  startingAt: string;
}

export interface StackCategory {
  id: string;
  number: string;
  title: string;
  description: string;
  items: {
    name: string;
    role: string;
  }[];
}

export interface CaseStudy {
  id: string;
  category: 'web-apps' | 'vps-panels' | 'ai-vibe';
  categoryLabel: string;
  title: string;
  client: string;
  year: string;
  impactMetric: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  visualType: 'photo' | 'topology' | 'code-blueprint';
  stack: string[];
  serverEnvironment: string;
  challenge: string;
  solution: string;
  outcomes: { label: string; value: string }[];
}

export interface PanelSpec {
  id: 'cpanel' | 'aapanel' | 'cyberpanel' | 'cloudpanel' | 'raw-vps';
  name: string;
  tagline: string;
  engine: string;
  bestFor: string;
  turnaround: string;
  includedHardening: string[];
  supportedApps: string[];
}

export interface EngagementPlan {
  id: string;
  number: string;
  title: string;
  idealFor: string;
  priceLabel: string;
  cadence: string;
  highlights: string[];
  defaultServiceId: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  outcomeNote: string;
}

export type PlatformGroup = 'all' | 'commerce-biz' | 'fintech-media' | 'social-content';

export interface PlatformType {
  id: string;
  number: string;
  group: Exclude<PlatformGroup, 'all'>;
  groupLabel: string;
  title: string;
  tagline: string;
  features: string[];
  recommendedStack: string;
  recommendedPanel: string;
  deliveryWindow: string;
}

export const PLATFORM_TYPES: PlatformType[] = [
  {
    id: 'ecommerce-marketplace',
    number: '01',
    group: 'commerce-biz',
    groupLabel: 'Commerce & POS',
    title: 'E-Commerce & Multi-Vendor Stores',
    tagline:
      'High-converting online shops, wholesale portals, and multi-seller marketplaces with automated checkout.',
    features: [
      'Product variants, flash-sale coupons, cart & wishlists',
      'Stripe, PayPal, SSLCommerz & COD order tracking',
      'Vendor payout dashboards & PDF invoice generation',
    ],
    recommendedStack: 'Laravel · Vue.js · Tailwind · MySQL',
    recommendedPanel: 'CyberPanel / CloudPanel',
    deliveryWindow: '2 – 4 weeks',
  },
  {
    id: 'business-inventory-pos',
    number: '02',
    group: 'commerce-biz',
    groupLabel: 'Commerce & POS',
    title: 'Business Inventory & POS Systems',
    tagline:
      'Real-time retail billing, barcode scanning, multi-branch warehouse stock, and accounting ledgers.',
    features: [
      'Fast thermal-receipt POS billing & barcode lookup',
      'Low-stock alerts, supplier POs & batch expiry logs',
      'Role-based cashier, manager & profit-loss reports',
    ],
    recommendedStack: 'React.js · Express.js / Laravel · MySQL',
    recommendedPanel: 'aaPanel / CloudPanel',
    deliveryWindow: '2 – 5 weeks',
  },
  {
    id: 'crypto-investing',
    number: '03',
    group: 'fintech-media',
    groupLabel: 'Crypto & Streaming',
    title: 'Crypto, Staking & Investment Portals',
    tagline:
      'Clean investor dashboards, portfolio analytics, deposit/withdrawal workflows, and live market feeds.',
    features: [
      'Live token price charts, ROI calculators & tier plans',
      '2FA security, KYC verification & audit transaction logs',
      'Referral trees, wallet integration & admin ledger controls',
    ],
    recommendedStack: 'React.js · Node.js · Python · MySQL',
    recommendedPanel: 'CloudPanel / Hardened VPS',
    deliveryWindow: '3 – 6 weeks',
  },
  {
    id: 'news-magazine',
    number: '04',
    group: 'social-content',
    groupLabel: 'Social, News & Blogs',
    title: 'News, Magazine & Publishing Portals',
    tagline:
      'Editorial-grade digital newspapers and online magazines built for speed, SEO schema, and high traffic.',
    features: [
      'Breaking news tickers, multi-author editorial workflow',
      'Google News / Schema.org SEO & OpenLiteSpeed caching',
      'Ad-slot management, newsletters & reader comments',
    ],
    recommendedStack: 'Laravel / PHP · Tailwind · MySQL · Redis',
    recommendedPanel: 'CyberPanel (OpenLiteSpeed)',
    deliveryWindow: '1 – 3 weeks',
  },
  {
    id: 'portfolio-agency',
    number: '05',
    group: 'social-content',
    groupLabel: 'Social, News & Blogs',
    title: 'Personal & Agency Portfolio Sites',
    tagline:
      'Distinctive showcase websites for creators, studios, doctors, consultants, and SaaS founders.',
    features: [
      'Custom typography, smooth animations & case study modals',
      'Client review feeds, booking calendars & lead capture',
      '98+ Lighthouse performance score on lightweight hosting',
    ],
    recommendedStack: 'React.js · Vite.js · Tailwind CSS',
    recommendedPanel: 'CloudPanel / cPanel',
    deliveryWindow: '4 – 10 days',
  },
  {
    id: 'video-stream-downloader',
    number: '06',
    group: 'fintech-media',
    groupLabel: 'Crypto & Streaming',
    title: 'Video Streaming & Media Downloader Tools',
    tagline:
      'Adaptive HLS video players, media conversion utilities, and high-throughput download processors.',
    features: [
      'Multi-resolution HLS/MP4 streaming with adaptive bitrate',
      'Async Python / FFmpeg format extraction & queue workers',
      'CDN edge caching, rate limiting & bandwidth protection',
    ],
    recommendedStack: 'React / Vue · Node.js · Python · FFmpeg',
    recommendedPanel: 'Custom VPS / aaPanel',
    deliveryWindow: '2 – 4 weeks',
  },
  {
    id: 'social-media-chat',
    number: '07',
    group: 'social-content',
    groupLabel: 'Social, News & Blogs',
    title: 'Social Media & Real-Time Chat Platforms',
    tagline:
      'Interactive community networks with live WebSocket messaging, feeds, reactions, and media sharing.',
    features: [
      'Instant 1-to-1 & group WebSocket chat with typing/presence',
      'User feeds, comments, upvotes, followers & notifications',
      'Moderation queue, media storage & scalable Redis pub/sub',
    ],
    recommendedStack: 'React.js · Express.js · WebSockets · MySQL',
    recommendedPanel: 'aaPanel (PM2) / CloudPanel',
    deliveryWindow: '3 – 6 weeks',
  },
  {
    id: 'movie-ott-blog',
    number: '08',
    group: 'fintech-media',
    groupLabel: 'Crypto & Streaming',
    title: 'Movie, OTT Hubs & Niche Content Blogs',
    tagline:
      'Theater-style movie/series databases, review portals, and fast markdown or CMS-driven blogs.',
    features: [
      'Genre filters, watchlists, trailer embeds & episode guides',
      'Clean dark viewing UI with instant search & star ratings',
      'Fast MySQL indexing & automated sitemap / RSS feeds',
    ],
    recommendedStack: 'Vue.js / React · Laravel · Tailwind · MySQL',
    recommendedPanel: 'CyberPanel / CloudPanel',
    deliveryWindow: '1 – 3 weeks',
  },
  {
    id: 'custom-any-type',
    number: '09',
    group: 'commerce-biz',
    groupLabel: 'Commerce & POS',
    title: 'Custom SaaS & Any-Type Web Applications',
    tagline:
      'Need a booking system, CRM, LMS, directory, or AI-powered internal tool? Built end-to-end to spec.',
    features: [
      'Tailored database architecture & custom API integrations',
      'AI Vibe Coding rapid sprints + senior production hardening',
      'Full VPS server setup, SSL, backups & source ownership',
    ],
    recommendedStack: 'HTML5 · Bootstrap/Tailwind · Ruby/Python/Node/PHP',
    recommendedPanel: 'cPanel · aaPanel · CyberPanel · CloudPanel',
    deliveryWindow: 'Flexible Scope',
  },
];

export const HERO_METRICS = [
  {
    value: '65+',
    label: 'Web apps & custom platforms shipped',
    context: 'Across SaaS, e-commerce, and client portals',
  },
  {
    value: '99.98%',
    label: 'Average uptime on managed VPS nodes',
    context: 'Measured over 24 months across 40+ servers',
  },
  {
    value: '18+',
    label: 'Core frameworks, languages & panels',
    context: 'React, Vue, Laravel, Node, Python, Ruby, cPanel–CloudPanel',
  },
  {
    value: '< 24h',
    label: 'Zero-downtime VPS setup & migration',
    context: 'Includes DNS cutover, SSL, firewall & automated backups',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'fullstack-webapps',
    number: '01',
    category: 'web-dev',
    categoryLabel: 'Web Development',
    title: 'Full-Stack Web Application Engineering',
    summary:
      'End-to-end custom web platforms, SaaS dashboards, and multi-user business portals built with clean modular architecture and responsive UI.',
    deliverables: [
      'Responsive UI in HTML5, CSS3, Tailwind CSS, or Bootstrap 5',
      'SPA or SSR frontends powered by React.js, Vue.js, and Vite.js',
      'Robust REST backends in Laravel (PHP), Node.js / Express.js, Python, or Ruby',
      'Normalized MySQL schema design, indexing, and automated migrations',
    ],
    stackFocus: 'React · Vue · Vite · Laravel · Node · Express · MySQL',
    turnaround: '2 – 6 weeks',
    startingAt: 'Custom Scope',
  },
  {
    id: 'panel-vps-setup',
    number: '02',
    category: 'vps-panels',
    categoryLabel: 'VPS & Control Panels',
    title: 'cPanel, aaPanel, CyberPanel & CloudPanel Setup',
    summary:
      'Complete production server provisioning from a bare Linux VPS into a tuned, multi-domain hosting environment ready for PHP, Node, and Python apps.',
    deliverables: [
      'Clean installation & licensing setup for cPanel/WHM, aaPanel, CyberPanel, or CloudPanel',
      'Nginx, Apache, or OpenLiteSpeed + LSCache tuning for sub-200ms TTFB',
      'Multi-PHP version routing, Node.js PM2 reverse proxy, and Python WSGI/ASGI workers',
      'Auto-renewing Let’s Encrypt SSL, SPF/DKIM/DMARC mail DNS, and off-site backups',
    ],
    stackFocus: 'cPanel · aaPanel · CyberPanel · CloudPanel · OpenLiteSpeed',
    turnaround: 'Same-day – 24 hours',
    startingAt: 'Fixed Package',
  },
  {
    id: 'ai-vibe-coding',
    number: '03',
    category: 'ai-vibe',
    categoryLabel: 'AI Vibe Coding',
    title: 'AI-Accelerated Rapid MVP & Vibe Coding',
    summary:
      'High-velocity product building combining AI-assisted engineering workflows with strict senior code review, clean TypeScript types, and real deployment.',
    deliverables: [
      'Concept-to-working prototype in days instead of months',
      'Cleanup, refactoring, and production hardening of existing AI-generated codebases',
      'Custom workflow automation, internal admin tools, and API glue services',
      'Full Git repository handoff and live VPS deployment with zero lock-in',
    ],
    stackFocus: 'AI Vibe Coding · Vite · React · Express · Python · Ruby',
    turnaround: '3 – 10 days',
    startingAt: 'Sprint Rate',
  },
  {
    id: 'zero-downtime-migration',
    number: '04',
    category: 'vps-panels',
    categoryLabel: 'VPS & Control Panels',
    title: 'Zero-Downtime App Deployment & Server Migration',
    summary:
      'Safe transfer of live Laravel, WordPress, Vue, React, or Express applications from slow shared hosting to high-speed cloud VPS without dropping traffic.',
    deliverables: [
      'Full filesystem & MySQL database dump verification with checksums',
      'Pre-cutover staging verification via hosts mapping before DNS switch',
      'Cloudflare DNS proxy optimization and zero-drop SSL certificate cutover',
      'Post-migration 72-hour log monitoring and bottleneck tuning',
    ],
    stackFocus: 'Ubuntu / Debian · rsync · MySQL · Cloudflare · Git CI/CD',
    turnaround: '12 – 24 hours',
    startingAt: 'Fixed Package',
  },
  {
    id: 'ecommerce-payments',
    number: '05',
    category: 'web-dev',
    categoryLabel: 'Web Development',
    title: 'Custom E-Commerce & Payment Gateway Systems',
    summary:
      'Fast, conversion-focused online storefronts, multi-vendor marketplaces, and subscription billing portals with verified webhook processing.',
    deliverables: [
      'Custom cart, inventory tracking, variant pricing, and order lifecycle workflows',
      'Stripe, PayPal, SSLCommerz, or regional gateway API + webhook verification',
      'Automated PDF invoicing, transactional email queues, and tax rules',
      'Mobile-first checkout tuned for high conversion and minimal cart friction',
    ],
    stackFocus: 'Laravel · Vue.js · React.js · Tailwind CSS · MySQL · Stripe',
    turnaround: '2 – 5 weeks',
    startingAt: 'Custom Scope',
  },
  {
    id: 'api-integrations',
    number: '06',
    category: 'web-dev',
    categoryLabel: 'Web Development',
    title: 'REST API Architecture & Third-Party Automation',
    summary:
      'Reliable backend services in Node.js, Laravel, Python, or Ruby connecting CRMs, ERPs, payment processors, messaging platforms, and mobile apps.',
    deliverables: [
      'Token-authenticated REST APIs (JWT / Sanctum / OAuth2) with rate limiting',
      'Background job queues, cron schedulers, and retry-safe webhook handlers',
      'Python & Ruby scripting for data pipelines, scrapers, and report exports',
      'Interactive API documentation and Postman collection for client teams',
    ],
    stackFocus: 'Express.js · Laravel · Python · Ruby · MySQL · Redis',
    turnaround: '1 – 3 weeks',
    startingAt: 'Custom Scope',
  },
  {
    id: 'security-hardening',
    number: '07',
    category: 'growth-security',
    categoryLabel: 'Maintenance & Growth',
    title: 'VPS Security Hardening & Malware Recovery',
    summary:
      'Emergency cleanup for compromised websites or servers paired with deep OS-level hardening, firewall rules, and intrusion prevention.',
    deliverables: [
      'SSH key-only authentication, custom port hardening, and Fail2Ban / CSF rules',
      'Deep file-tree malware audit, backdoor removal, and database sanitization',
      'Cloudflare WAF rules, bot mitigation, and strict CSP / HSTS security headers',
      'Automated daily encrypted snapshots to S3-compatible remote storage',
    ],
    stackFocus: 'UFW / CSF · Fail2Ban · ModSecurity · Cloudflare · Linux',
    turnaround: '6 – 24 hours',
    startingAt: 'Fixed Audit',
  },
  {
    id: 'speed-retainer',
    number: '08',
    category: 'growth-security',
    categoryLabel: 'Maintenance & Growth',
    title: 'Core Web Vitals Speed Tuning & Ongoing Retainer',
    summary:
      'Database query profiling, asset optimization, caching architecture, and proactive monthly care so your apps and servers stay fast year-round.',
    deliverables: [
      'MySQL slow-query elimination, composite indexing, and Redis object caching',
      'Vite bundle splitting, WebP media pipelines, and HTTP/3 Brotli compression',
      'Monthly OS kernel updates, panel patching, and backup restore drills',
      'Priority WhatsApp / Email engineering support for urgent fixes and upgrades',
    ],
    stackFocus: 'Redis · OPcache · OpenLiteSpeed · Vite · MySQL Profiling',
    turnaround: 'Ongoing / Monthly',
    startingAt: 'Monthly Care',
  },
];

export const STACK_CATEGORIES: StackCategory[] = [
  {
    id: 'frontend',
    number: '01',
    title: 'Frontend & Interface Systems',
    description:
      'Semantic markup, rapid CSS systems, and reactive component frameworks built for crisp responsiveness.',
    items: [
      { name: 'HTML5 & CSS3', role: 'Semantic structure, Grid, Flexbox, accessible forms' },
      { name: 'Tailwind CSS', role: 'Design tokens, utility systems, responsive layouts' },
      { name: 'Bootstrap 5', role: 'Rapid enterprise admin UIs and legacy theme builds' },
      { name: 'React.js', role: 'Interactive SPAs, state architecture, hooks' },
      { name: 'Vue.js', role: 'Composition API dashboards & reactive storefronts' },
      { name: 'Vite.js', role: 'Instant HMR dev tooling & optimized code splitting' },
    ],
  },
  {
    id: 'backend',
    number: '02',
    title: 'Backend, Languages & Databases',
    description:
      'Battle-tested server-side ecosystems for secure business logic, APIs, and relational persistence.',
    items: [
      { name: 'Laravel & PHP', role: 'MVC monoliths, queues, Sanctum APIs, SaaS billing' },
      { name: 'Node.js & Express.js', role: 'Event-driven REST APIs, webhooks, microservices' },
      { name: 'MySQL', role: 'Schema modeling, query indexing, replication & backups' },
      { name: 'Python', role: 'Automation scripts, data pipelines, FastAPI/Flask services' },
      { name: 'Ruby', role: 'Custom backend tooling, Rails maintenance & scripting' },
    ],
  },
  {
    id: 'vibe-ai',
    number: '03',
    title: 'AI Vibe Coding & Rapid Delivery',
    description:
      'Modern AI-assisted development paired with disciplined engineering review for fast, maintainable launches.',
    items: [
      { name: 'AI Vibe Coding', role: 'Rapid concept-to-code prototyping & iteration' },
      { name: 'Code Rescue & Refactoring', role: 'Turning fragile AI drafts into production apps' },
      { name: 'Workflow Automation', role: 'Custom internal dashboards, webhooks & bots' },
      { name: 'Git & CI Pipelines', role: 'Automated testing, zero-downtime release hooks' },
    ],
  },
  {
    id: 'panels-vps',
    number: '04',
    title: 'VPS Administration & Control Panels',
    description:
      'Hands-on Linux server management across every major commercial and open-source hosting control panel.',
    items: [
      { name: 'cPanel & WHM', role: 'Multi-account reseller setups, CloudLinux, Exim DNS' },
      { name: 'aaPanel', role: 'Lightweight Nginx/Apache, PM2 Node manager, Python apps' },
      { name: 'CyberPanel', role: 'OpenLiteSpeed, LSCache tuning, high-concurrency PHP' },
      { name: 'CloudPanel', role: 'Ultra-lean PHP/Node/Static VPS hosting on Debian/Ubuntu' },
      { name: 'VPS Server Management', role: 'DigitalOcean, Vultr, Hetzner, AWS EC2, Contabo' },
    ],
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'saas-billing-laravel',
    category: 'web-apps',
    categoryLabel: 'Full-Stack Web App',
    title: 'Multi-Tenant Agency Billing & Client Portal',
    client: 'Northbridge Digital Operations',
    year: '2026',
    impactMetric: '42% faster invoice settlement',
    summary:
      'Built a unified subscription, ticket, and automated invoicing platform replacing spreadsheets across 140+ recurring agency clients.',
    image: '/src/assets/images/project_laravel_saas_1795813572597.jpg',
    imageAlt: 'Laptop displaying SaaS analytics and multi-tenant operations portal on stone desk',
    visualType: 'photo',
    stack: ['Laravel 11', 'React.js', 'Tailwind CSS', 'MySQL', 'Vite.js'],
    serverEnvironment: 'Ubuntu 24.04 VPS · CloudPanel · Nginx + PHP 8.3 FPM + Redis',
    challenge:
      'The client managed recurring hosting renewals, custom dev milestones, and support tickets across three disconnected tools, causing delayed renewals.',
    solution:
      'Engineered a Laravel + MySQL backend with role-based permissions, automated Stripe/PayPal webhook reconciliation, and a crisp React + Vite client dashboard deployed via CloudPanel.',
    outcomes: [
      { label: 'Invoice Settlement Time', value: '-42%' },
      { label: 'Median API Response', value: '68 ms' },
      { label: 'Manual Admin Hours Saved', value: '14 hrs/wk' },
    ],
  },
  {
    id: 'vps-cluster-migration',
    category: 'vps-panels',
    categoryLabel: 'VPS & Control Panel Ops',
    title: '48-Site Shared-to-CyberPanel VPS Consolidation',
    client: 'Horizon Commerce Group',
    year: '2026',
    impactMetric: 'TTFB dropped from 1.9s to 165ms',
    summary:
      'Consolidated 48 sluggish shared-hosting PHP and Node storefronts onto two hardened NVMe VPS nodes managed with CyberPanel & OpenLiteSpeed.',
    image: '/src/assets/images/project_vps_infrastructure_1795813572608.jpg',
    imageAlt: 'Modern server infrastructure rack aisle with blue optical indicators',
    visualType: 'photo',
    stack: ['CyberPanel', 'OpenLiteSpeed', 'MySQL', 'PHP', 'Cloudflare WAF'],
    serverEnvironment: 'Hetzner NVMe VPS · CyberPanel Enterprise · Redis + LSCache + CSF',
    challenge:
      'Frequent 508 resource limit errors during flash sales and fragmented cPanel accounts costing over $620/month with poor TTFB.',
    solution:
      'Provisioned CyberPanel on AlmaLinux, tuned OpenLiteSpeed worker pools and MariaDB buffer allocations, migrated all 48 sites with zero downtime, and configured automated remote S3 backups.',
    outcomes: [
      { label: 'Page TTFB Reduction', value: '1.9s → 165ms' },
      { label: 'Monthly Hosting Cost', value: '-64%' },
      { label: 'Migration Downtime', value: '0 min' },
    ],
  },
  {
    id: 'vue-commerce-storefront',
    category: 'web-apps',
    categoryLabel: 'Full-Stack Web App',
    title: 'Headless Retail Storefront & Express Inventory Engine',
    client: 'Studio Moderne Furnishings',
    year: '2025',
    impactMetric: '+38% mobile checkout completion',
    summary:
      'Designed and shipped a fast Vue.js + Vite storefront backed by an Express.js + MySQL inventory and fulfillment API.',
    image: '/src/assets/images/project_ecommerce_vue_1795813573241.jpg',
    imageAlt: 'Tablet and smartphone showing responsive modern e-commerce storefront',
    visualType: 'photo',
    stack: ['Vue.js', 'Vite.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'MySQL'],
    serverEnvironment: 'DigitalOcean Droplet · aaPanel · PM2 Cluster + Nginx Reverse Proxy',
    challenge:
      'Their legacy monolithic template took 4.8 seconds to become interactive on mobile networks, hurting paid ad ROAS.',
    solution:
      'Built a modular Vue 3 storefront with instant variant filtering, paired with an Express.js API running behind aaPanel Nginx reverse proxy with Brotli compression and PM2 clustering.',
    outcomes: [
      { label: 'Mobile Checkout Lift', value: '+38%' },
      { label: 'Lighthouse Performance', value: '98 / 100' },
      { label: 'First Contentful Paint', value: '0.7 s' },
    ],
  },
  {
    id: 'ai-vibe-ops-hub',
    category: 'ai-vibe',
    categoryLabel: 'AI Vibe Coding',
    title: 'Rapid Logistics Dispatch & Python Automation Hub',
    client: 'SwiftHaul Regional Courier',
    year: '2026',
    impactMetric: 'Shipped from brief to live VPS in 9 days',
    summary:
      'Delivered an AI-accelerated React dispatch interface integrated with Python route-manifest parsers and Ruby webhook bridges.',
    visualType: 'topology',
    stack: ['AI Vibe Coding', 'React.js', 'Tailwind CSS', 'Python', 'Ruby', 'MySQL'],
    serverEnvironment: 'Vultr High-Frequency VPS · CloudPanel · Systemd Workers + SSL',
    challenge:
      'Operations needed a custom manifest parser and live driver assignment board before their peak seasonal contract started in two weeks.',
    solution:
      'Used rapid AI-assisted UI iteration paired with hardened Python CSV/PDF ingestion scripts and a clean React + MySQL backend deployed straight to a fresh CloudPanel VPS.',
    outcomes: [
      { label: 'Delivery Timeline', value: '9 Days' },
      { label: 'Dispatch Entry Errors', value: '-81%' },
      { label: 'Daily Manifests Processed', value: '1,200+' },
    ],
  },
  {
    id: 'cpanel-whm-reseller-stack',
    category: 'vps-panels',
    categoryLabel: 'VPS & Control Panel Ops',
    title: 'Enterprise cPanel/WHM & aaPanel Hybrid Deployment',
    client: 'Apex Web Studio Partners',
    year: '2025',
    impactMetric: '100% pass on quarterly security audit',
    summary:
      'Architected a dual-panel hosting stack separating client email/WordPress accounts in cPanel/WHM from Node.js & Laravel apps on aaPanel.',
    visualType: 'code-blueprint',
    stack: ['cPanel / WHM', 'aaPanel', 'Bootstrap 5', 'PHP', 'Node.js', 'MySQL'],
    serverEnvironment: 'Contabo & Hetzner Dedicated VPS · ImunifyAV + Automated Snapshots',
    challenge:
      'Client Node.js apps were clashing with legacy PHP sites and mail deliverability suffered from shared IP reputation issues.',
    solution:
      'Isolated transactional mail and agency sites inside hardened cPanel/WHM with clean DKIM/DMARC records while routing high-traffic Node/Express and Laravel apps to a tuned aaPanel node.',
    outcomes: [
      { label: 'Inbox Deliverability', value: '99.4%' },
      { label: 'Security Audit Score', value: '100% Pass' },
      { label: 'Backup Recovery SLA', value: '< 15 min' },
    ],
  },
];

export const PANEL_SPECS: PanelSpec[] = [
  {
    id: 'cpanel',
    name: 'cPanel & WHM',
    tagline: 'Industry-standard commercial hosting control for agencies & resellers',
    engine: 'Apache / LiteSpeed Enterprise · Exim Mail · Pure-FTPd',
    bestFor: 'Multi-client agency hosting, WordPress fleets, integrated webmail & billing (WHMCS)',
    turnaround: '4 – 8 hours',
    includedHardening: [
      'CSF Firewall & Login Failure Daemon (LFD) brute-force blocking',
      'AutoSSL + strict SPF, DKIM, and DMARC email deliverability setup',
      'CloudLinux / CageFS account isolation & PHP-FPM tuning',
      'Automated incremental remote backups to Backblaze B2 or AWS S3',
    ],
    supportedApps: ['PHP', 'Laravel', 'WordPress', 'MySQL', 'Node.js Passenger'],
  },
  {
    id: 'aapanel',
    name: 'aaPanel',
    tagline: 'Visual, lightweight server manager for polyglot PHP, Node.js & Python apps',
    engine: 'Nginx or OpenLiteSpeed · PM2 Manager · Supervisor',
    bestFor: 'Full-stack teams running mixed Laravel, Express.js, React/Vue SPAs, and Python workers',
    turnaround: '3 – 6 hours',
    includedHardening: [
      'Custom panel port, domain-bound login, and BasicAuth + 2FA protection',
      'One-click PM2 cluster configuration with Nginx WebSocket reverse proxy',
      'Fail2Ban SSH & Nginx flood mitigation rules',
      'Scheduled MySQL database dumps + remote object-storage sync',
    ],
    supportedApps: ['Laravel', 'Node.js', 'Express.js', 'Python', 'React / Vue', 'MySQL'],
  },
  {
    id: 'cyberpanel',
    name: 'CyberPanel',
    tagline: 'High-concurrency OpenLiteSpeed stack built for maximum PHP & storefront speed',
    engine: 'OpenLiteSpeed · LSCache · MariaDB · PowerDNS',
    bestFor: 'High-traffic Laravel portals, WooCommerce/WordPress stores, and HTTP/3 speed-critical apps',
    turnaround: '4 – 6 hours',
    includedHardening: [
      'OpenLiteSpeed HTTP/3 (QUIC) + Brotli & LSCache page-rule optimization',
      'ModSecurity OWASP CRS ruleset + CSF firewall integration',
      'Redis object caching & MariaDB innodb_buffer_pool calibration',
      'Automated Let’s Encrypt wildcard SSL via Cloudflare DNS API',
    ],
    supportedApps: ['Laravel', 'PHP 8.x', 'MySQL / MariaDB', 'WordPress', 'Static Vite Builds'],
  },
  {
    id: 'cloudpanel',
    name: 'CloudPanel',
    tagline: 'Ultra-lean modern control panel with minimal RAM overhead on Debian/Ubuntu',
    engine: 'Nginx · Varnish Cache · PHP-FPM · Node.js · Python',
    bestFor: 'Performance-obsessed startups deploying React/Vue + Laravel, Node, or Python on lean VPS',
    turnaround: '2 – 4 hours',
    includedHardening: [
      'Site-level Linux user isolation preventing cross-app lateral access',
      'Cloudflare IP Allowlist & strict UFW ingress port lockdown',
      'Varnish + Nginx reverse proxy for Node.js, Express, and Python ASGI apps',
      'Zero-bloat footprint (~150 MB panel RAM) leaving maximum memory for MySQL',
    ],
    supportedApps: ['Laravel', 'Node.js', 'Express.js', 'Python', 'React / Vue', 'MySQL'],
  },
  {
    id: 'raw-vps',
    name: 'Custom Linux VPS (No Panel)',
    tagline: 'Pure SSH infrastructure with Docker, Nginx, PM2, and GitHub Actions CI/CD',
    engine: 'Nginx · Docker Compose · Systemd · Certbot · UFW',
    bestFor: 'Custom microservices, Ruby/Python workers, zero-overhead production SaaS deployments',
    turnaround: '4 – 8 hours',
    includedHardening: [
      'Root login disabled, Ed25519 SSH keys enforced, UFW + Fail2Ban active',
      'Zero-downtime blue/green or atomic symlink deployment via Git hooks',
      'Isolated Docker networks or Systemd managed processes with auto-restart',
      'Uptime alerting & automated log rotation with health-check endpoints',
    ],
    supportedApps: ['Node.js', 'Express.js', 'Python', 'Ruby', 'Laravel', 'React / Vue / Vite'],
  },
];

export const ENGAGEMENT_PLANS: EngagementPlan[] = [
  {
    id: 'plan-vps-setup',
    number: '01',
    title: 'VPS & Control Panel Setup',
    idealFor: 'Founders & agencies launching or migrating onto a clean, fast VPS',
    priceLabel: 'Fixed Package',
    cadence: 'Delivered within 24 hours',
    highlights: [
      'OS hardening, firewall, SSL & DNS configuration',
      'Choice of cPanel, aaPanel, CyberPanel, CloudPanel, or Raw Nginx',
      'Full app deployment + MySQL import & 72h monitoring',
    ],
    defaultServiceId: 'panel-vps-setup',
  },
  {
    id: 'plan-ai-mvp',
    number: '02',
    title: 'AI Vibe Coding MVP Sprint',
    idealFor: 'Startups turning an idea or rough prototype into a live web app fast',
    priceLabel: 'Rapid Sprint',
    cadence: '3 – 10 business days',
    highlights: [
      'Interactive React/Vue + Tailwind frontend built with Vite',
      'Clean Node/Express, Laravel, or Python API + MySQL database',
      'Deployed live on your own VPS with full source code ownership',
    ],
    defaultServiceId: 'ai-vibe-coding',
  },
  {
    id: 'plan-fullstack',
    number: '03',
    title: 'Full-Stack Web Application',
    idealFor: 'Businesses needing custom SaaS, portals, or e-commerce platforms',
    priceLabel: 'Milestone Scope',
    cadence: '2 – 6 weeks',
    highlights: [
      'Custom UI/UX engineering across desktop and mobile viewports',
      'Payment gateways, role permissions, dashboards & API webhooks',
      'End-to-end testing, speed tuning & production VPS rollout',
    ],
    defaultServiceId: 'fullstack-webapps',
  },
  {
    id: 'plan-retainer',
    number: '04',
    title: 'Monthly App & Server Care',
    idealFor: 'Teams wanting reliable ongoing feature updates & 24/7 server health',
    priceLabel: 'Monthly Retainer',
    cadence: 'Ongoing partnership',
    highlights: [
      'Proactive security patches, panel updates & backup verification',
      'Dedicated monthly development hours for new features & fixes',
      'Priority incident response and database performance monitoring',
    ],
    defaultServiceId: 'speed-retainer',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Our Laravel SaaS portal was crawling on shared hosting and timing out on exports. Jishan moved everything to CloudPanel on a fresh NVMe VPS over one weekend and rewrote our slow MySQL queries — page loads dropped under 200ms with zero downtime.',
    author: 'Tariq Mahmud',
    role: 'Operations Director',
    company: 'Northbridge Digital Operations',
    outcomeNote: 'CloudPanel Migration · 42% faster billing cycle',
  },
  {
    id: 't2',
    quote:
      'We started with a rough AI-generated prototype that broke every time two users logged in. Jishan cleaned up the React and Express architecture, wired real MySQL authentication, and deployed it cleanly on aaPanel in under a week.',
    author: 'Elena Vance',
    role: 'Product Lead',
    company: 'SwiftHaul Regional Courier',
    outcomeNote: 'AI Vibe Rescue · Live in 9 days',
  },
  {
    id: 't3',
    quote:
      'Having one engineer who understands both Vue.js frontend polish and CyberPanel/OpenLiteSpeed server internals saved us weeks of back-and-forth between developers and sysadmins.',
    author: 'Daniel Park',
    role: 'Founder',
    company: 'Studio Moderne Furnishings',
    outcomeNote: 'Vue + Express Storefront · +38% mobile checkout',
  },
];

export interface TickerItem {
  label: string;
  colorClass: string;
}

export const TICKER_ITEMS: TickerItem[] = [
  { label: 'HTML5 & CSS3', colorClass: 'text-orange-400' },
  { label: 'Tailwind CSS', colorClass: 'text-sky-400' },
  { label: 'Bootstrap 5', colorClass: 'text-violet-400' },
  { label: 'React.js', colorClass: 'text-cyan-300' },
  { label: 'Vue.js', colorClass: 'text-emerald-400' },
  { label: 'Vite.js', colorClass: 'text-amber-300' },
  { label: 'Laravel & PHP', colorClass: 'text-red-400' },
  { label: 'MySQL', colorClass: 'text-blue-400' },
  { label: 'Node.js & Express.js', colorClass: 'text-green-400' },
  { label: 'Python', colorClass: 'text-indigo-300' },
  { label: 'Ruby', colorClass: 'text-rose-400' },
  { label: 'AI Vibe Coding', colorClass: 'text-fuchsia-400' },
  { label: 'cPanel & WHM', colorClass: 'text-orange-300' },
  { label: 'aaPanel', colorClass: 'text-teal-300' },
  { label: 'CyberPanel', colorClass: 'text-sky-300' },
  { label: 'CloudPanel', colorClass: 'text-indigo-400' },
  { label: 'VPS Server Management', colorClass: 'text-white' },
];
