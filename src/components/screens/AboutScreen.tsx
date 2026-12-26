import React from 'react';
import { ArrowLeft, Database, ShieldCheck, TrendingUp } from 'lucide-react';
import { getT } from '../../data/i18n';
import { CrimsonAmbientBg } from '../common/CrimsonAmbientBg';
import { LanguageCode } from '../../types/game';

interface AboutScreenProps {
  language: LanguageCode;
  onBack: () => void;
}

export const AboutScreen: React.FC<AboutScreenProps> = ({ language, onBack }) => {
  const t = getT(language);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden flex flex-col bg-[#182522] text-white">
      <CrimsonAmbientBg />
      <header className="relative z-30 shrink-0 w-full border-b border-white/12 bg-[#182522] text-[#F5F1E8] shadow-[0_6px_20px_rgba(8,14,12,0.45)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-sm font-semibold text-[#F5F1E8] hover:bg-[#2F6F5E] hover:border-[#2F6F5E] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {t.common.back}
          </button>
          <h1 className="font-display text-base sm:text-xl font-bold text-white text-center min-w-0">
            {t.aboutPage.headerTitle}
          </h1>
          <div className="hidden sm:block w-16 shrink-0" />
        </div>
      </header>

      <div data-scroll-container className="relative z-10 flex-1 min-h-0 overflow-y-auto cf-scroll-area">
      <main className="mx-auto max-w-3xl px-4 py-7 sm:px-6">
        <div className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_8px_24px_rgba(18,28,26,0.2)] p-6 sm:p-8 shadow-[0_8px_22px_rgba(18,28,26,0.2)]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2F6F5E] text-white">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1F2A28]">
                {t.aboutPage.title}
              </h2>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#535F5B] leading-relaxed">{t.aboutPage.body}</p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#C9C1B2] pt-6">
            <div className="flex items-start gap-3 rounded-2xl bg-[#E3DBD0] p-4">
              <Database className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-[#1F2A28]">{t.aboutPage.localTitle}</div>
                <p className="text-xs text-[#535F5B] mt-1">{t.aboutPage.localDesc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-[#E3DBD0] p-4">
              <ShieldCheck className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-[#1F2A28]">{t.aboutPage.offlineTitle}</div>
                <p className="text-xs text-[#535F5B] mt-1">{t.aboutPage.offlineDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
};
