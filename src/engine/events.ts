import { EVENT_POOL, EventTemplate, getCharacterSignatureConfig } from '../data/events';
import { STOCK_CATALOG } from '../data/markets';
import { getProfessionById } from '../data/professions';
import { EventChoice, GameEventCard, MaritalStatus, MarketState } from '../types/game';
import {
  formatCurrency,
  randomFloat,
  randomInt,
  randomPick,
  randomRange,
  roundMoney,
  uid,
} from './prng';

export interface TurnEventContext {
  professionId?: string;
  cash: number;
  passiveIncome: number;
  totalExpenses: number;
  netWorth: number;
  assetsCount: number;
  propertiesCount: number;
  activeAnnualTemplateIds?: string[];
  childrenCount?: number;
  divorceCount?: number;
}

/**
 * Computes time- and inflation-scaled terms for the Actress's persistent
 * Indie Film Production opportunity (starts at $1,000 cost, $10k–$50k payout,
 * growing ~12.7%/yr compounded with inflation while keeping the 10x–50x ratio).
 */
export function computeIndieFilmTerms(turn: number, inflationMultiplier = 1) {
  const timeFactor = Math.pow(1.01, Math.max(0, turn - 1));
  const scale = Math.max(1, timeFactor * inflationMultiplier);
  const cost = Math.max(1000, Math.round((1000 * scale) / 50) * 50);
  const minPayout = cost * 10;
  const maxPayout = cost * 50;
  const shortK = (val: number) =>
    val % 1000 === 0 ? `$${val / 1000}k` : `$${(val / 1000).toFixed(1)}k`;
  return {
    cost,
    minPayout,
    maxPayout,
    payoutLabel: `${shortK(minPayout)}–${shortK(maxPayout)}`,
    winChance: 0.22,
  };
}

/**
 * Computes time- and inflation-scaled terms for the Actress's persistent
 * Indie Film Production opportunity (starts at $1,000 cost, $10k–$50k payout,
 * growing ~12.7%/yr compounded with inflation while keeping the 10x–50x ratio).
 */
export function computeIndieFilmTerms(turn: number, inflationMultiplier = 1) {
  const timeFactor = Math.pow(1.01, Math.max(0, turn - 1));
  const scale = Math.max(1, timeFactor * inflationMultiplier);
  const cost = Math.max(1000, Math.round((1000 * scale) / 50) * 50);
  const minPayout = cost * 10;
  const maxPayout = cost * 50;
  const shortK = (val: number) =>
    val % 1000 === 0 ? `$${val / 1000}k` : `$${(val / 1000).toFixed(1)}k`;
  return {
    cost,
    minPayout,
    maxPayout,
    payoutLabel: `${shortK(minPayout)}–${shortK(maxPayout)}`,
    winChance: 0.22,
  };
}

function isTemplateEligible(
  t: EventTemplate,
  turn: number,
  maritalStatus: MaritalStatus,
  ctx?: TurnEventContext
): boolean {
  if (t.professionIds && t.professionIds.length > 0) {
    if (!ctx?.professionId || !t.professionIds.includes(ctx.professionId)) {
      return false;
    }
  }

  if (turn <= 1) {
    return t.category === 'opportunity';
  }

  const hasSolvency = ctx
    ? (ctx.cash >= 4000 &&
        (ctx.passiveIncome >= 150 || ctx.assetsCount >= 2 || ctx.netWorth >= 12000)) ||
      turn >= 8
    : turn >= 6;

  if (t.kind === 'new_baby') {
    return (
      maritalStatus === 'married' &&
      (ctx?.childrenCount ?? 0) === 0 &&
      turn >= 5 &&
      hasSolvency
    );
  }
  if (t.kind === 'divorce') {
    return (
      maritalStatus === 'married' &&
      (ctx?.divorceCount ?? 0) === 0 &&
      turn >= 6 &&
      (hasSolvency || turn >= 9)
    );
  }
  if (t.kind === 'market_crash') {
    return false;
  }
  if (t.kind === 'property_boom') {
    return (ctx?.propertiesCount ?? 0) > 0 || turn >= 5;
  }
  if (t.kind === 'home_repair') {
    return (ctx?.propertiesCount ?? 0) > 0 || turn >= 4;
  }
  if (t.kind === 'salary_raise' || t.kind === 'promotion' || t.kind === 'salary_cut') {
    return turn >= 4;
  }
  if (t.kind === 'property_deal' || t.kind === 'business_deal') {
    return turn >= 3 || (ctx ? ctx.cash >= 6000 : false);
  }
  if (t.category === 'expense_emergency') {
    return turn >= 3;
  }
  return true;
}

