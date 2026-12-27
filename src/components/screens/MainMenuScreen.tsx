import React, { useState } from 'react';
import { Award, ChevronDown, Info, Landmark, PiggyBank, Settings, TrendingUp } from 'lucide-react';
import { getT } from '../../data/i18n';
import { getPlayableLifestyleCount } from '../../data/lifestyle';
import { localizeProfession } from '../../data/localization';
import { PROFESSIONS } from '../../data/professions';
import { computeFinancialSummary } from '../../engine/finance';
import { formatCurrency, toBnDigits } from '../../engine/prng';
import { GameSettings, GameState, LanguageCode } from '../../types/game';
import { CashflowLogo } from '../common/CashflowLogo';
import { CrimsonAmbientBg } from '../common/CrimsonAmbientBg';
import { PWAInstallButton } from '../common/PWAInstallButton';

interface MainMenuScreenProps {
  savedGame: GameState | null;
  settings: GameSettings;
  onContinue: () => void;
  onStartNew: () => void;
  onHowToPlay: () => void;
  onSettings: () => void;
  onAbout: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  savedGame,
  settings,
  onContinue,
  onStartNew,
  onHowToPlay,
  onSettings,
  onAbout,
  onChangeLanguage,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const isBn = settings.language === 'bn';
  const t = getT(settings.language);
  const activeSavedGame =
    savedGame && !savedGame.gameOver && (savedGame.happiness ?? 70) >= 50 ? savedGame : null;
  const savedSummary = activeSavedGame ? computeFinancialSummary(activeSavedGame) : null;
  const savedProfName = activeSavedGame
    ? localizeProfession(activeSavedGame.professionId, settings.language).name
    : '';
  const careerCount = PROFESSIONS.length;
  const lifestyleCount = getPlayableLifestyleCount();

  const langOptions: { code: LanguageCode; label: string }[] = [
    { code: 'bn', label: t.common.langBanglaLabel },
    { code: 'en', label: t.common.langEnglishLabel },
  ];

  const activeLang =
    langOptions.find((l) => l.code === settings.language) ?? langOptions[1];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#293A37] text-[#F5F1E8] flex flex-col justify-between">
      <CrimsonAmbientBg />

