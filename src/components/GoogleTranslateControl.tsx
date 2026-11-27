import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Languages } from 'lucide-react';

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string; autoDisplay?: boolean },
          elementId: string
        ) => unknown;
      };
    };
  }
}

const POPULAR_LANGUAGES: { code: string; label: string; native: string; tone: string }[] = [
  { code: 'en', label: 'English', native: 'EN', tone: 'text-sky-300' },
  { code: 'bn', label: 'Bangla', native: 'বাংলা', tone: 'text-emerald-300' },
  { code: 'ar', label: 'Arabic', native: 'العربية', tone: 'text-cyan-300' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', tone: 'text-amber-300' },
  { code: 'es', label: 'Spanish', native: 'Español', tone: 'text-indigo-300' },
  { code: 'fr', label: 'French', native: 'Français', tone: 'text-sky-300' },
  { code: 'de', label: 'German', native: 'Deutsch', tone: 'text-emerald-300' },
  { code: 'pt', label: 'Portuguese', native: 'Português', tone: 'text-cyan-300' },
  { code: 'tr', label: 'Turkish', native: 'Türkçe', tone: 'text-amber-300' },
  { code: 'ur', label: 'Urdu', native: 'اردو', tone: 'text-indigo-300' },
  { code: 'zh-CN', label: 'Chinese', native: '中文', tone: 'text-rose-300' },
  { code: 'ja', label: 'Japanese', native: '日本語', tone: 'text-violet-300' },
];

export function GoogleTranslateControl() {
  const [open, setOpen] = useState(false);
  const [activeLang, setActiveLang] = useState<string>('en');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Initialize Google Translate Element if script loaded before React mounted
    const initIfReady = () => {
      const host = document.getElementById('google_translate_element');
      if (
        host &&
        host.childElementCount === 0 &&
        window.google?.translate?.TranslateElement
      ) {
        new window.google.translate.TranslateElement(
          { pageLanguage: 'en', autoDisplay: false },
          'google_translate_element'
        );
      }
    };

    initIfReady();
    const timer = window.setInterval(() => {
      const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (combo) {
        if (combo.value) setActiveLang(combo.value);
        window.clearInterval(timer);
      } else {
        initIfReady();
      }
    }, 600);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const applyLanguage = (langCode: string) => {
    setActiveLang(langCode);
    const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (combo) {
      combo.value = langCode;
      combo.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }

    // Cookie fallback if Google script is still initializing
    const value = langCode === 'en' ? '' : `/en/${langCode}`;
    if (value) {
      document.cookie = `googtrans=${value}; path=/`;
    } else {
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open Google Translate all languages selector"
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-100 bg-[#0A1936] hover:bg-[#102652] border border-cyan-400/35 hover:border-cyan-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Languages className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
        <span className="hidden sm:inline uppercase font-mono">{activeLang}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-sky-300 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Keep dropdown mounted so Google Translate select stays live */}
      <div
        className={`absolute right-0 mt-2 w-80 rounded-2xl bg-[#0A1936] border border-sky-400/30 shadow-2xl shadow-slate-950/80 p-4 z-50 transition-all duration-150 origin-top-right ${
          open
            ? 'opacity-100 scale-100 pointer-events-auto'
            : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-sky-400/15">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-white">
            <Globe className="w-4 h-4 text-sky-400" />
            <span>Google Translate (All Languages)</span>
          </div>
          <span className="text-[11px] font-mono text-cyan-300 uppercase">
            {activeLang}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {POPULAR_LANGUAGES.map((lang) => {
            const selected = activeLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => applyLanguage(lang.code)}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#122B5C] border-sky-400 text-white'
                    : 'bg-[#061024] border-sky-400/15 text-slate-200 hover:border-sky-400/45'
                }`}
              >
                <span className="truncate font-medium">{lang.native}</span>
                {selected ? (
                  <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                ) : (
                  <span className={`text-[10px] font-mono ${lang.tone}`}>
                    {lang.label.slice(0, 3)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-3 pt-3 border-t border-sky-400/15 space-y-1.5">
          <div className="text-[11px] font-medium text-slate-300">
            Select any of 100+ Google languages:
          </div>
          <div id="google_translate_element" className="w-full" />
        </div>
      </div>
    </div>
  );
}
