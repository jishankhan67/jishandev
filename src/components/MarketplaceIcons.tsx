import { ArrowUpRight } from 'lucide-react';
import { MagicCard } from './MagicCard';

interface MarketplaceStripProps {
  onSelectMarketplace: (platformName: string) => void;
}

export function FiverrIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="#1DBF73" />
      <path
        d="M21.8 11.4h-3.1v-.9c0-.8.5-1.2 1.4-1.2h1.6V6.6h-2.3c-2.5 0-4.1 1.5-4.1 3.9v.9h-2.1v2.7h2.1v9.3h3.4v-9.3h3.1l-.1-2.7zm-9.4-3.7a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zm-1.7 3.7v12h3.4v-12h-3.4z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function UpworkIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="#14A800" />
      <path
        d="M21.9 11.2c-2 0-3.5 1.3-4.2 3.3-.9-1.4-1.5-3.1-1.9-4.5h-2.2v6.1c0 1.4-1.1 2.4-2.4 2.4s-2.4-1-2.4-2.4V10H6.6v6.1c0 2.6 2.1 4.6 4.6 4.6s4.6-2 4.6-4.6v-1c.5 1 1.1 2.1 1.9 3l-1.5 7.2h2.3l1.1-5.2c.8.5 1.7.8 2.6.8 2.6 0 4.6-2.1 4.6-4.8s-2.1-4.9-4.9-4.9zm0 7.5c-1 0-1.9-.5-2.5-1.2l.2-1c.3-1.4 1.1-3.1 2.3-3.1 1.4 0 2.5 1.1 2.5 2.6s-1.1 2.7-2.5 2.7z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function FreelancerIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="#0E72EF" />
      <path
        d="M17.9 8.5l2.1 3.1 5.5-.6-4.1 3.7 1.3 5.1-4.6-2.9-4.9 6.6 1.5-7.4-5.7-3.4 6.5-.4 2.4-3.8z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

const MARKETPLACES = [
  {
    id: 'Fiverr',
    name: 'Fiverr',
    accent: 'emerald' as const,
    specialty: 'Web Apps · VPS & cPanel/CyberPanel Setup · Bug Fixes',
    Icon: FiverrIcon,
  },
  {
    id: 'Upwork',
    name: 'Upwork',
    accent: 'cyan' as const,
    specialty: 'Long-Term Full-Stack Engineering · Laravel, React, Vue & Node',
    Icon: UpworkIcon,
  },
  {
    id: 'Freelancer.com',
    name: 'Freelancer',
    accent: 'sky' as const,
    specialty: 'Custom PHP/MySQL Builds · Server Migration & AI Vibe MVPs',
    Icon: FreelancerIcon,
  },
];

export function MarketplaceStrip({ onSelectMarketplace }: MarketplaceStripProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {MARKETPLACES.map(({ id, name, accent, specialty, Icon }) => (
        <MagicCard
          key={id}
          variant="dark"
          accent={accent}
          className="bg-[#0A1936]/85 border border-sky-400/15 rounded-xl"
        >
          <button
            type="button"
            onClick={() => onSelectMarketplace(name)}
            className="group w-full h-full p-4 text-left flex items-start gap-3.5 cursor-pointer"
          >
            <Icon className="w-9 h-9 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base font-bold text-white group-hover:text-sky-300 transition-colors">
                  {name}
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0" />
              </div>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {specialty}
              </p>
            </div>
          </button>
        </MagicCard>
      ))}
    </div>
  );
}
