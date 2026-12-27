import React, { useEffect, useState } from 'react';
import { CheckCircle2, TrendingUp } from 'lucide-react';
import {
  CREDIT_CARD_PRODUCTS,
  getCreditCardDef,
  getCreditCardName,
  getEligibleCreditLimit,
  isCreditCardUnlocked,
  preloadCreditCardImages,
} from '../../data/creditCards';
import { formatCurrency } from '../../engine/prng';
import { CreditCardId, FinancialSummary, GameState, LanguageCode } from '../../types/game';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface CreditCardsViewProps {
  game: GameState;
  summary: FinancialSummary;
  language: LanguageCode;
  onIssueCard: (cardId: CreditCardId) => void;
  onDrawCard: (amount: number) => void;
  onRepayCard: (amount: number) => void;
  onIncreaseLimit: () => void;
  onCancelCard: () => void;
}

export const CreditCardsView: React.FC<CreditCardsViewProps> = ({
  game,
  summary,
  language,
  onIssueCard,
  onDrawCard,
  onRepayCard,
  onIncreaseLimit,
  onCancelCard,
}) => {
  const isBn = language === 'bn';
  const [drawInput, setDrawInput] = useState('1000');
  const [repayInput, setRepayInput] = useState('');
  const [confirmReturnOpen, setConfirmReturnOpen] = useState(false);

  useEffect(() => {
    preloadCreditCardImages();
  }, []);

  const owned = game.ownedCreditCard ?? null;

  if (owned) {
    const def = getCreditCardDef(owned.id);
    const name = getCreditCardName(def, language);
    const eligibleLimit = getEligibleCreditLimit(def, summary.cashAsset, summary.netWorth);
    const canIncreaseLimit = eligibleLimit > owned.creditLimit;
    const available = Math.max(0, owned.creditLimit - owned.usedBalance);
    const utilizationPct =
      owned.creditLimit > 0 ? Math.min(100, (owned.usedBalance / owned.creditLimit) * 100) : 0;
    const estMonthlyInterest =
      Math.round(owned.usedBalance * (owned.apr / 12) * 100) / 100;
    const drawAmt = Math.max(0, Number(drawInput) || 0);
    const effectiveRepay = repayInput !== '' ? Number(repayInput) || 0 : owned.usedBalance;
    const canDraw = drawAmt > 0 && drawAmt <= available;
    const canRepay =
      owned.usedBalance > 0 &&
      effectiveRepay > 0 &&
      Math.min(effectiveRepay, owned.usedBalance) <= summary.cashAsset;
    const canReturnCard = owned.usedBalance <= 0.01 || summary.cashAsset >= owned.usedBalance;
    const otherCards = CREDIT_CARD_PRODUCTS.filter((c) => c.id !== owned.id);
    const allCardTxs = game.transactions.filter((tx) =>
      tx.description.includes(def.nameEn)
    );
    const cardTxs = allCardTxs.slice(0, 5);
    const monthlyDrawTotal = allCardTxs
      .filter((tx) => tx.turn === game.currentTurn && tx.amount > 0)
      .reduce((acc, tx) => acc + tx.amount, 0);
    const monthlyRepayTotal = allCardTxs
      .filter((tx) => tx.turn === game.currentTurn && tx.amount < 0)
      .reduce((acc, tx) => acc + Math.abs(tx.amount), 0);

    return (
      <div className="space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F5F1E8] text-center">
          {isBn ? 'ক্রেডিট কার্ড' : 'Credit Card'}
        </h2>

        {/* Single unified card replacing the hero card image with all monthly account details */}
        <section className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] p-5 sm:p-6 text-[#1F2A28] shadow-[0_12px_28px_rgba(18,28,26,0.28)] space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1F2A28]">
                {name}
              </h3>
              <p className="text-xs sm:text-sm text-[#535F5B]">
                {isBn ? def.tierBn : def.tierEn} · {(owned.apr * 100).toFixed(1)}% APR
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#DDE8E3] px-2.5 py-1 text-xs font-bold text-[#2C6B59]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isBn ? 'সক্রিয়' : 'Active'}</span>
            </span>
          </div>

          {/* Split row: Left Limit, Center Return (জমা) button, Right Increase button */}
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:gap-3 rounded-xl bg-[#E3DBD0] px-3 sm:px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="font-mono text-xs sm:text-base font-bold text-[#1F2A28] tabular-nums whitespace-nowrap">
                {isBn ? 'লিমিট: ' : 'Limit: '}
                {formatCurrency(owned.creditLimit)}
              </div>
              {canIncreaseLimit && (
                <div className="text-[11px] font-semibold text-[#2C6B59] tabular-nums truncate">
                  {isBn
                    ? `নতুন যোগ্য: ${formatCurrency(eligibleLimit)}`
                    : `Eligible: ${formatCurrency(eligibleLimit)}`}
                </div>
              )}
            </div>
            <button
              type="button"
              disabled={!canReturnCard}
              onClick={() => setConfirmReturnOpen(true)}
              title={
                owned.usedBalance > 0.01
                  ? isBn
                    ? `পূর্ণ বকেয়া ${formatCurrency(owned.usedBalance)} পরিশোধ করে কার্ড জমা দিন`
                    : `Pay ${formatCurrency(owned.usedBalance)} in full and return card`
                  : isBn
                    ? 'ক্রেডিট কার্ড জমা দিন'
                    : 'Return credit card'
              }
              aria-label={isBn ? 'কার্ড জমা দিন' : 'Return credit card'}
              className="shrink-0 min-h-[38px] inline-flex items-center justify-center rounded-xl border border-[#DBB8B2] bg-[#F3E2DF] hover:bg-[#EED6D2] active:scale-[0.98] disabled:border-[#C9C1B2] disabled:bg-[#D5CCC0] disabled:text-[#6E7874] disabled:cursor-not-allowed px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold text-[#8E322B] transition-all whitespace-nowrap"
            >
              {isBn ? 'জমা' : 'Return'}
            </button>
            <button
              type="button"
              disabled={!canIncreaseLimit}
              onClick={onIncreaseLimit}
              className="shrink-0 min-h-[38px] inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] active:scale-[0.98] disabled:bg-[#D5CCC0] disabled:text-[#6E7874] disabled:cursor-not-allowed px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#F5F1E8] transition-all whitespace-nowrap"
            >
              <TrendingUp className="h-3.5 w-3.5 shrink-0" />
              <span>{isBn ? 'বৃদ্ধি করুন' : 'Increase'}</span>
            </button>
          </div>

          {/* Monthly statement totals */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="rounded-xl bg-[#E3DBD0] px-2.5 py-3">
                <div className="text-[11px] font-medium text-[#535F5B]">
                  {isBn ? 'ব্যবহৃত' : 'Used'}
                </div>
                <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-[#8E322B] tabular-nums">
                  {formatCurrency(owned.usedBalance)}
                </div>
              </div>
              <div className="rounded-xl bg-[#DDE8E3] px-2.5 py-3">
                <div className="text-[11px] font-medium text-[#535F5B]">
                  {isBn ? 'অবশিষ্ট' : 'Available'}
                </div>
                <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-[#2C6B59] tabular-nums">
                  {formatCurrency(available)}
                </div>
              </div>
              <div className="rounded-xl bg-[#E3DBD0] px-2.5 py-3">
                <div className="text-[11px] font-medium text-[#535F5B]">
                  {isBn ? 'মাসিক সুদ' : 'Monthly Interest'}
                </div>
                <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-[#1F2A28] tabular-nums">
                  {formatCurrency(estMonthlyInterest)}
                </div>
              </div>
              <div className="rounded-xl bg-[#E3DBD0] px-2.5 py-3">
                <div className="text-[11px] font-medium text-[#535F5B]">
                  {isBn ? 'বার্ষিক সুদ' : 'Annual APR'}
                </div>
                <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-[#1F2A28] tabular-nums">
                  {(owned.apr * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium text-[#535F5B] tabular-nums">
                <span>
                  {isBn
                    ? `ব্যবহার: ${utilizationPct.toFixed(0)}%`
                    : `Utilization: ${utilizationPct.toFixed(0)}%`}
                </span>
                <span>
                  {isBn
                    ? `চলতি মাস উত্তোলন: ${formatCurrency(monthlyDrawTotal)} · পরিশোধ: ${formatCurrency(monthlyRepayTotal)}`
                    : `This month draw: ${formatCurrency(monthlyDrawTotal)} · Paid: ${formatCurrency(monthlyRepayTotal)}`}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D8CFC1]">
                <div
                  className="h-full rounded-full bg-[#2F6F5E] transition-all duration-300"
                  style={{ width: `${utilizationPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Draw & Repay controls inside the same single card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#D3CAB9]">
            <div className="space-y-3">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#1F2A28]">
                {isBn ? 'কার্ড থেকে উত্তোলন' : 'Draw Cash'}
              </h4>
              <div className="grid grid-cols-3 gap-2">
                {[1000, 2500, 5000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={preset > available}
                    onClick={() => setDrawInput(String(preset))}
                    className="min-h-[38px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] hover:bg-[#D8CFC1] disabled:opacity-40 font-mono text-xs sm:text-sm font-bold text-[#1F2A28] transition-colors"
                  >
                    {formatCurrency(preset)}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={100}
                max={available}
                step={100}
                value={drawInput}
                onChange={(e) => setDrawInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] px-3 font-mono text-sm font-bold text-[#1F2A28] focus:outline-none"
              />
              <button
                type="button"
                disabled={!canDraw}
                onClick={() => onDrawCard(drawAmt)}
                className="w-full min-h-[46px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] disabled:opacity-40 disabled:cursor-not-allowed text-sm font-bold text-[#F5F1E8] transition-colors"
              >
                {isBn
                  ? `${formatCurrency(drawAmt)} উত্তোলন করুন`
                  : `Draw ${formatCurrency(drawAmt)}`}
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#1F2A28]">
                {isBn ? 'বিল পরিশোধ' : 'Pay Card Bill'}
              </h4>
              <div className="text-sm text-[#535F5B] flex justify-between items-center min-h-[38px]">
                <span>{isBn ? 'মোট বকেয়া' : 'Current Balance'}</span>
                <span className="font-mono font-bold text-[#8E322B] tabular-nums">
                  {formatCurrency(owned.usedBalance)}
                </span>
              </div>
              <input
                type="number"
                min={1}
                max={owned.usedBalance}
                step={100}
                placeholder={String(owned.usedBalance)}
                value={repayInput}
                onChange={(e) => setRepayInput(e.target.value)}
                disabled={owned.usedBalance <= 0}
                className="w-full min-h-[44px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] px-3 font-mono text-sm font-bold text-[#1F2A28] focus:outline-none disabled:opacity-45"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!canRepay}
                  onClick={() => {
                    onRepayCard(Math.min(effectiveRepay, owned.usedBalance));
                    setRepayInput('');
                  }}
                  className="min-h-[46px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] hover:bg-[#D8CFC1] disabled:opacity-40 text-sm font-bold text-[#1F2A28] transition-colors"
                >
                  {isBn ? 'পরিশোধ করুন' : 'Pay'}
                </button>
                <button
                  type="button"
                  disabled={owned.usedBalance <= 0 || summary.cashAsset < owned.usedBalance}
                  onClick={() => {
                    onRepayCard(owned.usedBalance);
                    setRepayInput('');
                  }}
                  className="min-h-[46px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] disabled:opacity-40 text-sm font-bold text-[#F5F1E8] transition-colors"
                >
                  {isBn ? 'সম্পূর্ণ পরিশোধ' : 'Pay Full'}
                </button>
              </div>
            </div>
          </div>

          {/* Recent card activity */}
          {cardTxs.length > 0 && (
            <div className="pt-4 border-t border-[#D3CAB9] space-y-2">
              <div className="text-xs font-bold text-[#535F5B]">
                {isBn ? 'সাম্প্রতিক হিসাব' : 'Recent Activity'}
              </div>
              <div className="divide-y divide-[#D8CFC1] rounded-xl bg-[#E3DBD0]/65 px-3">
                {cardTxs.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#1F2A28]">{tx.description}</div>
                      <div className="text-[11px] text-[#535F5B]">{tx.dateLabel}</div>
                    </div>
                    <div
                      className={`shrink-0 font-mono font-bold tabular-nums ${
                        tx.amount < 0 ? 'text-[#2C6B59]' : 'text-[#8E322B]'
                      }`}
                    >
                      {tx.amount === 0
                        ? '—'
                        : `${tx.amount > 0 ? '+' : '-'}${formatCurrency(Math.abs(tx.amount))}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Return / switch card note */}
          <div className="pt-4 border-t border-[#D3CAB9] text-xs sm:text-sm text-[#535F5B]">
            {owned.usedBalance > 0.01
              ? canReturnCard
                ? isBn
                  ? `উপরের ‘জমা’ বাটনে চাপ দিলে পূর্ণ বকেয়া (${formatCurrency(owned.usedBalance)}) পরিশোধ হয়ে কার্ড জমা হবে।`
                  : `Tap "Return" above to pay the full ${formatCurrency(owned.usedBalance)} balance and return this card.`
                : isBn
                  ? `কার্ড জমা দিতে পূর্ণ বকেয়া (${formatCurrency(owned.usedBalance)}) পরিশোধের মতো পর্যাপ্ত নগদ প্রয়োজন।`
                  : `Insufficient cash to pay off ${formatCurrency(owned.usedBalance)} and return this card.`
              : isBn
                ? 'কোনো বকেয়া নেই — চাইলে উপরের ‘জমা’ বাটনে চাপ দিয়ে কার্ড জমা দিয়ে অন্য কার্ড নিতে পারবেন।'
                : 'No balance due — tap "Return" above anytime to switch to another unlocked card.'}
          </div>
        </section>

        <ConfirmDialog
          open={confirmReturnOpen}
          title={isBn ? 'ক্রেডিট কার্ড জমা দেবেন?' : 'Return Credit Card?'}
          description={
            owned.usedBalance > 0.01
              ? isBn
                ? `আপনার নগদ ব্যালেন্স থেকে পূর্ণ বকেয়া ${formatCurrency(owned.usedBalance)} পরিশোধ করে ${name} জমা দেওয়া হবে।`
                : `Your full balance of ${formatCurrency(owned.usedBalance)} will be paid from cash and ${name} will be returned.`
              : isBn
                ? `${name}-এ কোনো বকেয়া নেই। এটি জমা দিলে আপনি অন্য কোনো আনলক করা কার্ড নিতে পারবেন।`
                : `${name} has no balance due. Returning it lets you choose another unlocked card.`
          }
          confirmLabel={
            owned.usedBalance > 0.01
              ? isBn
                ? 'পরিশোধ করে জমা দিন'
                : 'Pay & Return'
              : isBn
                ? 'জমা দিন'
                : 'Return Card'
          }
          cancelLabel={isBn ? 'থাকুক' : 'Cancel'}
          tone={owned.usedBalance > 0.01 ? 'primary' : 'danger'}
          onCancel={() => setConfirmReturnOpen(false)}
          onConfirm={() => {
            setConfirmReturnOpen(false);
            onCancelCard();
          }}
        />

        {/* Preview of other card tiers */}
        <section className="space-y-3 pt-1">
          <div className="text-xs sm:text-sm font-semibold text-[#D4DFDA]">
            {isBn ? 'অন্যান্য কার্ড ধাপ' : 'Other Card Tiers'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {otherCards.map((card) => {
              const cardName = getCreditCardName(card, language);
              const unlocked = isCreditCardUnlocked(card, summary.cashAsset, summary.netWorth);
              return (
                <article
                  key={card.id}
                  className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] p-4 text-[#1F2A28] shadow-[0_10px_24px_rgba(18,28,26,0.22)] space-y-3"
                >
                  <div className="w-full overflow-hidden rounded-[12px] bg-[#1E2C29] shadow-[0_10px_22px_rgba(14,22,20,0.34)]">
                    <img
                      src={card.image}
                      alt={cardName}
                      loading="eager"
                      decoding="sync"
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      className={`w-full aspect-[1.586/1] object-cover block ${
                        unlocked ? '' : 'opacity-90'
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1.5 sm:gap-2">
                    <span className="font-mono text-xs sm:text-sm font-bold text-[#1F2A28] tabular-nums truncate">
                      {isBn ? 'লিমিট: ' : 'Limit: '}
                      {formatCurrency(card.creditLimit)}
                    </span>
                    <button
                      type="button"
                      disabled
                      className="shrink-0 min-h-[32px] inline-flex items-center rounded-lg bg-[#D5CCC0] px-2.5 text-[11px] font-bold text-[#6E7874] cursor-not-allowed whitespace-nowrap"
                    >
                      {isBn ? 'জমা' : 'Return'}
                    </button>
                    <button
                      type="button"
                      disabled
                      className="shrink-0 min-h-[32px] inline-flex items-center gap-1 rounded-lg bg-[#D5CCC0] px-2 text-[11px] font-bold text-[#6E7874] cursor-not-allowed whitespace-nowrap"
                    >
                      <TrendingUp className="h-3 w-3 shrink-0" />
                      <span>{isBn ? 'বৃদ্ধি করুন' : 'Increase'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F5F1E8] text-center">
        {isBn ? 'ক্রেডিট কার্ড' : 'Credit Card'}
      </h2>

      {/* Progressive Card Selection Gallery: click directly on an unlocked card image to take it */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {CREDIT_CARD_PRODUCTS.map((card) => {
          const name = getCreditCardName(card, language);
          const unlocked = isCreditCardUnlocked(card, summary.cashAsset, summary.netWorth);
          const reqLabel = isBn ? card.requirementLabelBn : card.requirementLabelEn;
          return (
            <article
              key={card.id}
              className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] p-4 sm:p-5 text-[#1F2A28] shadow-[0_12px_28px_rgba(18,28,26,0.28)] flex flex-col gap-3.5"
            >
              {/* Click directly on the card image to issue when unlocked */}
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => onIssueCard(card.id)}
                aria-label={
                  unlocked
                    ? isBn
                      ? `${name} নিন`
                      : `Take ${name}`
                    : isBn
                      ? `${name} লক আছে (${reqLabel} প্রয়োজন)`
                      : `${name} locked (requires ${reqLabel})`
                }
                className={`w-full overflow-hidden rounded-[14px] bg-[#1E2C29] shadow-[0_14px_28px_rgba(14,22,20,0.42)] transition-transform duration-150 focus:outline-none ${
                  unlocked
                    ? 'cursor-pointer hover:scale-[1.015] active:scale-[0.985]'
                    : 'cursor-not-allowed'
                }`}
              >
                <img
                  src={card.image}
                  alt={name}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className={`w-full aspect-[1.586/1] object-cover block ${
                    unlocked ? '' : 'opacity-90'
                  }`}
                />
              </button>

              {/* Directly beneath the card: left Limit, center Return (জমা), right Increase button */}
              <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1.5 sm:gap-2">
                <span className="font-mono text-xs sm:text-sm font-bold text-[#1F2A28] tabular-nums truncate">
                  {isBn ? 'লিমিট: ' : 'Limit: '}
                  {formatCurrency(card.creditLimit)}
                </span>
                <button
                  type="button"
                  disabled
                  className="shrink-0 min-h-[34px] inline-flex items-center rounded-xl bg-[#D5CCC0] px-2.5 text-xs font-bold text-[#6E7874] cursor-not-allowed whitespace-nowrap"
                >
                  {isBn ? 'জমা' : 'Return'}
                </button>
                <button
                  type="button"
                  disabled
                  className="shrink-0 min-h-[34px] inline-flex items-center gap-1 rounded-xl bg-[#D5CCC0] px-2.5 text-xs font-bold text-[#6E7874] cursor-not-allowed whitespace-nowrap"
                >
                  <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                  <span>{isBn ? 'বৃদ্ধি করুন' : 'Increase'}</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#E3DBD0]/70 p-3 space-y-1.5 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-[#535F5B]">
                    {isBn ? 'বার্ষিক সুদ' : 'Interest (APR)'}
                  </span>
                  <span className="font-mono font-bold text-[#1F2A28]">
                    {(card.apr * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#535F5B]">
                    {isBn ? 'সুখ বোনাস' : 'Happiness Bonus'}
                  </span>
                  <span className="font-mono font-bold text-[#2C6B59]">
                    +{card.happinessBonus}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
