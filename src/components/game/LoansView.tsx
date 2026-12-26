import React, { useState } from 'react';
import { CreditCard, ShieldCheck } from 'lucide-react';
import { getT } from '../../data/i18n';
import { localizeLoanName } from '../../data/localization';
import { calculateMonthlyLoanPayment } from '../../engine/finance';
import { formatCurrency } from '../../engine/prng';
import { FinancialSummary, GameState, LanguageCode, LoanCategory } from '../../types/game';

interface LoansViewProps {
  game: GameState;
  summary: FinancialSummary;
  language: LanguageCode;
  onApplyLoan: (
    category: LoanCategory,
    name: string,
    amount: number,
    termMonths: number,
    annualRate: number
  ) => void;
  onRepayLoan: (loanId: string, amount: number) => void;
  mode?: 'liabilities' | 'apply';
}

const LOAN_PRODUCTS: {
  id: string;
  category: LoanCategory;
  name: string;
  rate: number;
  terms: number[];
}[] = [
  {
    id: 'personal_flex',
    category: 'personal',
    name: 'Personal Term Loan',
    rate: 0.115,
    terms: [12, 24, 36, 48],
  },
  {
    id: 'business_exp',
    category: 'business',
    name: 'Business Expansion Facility',
    rate: 0.088,
    terms: [24, 36, 60],
  },
  {
    id: 'bank_consolidate',
    category: 'bank',
    name: 'Bank Consolidation Loan',
    rate: 0.075,
    terms: [36, 60, 84],
  },
];

