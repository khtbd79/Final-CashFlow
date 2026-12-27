import React from 'react';
import { CheckCircle2, EyeOff, Plus, X } from 'lucide-react';
import { getCharacterSignatureConfig } from '../../data/events';
import { getT } from '../../data/i18n';
import { localizeEventCard } from '../../data/localization';
import { formatCurrency } from '../../engine/prng';
import { EventChoice, FinancialSummary, GameEventCard, GameState, LanguageCode } from '../../types/game';
import { EventCardIllustration } from '../common/LifestyleIllustrations';

interface EventsViewProps {
  game: GameState;
  summary: FinancialSummary;
  language: LanguageCode;
  ignoreEvents: boolean;
  onResolveEvent: (eventId: string, choiceId: string) => void;
  onDismissEvent: (eventId: string) => void;
  onIgnoreAllEvents: () => void;
  onToggleIgnoreEvents: (ignore: boolean) => void;
}

interface EventMetricRow {
  label: string;
  value: string;
}

type RiskTier = 'none' | 'low' | 'medium' | 'high';

interface EventCardTiles {
  payoutLabel: string;
  payoutValue: string;
  riskLabel: string;
  riskText: string;
  riskTier: RiskTier;
  riskAriaLabel: string;
  costLabel: string;
  costValue: string;
  footnote?: string;
}

function formatCompactMoney(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1000) {
    return abs % 1000 === 0
      ? `${sign}$${abs / 1000}k`
      : `${sign}$${(abs / 1000).toFixed(1)}k`;
  }
  return formatCurrency(val);
}

function formatRangeCompact(minVal: number, maxVal: number): string {
  if (minVal >= 1000 || maxVal >= 1000) {
    const minStr = minVal >= 1000 ? formatCompactMoney(minVal) : `$${minVal}`;
    const maxStr = maxVal >= 1000 ? formatCompactMoney(maxVal) : `$${maxVal}`;
    return `${minStr}–${maxStr}`;
  }
  return `$${minVal}–$${maxVal}`;
}

function formatTileCost(val: number): string {
  return val >= 100000 ? formatCompactMoney(val) : formatCurrency(val);
}

function classifyRisk(
  riskPct: number,
  isBn: boolean,
  customAria?: string
): Pick<EventCardTiles, 'riskLabel' | 'riskText' | 'riskTier' | 'riskAriaLabel'> {
  const pct = Math.max(0, Math.min(100, Math.round(riskPct)));
  const riskLabel = isBn ? 'ঝুঁকি' : 'Risk';
  if (pct <= 0) {
    return {
      riskLabel,
      riskText: isBn ? 'নেই 0%' : 'None 0%',
      riskTier: 'none',
      riskAriaLabel: customAria ?? (isBn ? 'কোনো ঝুঁকি নেই (0%)' : 'No risk (0%)'),
    };
  }
  if (pct <= 15) {
    return {
      riskLabel,
      riskText: isBn ? `কম ${pct}%` : `Low ${pct}%`,
      riskTier: 'low',
      riskAriaLabel:
        customAria ?? (isBn ? `কম ঝুঁকি (${pct}%)` : `Low risk (${pct}%)`),
    };
  }
  if (pct <= 45) {
    return {
      riskLabel,
      riskText: isBn ? `মাঝারি ${pct}%` : `Med ${pct}%`,
      riskTier: 'medium',
      riskAriaLabel:
        customAria ?? (isBn ? `মাঝারি ঝুঁকি (${pct}%)` : `Medium risk (${pct}%)`),
    };
  }
  return {
    riskLabel,
    riskText: isBn ? `উচ্চ ${pct}%` : `High ${pct}%`,
    riskTier: 'high',
    riskAriaLabel:
      customAria ?? (isBn ? `উচ্চ ঝুঁকি (${pct}%)` : `High risk (${pct}%)`),
  };
}

