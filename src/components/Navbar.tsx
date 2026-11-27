import { useState } from 'react';
import {
  Briefcase,
  FolderKanban,
  Layers,
  Mail,
  Menu,
  Rocket,
  Users,
  X,
} from 'lucide-react';
import { GoogleTranslateControl } from './GoogleTranslateControl';

interface NavbarProps {
  onStartProject: () => void;
}

const NAV_LINKS = [
  {
    href: '#services',
    label: 'Services',
    Icon: Briefcase,
    iconColor: 'text-sky-400',
    hoverText: 'hover:text-sky-300 hover:border-sky-400',
  },
  {
    href: '#platforms',
    label: 'Platforms',
    Icon: Layers,
    iconColor: 'text-cyan-400',
    hoverText: 'hover:text-cyan-300 hover:border-cyan-400',
  },
  {
    href: '#projects',
    label: 'Projects',
    Icon: FolderKanban,
    iconColor: 'text-indigo-400',
    hoverText: 'hover:text-indigo-300 hover:border-indigo-400',
  },
  {
    href: '#team',
    label: 'Team Hub',
    Icon: Users,
    iconColor: 'text-emerald-400',
    hoverText: 'hover:text-emerald-300 hover:border-emerald-400',
  },
  {
    href: '#contact',
    label: 'Contact',
    Icon: Mail,
    iconColor: 'text-amber-400',
    hoverText: 'hover:text-amber-300 hover:border-amber-400',
  },
] as const;

export function Navbar({ onStartProject }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#061024]/90 backdrop-blur-md border-b border-sky-400/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-white hover:text-sky-300 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
        >
          Freelancer Jishan
        </a>

        {/* Zone 2: 5 concise single-line navigation links with unique icons & colors */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-slate-200"
        >
          {NAV_LINKS.map(({ href, label, Icon, iconColor, hoverText }) => (
            <a
              key={href}
              href={href}
              className={`inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 py-1.5 border-b border-transparent ${hoverText} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
              <span>{label}</span>
            </a>
          ))}
        </nav>

        {/* Zone 3: Google Translate All-Language Selector + 1 Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <GoogleTranslateControl />

          <button
            type="button"
            onClick={onStartProject}
            className="sky-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <Rocket className="w-3.5 h-3.5 shrink-0" />
            <span>Start a Project</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-sky-400/25 text-slate-200 hover:bg-[#0B1D3D] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#061024] border-b border-sky-400/20 px-4 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map(({ href, label, Icon, iconColor }) => (
            <a
              key={href}
              href={href}
              onClick={handleLinkClick}
              className="flex items-center gap-2.5 px-3 py-3 text-sm font-medium text-slate-200 hover:text-white hover:bg-[#0B1D3D] rounded-lg transition-colors"
            >
              <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