function pickWeightedFromPool(pool: EventTemplate[]): EventTemplate {
  const totalWeight = pool.reduce((sum, t) => sum + t.weight, 0);
  let roll = randomFloat() * totalWeight;
  for (const item of pool) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return pool[0];
}

function pickWeightedTemplate(
  excludeIds: Set<string>,
  turn: number,
  maritalStatus: MaritalStatus = 'single',
  ctx?: TurnEventContext,
  durationFilter?: 'monthly' | 'annual' | 'persistent'
): EventTemplate | null {
  const baseEligible = EVENT_POOL.filter((t) => {
    if (!isTemplateEligible(t, turn, maritalStatus, ctx)) return false;
    if (!durationFilter) return true;
    const tplDuration = t.durationType ?? 'monthly';
    return tplDuration === durationFilter;
  });
  const candidates = baseEligible.filter((t) => !excludeIds.has(t.id));
  const pool = candidates.length > 0 ? candidates : baseEligible;
  if (pool.length === 0) return null;
  return pickWeightedFromPool(pool);
}

export function buildCharacterSignatureOpportunityCard(
  professionId: string,
  turn: number,
  cash: number,
  netWorth: number,
  inflationMultiplier = 1
): GameEventCard {
  const cfg = getCharacterSignatureConfig(professionId);
  const prof = getProfessionById(professionId);
  const startCash = Math.max(4000, prof.initialCash);
  const moneyReference = Math.max(
    startCash,
    cash,
    Math.round(cash * 0.72 + Math.max(0, netWorth) * 0.28)
  );
  const growthRatio = moneyReference / startCash;
  const scaledCost = Math.round((cfg.baseCost * Math.pow(growthRatio, 0.45) * inflationMultiplier) / 25) * 25;
  const investCost = Math.max(100, Math.min(1800, scaledCost));
  const minPayout = Math.round((investCost * (1 + cfg.minReturnPct / 100)) / 10) * 10;
  const maxPayout = Math.round((investCost * (1 + cfg.maxReturnPct / 100)) / 10) * 10;
  const minProfit = minPayout - investCost;
  const maxProfit = maxPayout - investCost;
  const riskPct = Math.round((1 - cfg.winChance) * 100);

  return {
    id: uid(`evt_t${turn}_${cfg.templateId}`),
    templateId: cfg.templateId,
    turnGenerated: turn,
    category: 'opportunity',
    durationType: 'monthly',
    remainingMonths: 1,
    expiresAtTurn: turn,
    isCharacterSignature: true,
    title: cfg.titleEn,
    description: `${cfg.descEn} (Invest ${formatCurrency(investCost)} · Expected +${formatCurrency(minProfit)} to +${formatCurrency(maxProfit)} · Slight risk ${riskPct}%).`,
    financialImpactSummary: `Invest ${formatCurrency(investCost)} · Return ${formatCurrency(minPayout)} - ${formatCurrency(maxPayout)} (${riskPct}% risk)`,
    choices: [
      {
        id: 'fund_signature',
        label: `Invest ${formatCurrency(investCost)}`,
        description: `Potential return ${formatCurrency(minPayout)}–${formatCurrency(maxPayout)} (${riskPct}% risk of minor loss).`,
        effectType: 'venture_opportunity',
        amount: investCost,
        secondaryAmount: maxPayout,
        requiresCashCheck: true,
        tone: 'positive',
      },
      {
        id: 'decline',
        label: 'Pass',
        description: 'Skip this month and check again next month.',
        effectType: 'dismiss',
        tone: 'neutral',
      },
    ],
    resolved: false,
  };
}