function buildEventCardTiles(
  evt: GameEventCard,
  lang: LanguageCode,
  game: GameState
): EventCardTiles | null {
  const isBn = lang === 'bn';

  if (evt.templateId === 'opp_act_indie_film') {
    const c = evt.choices.find((ch) => ch.id === 'fund_venture');
    const indieCost = c?.amount ?? 1000;
    const minPay = indieCost * 10;
    const maxPay = c?.secondaryAmount ?? indieCost * 50;
    const winChance = c?.winChance ?? 0.22;
    const winPct = Math.round(winChance * 100);
    const riskPct = Math.round((1 - winChance) * 100);
    return {
      payoutLabel: isBn ? 'আয়' : 'Payout',
      payoutValue: formatRangeCompact(minPay, maxPay),
      ...classifyRisk(
        riskPct,
        isBn,
        isBn
          ? `উচ্চ ঝুঁকি — ক্ষতির সম্ভাবনা ${riskPct}%`
          : `High risk — ${riskPct}% chance of loss`
      ),
      costLabel: isBn ? 'খরচ' : 'Cost',
      costValue: formatTileCost(indieCost),
      footnote: isBn
        ? `সফল: ${winPct}% · ব্যর্থ হলে সম্পূর্ণ বিনিয়োগ ক্ষতি (${formatCurrency(indieCost)})`
        : `${winPct}% success · Full stake lost on miss (${formatCurrency(indieCost)})`,
    };
  }

  if (evt.isCharacterSignature || evt.templateId.startsWith('char_opp_')) {
    const c = evt.choices.find((ch) => ch.id === 'fund_signature');
    const sigCfg = getCharacterSignatureConfig(game.professionId);
    const cost = c?.amount ?? sigCfg.baseCost;
    const minPay = Math.round((cost * (1 + sigCfg.minReturnPct / 100)) / 10) * 10;
    const maxPay =
      c?.secondaryAmount ?? Math.round((cost * (1 + sigCfg.maxReturnPct / 100)) / 10) * 10;
    const winChance = c?.winChance ?? sigCfg.winChance;
    const winPct = Math.round(winChance * 100);
    const riskPct = Math.round((1 - winChance) * 100);
    const refund75 = Math.round((cost * 0.75) / 10) * 10;
    const maxLoss = Math.max(0, cost - refund75);
    return {
      payoutLabel: isBn ? 'আয়' : 'Payout',
      payoutValue: formatRangeCompact(minPay, maxPay),
      ...classifyRisk(
        riskPct,
        isBn,
        isBn
          ? `${riskPct}% ঝুঁকি — ব্যর্থ হলে ৭৫% মূলধন ফেরত (সর্বোচ্চ ক্ষতি ${formatCurrency(maxLoss)})`
          : `${riskPct}% risk — 75% refunded on miss (max loss ${formatCurrency(maxLoss)})`
      ),
      costLabel: isBn ? 'খরচ' : 'Cost',
      costValue: formatTileCost(cost),
      footnote: isBn
        ? `সফল: ${winPct}% · ব্যর্থ হলে 75% মূলধন ফেরত (সর্বোচ্চ ক্ষতি ${formatCurrency(maxLoss)})`
        : `${winPct}% success · 75% refunded on miss (max loss ${formatCurrency(maxLoss)})`,
    };
  }

  if (evt.templateId === 'opp_board_game_publish' || evt.choices.some((ch) => ch.id === 'fund_venture')) {
    const c = evt.choices.find((ch) => ch.id === 'fund_venture');
    const cost = c?.amount ?? 1400;
    const term = c?.termMonths;
    const minRet = c?.minReturnPct ?? 28;
    const maxRet = c?.maxReturnPct ?? 72;
    const minPay = Math.round((cost * (1 + minRet / 100)) / 50) * 50;
    const maxPay = c?.secondaryAmount ?? Math.round((cost * (1 + maxRet / 100)) / 50) * 50;
    const winChance = c?.winChance ?? 0.82;
    const winPct = Math.round(winChance * 100);
    const riskPct = Math.round((1 - winChance) * 100);
    return {
      payoutLabel: isBn ? 'আয়' : 'Payout',
      payoutValue: formatRangeCompact(minPay, maxPay),
      ...classifyRisk(
        riskPct,
        isBn,
        term
          ? isBn
            ? `লাভ না হওয়ার ঝুঁকি ${riskPct}% — মেয়াদ শেষে মূলধন নিরাপদ`
            : `${riskPct}% chance of no extra profit — principal safe at maturity`
          : undefined
      ),
      costLabel: isBn ? 'খরচ' : 'Cost',
      costValue: formatTileCost(cost),
      footnote: term
        ? isBn
          ? `মেয়াদ: ${term} মাস · লাভের সম্ভাবনা ${winPct}% · মূলধন নিরাপদ`
          : `${term} mo term · ${winPct}% profit chance · Principal safe`
        : isBn
          ? `সফল: ${winPct}% · ব্যর্থ হলে সম্পূর্ণ বিনিয়োগ ক্ষতি (${formatCurrency(cost)})`
          : `${winPct}% success · Full stake lost on miss (${formatCurrency(cost)})`,
    };
  }

  if (evt.templateId === 'opp_royalty_license' || evt.choices.some((ch) => ch.id === 'fund_license')) {
    const c = evt.choices.find((ch) => ch.id === 'fund_license');
    const cost = c?.amount ?? 0;
    const gain = c?.secondaryAmount ?? 0;
    return {
      payoutLabel: isBn ? 'মাসিক আয়' : 'Monthly',
      payoutValue: `+${formatCurrency(gain)}`,
      ...classifyRisk(0, isBn),
      costLabel: isBn ? 'খরচ' : 'Cost',
      costValue: formatTileCost(cost),
      footnote: isBn
        ? 'প্রতি মাসে স্থায়ী প্যাসিভ আয় · মূলধন ঝুঁকি নেই'
        : 'Permanent monthly passive income · Guaranteed',
    };
  }

  if (evt.templateId === 'opp_side_consulting' || evt.choices.some((ch) => ch.id === 'accept_gig')) {
    const c = evt.choices.find((ch) => ch.id === 'accept_gig');
    const isNew = c?.effectType === 'side_hustle_opportunity' && c?.secondaryAmount !== undefined;
    const rawAmt = c?.amount ?? 0;
    const expenseCost = isNew ? rawAmt : Math.max(100, Math.round((rawAmt * 0.16) / 10) * 10);
    const payout = isNew ? (c?.secondaryAmount ?? rawAmt) : Math.max(expenseCost + 200, rawAmt);
    return {
      payoutLabel: isBn ? 'আয়' : 'Payout',
      payoutValue: `+${formatCurrency(payout)}`,
      ...classifyRisk(0, isBn),
      costLabel: isBn ? 'খরচ' : 'Cost',
      costValue: formatTileCost(expenseCost),
      footnote: isBn ? 'নিশ্চিত আয় · কোনো ঝুঁকি নেই' : 'Guaranteed payout · No risk',
    };
  }

  if (evt.templateId === 'opp_medical_conference' || evt.choices.some((ch) => ch.id === 'accept_conference')) {
    const c = evt.choices.find((ch) => ch.id === 'accept_conference');
    const travel = c?.amount ?? 1200;
    const fee = c?.secondaryAmount ?? 2600;
    return {
      payoutLabel: isBn ? 'আয়' : 'Fee',
      payoutValue: `+${formatCurrency(fee)}`,
      ...classifyRisk(0, isBn),
      costLabel: isBn ? 'খরচ' : 'Cost',
      costValue: formatTileCost(travel),
      footnote: isBn ? 'নিশ্চিত পারিশ্রমিক · কোনো ঝুঁকি নেই' : 'Guaranteed speaker fee · No risk',
    };
  }

  if (evt.templateId === 'opp_stock_nvda_block' || evt.templateId === 'opp_stock_vltg_block') {
    const buyChoice = evt.choices.find((c) => c.id === 'buy_block');
    if (buyChoice) {
      const shares = buyChoice.shares ?? 25;
      const offerPrice = buyChoice.amount ?? 0;
      const totalCost = Math.round(offerPrice * shares);
      const disc = buyChoice.secondaryAmount ?? 15;
      return {
        payoutLabel: isBn ? 'ছাড়' : 'Discount',
        payoutValue: `-${disc}%`,
        ...classifyRisk(
          25,
          isBn,
          isBn ? 'শেয়ার বাজারের ওঠানামার ওপর নির্ভরশীল' : 'Subject to stock market swings'
        ),
        costLabel: isBn ? 'খরচ' : 'Cost',
        costValue: formatTileCost(totalCost),
        footnote: isBn
          ? `${shares} ${buyChoice.symbol ?? ''} শেয়ার · বাজারদরের ওপর নির্ভরশীল`
          : `${shares} ${buyChoice.symbol ?? ''} shares · Market-linked price`,
      };
    }
  }

  if (
    evt.templateId === 'opp_property_distressed_duplex' ||
    evt.templateId === 'opp_property_starter_condo'
  ) {
    const pt = evt.choices.find((c) => c.id === 'buy_financed')?.propertyTemplate;
    if (pt) {
      return {
        payoutLabel: isBn ? 'ভাড়া/মাস' : 'Rent/mo',
        payoutValue: `+${formatCurrency(pt.monthlyRentalIncome)}`,
        ...classifyRisk(
          10,
          isBn,
          isBn ? 'কম ঝুঁকি — প্রপার্টির বাজারদর সামান্য ওঠানামা করে' : 'Low risk — modest property value shifts'
        ),
        costLabel: isBn ? 'ডাউন পে' : 'Down',
        costValue: formatCompactMoney(pt.downPayment),
        footnote: isBn
          ? `মোট মূল্য ${formatCompactMoney(pt.purchasePrice)} · রক্ষণাবেক্ষণ ${formatCurrency(pt.maintenanceExpense)}/মাস`
          : `Price ${formatCompactMoney(pt.purchasePrice)} · Maint ${formatCurrency(pt.maintenanceExpense)}/mo`,
      };
    }
  }

  if (evt.templateId === 'opp_business_kiosk_partner') {
    const bt = evt.choices.find((c) => c.id === 'buy_biz')?.businessTemplate;
    if (bt) {
      const net = bt.monthlyRevenue - bt.monthlyOperatingExpenses;
      return {
        payoutLabel: isBn ? 'নিট/মাস' : 'Net/mo',
        payoutValue: `+${formatCurrency(net)}`,
        ...classifyRisk(
          15,
          isBn,
          isBn ? 'কম ঝুঁকি — মাসিক পরিচালন আয়' : 'Low risk — recurring business cashflow'
        ),
        costLabel: isBn ? 'খরচ' : 'Cost',
        costValue: formatCompactMoney(bt.purchasePrice),
        footnote: isBn
          ? `মাসিক আয় ${formatCurrency(bt.monthlyRevenue)} · পরিচালনা ব্যয় ${formatCurrency(bt.monthlyOperatingExpenses)}/মাস`
          : `Revenue ${formatCurrency(bt.monthlyRevenue)}/mo · Expenses ${formatCurrency(bt.monthlyOperatingExpenses)}/mo`,
      };
    }
  }

  return null;
}

