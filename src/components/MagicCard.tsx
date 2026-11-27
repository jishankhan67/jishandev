import type { CSSProperties, ReactNode } from 'react';

export type MagicAccent = 'sky' | 'cyan' | 'indigo' | 'emerald' | 'amber';

interface MagicCardProps {
  children: ReactNode;
  variant?: 'light' | 'dark';
  accent?: MagicAccent;
  className?: string;
}

const ACCENT_VARS: Record<MagicAccent, Record<string, string>> = {
  sky: {
    '--magic-glow': 'rgba(56, 189, 248, 0.19)',
    '--magic-border': 'rgba(56, 189, 248, 0.65)',
    '--magic-shadow': 'rgba(14, 165, 233, 0.36)',
  },
  cyan: {
    '--magic-glow': 'rgba(34, 211, 238, 0.18)',
    '--magic-border': 'rgba(34, 211, 238, 0.62)',
    '--magic-shadow': 'rgba(6, 182, 212, 0.34)',
  },
  indigo: {
    '--magic-glow': 'rgba(129, 140, 248, 0.2)',
    '--magic-border': 'rgba(129, 140, 248, 0.65)',
    '--magic-shadow': 'rgba(99, 102, 241, 0.34)',
  },
  emerald: {
    '--magic-glow': 'rgba(52, 211, 153, 0.17)',
    '--magic-border': 'rgba(52, 211, 153, 0.6)',
    '--magic-shadow': 'rgba(16, 185, 129, 0.3)',
  },
  amber: {
    '--magic-glow': 'rgba(251, 191, 36, 0.15)',
    '--magic-border': 'rgba(251, 191, 36, 0.55)',
    '--magic-shadow': 'rgba(245, 158, 11, 0.28)',
  },
};

export function MagicCard({
  children,
  variant = 'dark',
  accent = 'sky',
  className = '',
}: MagicCardProps) {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${x}px`);
    e.currentTarget.style.setProperty('--my', `${y}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      style={ACCENT_VARS[accent] as CSSProperties}
      className={`${variant === 'dark' ? 'magic-card-dark' : 'magic-card'} ${className}`}
    >
      {children}
    </div>
  );
}
