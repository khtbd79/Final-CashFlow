import cardAmexImg from '../assets/images/card_amex.webp?inline';
import cardMastercardImg from '../assets/images/card_mastercard.webp?inline';
import cardVisaImg from '../assets/images/card_visa.webp?inline';
import { CreditCardId, LanguageCode } from '../types/game';

export const CREDIT_CARD_MIN_BALANCE = 15000;
export const MILLIONAIRE_THRESHOLD = 1_000_000;
export const BILLIONAIRE_THRESHOLD = 1_000_000_000;

export interface CreditCardDef {
  id: CreditCardId;
  nameEn: string;
  nameBn: string;
  tierEn: string;
  tierBn: string;
  image: string;
  creditLimit: number;
  apr: number;
  happinessBonus: number;
  minRequired: number;
  requirementMetric: 'cash' | 'netWorth';
  requirementLabelEn: string;
  requirementLabelBn: string;
  perkEn: string;
  perkBn: string;
  limitStepWealth: number;
  limitStepIncrease: number;
}

export const CREDIT_CARD_PRODUCTS: CreditCardDef[] = [
  {
    id: 'visa',
    nameEn: 'Visa Card',
    nameBn: 'ভিসা কার্ড',
    tierEn: 'Classic Metallic',
    tierBn: 'ক্লাসিক মেটালিক',
    image: cardVisaImg,
    creditLimit: 50000,
    apr: 0.145,
    happinessBonus: 3,
    minRequired: CREDIT_CARD_MIN_BALANCE,
    requirementMetric: 'cash',
    requirementLabelEn: '$15,000 Balance',
    requirementLabelBn: '$15,000 ব্যালেন্স',
    perkEn: 'Global acceptance with simple flexible limit.',
    perkBn: 'বিশ্বজুড়ে গ্রহণযোগ্য ও সহজ ব্যবহারের কার্ড।',
    limitStepWealth: 20000,
    limitStepIncrease: 10000,
  },
  {
    id: 'mastercard',
    nameEn: 'Mastercard',
    nameBn: 'মাস্টারকার্ড',
    tierEn: 'World Elite',
    tierBn: 'ওয়ার্ল্ড এলিট',
    image: cardMastercardImg,
    creditLimit: 100000,
    apr: 0.115,
    happinessBonus: 8,
    minRequired: MILLIONAIRE_THRESHOLD,
    requirementMetric: 'netWorth',
    requirementLabelEn: 'Millionaire ($1M Net Worth)',
    requirementLabelBn: 'মিলিয়নিয়ার ($1M সম্পদ)',
    perkEn: 'Unlocked for millionaires with higher limit and lower rate.',
    perkBn: 'মিলিয়নিয়ারদের জন্য উচ্চ সীমা ও কম সুদের বিশেষ কার্ড।',
    limitStepWealth: 250000,
    limitStepIncrease: 50000,
  },
  {
    id: 'amex',
    nameEn: 'Amex Card',
    nameBn: 'অ্যামেক্স কার্ড',
    tierEn: 'Platinum Metal',
    tierBn: 'প্ল্যাটিনাম মেটাল',
    image: cardAmexImg,
    creditLimit: 1000000,
    apr: 0.085,
    happinessBonus: 15,
    minRequired: BILLIONAIRE_THRESHOLD,
    requirementMetric: 'netWorth',
    requirementLabelEn: 'Billionaire ($1B Net Worth)',
    requirementLabelBn: 'বিলিয়নিয়ার ($1B সম্পদ)',
    perkEn: 'Exclusive billionaire card with top limit and lowest rate.',
    perkBn: 'বিলিয়নিয়ারদের জন্য সর্বোচ্চ সীমা, সর্বনিম্ন সুদ ও সম্মান।',
    limitStepWealth: 100000000,
    limitStepIncrease: 250000,
  },
];

export function getCreditCardDef(id: CreditCardId): CreditCardDef {
  return CREDIT_CARD_PRODUCTS.find((c) => c.id === id) ?? CREDIT_CARD_PRODUCTS[0];
}

export function getCreditCardName(card: CreditCardDef, lang: LanguageCode): string {
  return lang === 'bn' ? card.nameBn : card.nameEn;
}

export function getCreditCardMetricValue(
  card: CreditCardDef,
  cash: number,
  netWorth: number
): number {
  return card.requirementMetric === 'cash' ? Math.max(0, cash) : Math.max(0, netWorth);
}

export function isCreditCardUnlocked(
  card: CreditCardDef,
  cash: number,
  netWorth: number
): boolean {
  return getCreditCardMetricValue(card, cash, netWorth) >= card.minRequired;
}

/**
 * Calculates the maximum instant credit limit eligible based on wealth growth
 * beyond the card's initial unlock threshold.
 */
export function getEligibleCreditLimit(
  card: CreditCardDef,
  cash: number,
  netWorth: number
): number {
  const wealth = Math.max(0, cash, netWorth);
  const surplus = Math.max(0, wealth - card.minRequired);
  const steps = Math.floor(surplus / card.limitStepWealth);
  return card.creditLimit + steps * card.limitStepIncrease;
}

let cardImagesPreloaded = false;
const decodedCardImageCache: HTMLImageElement[] = [];

export function preloadCreditCardImages(): void {
  if (cardImagesPreloaded || typeof Image === 'undefined') return;
  cardImagesPreloaded = true;
  CREDIT_CARD_PRODUCTS.forEach((card) => {
    const img = new Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
    }
    img.src = card.image;
    decodedCardImageCache.push(img);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  });
}