export const LoansView: React.FC<LoansViewProps> = ({
  game,
  summary,
  language,
  onApplyLoan,
  onRepayLoan,
  mode = 'liabilities',
}) => {
  const t = getT(language);
  const [selectedProdId, setSelectedProdId] = useState(LOAN_PRODUCTS[0].id);
  const [loanAmount, setLoanAmount] = useState('5000');
  const [repayInputs, setRepayInputs] = useState<Record<string, string>>({});

  const FIXED_TERM_MONTHS = 12;
  const hasActiveLoan = game.loans.some((l) => l.category !== 'property');

  const selectedProd =
    LOAN_PRODUCTS.find((p) => p.id === selectedProdId) ?? LOAN_PRODUCTS[0];
  const parsedAmount = Math.max(0, Number(loanAmount) || 0);
  const previewMonthly = calculateMonthlyLoanPayment(
    parsedAmount,
    selectedProd.rate,
    FIXED_TERM_MONTHS
  );
  const totalInterest = Math.max(0, previewMonthly * FIXED_TERM_MONTHS - parsedAmount);

  const activeFacilityLabel =
    language === 'bn'
      ? `${game.loans.length}${t.loans.activeFacilities}`
      : `${game.loans.length} ${t.loans.activeFacilities}`;

  const isApplyMode = mode === 'apply';

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl sm:text-2xl font-bold text-white text-center">
        {isApplyMode ? t.nav.takeLoan : t.loans.title}
      </h2>

      {/* Credit Capacity Strip */}
      <section className={`grid gap-3 ${isApplyMode ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-2'}`}>
        <div className="rounded-2xl bg-[#EDE7DC] p-3.5 sm:p-4 text-[#1F2A28] shadow min-w-0">
          <div className="text-xs sm:text-sm font-medium text-[#535F5B] truncate">
            {t.loans.totalDebt}
          </div>
          <div className="mt-1 font-mono text-base sm:text-xl font-bold text-[#DC2626] tabular-nums whitespace-nowrap">
            {formatCurrency(summary.totalLiabilities)}
          </div>
          <div className="mt-1 text-xs sm:text-sm text-[#535F5B] truncate">
            {activeFacilityLabel}
          </div>
        </div>

        <div className="rounded-2xl bg-[#EDE7DC] p-3.5 sm:p-4 text-[#1F2A28] shadow min-w-0">
          <div className="text-xs sm:text-sm font-medium text-[#535F5B] truncate">
            {t.loans.monthlyPayments}
          </div>
          <div className="mt-1 font-mono text-base sm:text-xl font-bold text-[#DC2626] tabular-nums whitespace-nowrap">
            -{formatCurrency(summary.loanPaymentsTotal)}
            {t.common.perMonth}
          </div>
        </div>

        {isApplyMode && (
          <>
            <div className="rounded-2xl bg-[#EDE7DC] p-3.5 sm:p-4 text-[#1F2A28] shadow min-w-0">
              <div className="text-xs sm:text-sm font-medium text-[#535F5B] truncate">
                {t.loans.creditEligibility}
              </div>
              <div className="mt-1 font-mono text-base sm:text-xl font-bold text-[#1F2A28] tabular-nums whitespace-nowrap">
                {formatCurrency(summary.maxLoanEligibility)}
              </div>
            </div>

            <div className="rounded-2xl bg-[#EDE7DC] p-3.5 sm:p-4 text-[#1F2A28] shadow min-w-0">
              <div className="text-xs sm:text-sm font-medium text-[#535F5B] truncate">
                {t.loans.borrowingCapacity}
              </div>
              <div className="mt-1 font-mono text-base sm:text-xl font-bold text-[#16A34A] tabular-nums whitespace-nowrap">
                {formatCurrency(summary.remainingBorrowingCapacity)}
              </div>
            </div>
          </>
        )}
      </section>

      {!isApplyMode ? (
        <section className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_12px_28px_rgba(18,28,26,0.26)] p-5 sm:p-6 text-[#1F2A28] shadow-[0_10px_24px_rgba(18,28,26,0.24)]">
          <h3 className="font-display text-lg font-bold border-b border-[#C9C1B2] pb-3">
            {t.loans.activeLoansTitle}
          </h3>

          {game.loans.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <ShieldCheck className="h-8 w-8 text-[#16A34A] mx-auto" />
              <div className="text-sm font-bold">{t.loans.debtFreeTitle}</div>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#D3CAB9]">
              {game.loans.map((loan) => {
                const customPay =
                  repayInputs[loan.id] ?? String(Math.min(1000, Math.ceil(loan.remainingBalance)));
                const dispLoanName = localizeLoanName(loan, language);
                const catLabel = t.loans.categories[loan.category] ?? loan.category;
                return (
                  <div key={loan.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-[#535F5B]">
                          {catLabel} · {(loan.annualInterestRate * 100).toFixed(1)}% {t.common.apr} ·{' '}
                          {loan.remainingMonths} {t.loans.moLeftSuffix}
                        </div>
                        <div className="text-base sm:text-lg font-bold mt-0.5">{dispLoanName}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-base sm:text-lg font-bold text-[#DC2626] tabular-nums whitespace-nowrap">
                          {formatCurrency(loan.remainingBalance)}
                        </div>
                        <div className="font-mono text-xs sm:text-sm text-[#535F5B] tabular-nums whitespace-nowrap">
                          {formatCurrency(loan.monthlyPayment)}
                          {t.common.perMonth}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={loan.remainingBalance}
                        value={customPay}
                        onChange={(e) =>
                          setRepayInputs({ ...repayInputs, [loan.id]: e.target.value })
                        }
                        className="w-28 min-h-[42px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] px-3 font-mono text-sm font-bold text-[#1F2A28] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={
                          (Number(customPay) || 0) <= 0 ||
                          Math.min(Number(customPay) || 0, loan.remainingBalance) >
                            summary.cashAsset
                        }
                        onClick={() => onRepayLoan(loan.id, Number(customPay) || 0)}
                        className="min-h-[42px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] hover:bg-[#E1D9CC] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#E3DBD0] px-3.5 text-sm font-bold text-[#1F2A28] transition-colors"
                      >
                        {t.loans.repayCustom}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRepayLoan(loan.id, loan.remainingBalance)}
                        disabled={summary.cashAsset < loan.remainingBalance}
                        className="min-h-[42px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#2F6F5E] px-3.5 text-sm font-bold text-white transition-colors"
                      >
                        {t.loans.payOffFull} ({formatCurrency(loan.remainingBalance)})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-5 rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_12px_28px_rgba(18,28,26,0.26)] p-5 sm:p-6 text-[#1F2A28] space-y-4 shadow-[0_10px_24px_rgba(18,28,26,0.24)]">
            <div className="flex items-center gap-2.5 border-b border-[#C9C1B2] pb-3">
              <CreditCard className="h-5 w-5 text-[#686CA8]" />
              <h3 className="font-display text-lg font-bold">{t.loans.applyLoanTitle}</h3>
            </div>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-[#535F5B] mb-1">
                {t.loans.loanProduct}
              </label>
              <select
                value={selectedProdId}
                disabled={hasActiveLoan}
                onChange={(e) => {
                  const next =
                    LOAN_PRODUCTS.find((p) => p.id === e.target.value) ?? LOAN_PRODUCTS[0];
                  setSelectedProdId(next.id);
                }}
                className="w-full min-h-[44px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] px-3 text-sm font-semibold text-[#1F2A28] focus:outline-none disabled:opacity-50"
              >
                {LOAN_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {t.loans.products[p.id] ?? p.name} ({(p.rate * 100).toFixed(1)}% {t.common.apr})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#535F5B] mb-1">
                {t.loans.principalAmount} ({t.loans.maxPrefix}{' '}
                {formatCurrency(summary.remainingBorrowingCapacity)})
              </label>
              <input
                type="number"
                min={500}
                step={500}
                disabled={hasActiveLoan}
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] px-3 font-mono text-sm font-bold text-[#1F2A28] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#535F5B] mb-1">
                {t.loans.repaymentPeriod}
              </label>
              <div className="min-h-[42px] rounded-xl bg-[#2F6F5E] text-[#F5F1E8] px-3.5 py-2 text-sm font-bold flex items-center justify-center">
                {language === 'bn' ? '১২টি মাসিক কিস্তি (স্থায়ী)' : '12 Monthly Installments (Fixed)'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#E3DBD0] p-4 space-y-2 text-sm font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#535F5B] font-sans">{t.loans.interestRate}</span>
              <span className="font-bold">
                {(selectedProd.rate * 100).toFixed(1)}% {t.common.apr}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#535F5B] font-sans">{t.loans.monthlyInstallment}</span>
              <span className="text-[#DC2626] font-bold">
                -{formatCurrency(previewMonthly)}
                {t.common.perMonth}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#535F5B] font-sans">{t.loans.totalInterest}</span>
              <span>{formatCurrency(totalInterest)}</span>
            </div>
          </div>

          {hasActiveLoan && (
            <div className="rounded-xl border border-[#D4B47A]/60 bg-[#E6DDD0] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#5A4B2C]">
              {language === 'bn'
                ? 'একবারে মাত্র একটি লোন নেওয়া যাবে। চলমান লোনটি পরিশোধ করার পর নতুন লোন নিতে পারবেন।'
                : 'Only one loan is allowed at a time. Pay off your active loan before taking a new one.'}
            </div>
          )}

            <button
              type="button"
              disabled={
                hasActiveLoan ||
                parsedAmount < 500 ||
                parsedAmount > summary.remainingBorrowingCapacity
              }
              onClick={() =>
                onApplyLoan(
                  selectedProd.category,
                  selectedProd.name,
                  parsedAmount,
                  FIXED_TERM_MONTHS,
                  selectedProd.rate
                )
              }
              className="w-full min-h-[48px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#2F6F5E] text-sm font-bold text-white transition-colors"
            >
              {t.loans.approveBtn} {formatCurrency(parsedAmount)}
            </button>
          </section>

          <section className="lg:col-span-7 rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_12px_28px_rgba(18,28,26,0.26)] p-5 sm:p-6 text-[#1F2A28] shadow-[0_10px_24px_rgba(18,28,26,0.24)]">
            <h3 className="font-display text-lg font-bold border-b border-[#C9C1B2] pb-3">
              {t.loans.activeLoansTitle}
            </h3>

            {game.loans.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <ShieldCheck className="h-8 w-8 text-[#16A34A] mx-auto" />
                <div className="text-sm font-bold">{t.loans.debtFreeTitle}</div>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#D3CAB9]">
                {game.loans.map((loan) => {
                  const customPay =
                    repayInputs[loan.id] ?? String(Math.min(1000, Math.ceil(loan.remainingBalance)));
                  const dispLoanName = localizeLoanName(loan, language);
                  const catLabel = t.loans.categories[loan.category] ?? loan.category;
                  return (
                    <div key={loan.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-[#535F5B]">
                            {catLabel} · {(loan.annualInterestRate * 100).toFixed(1)}% {t.common.apr} ·{' '}
                            {loan.remainingMonths} {t.loans.moLeftSuffix}
                          </div>
                          <div className="text-base sm:text-lg font-bold mt-0.5">{dispLoanName}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono text-base sm:text-lg font-bold text-[#DC2626] tabular-nums whitespace-nowrap">
                            {formatCurrency(loan.remainingBalance)}
                          </div>
                          <div className="font-mono text-xs sm:text-sm text-[#535F5B] tabular-nums whitespace-nowrap">
                            {formatCurrency(loan.monthlyPayment)}
                            {t.common.perMonth}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={loan.remainingBalance}
                          value={customPay}
                          onChange={(e) =>
                            setRepayInputs({ ...repayInputs, [loan.id]: e.target.value })
                          }
                          className="w-28 min-h-[42px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] px-3 font-mono text-sm font-bold text-[#1F2A28] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={
                            (Number(customPay) || 0) <= 0 ||
                            Math.min(Number(customPay) || 0, loan.remainingBalance) >
                              summary.cashAsset
                          }
                          onClick={() => onRepayLoan(loan.id, Number(customPay) || 0)}
                          className="min-h-[42px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] hover:bg-[#E1D9CC] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#E3DBD0] px-3.5 text-sm font-bold text-[#1F2A28] transition-colors"
                        >
                          {t.loans.repayCustom}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRepayLoan(loan.id, loan.remainingBalance)}
                          disabled={summary.cashAsset < loan.remainingBalance}
                          className="min-h-[42px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#2F6F5E] px-3.5 text-sm font-bold text-white transition-colors"
                        >
                          {t.loans.payOffFull} ({formatCurrency(loan.remainingBalance)})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