function getCardDisplayDescription(
  evt: GameEventCard,
  hasTiles: boolean,
  lang: LanguageCode,
  professionId: string
): string {
  if (!hasTiles) return evt.description;
  if (evt.isCharacterSignature || evt.templateId.startsWith('char_opp_')) {
    const sigCfg = getCharacterSignatureConfig(professionId);
    return lang === 'bn' ? sigCfg.descBn : sigCfg.descEn;
  }
  // Remove trailing inline cost/return parenthetical already displayed inside the 3-tile strip
  return evt.description
    .replace(/\s*\((?:Invest|Cost|বিনিয়োগ|বিনিয়োগ)[^)]*\)\s*[।.]?\s*$/u, (match) =>
      match.includes('।') ? '।' : '.'
    )
    .trim();
}

function getChoiceCashCost(
  choice: EventChoice,
  evt: GameEventCard,
  game: GameState
): { requiredCash: number; isInsured: boolean } {
  const insuredMedical = evt.templateId === 'exp_medical' && Boolean(game.healthInsured);
  const ownedPersonalAssets = game.personalAssets ?? [];
  const insuredAsset =
    (evt.templateId === 'exp_car_repair' &&
      (Boolean(game.propertyInsured) ||
        ownedPersonalAssets.some((a) => a.id === 'car' && a.insured))) ||
    (evt.templateId === 'exp_home_repair' &&
      (Boolean(game.propertyInsured) ||
        ownedPersonalAssets.some((a) => (a.id === 'house' || a.id === 'villa') && a.insured)));

  const isInsured = insuredMedical || insuredAsset;

  if (choice.effectType === 'stock_opportunity') {
    return {
      requiredCash: Math.round((choice.amount ?? 0) * (choice.shares ?? 1) * 100) / 100,
      isInsured: false,
    };
  }
  if (choice.effectType === 'cash_delta' && (choice.amount ?? 0) < 0 && isInsured) {
    return {
      requiredCash: Math.round(Math.abs(choice.amount ?? 0) * 0.15 * 100) / 100,
      isInsured: true,
    };
  }
  if (choice.effectType === 'cash_delta' && choice.id === 'accept_gig' && (choice.amount ?? 0) > 0) {
    return {
      requiredCash: Math.max(100, Math.round(((choice.amount ?? 0) * 0.16) / 10) * 10),
      isInsured: false,
    };
  }
  return {
    requiredCash: choice.amount !== undefined ? Math.abs(choice.amount) : 0,
    isInsured: false,
  };
}

