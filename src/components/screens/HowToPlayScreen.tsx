import React from 'react';
import { ArrowLeft, Award, Building2, DollarSign, Landmark, LineChart, ShieldAlert } from 'lucide-react';
import { getT } from '../../data/i18n';
import { CrimsonAmbientBg } from '../common/CrimsonAmbientBg';
import { LanguageCode } from '../../types/game';

interface HowToPlayScreenProps {
  language: LanguageCode;
  onBack: () => void;
}

const SECTION_ICONS = [DollarSign, Landmark, Award, LineChart, Building2, ShieldAlert];

export const HowToPlayScreen: React.FC<HowToPlayScreenProps> = ({ language, onBack }) => {
  const t = getT(language);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden flex flex-col bg-[#182522] text-white">
      <CrimsonAmbientBg />
      <header className="relative z-30 shrink-0 w-full border-b border-white/12 bg-[#182522] text-[#F5F1E8] shadow-[0_6px_20px_rgba(8,14,12,0.45)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-sm font-semibold text-[#F5F1E8] hover:bg-[#2F6F5E] hover:border-[#2F6F5E] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {t.common.back}
          </button>
          <h1 className="font-display text-base sm:text-xl font-bold text-white text-center min-w-0">
            {t.howToPlayPage.headerTitle}
          </h1>
          <div className="hidden sm:block w-16 shrink-0" />
        </div>
      </header>

      <div data-scroll-container className="relative z-10 flex-1 min-h-0 overflow-y-auto cf-scroll-area">
      <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 space-y-6">
        <div className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_8px_24px_rgba(18,28,26,0.2)] p-6 sm:p-8 shadow-[0_8px_22px_rgba(18,28,26,0.2)]">
          <h2 className="font-display text-2xl font-bold text-[#1F2A28]">
            {t.howToPlayPage.heroTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#535F5B] leading-relaxed max-w-3xl">
            {t.howToPlayPage.heroBodyPrefix}
            <strong className="text-[#16A34A]">{t.howToPlayPage.heroPassiveWord}</strong>
            {t.howToPlayPage.heroBodyMid}
            <strong className="text-[#DC2626]">{t.howToPlayPage.heroExpenseWord}</strong>
            {t.howToPlayPage.heroBodySuffix}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {t.howToPlayPage.sections.map((sec, idx) => {
            const Icon = SECTION_ICONS[idx % SECTION_ICONS.length];
            return (
              <div
                key={sec.title}
                className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_8px_24px_rgba(18,28,26,0.2)] p-6 flex flex-col justify-between gap-4 shadow-md"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E3DBD0] text-[#1F2A28]">
                      <Icon className="h-5 w-5 text-[#D97706]" />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#1F2A28]">{sec.title}</h3>
                  </div>
                  <p className="mt-3 text-sm text-[#535F5B] leading-relaxed">{sec.body}</p>
                </div>
                <div className="rounded-2xl bg-[#E3DBD0] px-3.5 py-2.5 text-xs text-[#16A34A] font-mono font-medium">
                  {sec.example}
                </div>
              </div>
            );
          })}
        </div>
      </main>
      </div>
    </div>
  );
};
