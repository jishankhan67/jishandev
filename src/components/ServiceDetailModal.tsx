import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import type { ServiceItem } from '../data/portfolioData';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onSelectService: (service: ServiceItem) => void;
}

export function ServiceDetailModal({
  service,
  onClose,
  onSelectService,
}: ServiceDetailModalProps) {
  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#030816]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#0A1936] text-slate-100 border border-sky-400/20 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-sky-400/15 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <span className="font-mono tabular-nums text-sky-400">{service.number}</span>
            <span aria-hidden="true">·</span>
            <span>{service.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{service.turnaround}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service scope"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-sky-400/25 text-slate-200 hover:bg-[#061024] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h3
              id="service-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-white"
            >
              {service.title}
            </h3>
            <p className="mt-2 text-base text-slate-300 leading-relaxed tracking-wide">
              {service.summary}
            </p>
          </div>

          <div className="border-t border-sky-400/15 pt-5">
            <h4 className="text-sm font-semibold text-white">
              Included Engineering Deliverables
            </h4>
            <ul className="mt-3 space-y-3">
              {service.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed"
                >
                  <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#061024] border border-sky-400/20 rounded-xl p-4">
            <div>
              <div className="text-xs text-slate-400">Primary Stack</div>
              <div className="mt-1 text-sm font-medium text-white">
                {service.stackFocus}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Typical Delivery</div>
              <div className="mt-1 text-sm font-medium text-sky-300 tabular-nums">
                {service.turnaround} · {service.startingAt}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={() => onSelectService(service)}
              className="sky-cta inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <span>Book This Service</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