      {/* Solid Deep Matte Pine Header Bar */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 bg-[#182522] border-b border-white/12 shadow-[0_8px_24px_rgba(8,14,12,0.48)]">
        <CashflowLogo language={settings.language} className="h-9 w-auto" variant="light" />

        <div className="flex flex-wrap items-center gap-2">
          <PWAInstallButton language={settings.language} />

          <button
            type="button"
            onClick={onSettings}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#F5F1E8] hover:bg-white/16 transition-colors whitespace-nowrap"
          >
            <Settings className="h-3.5 w-3.5 shrink-0 text-[#8CC7B0]" />
            {t.settings}
          </button>
          <button
            type="button"
            onClick={onAbout}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#F5F1E8] hover:bg-white/16 transition-colors whitespace-nowrap"
          >
            <Info className="h-3.5 w-3.5 shrink-0 text-[#D4B47A]" />
            {t.about}
          </button>
        </div>
      </header>

      {/* Center Split Hero Card: Electric Blue Banner Top + Crisp White KPI Grid Bottom */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md space-y-4">
          {/* Split Hero Card */}
          <div className="overflow-hidden rounded-2xl border border-white/12 shadow-[0_24px_60px_rgba(18,28,26,0.45)]">
            {/* Matte Deep Eucalyptus-Teal Gradient Banner */}
            <div className="cf-crimson-hero px-5 pt-7 pb-6 sm:px-7 sm:pt-8 sm:pb-7 space-y-5">
              <div>
                <div
                  className={
                    isBn
                      ? 'text-xs font-semibold text-[#CFE0D9]'
                      : 'text-[11px] font-bold uppercase tracking-[0.18em] text-[#CFE0D9]'
                  }
                >
                  {isBn ? 'ফিন্যান্সিয়াল সিমুলেশন' : 'FINANCIAL STRATEGY'}
                </div>
                <h1 className="mt-1.5 font-display text-[36px] sm:text-[42px] font-bold tracking-tight text-[#F5F1E8] leading-[1.12]">
                  {isBn ? 'ক্যাশফ্লো' : 'CASHFLOW'}
                </h1>
                <p className="mt-2.5 text-[14px] sm:text-[15px] font-normal text-[#E4ECE8]/92 leading-[1.6]">
                  {isBn
                    ? 'বিনিয়োগ, ব্যবসা, রিয়েল এস্টেট ও সুখের ভারসাম্য রেখে আর্থিক স্বাধীনতা অর্জন করুন।'
                    : 'Build passive income across stocks, real estate, and businesses to escape the Rat Race.'}
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={!activeSavedGame}
                  onClick={onContinue}
                  className={`w-full min-h-[52px] rounded-xl px-5 py-3 text-center transition-all flex flex-col items-center justify-center ${
                    activeSavedGame
                      ? 'bg-[#F4EFE6] text-[#215141] hover:bg-[#EDE7DC] shadow-[0_10px_24px_rgba(18,28,26,0.28)] active:scale-[0.99]'
                      : 'cursor-not-allowed border border-white/20 bg-white/10 text-[#F5F1E8]/55'
                  }`}
                >
                  <span className="text-[16px] font-bold leading-snug">{t.continueGame}</span>
                  {activeSavedGame && savedSummary && (
                    <span className="mt-1 inline-flex flex-wrap items-center justify-center gap-x-1.5 text-[12px] font-medium text-[#4D5B57]">
                      <span>{savedProfName}</span>
                      <span className="opacity-55">•</span>
                      <span>
                        {t.yearLabel}{' '}
                        {isBn ? toBnDigits(activeSavedGame.year) : activeSavedGame.year}
                      </span>
                      <span className="opacity-55">•</span>
                      <span className="font-mono font-semibold tabular-nums text-[#2C6B59]">
                        {formatCurrency(savedSummary.cashAsset)}
                      </span>
                    </span>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onStartNew}
                    className={`w-full min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98] ${
                      activeSavedGame
                        ? 'bg-[#1B2825]/60 hover:bg-[#1B2825]/85 border border-white/20 text-[#F5F1E8]'
                        : 'bg-[#F4EFE6] text-[#215141] hover:bg-[#EDE7DC] shadow-[0_8px_20px_rgba(18,28,26,0.25)]'
                    }`}
                  >
                    {t.startNewGame}
                  </button>
                  <button
                    type="button"
                    onClick={onHowToPlay}
                    className="w-full min-h-[46px] rounded-xl bg-[#1B2825]/60 hover:bg-[#1B2825]/85 border border-white/20 px-4 py-2.5 text-sm font-bold text-[#F5F1E8] transition-all active:scale-[0.98]"
                  >
                    {t.howToPlay}
                  </button>
                </div>
              </div>
            </div>

            {/* Soft Warm Ivory-Linen KPI Summary Grid (zero glare) */}
            <div className="bg-[#F4EFE6] grid grid-cols-3 divide-x divide-[#D3CAB9] text-center">
              <div className="px-2 py-4">
                <div className="flex items-center justify-center gap-1 font-mono text-lg sm:text-xl font-bold text-[#1F2A28]">
                  <PiggyBank className="h-4 w-4 text-[#1F2A28]" />
                  <span>{isBn ? toBnDigits(careerCount) : careerCount}</span>
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#4D5B57]">
                  {isBn ? 'ভিন্ন পেশা' : 'Careers'}
                </div>
              </div>

              <div className="px-2 py-4">
                <div className="flex items-center justify-center gap-1 font-mono text-lg sm:text-xl font-bold text-[#2C6B59]">
                  <Landmark className="h-4 w-4 text-[#2C6B59]" />
                  <span>{isBn ? toBnDigits(lifestyleCount) : lifestyleCount}</span>
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#4D5B57]">
                  {isBn ? 'লাইফস্টাইল' : 'Lifestyle'}
                </div>
              </div>

              <div className="px-2 py-4">
                <div className="flex items-center justify-center gap-1 font-mono text-lg sm:text-xl font-bold text-[#8C6A36]">
                  {activeSavedGame ? (
                    <Award className="h-4 w-4 text-[#8C6A36]" />
                  ) : (
                    <TrendingUp className="h-4 w-4 text-[#8C6A36]" />
                  )}
                  <span>{isBn ? '১০০%' : '100%'}</span>
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#4D5B57]">
                  {isBn ? 'অফলাইন' : 'Offline'}
                </div>
              </div>
            </div>
          </div>

          {/* Calm Pine-Slate Language Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              className="relative w-full min-h-[50px] flex items-center justify-center rounded-2xl border border-white/15 bg-[#21312E]/90 hover:bg-[#2B3F3B] px-5 py-3 text-sm font-semibold text-[#F5F1E8] shadow-[0_10px_24px_rgba(18,28,26,0.3)] transition-colors"
            >
              <span>{activeLang.label}</span>
              <ChevronDown
                className={`absolute right-4 h-4 w-4 text-[#8CC7B0] transition-transform ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div className="mt-2 w-full rounded-2xl border border-white/15 bg-[#1E2C29] p-1.5 shadow-[0_16px_38px_rgba(18,28,26,0.45)] space-y-1">
                {langOptions.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      onChangeLanguage(opt.code);
                      setLangMenuOpen(false);
                    }}
                    className={`relative w-full min-h-[42px] flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                      opt.code === settings.language
                        ? 'bg-[#2F6F5E] text-[#F8F5EF] font-bold shadow-sm'
                        : 'text-[#D8E2DD] hover:bg-white/10'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {opt.code === settings.language && (
                      <span className="absolute right-4 text-xs">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="h-4" />
    </div>
  );
};