function buildEventCardFromTemplate(
  tpl: EventTemplate,
  turn: number,
  market: MarketState,
  inflationMultiplier = 1
): GameEventCard {
  const id = uid(`evt_t${turn}_${tpl.id}`);
  let title = tpl.title;
  let description = tpl.description;
  let impact = tpl.financialImpactSummary;
  const choices: EventChoice[] = [];

  switch (tpl.kind) {
    case 'stock_discount': {
      const stockDef = randomPick(STOCK_CATALOG);
      const symbol = stockDef.symbol;
      const marketPrice = market.stocks[symbol]?.currentPrice ?? stockDef.basePrice;
      const discountPct = randomInt(12, 28);
      const discountMult = Number((1 - discountPct / 100).toFixed(2));
      const targetSpend = randomRange(1500, 4400);
      const shares = Math.max(8, Math.min(80, Math.round(targetSpend / Math.max(10, marketPrice))));
      const offerPrice = roundMoney(marketPrice * discountMult);
      const totalCost = roundMoney(offerPrice * shares);
      title = `Private Placement: ${stockDef.name} (${symbol})`;
      description = `An off-market block of ${shares} shares of ${stockDef.name} (${symbol}) is available at ${discountPct}% below market price (${formatCurrency(marketPrice)}/sh → ${formatCurrency(offerPrice)}/sh).`;
      impact = `Buy ${shares} ${symbol} for ${formatCurrency(totalCost)} (Market value ${formatCurrency(marketPrice * shares)})`;
      choices.push({
        id: 'buy_block',
        label: `Buy ${shares} ${symbol} (${formatCurrency(totalCost)})`,
        description: 'Purchase discounted shares using Cash on Hand.',
        effectType: 'stock_opportunity',
        symbol,
        shares,
        amount: offerPrice,
        secondaryAmount: discountPct,
        requiresCashCheck: true,
        tone: 'positive',
      });
      choices.push({
        id: 'decline',
        label: 'Decline Offer',
        description: 'Keep your cash reserves and pass on this placement.',
        effectType: 'dismiss',
        tone: 'neutral',
      });
      break;
    }

    case 'property_deal': {
      const base = tpl.propertyDeal!;
      const priceScale = randomRange(0.76, 1.12);
      const purchasePrice = Math.max(24000, Math.round((base.purchasePrice * priceScale) / 500) * 500);
      const downPct = randomRange(0.15, 0.23);
      const downPayment = Math.round((purchasePrice * downPct) / 100) * 100;
      const loanAmount = Math.max(0, purchasePrice - downPayment);
      const loanAnnualRate = Number(randomRange(0.056, 0.078).toFixed(3));
      const loanTermMonths = randomPick([180, 240]);
      const monthlyRentalIncome = Math.max(
        400,
        Math.round((base.monthlyRentalIncome * priceScale * randomRange(0.92, 1.16)) / 10) * 10
      );
      const maintenanceExpense = Math.max(
        80,
        Math.round((base.maintenanceExpense * priceScale * randomRange(0.88, 1.14)) / 10) * 10
      );
      const listing = {
        ...base,
        id: uid(`evt_prop_${turn}`),
        purchasePrice,
        downPayment,
        loanAmount,
        loanAnnualRate,
        loanTermMonths,
        monthlyRentalIncome,
        maintenanceExpense,
      };
      description = `A motivated seller offers ${listing.name} below comps. Requires ${formatCurrency(downPayment)} down payment.`;
      impact = `Price ${formatCurrency(purchasePrice)} · Down ${formatCurrency(downPayment)} · Rent ${formatCurrency(monthlyRentalIncome)}/mo · Maint ${formatCurrency(maintenanceExpense)}/mo`;
      choices.push({
        id: 'buy_financed',
        label: `Acquire w/ Mortgage (${formatCurrency(listing.downPayment)} Down)`,
        description: `Down payment ${formatCurrency(listing.downPayment)}, Loan ${formatCurrency(listing.loanAmount)}, Rent +${formatCurrency(listing.monthlyRentalIncome)}/mo`,
        effectType: 'property_opportunity',
        propertyTemplate: listing,
        amount: listing.downPayment,
        requiresCashCheck: true,
        tone: 'gold',
      });
      choices.push({
        id: 'decline',
        label: 'Pass on Deal',
        description: 'Decline the private property offering.',
        effectType: 'dismiss',
        tone: 'neutral',
      });
      break;
    }

    case 'business_deal': {
      const base = tpl.businessDeal!;
      const scale = randomRange(0.76, 1.18);
      const purchasePrice = Math.max(9500, Math.round((base.purchasePrice * scale) / 500) * 500);
      const monthlyRevenue = Math.max(
        800,
        Math.round((base.monthlyRevenue * scale * randomRange(0.92, 1.18)) / 10) * 10
      );
      const rawExp = Math.round((base.monthlyOperatingExpenses * scale * randomRange(0.88, 1.12)) / 10) * 10;
      const monthlyOperatingExpenses = Math.min(rawExp, Math.round((monthlyRevenue * 0.72) / 10) * 10);
      const listing = {
        ...base,
        id: uid(`evt_biz_${turn}`),
        purchasePrice,
        initialInvestment: purchasePrice,
        monthlyRevenue,
        monthlyOperatingExpenses,
      };
      impact = `Cost ${formatCurrency(purchasePrice)} · Passive Revenue ${formatCurrency(monthlyRevenue)}/mo · Operating Exp ${formatCurrency(monthlyOperatingExpenses)}/mo`;
      choices.push({
        id: 'buy_biz',
        label: `Invest ${formatCurrency(listing.purchasePrice)}`,
        description: `Automated business generating +${formatCurrency(listing.monthlyRevenue - listing.monthlyOperatingExpenses)}/mo net passive profit.`,
        effectType: 'business_opportunity',
        businessTemplate: listing,
        amount: listing.purchasePrice,
        requiresCashCheck: true,
        tone: 'gold',
      });
      choices.push({
        id: 'decline',
        label: 'Pass on Partnership',
        description: 'Keep cash available for other deals.',
        effectType: 'dismiss',
        tone: 'neutral',
      });
      break;
    }

    case 'side_hustle': {
      const basePayout = tpl.cashAmount ?? 1200;
      const baseExpense = tpl.secondaryAmount ?? Math.max(120, Math.round(basePayout * 0.18));
      const expenseCost = Math.max(
        100,
        Math.round((baseExpense * randomRange(0.85, 1.2) * inflationMultiplier) / 10) * 10
      );
      const payout = Math.max(
        expenseCost + 250,
        Math.round((basePayout * randomRange(0.88, 1.22) * inflationMultiplier) / 50) * 50
      );
      description = `${tpl.description} (Cost ${formatCurrency(expenseCost)} · Payout ${formatCurrency(payout)})`;
      impact = `Cost ${formatCurrency(expenseCost)} · Payout ${formatCurrency(payout)}`;
      choices.push({
        id: 'accept_gig',
        label: `Accept (${formatCurrency(expenseCost)} cost → ${formatCurrency(payout)})`,
        description: `Cover ${formatCurrency(expenseCost)} travel & prep expenses to earn ${formatCurrency(payout)}.`,
        effectType: 'side_hustle_opportunity',
        amount: expenseCost,
        secondaryAmount: payout,
        requiresCashCheck: true,
        tone: 'positive',
      });
      choices.push({
        id: 'skip_gig',
        label: 'Decline',
        description: 'Skip the extra engagement this month.',
        effectType: 'dismiss',
        tone: 'neutral',
      });
      break;
    }

    case 'other_passive_income': {
      const baseCost = tpl.cashAmount ?? 3200;
      const baseGain = tpl.secondaryAmount ?? Math.max(180, Math.round(baseCost * 0.085));
      const cost = Math.max(
        500,
        Math.round((baseCost * randomRange(0.9, 1.15) * inflationMultiplier) / 100) * 100
      );
      const monthlyGain = Math.max(
        80,
        Math.round((baseGain * (cost / baseCost) * randomRange(0.92, 1.12)) / 10) * 10
      );
      description = `${tpl.description} (Invest ${formatCurrency(cost)} · +${formatCurrency(monthlyGain)}/mo passive income).`;
      impact = `Invest ${formatCurrency(cost)} · Gain +${formatCurrency(monthlyGain)}/mo Other Passive Income`;
      choices.push({
        id: 'fund_license',
        label: `Invest ${formatCurrency(cost)} (+${formatCurrency(monthlyGain)}/mo)`,
        description: `Pay ${formatCurrency(cost)} to add +${formatCurrency(monthlyGain)}/mo permanent passive income.`,
        effectType: 'other_passive_income',
        amount: cost,
        secondaryAmount: monthlyGain,
        requiresCashCheck: true,
        tone: 'positive',
      });
      choices.push({
        id: 'decline',
        label: 'Pass',
        description: 'Decline this opportunity.',
        effectType: 'dismiss',
        tone: 'neutral',
      });
      break;
    }

    case 'venture_opportunity': {
      const isIndieFilm = tpl.id === 'opp_act_indie_film';
      const indieTerms = isIndieFilm
        ? computeIndieFilmTerms(turn, inflationMultiplier)
        : null;
      const baseCost = tpl.cashAmount ?? 900;
      const investCost = indieTerms
        ? indieTerms.cost
        : Math.max(
            350,
            Math.round((baseCost * randomRange(0.88, 1.18) * inflationMultiplier) / 50) * 50
          );
      const minRet = tpl.minReturnPct ?? 28;
      const maxRet = tpl.maxReturnPct ?? 72;
      const minPayout = indieTerms
        ? indieTerms.minPayout
        : Math.round((investCost * (1 + minRet / 100)) / 50) * 50;
      const maxPayout = indieTerms
        ? indieTerms.maxPayout
        : Math.max(
            minPayout + 100,
            Math.round((investCost * (1 + maxRet / 100)) / 50) * 50
          );
      const termMonths = tpl.termMonths;
      const winChance = indieTerms ? indieTerms.winChance : (tpl.winChance ?? 0.82);
      const termNote = termMonths ? ` · Holds ${termMonths} mo` : '';
      description = isIndieFilm
        ? tpl.description
        : `${tpl.description} (Invest ${formatCurrency(investCost)} · Expected ${formatCurrency(minPayout)}–${formatCurrency(maxPayout)}${termNote}).`;
      impact = indieTerms
        ? `Stays until funded · Cost ${formatCurrency(investCost)} · Payout ${indieTerms.payoutLabel} · High risk`
        : termMonths
          ? `Invest ${formatCurrency(investCost)} · Term ${termMonths} mo · Est. ${formatCurrency(minPayout)}–${formatCurrency(maxPayout)}`
          : `Invest ${formatCurrency(investCost)} · Up to ${formatCurrency(maxPayout)} payout`;
      choices.push({
        id: 'fund_venture',
        label: termMonths
          ? `Invest ${formatCurrency(investCost)} (${termMonths} mo term)`
          : `Invest ${formatCurrency(investCost)}`,
        description: termMonths
          ? `Hold for ${termMonths} months, then automatically resell for ${formatCurrency(minPayout)}–${formatCurrency(maxPayout)}.`
          : 'Pay upfront cost — instant profit or loss result credited to cash.',
        effectType: 'venture_opportunity',
        amount: investCost,
        secondaryAmount: maxPayout,
        termMonths,
        minReturnPct: minRet,
        maxReturnPct: maxRet,
        winChance,
        requiresCashCheck: true,
        tone: 'gold',
      });
      choices.push({
        id: 'decline',
        label: 'Pass',
        description: 'Decline this opportunity.',
        effectType: 'dismiss',
        tone: 'neutral',
      });
      break;
    }

    case 'speaking_opportunity': {
      const baseTravel = tpl.cashAmount ?? 900;
      const baseHonorarium = tpl.secondaryAmount ?? 2400;
      const travelCost = Math.max(
        400,
        Math.round((baseTravel * randomRange(0.85, 1.15) * inflationMultiplier) / 50) * 50
      );
      const honorarium = Math.round((baseHonorarium * randomRange(0.9, 1.18) * inflationMultiplier) / 50) * 50;
      description = `${tpl.description} Earn ${formatCurrency(honorarium)}, covering ${formatCurrency(travelCost)} in travel expenses.`;
      impact = `Honorarium: ${formatCurrency(honorarium)} · Travel Expense: ${formatCurrency(travelCost)}`;
      choices.push({
        id: 'accept_conference',
        label: `Attend (${formatCurrency(travelCost)} travel → ${formatCurrency(honorarium)} fee)`,
        description: 'Cover travel cost and receive instant speaker honorarium into cash.',
        effectType: 'speaking_opportunity',
        amount: travelCost,
        secondaryAmount: honorarium,
        requiresCashCheck: true,
        tone: 'positive',
      });
      choices.push({
        id: 'decline',
        label: 'Decline',
        description: 'Skip the speaking invitation this month.',
        effectType: 'dismiss',
        tone: 'neutral',
      });
      break;
    }

    case 'medical_bill':
    case 'car_repair':
    case 'home_repair':
    case 'family_expense':
    case 'tax_audit':
    case 'education_course': {
      const cost = randomInt(9, 44) * 50; // $450 - $2,200
      impact = `-${formatCurrency(cost)} cash expense (or finance via emergency loan)`;
      choices.push({
        id: 'pay_cash',
        label: `Pay ${formatCurrency(cost)} from Cash`,
        description: 'Settle the obligation immediately with cash on hand.',
        effectType: 'cash_delta',
        amount: -cost,
        requiresCashCheck: true,
        tone: 'negative',
      });
      choices.push({
        id: 'finance_emergency',
        label: `Finance w/ Emergency Loan (${formatCurrency(cost)})`,
        description: 'Cover the bill using a 24-month personal loan at 16% APR.',
        effectType: 'take_emergency_loan',
        amount: cost,
        tone: 'neutral',
      });
      break;
    }

    case 'salary_raise': {
      const pct = randomInt(4, 14);
      const mult = Number((1 + pct / 100).toFixed(2));
      description = `Strong quarterly output earned you a permanent ${pct}% salary increase.`;
      impact = `+${pct}% permanent Monthly Salary increase`;
      choices.push({
        id: 'ack_raise',
        label: 'Accept Compensation Update',
        description: `Your monthly salary rises permanently by ${pct}%.`,
        effectType: 'salary_multiplier',
        secondaryAmount: mult,
        tone: 'positive',
      });
      break;
    }

    case 'promotion': {
      const bonus = randomInt(15, 52) * 50; // $750 - $2,600
      const raise = randomInt(6, 20) * 50; // $300 - $1,000/mo
      description = `You stepped into a lead role with a +${formatCurrency(raise)}/month salary bump and a ${formatCurrency(bonus)} signing bonus.`;
      impact = `+${formatCurrency(raise)}/mo Salary & +${formatCurrency(bonus)} immediate bonus`;
      choices.push({
        id: 'accept_promo',
        label: `Accept Promotion (+${formatCurrency(raise)}/mo & +${formatCurrency(bonus)})`,
        description: 'Applies immediate bonus to cash and updates your monthly salary.',
        effectType: 'salary_delta',
        amount: bonus,
        secondaryAmount: raise,
        tone: 'positive',
      });
      break;
    }

    case 'salary_cut': {
      const pct = randomInt(4, 12);
      const mult = Number((1 - pct / 100).toFixed(2));
      description = `Industry headwinds reduced overtime and bonus allowances, trimming monthly salary by ${pct}%.`;
      impact = `-${pct}% Monthly Salary adjustment`;
      choices.push({
        id: 'ack_cut',
        label: 'Acknowledge Adjustment',
        description: `Monthly salary adjusts by -${pct}%.`,
        effectType: 'salary_multiplier',
        secondaryAmount: mult,
        tone: 'negative',
      });
      break;
    }

    case 'market_crash': {
      const dropPct = randomInt(20, 35);
      const factor = Number((1 - dropPct / 100).toFixed(2));
      description = `A sudden Black Swan shock hit stocks and crypto (~-${dropPct}%), while Gold surged as investors rushed to safety.`;
      impact = `Stocks & Crypto plunge (~-${dropPct}%) · Gold surges sharply`;
      choices.push({
        id: 'ack_crash',
        label: `Apply Black Swan Shock (-${dropPct}%)`,
        description: 'Equities and crypto plunge while Gold rallies sharply.',
        effectType: 'market_crash',
        secondaryAmount: factor,
        tone: 'negative',
      });
      break;
    }

    case 'property_boom': {
      const boomPct = randomInt(6, 18);
      const mult = Number((1 + boomPct / 100).toFixed(2));
      description = `New regional rail funding boosted residential & rental property valuations by +${boomPct}% across the city.`;
      impact = `All owned Real Estate values increase by +${boomPct}%`;
      choices.push({
        id: 'ack_boom',
        label: `Revalue Real Estate (+${boomPct}%)`,
        description: 'Updates valuations of all owned properties.',
        effectType: 'property_boom',
        secondaryAmount: mult,
        tone: 'gold',
      });
      break;
    }

    case 'new_baby': {
      const birthCost = Math.round((randomInt(500, 1300) * inflationMultiplier) / 50) * 50;
      const monthlyCare = Math.round((randomInt(180, 340) * inflationMultiplier) / 10) * 10;
      description = `Your family welcomed a newborn! Initial hospital & nursery expenses are ${formatCurrency(birthCost)} and monthly childcare adds +${formatCurrency(monthlyCare)}/mo.`;
      impact = `+14 Happiness · -${formatCurrency(birthCost)} initial · +${formatCurrency(monthlyCare)}/mo living cost`;
      choices.push({
        id: 'welcome_baby',
        label: `Welcome Baby (${formatCurrency(birthCost)})`,
        description: `Happiness +14, adds +${formatCurrency(monthlyCare)}/mo childcare expenses.`,
        effectType: 'new_baby',
        amount: birthCost,
        secondaryAmount: monthlyCare,
        tone: 'gold',
      });
      break;
    }

    case 'divorce': {
      const legalFee = Math.round((randomInt(1200, 3200) * inflationMultiplier) / 100) * 100;
      description = `Marital separation brings a legal & financial settlement of ${formatCurrency(legalFee)} and reduces happiness.`;
      impact = `Divorced status · -${formatCurrency(legalFee)} settlement · -15 Happiness`;
      choices.push({
        id: 'ack_divorce',
        label: `Finalize Separation (-${formatCurrency(legalFee)})`,
        description: 'Applies settlement payment and updates marital status to Divorced.',
        effectType: 'divorce',
        amount: legalFee,
        tone: 'negative',
      });
      break;
    }
  }

  const durationType: 'monthly' | 'annual' | 'persistent' = tpl.durationType ?? 'monthly';
  const remainingMonths = durationType === 'annual' ? 12 : durationType === 'persistent' ? undefined : 1;
  const expiresAtTurn =
    durationType === 'annual' ? turn + 11 : durationType === 'persistent' ? undefined : turn;

  return {
    id,
    templateId: tpl.id,
    turnGenerated: turn,
    category: tpl.category,
    durationType,
    remainingMonths,
    expiresAtTurn,
    title,
    description,
    financialImpactSummary: impact,
    choices,
    resolved: false,
  };
}

