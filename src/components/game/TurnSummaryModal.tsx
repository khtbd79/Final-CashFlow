import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Baby,
  Banknote,
  Briefcase,
  Building2,
  Car,
  Coins,
  Frown,
  Heart,
  HeartCrack,
  HelpCircle,
  Home,
  Landmark,
  ShieldCheck,
  Ship,
  Smile,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { CrimsonAmbientBg } from '../common/CrimsonAmbientBg';
import { getT } from '../../data/i18n';
import { formatCurrency, formatYearMonth, toBnDigits } from '../../engine/prng';
import {
  LanguageCode,
  TurnDesireImpactItem,
  TurnInvestmentResultItem,
  TurnSummary,
} from '../../types/game';
import { TurnSummaryEventIllustration } from '../common/LifestyleIllustrations';
import { scrollToTopInstant } from '../../utils/scroll';

interface TurnSummaryModalProps {
  summary: TurnSummary | null;
  language: LanguageCode;
  professionName?: string;
  onClose: () => void;
}

function formatSignedPct(value: number): string {
  if (value === 0) return '0%';
  const sign = value > 0 ? '+' : '-';
  return `${sign}${Math.abs(value)}%`;
}

function formatSignedCount(value: number, isBn: boolean): string {
  if (value === 0) return isBn ? '০' : '0';
  const sign = value > 0 ? '+' : '-';
  const num = Math.abs(Math.round(value));
  return `${sign}${isBn ? toBnDigits(num) : num}`;
}

function getInvestmentIcon(category: TurnInvestmentResultItem['category']) {
  switch (category) {
    case 'stocks':
      return TrendingUp;
    case 'gold':
      return Coins;
    case 'bonds':
      return Landmark;
    case 'crypto':
      return Coins;
    case 'real_estate':
      return Building2;
    case 'businesses':
      return Briefcase;
    default:
      return TrendingUp;
  }
}

