import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Globe,
  LayoutGrid,
  Rocket,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { MagicCard, type MagicAccent } from './MagicCard';
import {
  PLATFORM_TYPES,
  type PlatformGroup,
  type PlatformType,
} from '../data/portfolioData';

interface PlatformCatalogProps {
  onSelectPlatform: (platform: PlatformType) => void;
}

const FILTER_TABS: {
  id: PlatformGroup;
  label: string;
  Icon: typeof LayoutGrid;
  activeBg: string;
  iconColor: string;
}[] = [
  {
    id: 'all',
    label: 'All Platforms (9)',
    Icon: LayoutGrid,
    activeBg: 'bg-gradient-to-r from-sky-400 to-blue-500',
    iconColor: 'text-sky-400',
  },
  {
    id: 'commerce-biz',
    label: 'Commerce & POS',
    Icon: ShoppingCart,
    activeBg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    iconColor: 'text-emerald-400',
  },
  {
    id: 'fintech-media',
    label: 'Crypto & Streaming',
    Icon: TrendingUp,
    activeBg: 'bg-gradient-to-r from-cyan-400 to-sky-500',
    iconColor: 'text-cyan-400',
  },
  {
    id: 'social-content',
    label: 'Social, News & Blogs',
    Icon: Globe,
    activeBg: 'bg-gradient-to-r from-indigo-400 to-violet-500',
    iconColor: 'text-indigo-400',
  },
];

const GROUP_ACCENT: Record<
  PlatformType['group'],
  { magic: MagicAccent; text: string; check: string; btnHover: string }
> = {
  'commerce-biz': {
    magic: 'emerald',
    text: 'text-emerald-300',
    check: 'text-emerald-400',
    btnHover: 'hover:bg-gradient-to-r hover:from-emerald-400 hover:to-teal-400 hover:border-emerald-300',
  },
  'fintech-media': {
    magic: 'cyan',
    text: 'text-cyan-300',
    check: 'text-cyan-400',
    btnHover: 'hover:bg-gradient-to-r hover:from-cyan-400 hover:to-sky-400 hover:border-cyan-300',
  },
  'social-content': {
    magic: 'indigo',
    text: 'text-indigo-300',
    check: 'text-indigo-400',
    btnHover: 'hover:bg-gradient-to-r hover:from-indigo-400 hover:to-violet-400 hover:border-indigo-300',
  },
};

export function PlatformCatalog({ onSelectPlatform }: PlatformCatalogProps) {
  const [activeGroup, setActiveGroup] = useState<PlatformGroup>('all');

  const visiblePlatforms = useMemo(() => {
    if (activeGroup === 'all') return PLATFORM_TYPES;
    return PLATFORM_TYPES.filter((item) => item.group === activeGroup);
  }, [activeGroup]);

  return (
    <section
      id="platforms"
      className="navy-band-elevated text-slate-100 py-16 lg:py-24 border-y border-sky-400/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-sky-300 tracking-wide">
              All Website & Application Categories
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              From e-commerce and POS systems to{' '}
              <span className="sky-gradient-text">crypto, streaming, social chat, and blogs.</span>
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
              Every website type is architected from scratch or rapidly prototyped to match your
              exact business logic and deployed live on your VPS.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter website platform types"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#061024]/95 border border-sky-400/20 rounded-xl self-start"
          >
            {FILTER_TABS.map(({ id, label, Icon, activeBg, iconColor }) => {
              const isSelected = activeGroup === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveGroup(id)}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'text-slate-950'
                      : 'text-slate-300 hover:text-white hover:bg-[#0B1D3D]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="platform-tab-bg"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className={`absolute inset-0 ${activeBg} rounded-lg`}
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                      isSelected ? 'text-slate-950' : iconColor
                    }`}
                  />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visiblePlatforms.map((platform, idx) => {
            const palette = GROUP_ACCENT[platform.group];
            return (
              <motion.div
                key={platform.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.32,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex"
              >
                <MagicCard
                  variant="dark"
                  accent={palette.magic}
                  className="w-full bg-[#0A1936]/90 backdrop-blur-xs border border-sky-400/15 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>
                        <span className={`font-mono font-semibold tabular-nums ${palette.text}`}>
                          {platform.number}.
                        </span>{' '}
                        {platform.groupLabel}
                      </span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {platform.deliveryWindow}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold text-white tracking-tight">
                      {platform.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      {platform.tagline}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-sky-400/10 pt-4">
                      {platform.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200"
                        >
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${palette.check}`} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-sky-400/10 space-y-3">
                    <div className="text-xs font-mono text-slate-400">
                      {platform.recommendedStack} · {platform.recommendedPanel}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPlatform(platform)}
                      className={`group/btn w-full inline-flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#061024] hover:text-slate-950 border border-sky-400/25 rounded-lg transition-all duration-150 cursor-pointer ${palette.btnHover}`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Rocket className={`w-3.5 h-3.5 ${palette.text} group-hover/btn:text-slate-950`} />
                        <span>Build This Platform</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </MagicCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
