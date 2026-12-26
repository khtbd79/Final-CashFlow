import React from 'react';
import { HeartCrack } from 'lucide-react';
import { getT } from '../../data/i18n';
import { formatCurrency } from '../../engine/prng';
import { FinancialSummary, GameState, LanguageCode } from '../../types/game';

interface GameOverModalProps {
  open: boolean;
  game: GameState;
  summary: FinancialSummary;
  language: LanguageCode;
  onStartNewGame: () => void;
  onReturnToMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  open,
  game,
  summary,
  language,
  onStartNewGame,
  onReturnToMenu,
}) => {
  if (!open) return null;

  const t = getT(language);
  const monthsSurvived = game.gameOverTurn ?? game.currentTurn;

  return (
    <div
      className="relative z-50 min-h-[100dvh] flex items-center justify-center bg-[#1B2825]/60 backdrop-blur-md p-4 sm:fixed sm:inset-0 sm:overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#F4EFE6] text-[#1F2A28] overflow-hidden shadow-[0_18px_42px_rgba(18,28,26,0.28)] my-auto">
        <div className="bg-gradient-to-br from-[#6E3430] via-[#592926] to-[#341A18] px-6 py-7 text-center text-[#F5F1E8]">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12">
            <HeartCrack className="h-8 w-8 text-[#E2A9A3]" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t.gameOver.title}
          </h2>
          <p className="mt-1.5 text-sm font-medium text-[#EBD7D5]">
            {t.gameOver.reason}
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#EAE4D8] p-4 font-mono tabular-nums">
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.gameOver.happinessLbl}</div>
              <div className="mt-0.5 text-lg font-bold text-[#DC2626]">
                {summary.happiness}%
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">
                {t.gameOver.monthsSurvivedLbl}
              </div>
              <div className="mt-0.5 text-lg font-bold text-[#1F2A28]">
                {monthsSurvived} {t.common.monthsShort}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">{t.gameOver.netWorthLbl}</div>
              <div
                className={`mt-0.5 text-lg font-bold ${
                  summary.netWorth >= 0 ? 'text-[#1F2A28]' : 'text-[#DC2626]'
                }`}
              >
                {formatCurrency(summary.netWorth)}
              </div>
            </div>
            <div>
              <div className="font-sans text-xs text-[#535F5B]">
                {t.gameOver.passiveIncomeLbl}
              </div>
              <div className="mt-0.5 text-lg font-bold text-[#16A34A]">
                +{formatCurrency(summary.passiveIncome)}
                {t.common.perMonth}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onReturnToMenu}
              className="w-full sm:w-auto min-h-[48px] rounded-2xl bg-[#EAE4D8] hover:bg-[#E1D9CC] px-5 py-2.5 text-sm font-bold text-[#1F2A28] transition-colors"
            >
              {t.gameOver.mainMenuBtn}
            </button>
            <button
              type="button"
              onClick={onStartNewGame}
              className="w-full sm:w-auto min-h-[48px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] px-6 py-2.5 text-sm font-bold text-white transition-colors"
            >
              {t.gameOver.startNewBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
