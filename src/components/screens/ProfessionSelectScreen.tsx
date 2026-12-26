import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { getT } from '../../data/i18n';
import { localizeProfession } from '../../data/localization';
import { PROFESSIONS } from '../../data/professions';
import { LanguageCode } from '../../types/game';
import { CrimsonAmbientBg } from '../common/CrimsonAmbientBg';
import { ProfessionAvatar, preloadProfessionPortraits } from '../common/ProfessionAvatar';

interface ProfessionSelectScreenProps {
  language: LanguageCode;
  onBack: () => void;
  onSelectProfession: (professionId: string) => void;
}

export const ProfessionSelectScreen: React.FC<ProfessionSelectScreenProps> = ({
  language,
  onBack,
  onSelectProfession,
}) => {
  const [index, setIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const t = getT(language);
  const prof = PROFESSIONS[index] ?? PROFESSIONS[0];
  const locProf = localizeProfession(prof.id, language);

  const goPrev = () => setIndex((i) => (i === 0 ? PROFESSIONS.length - 1 : i - 1));
  const goNext = () => setIndex((i) => (i === PROFESSIONS.length - 1 ? 0 : i + 1));

  useEffect(() => {
    preloadProfessionPortraits();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const diff = endX - startX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goPrev();
      else goNext();
    }
  };

  return (
    <div
      className="relative min-h-screen bg-[#293A37] text-[#F5F1E8] flex flex-col justify-between pb-8 select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <CrimsonAmbientBg />

      <header className="relative z-20 w-full bg-[#182522] border-b border-white/12 shadow-[0_8px_24px_rgba(8,14,12,0.48)] px-4 py-3.5">
        <div className="relative mx-auto w-full max-w-md flex items-center justify-center">
          <button
            type="button"
            onClick={onBack}
            className="absolute left-0 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-[#F5F1E8] hover:bg-white/16 transition-colors"
            aria-label={t.common.back}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-display text-lg sm:text-xl font-bold text-[#F5F1E8] text-center tracking-tight">
            {t.chooseProfession}
          </h1>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-md mx-auto px-4 py-6">
        {/* Unified Warm Linen Card: transparent character portrait shares the exact card background */}
        <div className="w-full overflow-hidden rounded-2xl border border-[#C9C1B2]/55 bg-[#EDE7DC] text-[#1F2A28] shadow-[0_24px_60px_rgba(18,28,26,0.45)]">
          <div className="relative px-4 pt-6 flex flex-col items-center">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-end justify-center overflow-hidden">
              <ProfessionAvatar professionId={prof.id} className="w-full h-full" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#EDE7DC] via-[#EDE7DC]/60 to-transparent" />
            </div>
          </div>

          <div className="px-5 pt-2 pb-6 flex flex-col items-center">
            <div className="-mt-7 relative z-10 w-full flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] text-[#F8F5EF] shadow-[0_6px_16px_rgba(31,42,40,0.28)] active:scale-95 transition-all"
                aria-label={t.profSelect.prevAria}
              >
                <svg viewBox="0 0 28 32" className="w-4 h-5 fill-current" aria-hidden="true">
                  <path d="M23.5 3.1C25.5 1.9 28 3.3 28 5.6V26.4C28 28.7 25.5 30.1 23.5 28.9L5.5 18.5C3.5 17.3 3.5 14.7 5.5 13.5L23.5 3.1Z" />
                </svg>
              </button>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2A28] text-center px-2 leading-tight">
                {locProf.name}
              </h2>

              <button
                type="button"
                onClick={goNext}
                className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] text-[#F8F5EF] shadow-[0_6px_16px_rgba(31,42,40,0.28)] active:scale-95 transition-all"
                aria-label={t.profSelect.nextAria}
              >
                <svg viewBox="0 0 28 32" className="w-4 h-5 fill-current" aria-hidden="true">
                  <path d="M4.5 3.1C2.5 1.9 0 3.3 0 5.6V26.4C0 28.7 2.5 30.1 4.5 28.9L22.5 18.5C24.5 17.3 24.5 14.7 22.5 13.5L4.5 3.1Z" />
                </svg>
              </button>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              {PROFESSIONS.map((p, i) => (
                <span
                  key={p.id}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? 'w-6 bg-[#2F6F5E]' : 'w-1.5 bg-[#BFB6A5]'
                  }`}
                />
              ))}
            </div>

            <p className="mt-4 max-w-xs sm:max-w-sm text-center text-sm sm:text-base text-[#4D5B57] leading-relaxed">
              {locProf.desc}
            </p>

            <button
              type="button"
              onClick={() => onSelectProfession(prof.id)}
              className="mt-6 w-full min-h-[50px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] active:scale-[0.99] px-6 py-3 text-base font-bold text-[#F8F5EF] shadow-[0_8px_22px_rgba(31,42,40,0.3)] transition-all"
            >
              {t.playBtn}
            </button>
          </div>
        </div>
      </main>

      <div className="h-2" />
    </div>
  );
};