function getHappinessItemMeta(
  item: TurnDesireImpactItem,
  isBn: boolean
): { icon: React.ComponentType<{ className?: string }>; desc: string } {
  const id = item.id;

  if (id === 'missing_car') {
    return {
      icon: Car,
      desc: isBn
        ? 'প্রতিদিন আপনাকে গণপরিবহনে যাতায়াত করতে হয় এবং এক স্থান থেকে অন্য স্থানে যেতে হয়।'
        : 'You rely on public transit for daily commuting across the city.',
    };
  }
  if (id === 'bought_car') {
    return {
      icon: Car,
      desc: isBn
        ? 'নিজের গাড়ি থাকায় যাতায়াত এখন অনেক সহজ ও আরামদায়ক।'
        : 'Owning a car makes your daily commute comfortable and flexible.',
    };
  }
  if (id === 'missing_house') {
    return {
      icon: Home,
      desc: isBn
        ? 'এখনও নিজের বাড়ি কেনা হয়নি; স্থায়ী ঠিকানা হলে মানসিক প্রশান্তি বাড়ে।'
        : 'You do not own a home yet; having your own place boosts peace of mind.',
    };
  }
  if (id === 'bought_house') {
    return {
      icon: Home,
      desc: isBn
        ? 'আপনি এখন নিজের একটি জায়গায় বসবাস করেন।'
        : 'You now live comfortably in your own home.',
    };
  }
  if (id === 'missing_yacht') {
    return {
      icon: Ship,
      desc: isBn
        ? 'ব্যক্তিগত অবকাশ ও বিলাসবহুল ভ্রমণের ইচ্ছা এখনও পূরণ হয়নি।'
        : 'Your private leisure yacht goal is still unfulfilled.',
    };
  }
  if (id === 'bought_yacht') {
    return {
      icon: Ship,
      desc: isBn
        ? 'নিজের ইয়টে পরিবারসহ অবকাশ উপভোগ করছেন।'
        : 'Enjoying relaxing escapes aboard your own yacht.',
    };
  }
  if (id === 'missing_villa') {
    return {
      icon: Building2,
      desc: isBn
        ? 'স্বপ্নের অবকাশ ভিলাটি এখনও অর্জিত হয়নি।'
        : 'Your dream vacation villa is still on your wish list.',
    };
  }
  if (id === 'bought_villa') {
    return {
      icon: Building2,
      desc: isBn
        ? 'নিজের অবকাশ ভিলায় প্রশান্তিময় সময় কাটাচ্ছেন।'
        : 'Unwinding in your very own island villa retreat.',
    };
  }
  if (id === 'wedding') {
    return {
      icon: Heart,
      desc: isBn
        ? 'জীবনসঙ্গীর সাথে নতুন অধ্যায় শুরু হওয়ায় আনন্দ বেড়েছে।'
        : 'Starting a new chapter with your partner brought lasting joy.',
    };
  }
  if (id === 'ign___marry__') {
    return {
      icon: HeartCrack,
      desc: isBn
        ? 'বিয়ের প্রস্তাব এড়িয়ে যাওয়ায় মানসিক সুখ কিছুটা কমেছে।'
        : 'Skipping marriage slightly lowered your happiness.',
    };
  }
  if (id === 'baby_born') {
    return {
      icon: Baby,
      desc: isBn
        ? 'পরিবারে নতুন অতিথি আসায় ঘর আনন্দে ভরে উঠেছে।'
        : 'Welcoming a new baby filled your home with joy.',
    };
  }
  if (id === 'divorce') {
    return {
      icon: HeartCrack,
      desc: isBn
        ? 'পারিবারিক জটিলতা ও বিচ্ছেদে মানসিক চাপ বেড়েছে।'
        : 'Divorce settlement caused significant emotional stress.',
    };
  }
  if (id === 'accident_hap') {
    return {
      icon: AlertTriangle,
      desc: isBn
        ? 'বীমা না থাকায় দুর্ঘটনার ক্ষতি ও মানসিক চাপ বহন করতে হয়েছে।'
        : 'Without insurance, the accident caused both cost and stress.',
    };
  }
  if (id === 'active_biz_stress') {
    return {
      icon: Briefcase,
      desc: isBn
        ? 'স্ব-পরিচালিত ব্যবসা সামলাতে বাড়তি সময় ও চাপ যাচ্ছে।'
        : 'Running an active business takes extra time and effort.',
    };
  }
  if (id === 'overdraft_stress') {
    return {
      icon: AlertTriangle,
      desc: isBn
        ? 'নগদ ঘাটতির কারণে জরুরি ঋণ নিতে হওয়ায় চাপ বেড়েছে।'
        : 'Drawing emergency credit to cover bills created financial stress.',
    };
  }
  if (id === 'zakat_peace' || id === 'tax_peace') {
    return {
      icon: ShieldCheck,
      desc: isBn
        ? 'দায়িত্ব সময়মতো পরিশোধ করায় মনে প্রশান্তি এসেছে।'
        : 'Fulfilling your obligation brought genuine peace of mind.',
    };
  }
  if (id === 'monthly_routine') {
    return {
      icon: Briefcase,
      desc: isBn
        ? 'দৈনন্দিন কর্মব্যস্ততা ও নিয়মিত চাপে সুখ সামান্য কমেছে।'
        : 'Daily work routine and stress gently reduced happiness.',
    };
  }
  if (id.startsWith('hap_')) {
    return {
      icon: Smile,
      desc: isBn
        ? 'জীবনের ছোট আনন্দ ও অভিজ্ঞতায় সুখ বৃদ্ধি পেয়েছে।'
        : 'Treating yourself to a refreshing experience lifted your mood.',
    };
  }
  if (id.startsWith('ign_')) {
    return {
      icon: Frown,
      desc: isBn
        ? 'সুখের এই সুযোগটি এড়িয়ে যাওয়ায় প্রশান্তি কিছুটা কমেছে।'
        : 'Skipping this lifestyle experience lowered your happiness slightly.',
    };
  }

  return {
    icon: item.delta >= 0 ? Smile : Frown,
    desc: isBn
      ? item.delta >= 0
        ? 'এই সিদ্ধান্ত আপনার মানসিক প্রশান্তি বাড়িয়েছে।'
        : 'এই বিষয়টি আপনার সুখে প্রভাব ফেলেছে।'
      : item.delta >= 0
        ? 'This action boosted your happiness.'
        : 'This item affected your happiness.',
  };
}