const UNIVERSAL_TIMED_OPP_IDS = ['opp_restaurant_share', 'opp_shop_share', 'opp_land_flip'];

export function generateTurnEvents(
  turn: number,
  _seed: number,
  market: MarketState,
  recentTemplateIds: string[],
  maritalStatus: MaritalStatus = 'single',
  inflationMultiplier = 1,
  ctx?: TurnEventContext
): GameEventCard[] {
  const rawProfId = ctx?.professionId ?? 'teacher';
  const professionId = rawProfId === 'office_clerk' ? 'teacher' : rawProfId;
  const activeCarriedIds = new Set(ctx?.activeAnnualTemplateIds ?? []);
  const exclude = new Set([...recentTemplateIds.slice(-3), ...activeCarriedIds]);
  const events: GameEventCard[] = [];

  // 1. Monthly low-cost character signature opportunity (appears monthly, expires at month end)
  events.push(
    buildCharacterSignatureOpportunityCard(
      professionId,
      turn,
      ctx?.cash ?? 10000,
      ctx?.netWorth ?? 10000,
      inflationMultiplier
    )
  );

  // 2. Character-specific opportunities (mix of persistent flagship, annual, and monthly)
  const charOpps = EVENT_POOL.filter(
    (t) =>
      t.category === 'opportunity' &&
      Array.isArray(t.professionIds) &&
      t.professionIds.includes(professionId)
  );

  // Ensure persistent flagship opportunity (e.g. Coaching Center, Chamber, Innovation, Fan Merch)
  // surfaces promptly when not already active
  const charPersistent = charOpps.filter((t) => t.durationType === 'persistent');
  for (const pTpl of charPersistent) {
    if (!activeCarriedIds.has(pTpl.id) && !exclude.has(pTpl.id)) {
      events.push(buildEventCardFromTemplate(pTpl, turn, market, inflationMultiplier));
      exclude.add(pTpl.id);
      break;
    }
  }

  // Pick 1 additional monthly/annual character-exclusive opportunity (e.g. Movie Release, OTT Sale, Seminar)
  const charTimedPool = charOpps.filter(
    (t) => t.durationType !== 'persistent' && !activeCarriedIds.has(t.id)
  );
  if (charTimedPool.length > 0) {
    const freshTimed = charTimedPool.filter((t) => !exclude.has(t.id));
    const pickPool = freshTimed.length > 0 ? freshTimed : charTimedPool;
    const picked = pickWeightedFromPool(pickPool);
    events.push(buildEventCardFromTemplate(picked, turn, market, inflationMultiplier));
    exclude.add(picked.id);
  }

  // 3. Rotate 1 universal timed resale deal (Restaurant Share [annual], Shop Share [monthly], or Land Flip [persistent])
  const timedUniversalPool = EVENT_POOL.filter(
    (t) => UNIVERSAL_TIMED_OPP_IDS.includes(t.id) && !activeCarriedIds.has(t.id)
  );
  if (timedUniversalPool.length > 0) {
    // Prefer land_flip early if not active yet, otherwise rotate weighted
    const freshUniversal = timedUniversalPool.filter((t) => !exclude.has(t.id));
    const uPool = freshUniversal.length > 0 ? freshUniversal : timedUniversalPool;
    const pickedUniversal = pickWeightedFromPool(uPool);
    events.push(buildEventCardFromTemplate(pickedUniversal, turn, market, inflationMultiplier));
    exclude.add(pickedUniversal.id);
  }

  // 4. Occasional non-opportunity expense or life event starting from turn 3
  if (turn >= 3 && randomFloat() < 0.42) {
    const nonOppPool = EVENT_POOL.filter(
      (t) =>
        t.category !== 'opportunity' &&
        isTemplateEligible(t, turn, maritalStatus, ctx) &&
        !exclude.has(t.id)
    );
    if (nonOppPool.length > 0) {
      const picked = pickWeightedFromPool(nonOppPool);
      events.push(buildEventCardFromTemplate(picked, turn, market, inflationMultiplier));
    }
  }

  return events;
}
