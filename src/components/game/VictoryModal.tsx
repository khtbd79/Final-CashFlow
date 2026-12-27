import React, { useState } from 'react';
import { Award, CheckCircle2 } from 'lucide-react';
import { getT } from '../../data/i18n';
import { localizeProfession } from '../../data/localization';
import { formatCurrency } from '../../engine/prng';
import { FinancialSummary, GameState, LanguageCode } from '../../types/game';
import victoryFreedomEmblemImg from '../../assets/images/iso_victory_emblem.webp?inline';

interface VictoryModalProps {
  open: boolean;
  game: GameState;
  summary: FinancialSummary;
  language: LanguageCode;
  onContinuePlaying: () => void;
  onReturnToMenu: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  open,
  game,
  summary,
  language,
  onContinuePlaying,
  onReturnToMenu,
}) => {
  const [imgError, setImgError] = useState(false);

  if (!open) return null;

  const t = getT(language);
  const prof = localizeProfession(game.professionId, language);
  const monthsTaken = game.victoryTurn ?? game.currentTurn;

  const countLabel = (count: number, unit: string) =>
    language === 'bn' ? `${count}${unit}` : `${count} ${unit}`;

  return (
    <div
      className="relative z-50 min-h-[100dvh] flex items-center justify-center bg-[#1B2825]/55 backdrop-blur-md p-4 sm:fixed sm:inset-0 sm:overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-[#F4EFE6] text-[#1F2A28] overflow-hidden shadow-[0_18px_42px_rgba(18,28,26,0.28)] my-auto">
        <div className="relative h-52 sm:h-60 w-full bg-[#EAE0D4] flex items-center justify-center overflow-hidden">
          {!imgError ? (
            <img
              src={victoryFreedomEmblemImg}
              alt={t.victory.title}
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-auto max-w-full object-contain py-2 select-none pointer-events-none"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Award className="h-16 w-16 text-[#1F2A28]" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F4EFE6] via-[#F4EFE6]/60 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2A28]">
              {t.victory.title}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#535F5B] leading-relaxed">
            {t.victory.bodyBeforeProf} <strong className="text-[#1F2A28]">{prof.name}</strong>
            {language === 'bn' ? ' ' : ''}
            {t.victory.bodyMid}{' '}
            <strong className="font-mono text-[#16A34A]">
              {monthsTaken} {t.victory.bodyAfter}
            </strong>
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-2xl bg-[#EAE4D8] p-4 font-mono tabular-nums">
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.victory.totalPassive}</div>
              <div className="text-base font-bold text-[#16A34A] mt-0.5">
                +{formatCurrency(summary.passiveIncome)}
                {t.common.perMonth}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.victory.monthlyExpenses}</div>
              <div className="text-base font-bold text-[#DC2626] mt-0.5">
                -{formatCurrency(summary.totalExpenses)}
                {t.common.perMonth}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.victory.monthsTaken}</div>
              <div className="text-base font-bold text-[#1F2A28] mt-0.5">
                {monthsTaken} {t.common.monthsShort}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.victory.totalAssets}</div>
              <div className="text-base font-bold text-[#1F2A28] mt-0.5">
                {formatCurrency(summary.totalAssets)}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.victory.totalLiabilities}</div>
              <div className="text-base font-bold text-[#DC2626] mt-0.5">
                {formatCurrency(summary.totalLiabilities)}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.victory.netWorth}</div>
              <div className="text-base font-bold text-[#16A34A] mt-0.5">
                {formatCurrency(summary.netWorth)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#535F5B]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              {countLabel(game.properties.length, t.victory.propertiesCount)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              {countLabel(game.businesses.length, t.victory.businessesCount)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              {countLabel(game.stocks.length, t.victory.stocksCount)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onReturnToMenu}
              className="w-full sm:w-auto min-h-[48px] rounded-xl border border-[#D3CAB9] bg-[#EAE4D8] hover:bg-[#E1D9CC] px-5 py-2.5 text-sm font-bold text-[#1F2A28] transition-colors"
            >
              {t.victory.mainMenuBtn}
            </button>
            <button
              type="button"
              onClick={onContinuePlaying}
              className="w-full sm:w-auto min-h-[48px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] px-6 py-2.5 text-sm font-bold text-white transition-colors"
            >
              {t.victory.continueBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