export const TurnSummaryModal: React.FC<TurnSummaryModalProps> = ({
  summary,
  language,
  professionName,
  onClose,
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const [showInflationHelp, setShowInflationHelp] = useState(false);

  useEffect(() => {
    if (summary) {
      scrollToTopInstant();
      setShowHelp(false);
      setShowInflationHelp(false);
    }
  }, [summary]);

  if (!summary) return null;

  const isBn = language === 'bn';
  const t = getT(language);
  const completedYear = summary.completedYear ?? summary.year;
  const completedMonth = summary.completedMonth ?? summary.month;
  const isYearEnd = completedMonth === 12;

  const headerTitle = isYearEnd
    ? isBn
      ? 'বার্ষিক সারসংক্ষেপ'
      : 'Annual Summary'
    : isBn
      ? 'মাসিক সারসংক্ষেপ'
      : 'Monthly Summary';

  const capitalValue =
    summary.totalAssetsAfter ?? summary.cashAfter ?? Math.max(0, summary.netWorthAfter ?? 0);
  const goalValue = summary.freedomCapitalGoal ?? 175000;
  const capitalPct =
    summary.capitalProgressPct ??
    (goalValue > 0
      ? Math.min(100, Math.max(0, Math.round((capitalValue / goalValue) * 100)))
      : 0);

  const totalIncomeThisTurn =
    (summary.salaryReceived ?? 0) +
    (summary.passiveIncomeReceived ?? 0) +
    (summary.activeBusinessRevenue ?? 0);
  const happinessDelta = summary.happinessDelta ?? 0;
  const salaryChangePct = summary.salaryChangePct ?? 0;

  const investmentResults = summary.investmentResults ?? [];
  const happinessCards: TurnDesireImpactItem[] = [
    ...(summary.desireImpacts ?? []),
    ...(summary.subscriptionImpacts ?? []),
  ].filter((item) => item.id.startsWith('missing_') && item.delta < 0);
  const eventCards = summary.eventSummaryCards ?? [];

  return (
    <div
      className="relative z-50 min-h-[100dvh] flex flex-col bg-[#1F2C29] text-[#F5F1E8]"
      role="dialog"
      aria-modal="true"
      aria-label={headerTitle}
    >
      {/* Matching app watermark backdrop above and below summary cards */}
      <CrimsonAmbientBg />

      {/* Scrollable Summary Content */}
      <div className="relative z-10 flex-1 mx-auto w-full max-w-lg px-4 pt-5 pb-6 space-y-5">
        {/* Top Bar: Title + Completed Month + Help (?) */}
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#F5F1E8] leading-tight">
              {headerTitle}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-mono text-[#CFE0D9]">
              <span>{formatYearMonth(completedYear, completedMonth, language)}</span>
              <span className="rounded-md bg-[#2F6F5E] px-2 py-0.5 font-sans font-bold text-[#F5F1E8] shadow-sm">
                {t.turnSummary.completedBadge}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowHelp((prev) => !prev)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/80 text-[#F5F1E8] hover:bg-white/15 transition-colors"
            aria-label={isBn ? 'সারসংক্ষেপ সাহায্য' : 'Summary help'}
          >
            <HelpCircle className="h-5 w-5" />
          </button>
        </header>

        {showHelp && (
          <div className="rounded-2xl bg-[#EDE7DC] border border-white/15 p-4 text-xs sm:text-sm text-[#263330] leading-relaxed shadow-[0_12px_28px_rgba(8,14,12,0.34)]">
            {isBn
              ? 'এই সারসংক্ষেপে আপনার সমাপ্ত মাসের মূলধন ও লক্ষ্য অগ্রগতি, মোট আয় ও সুখের পরিবর্তন, বেতন, বিনিয়োগ, সুখের কারণ ও ইভেন্টগুলো এক নজরে দেখানো হয়েছে।'
              : 'This summary shows your ending Capital & Goal progress, total Income and Happiness change, Salary, Investments, Happiness drivers, and Events.'}
          </div>
        )}

        {/* Dark Capital & Goal Progress Card */}
        <section className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-[#1B2528]/92 p-4 sm:p-5 text-[#F5F1E8] shadow-[0_14px_32px_rgba(8,14,12,0.42)]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#A9B9B3]">
                  {isBn ? 'মূলধন' : 'Capital'}
                </div>
                <div className="mt-0.5 font-mono text-xl sm:text-2xl font-bold text-[#F5F1E8] tabular-nums">
                  {formatCurrency(capitalValue)}
                </div>
              </div>

              <div className="min-w-0 text-right">
                <div className="text-xs font-medium text-[#A9B9B3]">
                  {isBn ? 'লক্ষ্য' : 'Goal'}
                </div>
                <div className="mt-0.5 font-mono text-xl sm:text-2xl font-bold text-[#F5F1E8] tabular-nums">
                  {formatCurrency(goalValue)}
                </div>
              </div>
            </div>

            <div className="relative mt-3.5 h-6 w-full overflow-hidden rounded-full bg-[#E5E2DC]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5EB8D6] via-[#6EC3B2] to-[#3B9C7F] transition-all duration-500"
                style={{ width: `${Math.max(capitalPct > 0 ? 4 : 0, capitalPct)}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center font-mono text-xs sm:text-sm font-bold text-[#1A2421] tabular-nums">
                {capitalPct}%
              </div>
            </div>
          </div>

          {/* 2-Column Income & Happiness Summary Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#EDE7DC] px-4 py-3.5 text-[#1F2A28] shadow-[0_10px_24px_rgba(8,14,12,0.28)]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#535F5B]">
                <Banknote className="h-4 w-4 shrink-0 text-[#2C6B59]" />
                <span>{isBn ? 'আয়' : 'Income'}</span>
              </div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-[#1C9172] tabular-nums">
                +{formatCurrency(totalIncomeThisTurn)}
              </div>
            </div>

            <div className="rounded-2xl bg-[#EDE7DC] px-4 py-3.5 text-[#1F2A28] shadow-[0_10px_24px_rgba(8,14,12,0.28)]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#535F5B]">
                {happinessDelta >= 0 ? (
                  <Smile className="h-4 w-4 shrink-0 text-[#2C6B59]" />
                ) : (
                  <Frown className="h-4 w-4 shrink-0 text-[#C94A42]" />
                )}
                <span>{isBn ? 'সুখ' : 'Happiness'}</span>
              </div>
              <div
                className={`mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums ${
                  happinessDelta > 0
                    ? 'text-[#1C9172]'
                    : happinessDelta < 0
                      ? 'text-[#C94A42]'
                      : 'text-[#535F5B]'
                }`}
              >
                {formatSignedCount(happinessDelta, false)}
              </div>
            </div>
          </div>
        </section>

        {/* Work (কাজ) Section */}
        <section className="space-y-2.5">
          <h3 className="font-display text-lg font-bold text-[#F5F1E8]">
            {isBn ? 'কাজ' : 'Work'}
          </h3>
          <div className="rounded-2xl bg-[#EDE7DC] px-4 py-3.5 text-[#1F2A28] shadow-[0_10px_24px_rgba(8,14,12,0.28)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DFD7CA] text-[#1F2A28]">
                <Banknote className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-base font-bold text-[#1F2A28] leading-snug">
                  {isBn ? 'বেতন' : 'Salary'}
                </div>
                {professionName && (
                  <div className="text-xs font-medium text-[#5C6864] truncate">
                    {professionName}
                  </div>
                )}
              </div>
            </div>

            <div className="text-right font-mono tabular-nums shrink-0">
              <div className="text-base font-bold text-[#1C9172]">
                +{formatCurrency(summary.salaryReceived)}
              </div>
              <div
                className={`text-xs font-bold ${
                  salaryChangePct > 0
                    ? 'text-[#1C9172]'
                    : salaryChangePct < 0
                      ? 'text-[#C94A42]'
                      : 'text-[#2C8E79]'
                }`}
              >
                {formatSignedPct(salaryChangePct)}
              </div>
            </div>
          </div>
        </section>

        {/* Investments (বিনিয়োগ) Section */}
        {investmentResults.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="font-display text-lg font-bold text-[#F5F1E8]">
              {isBn ? 'বিনিয়োগ' : 'Investments'}
            </h3>
            <div className="space-y-2.5">
              {investmentResults.map((item) => {
                const Icon = getInvestmentIcon(item.category);
                const isPositive = item.returnPct >= 0;
                return (
                  <div
                    key={item.category}
                    className="rounded-2xl bg-[#EDE7DC] px-4 py-3.5 text-[#1F2A28] shadow-[0_10px_24px_rgba(8,14,12,0.28)] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DFD7CA] text-[#1F2A28]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-base font-bold text-[#1F2A28] truncate">
                        {isBn ? item.labelBn : item.labelEn}
                      </span>
                    </div>

                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div
                        className={`text-base font-bold ${
                          item.returnPct > 0
                            ? 'text-[#1C9172]'
                            : item.returnPct < 0
                              ? 'text-[#C94A42]'
                              : 'text-[#535F5B]'
                        }`}
                      >
                        {formatSignedPct(item.returnPct)}
                      </div>
                      {item.amountDelta !== 0 && (
                        <div
                          className={`text-xs font-semibold ${
                            isPositive ? 'text-[#1C9172]/85' : 'text-[#C94A42]/85'
                          }`}
                        >
                          {formatCurrency(item.amountDelta, true)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Happiness (সুখ) Section — unowned luxury assets only */}
        {happinessCards.length > 0 && (
          <section className="space-y-2">
            <h3 className="font-display text-lg font-bold text-[#F5F1E8]">
              {isBn ? 'সুখ' : 'Happiness'}
            </h3>
            <div className="space-y-2">
              {happinessCards.map((item) => {
                const { icon: Icon } = getHappinessItemMeta(item, isBn);
                const label = isBn ? item.labelBn : item.labelEn;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#EDE7DC] px-3.5 py-2.5 text-[#1F2A28] shadow-[0_8px_20px_rgba(8,14,12,0.24)] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4.5 w-4.5 shrink-0 text-[#535F5B]" />
                      <span className="text-sm sm:text-base font-bold text-[#1F2A28] truncate">
                        {label}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-base font-bold tabular-nums text-[#D65B5B]">
                        {formatSignedCount(item.delta, isBn)}
                      </span>
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full text-white bg-[#F08686]">
                        <Frown className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Events (ইভেন্টগুলি) Section — concise title + short outcome only */}
        {eventCards.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="font-display text-lg font-bold text-[#F5F1E8]">
              {isBn ? 'ইভেন্টগুলি' : 'Events'}
            </h3>

            <div className="space-y-2.5">
              {eventCards.map((card) => {
                const rawTitle = (isBn ? card.titleBn : card.titleEn)?.trim();
                const fallbackTitle = (isBn ? card.descriptionBn : card.descriptionEn)?.trim();
                const title = rawTitle || fallbackTitle || '';
                const resultText = isBn ? card.resultLabelBn : card.resultLabelEn;
                const isInsuredCard =
                  card.kind === 'resolved_event' &&
                  Boolean(
                    resultText &&
                      (resultText.includes('বীমা') || resultText.includes('Insurance'))
                  );
                const isWinCard = card.kind === 'venture_win' || card.kind === 'lottery_win';
                const isLossCard = card.kind === 'venture_loss' || card.kind === 'lottery_loss';
                const hasPositiveWin = isWinCard && (card.amountDisplay ?? 0) > 0;
                const eventHappinessLoss =
                  card.kind === 'accident' && summary.uninsuredAccidentHappinessLoss
                    ? -Math.abs(summary.uninsuredAccidentHappinessLoss)
                    : card.kind === 'baby'
                      ? 14
                      : card.kind === 'divorce'
                        ? -14
                        : null;

                return (
                  <div
                    key={card.id}
                    className="rounded-2xl bg-[#EDE7DC] px-4 py-3.5 text-center text-[#1F2A28] shadow-[0_10px_24px_rgba(8,14,12,0.28)]"
                  >
                    <div className="mb-2">
                      <TurnSummaryEventIllustration
                        kind={card.kind}
                        templateId={card.templateId}
                        isInsuredCard={isInsuredCard}
                        className="h-12 w-12 sm:h-14 sm:w-14 mx-auto"
                      />
                    </div>

                    {title && (
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <h4 className="font-display text-base font-bold text-[#1F2A28] leading-snug">
                          {title}
                        </h4>
                        {card.kind === 'inflation' && (
                          <button
                            type="button"
                            onClick={() => setShowInflationHelp((prev) => !prev)}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#8E9B97] text-[#1F2A28] hover:bg-black/5"
                            aria-label={isBn ? 'মুদ্রাস্ফীতি তথ্য' : 'Inflation info'}
                          >
                            <span className="font-mono text-[11px] font-bold">?</span>
                          </button>
                        )}
                      </div>
                    )}

                    {card.kind === 'inflation' && showInflationHelp && (
                      <div className="mt-2 rounded-xl bg-[#E3DBD0] px-3 py-2 text-xs text-[#4A5653] leading-relaxed">
                        {isBn
                          ? 'প্রতি বছর শেষে মুদ্রাস্ফীতি নির্ধারিত হয়। "+" চিহ্ন মানে পণ্য, বীমা, শিক্ষা ও জীবনযাত্রার খরচ সেই শতাংশ হারে বেড়েছে।'
                          : 'Inflation updates once per year. "+" means living expenses, insurance, and tuition rose by that percentage.'}
                      </div>
                    )}

                    {isWinCard && (
                      <div className="mt-1.5 font-mono text-base sm:text-lg font-bold tabular-nums">
                        {hasPositiveWin ? (
                          <span className="text-[#1C9172]">
                            {isBn ? 'লাভ: ' : 'Profit: '}+{formatCurrency(Math.abs(card.amountDisplay ?? 0))}
                          </span>
                        ) : (
                          <span className="font-sans text-sm sm:text-base text-[#D65B5B]">
                            {isBn ? 'অসফল' : 'Unsuccessful'}
                          </span>
                        )}
                      </div>
                    )}

                    {isLossCard && (
                      <div className="mt-1.5 text-sm sm:text-base font-bold text-[#D65B5B]">
                        {isBn ? 'অসফল' : 'Unsuccessful'}
                      </div>
                    )}

                    {!isWinCard &&
                      !isLossCard &&
                      card.amountDisplay !== undefined &&
                      card.kind !== 'inflation' && (
                        <div
                          className={`mt-1.5 text-base sm:text-lg font-bold ${
                            card.amountDisplay > 0
                              ? 'font-mono tabular-nums text-[#1C9172]'
                              : 'text-[#D65B5B]'
                          }`}
                        >
                          {card.amountDisplay > 0
                            ? `${isBn ? 'লাভ: +' : 'Profit: +'}${formatCurrency(card.amountDisplay)}`
                            : isBn
                              ? 'অসফল'
                              : 'Loss'}
                        </div>
                      )}

                    {!isWinCard &&
                      !isLossCard &&
                      card.kind === 'resolved_event' &&
                      card.amountDisplay === undefined &&
                      !resultText && (
                        <div
                          className={`mt-1.5 text-sm sm:text-base font-bold ${
                            card.tone === 'positive' ? 'text-[#1C9172]' : 'text-[#D65B5B]'
                          }`}
                        >
                          {card.tone === 'positive'
                            ? isBn
                              ? 'সফল'
                              : 'Completed'
                            : isBn
                              ? 'অসফল'
                              : 'Unsuccessful'}
                        </div>
                      )}

                    {eventHappinessLoss !== null && (
                      <div className="mt-1.5 inline-flex items-center justify-center gap-1.5">
                        <span
                          className={`font-mono text-sm font-bold tabular-nums ${
                            eventHappinessLoss >= 0 ? 'text-[#1C9172]' : 'text-[#D65B5B]'
                          }`}
                        >
                          {formatSignedCount(eventHappinessLoss, isBn)}
                        </span>
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-white ${
                            eventHappinessLoss >= 0 ? 'bg-[#1F9D77]' : 'bg-[#F08686]'
                          }`}
                        >
                          {eventHappinessLoss >= 0 ? (
                            <Smile className="h-3.5 w-3.5" />
                          ) : (
                            <Frown className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </div>
                    )}

                    {card.kind === 'inflation' && card.highlightPct !== undefined && (
                      <div className="mt-2 space-y-1.5">
                        <div
                          className={`inline-flex items-center justify-center gap-1.5 font-mono text-xl font-extrabold tabular-nums ${
                            card.highlightPct > 0 ? 'text-[#1F2A28]' : 'text-[#1C9172]'
                          }`}
                        >
                          {card.highlightPct > 0 ? (
                            <TrendingUp className="h-5 w-5 text-[#D65B5B]" />
                          ) : (
                            <TrendingDown className="h-5 w-5 text-[#1C9172]" />
                          )}
                          <span>{card.highlightPct}%</span>
                        </div>

                        <div>
                          {card.trendDeltaPct !== undefined ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                                card.trendDeltaPct > 0
                                  ? 'bg-[#F3E2DF] text-[#9E3A32]'
                                  : card.trendDeltaPct < 0
                                    ? 'bg-[#DCEBE3] text-[#1E5C42]'
                                    : 'bg-[#E3DBD0] text-[#4A5653]'
                              }`}
                            >
                              {card.trendDeltaPct > 0
                                ? isBn
                                  ? `▲ +${card.trendDeltaPct}%`
                                  : `▲ +${card.trendDeltaPct}%`
                                : card.trendDeltaPct < 0
                                  ? isBn
                                    ? `▼ -${Math.abs(card.trendDeltaPct)}%`
                                    : `▼ -${Math.abs(card.trendDeltaPct)}%`
                                  : isBn
                                    ? 'অপরিবর্তিত'
                                    : 'Unchanged'}
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                                card.highlightPct > 0
                                  ? 'bg-[#F3E2DF] text-[#9E3A32]'
                                  : 'bg-[#DCEBE3] text-[#1E5C42]'
                              }`}
                            >
                              {card.highlightPct > 0
                                ? isBn
                                  ? `▲ +${card.highlightPct}%`
                                  : `▲ +${card.highlightPct}%`
                                : isBn
                                  ? 'স্থিতিশীল (0%)'
                                  : 'Stable (0%)'}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {!isWinCard &&
                      !isLossCard &&
                      card.kind !== 'inflation' &&
                      resultText && (
                        <div
                          className={`mt-1.5 text-sm sm:text-base font-bold ${
                            card.tone === 'positive'
                              ? 'text-[#1C9172]'
                              : card.tone === 'negative'
                                ? 'text-[#D65B5B]'
                                : 'text-[#4A5653]'
                          }`}
                        >
                          {resultText}
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Black Swan quick alert banner if not already rendered in eventCards */}
        {summary.blackSwanTriggered && !eventCards.some((c) => c.kind === 'black_swan') && (
          <div className="rounded-xl bg-[#F3E2DF] border border-[#D19E98] p-4 text-[#1F2A28] flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-[#1F2A28] shrink-0" />
            <div className="text-xs sm:text-sm font-semibold">{t.turnSummary.blackSwanTitle}</div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Continue Button matching app palette */}
      <div className="sticky bottom-0 z-20 w-full bg-gradient-to-t from-[#182522] via-[#182522]/95 to-transparent px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom,0px))]">
        <div className="mx-auto max-w-lg">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[54px] rounded-2xl bg-[#2F6F5E] hover:bg-[#255B4D] active:scale-[0.99] px-6 py-3 text-base font-bold text-[#F5F1E8] shadow-[0_10px_28px_rgba(8,14,12,0.45)] transition-all"
          >
            {isBn ? 'চালিয়ে যান' : t.turnSummary.continueBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