function buildEventMetricRows(
  evt: GameEventCard,
  lang: LanguageCode,
  game: GameState
): EventMetricRow[] {
  const isBn = lang === 'bn';
  const perMo = isBn ? '/মাস' : '/mo';

  if (evt.templateId === 'opp_stock_nvda_block' || evt.templateId === 'opp_stock_vltg_block') {
    const buyChoice = evt.choices.find((c) => c.id === 'buy_block');
    if (buyChoice) {
      const shares = buyChoice.shares ?? 25;
      const offerPrice = buyChoice.amount ?? 0;
      const totalCost = Math.round(offerPrice * shares);
      const disc = buyChoice.secondaryAmount ?? 15;
      return [
        {
          label: isBn ? 'শেয়ার সংখ্যা' : 'Shares',
          value: `${shares} ${buyChoice.symbol ?? ''} (${disc}% ${isBn ? 'ছাড়' : 'off'})`,
        },
        {
          label: isBn ? 'বিনিয়োগ' : 'Cost',
          value: formatCurrency(totalCost),
        },
      ];
    }
  }

  if (
    evt.templateId === 'opp_property_distressed_duplex' ||
    evt.templateId === 'opp_property_starter_condo'
  ) {
    const pt = evt.choices.find((c) => c.id === 'buy_financed')?.propertyTemplate;
    if (pt) {
      return [
        {
          label: isBn ? 'মাসিক ভাড়া আয়' : 'Monthly Rent',
          value: `+${formatCurrency(pt.monthlyRentalIncome)}${perMo}`,
        },
        {
          label: isBn ? 'ডাউন পেমেন্ট' : 'Down Payment',
          value: `${formatCurrency(pt.downPayment)} (${isBn ? 'মূল্য' : 'Price'} ${formatCurrency(pt.purchasePrice)})`,
        },
        {
          label: isBn ? 'রক্ষণাবেক্ষণ খরচ' : 'Maintenance',
          value: `${formatCurrency(pt.maintenanceExpense)}${perMo}`,
        },
      ];
    }
  }

  if (evt.templateId === 'opp_business_kiosk_partner') {
    const bt = evt.choices.find((c) => c.id === 'buy_biz')?.businessTemplate;
    if (bt) {
      return [
        {
          label: isBn ? 'মাসিক আয়' : 'Monthly Income',
          value: `+${formatCurrency(bt.monthlyRevenue)}${perMo}`,
        },
        {
          label: isBn ? 'বিনিয়োগ' : 'Investment',
          value: formatCurrency(bt.purchasePrice),
        },
        {
          label: isBn ? 'পরিচালনা ব্যয়' : 'Operating Exp',
          value: `${formatCurrency(bt.monthlyOperatingExpenses)}${perMo}`,
        },
      ];
    }
  }

  if (evt.templateId === 'opp_side_consulting' || evt.choices.some((ch) => ch.id === 'accept_gig')) {
    const c = evt.choices.find((ch) => ch.id === 'accept_gig');
    const isNew = c?.effectType === 'side_hustle_opportunity' && c?.secondaryAmount !== undefined;
    const rawAmt = c?.amount ?? 0;
    const expenseCost = isNew ? rawAmt : Math.max(100, Math.round((rawAmt * 0.16) / 10) * 10);
    const payout = isNew ? (c?.secondaryAmount ?? rawAmt) : Math.max(expenseCost + 200, rawAmt);
    return [
      {
        label: isBn ? 'সম্ভাব্য আয়' : 'Potential Income',
        value: `+${formatCurrency(payout)}`,
      },
      {
        label: isBn ? 'খরচ / যাতায়াত' : 'Travel & Prep Cost',
        value: formatCurrency(expenseCost),
      },
    ];
  }

  if (evt.templateId === 'opp_royalty_license' || evt.choices.some((ch) => ch.id === 'fund_license')) {
    const c = evt.choices.find((ch) => ch.id === 'fund_license');
    const cost = c?.amount ?? 0;
    const gain = c?.secondaryAmount ?? 0;
    return [
      {
        label: isBn ? 'মাসিক আয়' : 'Monthly Income',
        value: `+${formatCurrency(gain)}${perMo}`,
      },
      {
        label: isBn ? 'বিনিয়োগ' : 'Investment',
        value: formatCurrency(cost),
      },
    ];
  }

  if (evt.templateId === 'opp_act_indie_film') {
    return [];
  }

  if (evt.templateId === 'opp_board_game_publish' || evt.choices.some((ch) => ch.id === 'fund_venture')) {
    const c = evt.choices.find((ch) => ch.id === 'fund_venture');
    const cost = c?.amount ?? 1400;
    const term = c?.termMonths;
    const minRet = c?.minReturnPct ?? 28;
    const maxRet = c?.maxReturnPct ?? 72;
    const minPay = Math.round((cost * (1 + minRet / 100)) / 50) * 50;
    const maxPay = c?.secondaryAmount ?? Math.round((cost * (1 + maxRet / 100)) / 50) * 50;
    const rows: EventMetricRow[] = [
      {
        label: isBn ? 'বিনিয়োগ' : 'Investment',
        value: formatCurrency(cost),
      },
      {
        label: term
          ? isBn ? 'সম্ভাব্য বিক্রয়মূল্য' : 'Est. Resale Value'
          : isBn ? 'সম্ভাব্য আয়' : 'Potential Payout',
        value: term ? `${formatCurrency(minPay)} – ${formatCurrency(maxPay)}` : formatCurrency(maxPay),
      },
    ];
    if (term) {
      rows.push({
        label: isBn ? 'মেয়াদ' : 'Hold Term',
        value: isBn ? `${term} মাস পর বিক্রি` : `Sells after ${term} mo`,
      });
    }
    return rows;
  }

  if (evt.templateId === 'opp_medical_conference' || evt.choices.some((ch) => ch.id === 'accept_conference')) {
    const c = evt.choices.find((ch) => ch.id === 'accept_conference');
    const travel = c?.amount ?? 1200;
    const fee = c?.secondaryAmount ?? 2600;
    return [
      {
        label: isBn ? 'বক্তার পারিশ্রমিক' : 'Speaker Fee',
        value: formatCurrency(fee),
      },
      {
        label: isBn ? 'ভ্রমণ খরচ' : 'Travel Expense',
        value: formatCurrency(travel),
      },
    ];
  }

  if (evt.isCharacterSignature || evt.templateId.startsWith('char_opp_')) {
    const c = evt.choices.find((ch) => ch.id === 'fund_signature');
    const sigCfg = getCharacterSignatureConfig(game.professionId);
    const cost = c?.amount ?? sigCfg.baseCost;
    const minPayout = Math.round((cost * (1 + sigCfg.minReturnPct / 100)) / 10) * 10;
    const maxPayout =
      c?.secondaryAmount ?? Math.round((cost * (1 + sigCfg.maxReturnPct / 100)) / 10) * 10;
    return [
      {
        label: isBn ? 'বিনিয়োগ' : 'Investment',
        value: formatCurrency(cost),
      },
      {
        label: isBn ? 'সম্ভাব্য মোট আয়' : 'Expected Return',
        value: `${formatCurrency(minPayout)} – ${formatCurrency(maxPayout)}`,
      },
    ];
  }

  if (evt.category === 'expense_emergency') {
    const payChoice = evt.choices.find((c) => c.id === 'pay_cash');
    const loanChoice = evt.choices.find((c) => c.id === 'finance_emergency');
    const rawCost = Math.abs(payChoice?.amount ?? loanChoice?.amount ?? 0);
    const { requiredCash, isInsured } = payChoice
      ? getChoiceCashCost(payChoice, evt, game)
      : { requiredCash: rawCost, isInsured: false };

    const rows: EventMetricRow[] = [
      {
        label: isBn ? 'খরচ' : 'Expense',
        value: isInsured
          ? `${formatCurrency(requiredCash)} (${isBn ? 'বীমায় ৮৫% ছাড়' : '85% insured'})`
          : formatCurrency(requiredCash),
      },
    ];
    if (loanChoice) {
      rows.push({
        label: isBn ? 'জরুরি ঋণ' : 'Emergency Loan',
        value: `${formatCurrency(rawCost)} (${isBn ? '১৬% সুদ · ২৪ মাস' : '16% APR · 24 mo'})`,
      });
    }
    return rows;
  }

  if (evt.templateId === 'life_salary_raise') {
    const pct = Math.round(((evt.choices[0]?.secondaryAmount ?? 1.08) - 1) * 100);
    return [
      {
        label: isBn ? 'মাসিক বেতন বৃদ্ধি' : 'Salary Increase',
        value: `+${pct}%`,
      },
    ];
  }

  if (evt.templateId === 'life_promotion') {
    const bonus = evt.choices[0]?.amount ?? 0;
    const raise = evt.choices[0]?.secondaryAmount ?? 0;
    return [
      {
        label: isBn ? 'বেতন বৃদ্ধি' : 'Salary Bump',
        value: `+${formatCurrency(raise)}${perMo}`,
      },
      {
        label: isBn ? 'নগদ বোনাস' : 'Signing Bonus',
        value: `+${formatCurrency(bonus)}`,
      },
    ];
  }

  if (evt.templateId === 'life_salary_cut') {
    const pct = Math.abs(Math.round(((evt.choices[0]?.secondaryAmount ?? 0.93) - 1) * 100));
    return [
      {
        label: isBn ? 'বেতন সমন্বয়' : 'Salary Adjustment',
        value: `-${pct}%`,
      },
    ];
  }

  if (evt.templateId === 'life_property_boom') {
    const boomPct = Math.round(((evt.choices[0]?.secondaryAmount ?? 1.12) - 1) * 100);
    return [
      {
        label: isBn ? 'প্রপার্টি মূল্য বৃদ্ধি' : 'Property Valuation',
        value: `+${boomPct}%`,
      },
    ];
  }

  if (evt.templateId === 'life_new_baby') {
    const birthCost = evt.choices[0]?.amount ?? 700;
    const care = evt.choices[0]?.secondaryAmount ?? 220;
    return [
      {
        label: isBn ? 'প্রাথমিক খরচ' : 'Initial Expense',
        value: formatCurrency(birthCost),
      },
      {
        label: isBn ? 'মাসিক খরচ বৃদ্ধি' : 'Monthly Care Cost',
        value: `+${formatCurrency(care)}${perMo}`,
      },
      {
        label: isBn ? 'সুখ' : 'Happiness',
        value: '+14',
      },
    ];
  }

  if (evt.templateId === 'life_divorce') {
    const fee = evt.choices[0]?.amount ?? 1500;
    return [
      {
        label: isBn ? 'মীমাংসা খরচ' : 'Settlement Cost',
        value: formatCurrency(fee),
      },
      {
        label: isBn ? 'সুখ' : 'Happiness',
        value: '-15',
      },
    ];
  }

  return [
    {
      label: isBn ? 'প্রভাব' : 'Impact',
      value: evt.financialImpactSummary,
    },
  ];
}

export const EventsView: React.FC<EventsViewProps> = ({
  game,
  summary,
  language,
  ignoreEvents,
  onResolveEvent,
  onDismissEvent,
  onToggleIgnoreEvents,
}) => {
  const t = getT(language);
  const pending = game.pendingEvents
    .filter((e) => !e.resolved)
    .map((e) => localizeEventCard(e, language));

  return (
    <div className="space-y-5">
      {/* Header Row: Left-aligned 'সুযোগ' title */}
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
        {t.events.title}
      </h2>

      {ignoreEvents ? (
        <section className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_12px_28px_rgba(18,28,26,0.26)] p-7 text-center text-[#1F2A28] shadow-[0_10px_24px_rgba(18,28,26,0.24)] space-y-3">
          <EyeOff className="h-9 w-9 text-[#686CA8] mx-auto" />
          <div className="text-base font-bold">{t.events.ignoreModeTitle}</div>
          <p className="text-xs sm:text-sm text-[#535F5B] max-w-md mx-auto">
            {t.events.ignoreModeDesc}
          </p>
          <button
            type="button"
            onClick={() => onToggleIgnoreEvents(false)}
            className="min-h-[44px] rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] px-5 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm transition-colors"
          >
            {t.events.enableEventsBtn}
          </button>
        </section>
      ) : (
        <section className="space-y-4">
          {pending.length === 0 ? (
            <div className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_12px_28px_rgba(18,28,26,0.26)] p-8 text-center text-[#1F2A28] shadow-[0_10px_24px_rgba(18,28,26,0.24)]">
              <CheckCircle2 className="h-9 w-9 text-[#16A34A] mx-auto" />
              <div className="mt-2 text-base font-bold">{t.events.allResolvedTitle}</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pending.map((evt) => {
                const categoryLabel = t.events.categories[evt.category];
                const tiles = buildEventCardTiles(evt, language, game);
                const metricRows = tiles ? [] : buildEventMetricRows(evt, language, game);

                // Separate primary action (+), decline action (X), and optional emergency loan
                const declineChoice = evt.choices.find((c) => c.effectType === 'dismiss');
                const emergencyLoanChoice = evt.choices.find(
                  (c) => c.effectType === 'take_emergency_loan'
                );
                const primaryChoice =
                  evt.choices.find(
                    (c) =>
                      c.effectType !== 'dismiss' &&
                      c.effectType !== 'take_emergency_loan'
                  ) ?? evt.choices[0];

                let needsCash = false;
                if (primaryChoice) {
                  const { requiredCash } = getChoiceCashCost(primaryChoice, evt, game);
                  const exceedsBorrowing =
                    primaryChoice.effectType === 'property_opportunity' &&
                    Boolean(primaryChoice.propertyTemplate) &&
                    (primaryChoice.propertyTemplate?.loanAmount ?? 0) >
                      summary.remainingBorrowingCapacity;
                  needsCash =
                    ((Boolean(primaryChoice.requiresCashCheck) ||
                      (primaryChoice.id === 'accept_gig' &&
                        primaryChoice.effectType === 'cash_delta' &&
                        (primaryChoice.amount ?? 0) > 0)) &&
                      summary.cashAsset < requiredCash) ||
                    exceedsBorrowing;
                }

                const isBn = language === 'bn';
                const isSignature =
                  Boolean(evt.isCharacterSignature) || evt.templateId.startsWith('char_opp_');
                const isAnnual = evt.durationType === 'annual';
                const isPersistent = evt.durationType === 'persistent';
                const monthsLeft = Math.max(1, evt.remainingMonths ?? (isAnnual ? 12 : 1));
                const durationLabel = isSignature
                  ? isBn
                    ? 'মাসিক নিজস্ব সুযোগ · এই মাসেই শেষ'
                    : 'Monthly Signature · Ends this month'
                  : evt.category === 'opportunity'
                    ? isPersistent
                      ? isBn
                        ? 'স্থায়ী সুযোগ · না কেনা পর্যন্ত থাকবে'
                        : 'Persistent · Stays until bought'
                      : isAnnual
                        ? isBn
                          ? `বার্ষিক সুযোগ · ${monthsLeft} মাস বাকি`
                          : `Annual Opportunity · ${monthsLeft} mo left`
                        : isBn
                          ? 'মাসিক সুযোগ · এই মাসেই শেষ'
                          : 'Monthly · Ends this month'
                    : categoryLabel;

                return (
                  <article
                    key={evt.id}
                    className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] shadow-[0_12px_28px_rgba(18,28,26,0.26)] p-5 sm:p-6 text-[#1F2A28] flex flex-col justify-between gap-4 shadow-[0_10px_24px_rgba(18,28,26,0.24)]"
                  >
                    <div className="space-y-3.5">
                      {/* Top Header: Kicker + Title on Left, Isometric Illustration on Right */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 pt-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#7A6E65]">
                            <span>{durationLabel}</span>
                          </div>
                          <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#1F2A28] leading-snug text-balance">
                            {evt.title}
                          </h3>
                        </div>

                        <EventCardIllustration
                          templateId={evt.templateId}
                          category={evt.category}
                          className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 -mt-1 -mr-1"
                        />
                      </div>

                      {/* Description */}
                      <p className="text-sm sm:text-base text-[#4A5653] leading-relaxed">
                        {getCardDisplayDescription(
                          evt,
                          tiles !== null,
                          language,
                          game.professionId
                        )}
                      </p>

                      {/* Hairline Divider */}
                      <div className="border-t border-[#C9C1B2]" />

                      {/* Clean Key-Value Financial Rows / Unified Indie-Film-Style 3-Tile Strip */}
                      {(() => {
                        if (!tiles) {
                          return (
                            <div className="space-y-1.5 text-sm sm:text-base text-[#3B332E] tabular-nums">
                              {metricRows.map((row, idx) => (
                                <div key={idx} className="flex flex-wrap items-baseline gap-1.5">
                                  <span className="text-[#535F5B]">{row.label}:</span>
                                  <span className="font-bold text-[#1F2A28]">{row.value}</span>
                                </div>
                              ))}
                            </div>
                          );
                        }

                        const filledBars =
                          tiles.riskTier === 'none'
                            ? 0
                            : tiles.riskTier === 'low'
                              ? 1
                              : tiles.riskTier === 'medium'
                                ? 2
                                : 3;
                        const activeBarColor =
                          tiles.riskTier === 'low'
                            ? 'bg-[#16A34A]'
                            : tiles.riskTier === 'medium'
                              ? 'bg-[#D97706]'
                              : 'bg-[#DC2626]';
                        const riskTextColor =
                          tiles.riskTier === 'none' || tiles.riskTier === 'low'
                            ? 'text-[#15803D]'
                            : tiles.riskTier === 'medium'
                              ? 'text-[#B45309]'
                              : 'text-[#B91C1C]';

                        return (
                          <div className="space-y-2">
                            <div className="grid grid-cols-[1fr_1.06fr_1fr] gap-2 pt-0.5">
                              <div className="rounded-xl bg-[#E3DBD0] px-2.5 sm:px-3 py-2.5 min-w-0">
                                <div className="text-[11px] sm:text-xs font-medium text-[#535F5B] truncate">
                                  {tiles.payoutLabel}
                                </div>
                                <div className="mt-1 font-mono text-xs sm:text-base font-extrabold text-[#2F6F5E] tabular-nums whitespace-nowrap">
                                  {tiles.payoutValue}
                                </div>
                              </div>

                              <div
                                className="rounded-xl bg-[#E3DBD0] px-2.5 sm:px-3 py-2.5 min-w-0"
                                title={tiles.riskAriaLabel}
                                aria-label={tiles.riskAriaLabel}
                              >
                                <div className="text-[11px] sm:text-xs font-medium text-[#535F5B] truncate">
                                  {tiles.riskLabel}
                                </div>
                                <div className="mt-1.5 flex items-center gap-1">
                                  {[0, 1, 2].map((barIdx) => (
                                    <span
                                      key={barIdx}
                                      className={`h-1.5 sm:h-2 flex-1 rounded-full ${
                                        barIdx < filledBars ? activeBarColor : 'bg-[#CFC7B8]'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <div
                                  className={`mt-1 text-[10.5px] sm:text-xs font-bold leading-tight whitespace-nowrap tabular-nums ${riskTextColor}`}
                                >
                                  {tiles.riskText}
                                </div>
                              </div>

                              <div className="rounded-xl bg-[#E3DBD0] px-2.5 sm:px-3 py-2.5 min-w-0">
                                <div className="text-[11px] sm:text-xs font-medium text-[#535F5B] truncate">
                                  {tiles.costLabel}
                                </div>
                                <div className="mt-1 font-mono text-xs sm:text-base font-extrabold text-[#1F2A28] tabular-nums whitespace-nowrap">
                                  {tiles.costValue}
                                </div>
                              </div>
                            </div>

                            {tiles.footnote && (
                              <div className="text-[11.5px] sm:text-xs font-medium text-[#535F5B] leading-snug tabular-nums">
                                {tiles.footnote}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Action Footer: Coral X & Gold + Squircle Buttons */}
                    <div className="pt-1 space-y-2.5">
                      <div className="flex items-center justify-center gap-12">
                        <button
                          type="button"
                          onClick={() =>
                            declineChoice
                              ? onResolveEvent(evt.id, declineChoice.id)
                              : onDismissEvent(evt.id)
                          }
                          aria-label={declineChoice?.label ?? t.events.ignoreSingleBtn}
                          title={declineChoice?.label ?? t.events.ignoreSingleBtn}
                          className="w-14 h-12 min-h-[48px] inline-flex items-center justify-center rounded-xl border border-[#DBB8B2] bg-[#F3E2DF] hover:bg-[#EED6D2] active:scale-[0.97] text-[#DC2626] shadow-sm transition-all"
                        >
                          <X className="h-6 w-6 stroke-[2.5]" />
                        </button>

                        {primaryChoice && (
                          <button
                            type="button"
                            disabled={needsCash}
                            onClick={() => onResolveEvent(evt.id, primaryChoice.id)}
                            aria-label={primaryChoice.label}
                            title={primaryChoice.label}
                            className="w-14 h-12 min-h-[48px] inline-flex items-center justify-center rounded-xl bg-[#2F6F5E] hover:bg-[#255B4D] active:scale-[0.97] text-white shadow-[0_6px_16px_rgba(47,111,94,0.38)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus className="h-7 w-7 stroke-[2.5]" />
                          </button>
                        )}
                      </div>

                      {emergencyLoanChoice && (
                        <button
                          type="button"
                          onClick={() => onResolveEvent(evt.id, emergencyLoanChoice.id)}
                          className="w-full min-h-[44px] rounded-xl border border-[#C9C1B2] bg-[#E3DBD0] hover:bg-[#E1D9CC] px-4 py-2 text-xs sm:text-sm font-bold text-[#1F2A28] transition-colors"
                        >
                          {emergencyLoanChoice.label}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {((game.pendingOpportunityDeals ?? []).length > 0 ||
        (game.pendingVentureDeals ?? []).length > 0) && (
        <section className="space-y-3 pt-1">
          <div className="text-xs sm:text-sm font-semibold text-[#D4DFDA]">
            {language === 'bn'
              ? 'সক্রিয় মেয়াদি বিনিয়োগ (মেয়াদ শেষে বিক্রি ও লাভ জমা হবে)'
              : 'Active Timed Investments (Sells automatically at maturity)'}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {(game.pendingVentureDeals ?? []).map((deal) => {
              const monthsRemaining =
                deal.settlesAtTurn !== undefined
                  ? Math.max(1, deal.settlesAtTurn - game.currentTurn)
                  : 1;
              return (
                <div
                  key={deal.id}
                  className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] p-4 sm:p-5 text-[#1F2A28] shadow-[0_10px_24px_rgba(18,28,26,0.24)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-display text-base sm:text-lg font-bold text-[#1F2A28] leading-snug">
                      {language === 'bn' ? deal.titleBn : deal.titleEn}
                    </div>
                    <div className="mt-1 text-xs sm:text-sm text-[#535F5B] tabular-nums">
                      {language === 'bn'
                        ? `বিনিয়োগ: ${formatCurrency(deal.cost)} · সম্ভাব্য বিক্রয়: ${formatCurrency(deal.payoutMin)}–${formatCurrency(deal.payoutMax)}`
                        : `Invested: ${formatCurrency(deal.cost)} · Est. sale: ${formatCurrency(deal.payoutMin)}–${formatCurrency(deal.payoutMax)}`}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-[#2F6F5E] px-3 py-1.5 text-xs font-bold text-[#F5F1E8] tabular-nums">
                    {language === 'bn' ? `${monthsRemaining} মাস বাকি` : `${monthsRemaining} mo left`}
                  </span>
                </div>
              );
            })}
            {(game.pendingOpportunityDeals ?? []).map((deal) => (
              <div
                key={deal.id}
                className="rounded-2xl border border-[#C9C1B2] bg-[#EDE7DC] p-4 sm:p-5 text-[#1F2A28] shadow-[0_10px_24px_rgba(18,28,26,0.24)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-display text-base sm:text-lg font-bold text-[#1F2A28] leading-snug">
                    {language === 'bn' ? deal.titleBn : deal.titleEn}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-[#535F5B] tabular-nums">
                    {language === 'bn'
                      ? `বিনিয়োগ করা হয়েছে: ${formatCurrency(deal.cost)}`
                      : `Invested: ${formatCurrency(deal.cost)}`}
                  </div>
                </div>
                <span className="shrink-0 rounded-xl border border-[#BDB3A1] bg-[#E3DBD0] px-3 py-1.5 text-xs font-bold text-[#3C4845]">
                  {language === 'bn' ? 'মাস শেষে ফলাফল' : 'Month Close'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
