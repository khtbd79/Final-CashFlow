import React from 'react';
import { LotteryTicketId, PersonalAssetId, TurnEventSummaryCard } from '../../types/game';
import { RealEstateArchitecture, REAL_ESTATE_ISO_ASSETS } from './RealEstateArchitecture';

// Isometric 3D architectural miniature dioramas — inlined via ?inline for zero-latency instant display
import isoInsHealthImg from '../../assets/images/iso_ins_health.webp?inline';
import isoInsAssetImg from '../../assets/images/iso_ins_asset.webp?inline';
import isoAssetCarImg from '../../assets/images/iso_asset_car.webp?inline';
import isoAssetHouseImg from '../../assets/images/iso_asset_house.webp?inline';
import isoAssetYachtImg from '../../assets/images/iso_asset_yacht.webp?inline';
import isoAssetVillaImg from '../../assets/images/iso_asset_villa.webp?inline';
import isoEduOnlineImg from '../../assets/images/iso_edu_online.webp?inline';
import isoEduBooksImg from '../../assets/images/iso_edu_books.webp?inline';
import isoEduDegreeImg from '../../assets/images/iso_edu_degree.webp?inline';
import isoEduExchangeImg from '../../assets/images/iso_edu_exchange.webp?inline';
import isoEduMbaImg from '../../assets/images/iso_edu_mba.webp?inline';
import isoEventConferenceImg from '../../assets/images/iso_event_conference.webp?inline';
import isoEventStocksImg from '../../assets/images/iso_event_stocks.webp?inline';
import isoEventKioskImg from '../../assets/images/iso_event_kiosk.webp?inline';
import isoEventRoyaltyImg from '../../assets/images/iso_event_royalty.webp?inline';
import isoEventMedicalImg from '../../assets/images/iso_event_medical.webp?inline';
import isoEventCarRepairImg from '../../assets/images/iso_event_car_repair.webp?inline';
import isoEventHomeRepairImg from '../../assets/images/iso_event_home_repair.webp?inline';
import isoEventLandImg from '../../assets/images/iso_event_land.webp?inline';
import isoEventRestaurantImg from '../../assets/images/iso_event_restaurant.webp?inline';
import isoEventTaxImg from '../../assets/images/iso_event_tax.webp?inline';
import isoEventExpenseImg from '../../assets/images/iso_event_expense.webp?inline';
import isoEventBabyImg from '../../assets/images/iso_event_baby.webp?inline';
import isoEventMilestoneImg from '../../assets/images/iso_event_milestone.webp?inline';
import isoEventCoachingImg from '../../assets/images/iso_event_coaching.webp?inline';
import isoInflationCoinImg from '../../assets/images/iso_inflation_coin.webp?inline';
import isoInvStocksImg from '../../assets/images/iso_inv_stocks.webp?inline';
import isoInvBondsImg from '../../assets/images/iso_inv_bonds.webp?inline';
import isoInvCryptoImg from '../../assets/images/iso_inv_crypto.webp?inline';
import isoInvGoldImg from '../../assets/images/iso_inv_gold.webp?inline';
import isoMenuWealthHeroImg from '../../assets/images/iso_menu_wealth_hero.webp?inline';

// Lottery assets preserved in original style (per user request)
import clayLotteryImg from '../../assets/images/clay_lottery_1795583136209.webp?inline';
import ticketScratchImg from '../../assets/images/ticket_scratch_clean.webp?inline';
import ticketNationalImg from '../../assets/images/ticket_national_clean.webp?inline';
import ticketJackpotImg from '../../assets/images/ticket_jackpot_clean.webp?inline';

const ALL_PRELOAD_ASSETS = [
  isoInsHealthImg,
  isoInsAssetImg,
  isoAssetCarImg,
  isoAssetHouseImg,
  isoAssetYachtImg,
  isoAssetVillaImg,
  isoEduOnlineImg,
  isoEduBooksImg,
  isoEduDegreeImg,
  isoEduExchangeImg,
  isoEduMbaImg,
  isoEventConferenceImg,
  isoEventStocksImg,
  isoEventKioskImg,
  isoEventRoyaltyImg,
  isoEventMedicalImg,
  isoEventCarRepairImg,
  isoEventHomeRepairImg,
  isoEventLandImg,
  isoEventRestaurantImg,
  isoEventTaxImg,
  isoEventExpenseImg,
  isoEventBabyImg,
  isoEventMilestoneImg,
  isoEventCoachingImg,
  isoInflationCoinImg,
  isoInvStocksImg,
  isoInvBondsImg,
  isoInvCryptoImg,
  isoInvGoldImg,
  isoMenuWealthHeroImg,
  clayLotteryImg,
  ticketScratchImg,
  ticketNationalImg,
  ticketJackpotImg,
  ...REAL_ESTATE_ISO_ASSETS,
];

let assetsPreloaded = false;
const decodedAssetCache: HTMLImageElement[] = [];

/**
 * Warms and decodes all inlined WebP illustrations into memory
 * so opening any card, tab, or summary renders instantaneously with no pop-in.
 */
export function preloadAllIllustrations(): void {
  if (assetsPreloaded || typeof window === 'undefined') return;
  assetsPreloaded = true;
  ALL_PRELOAD_ASSETS.forEach((url) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    decodedAssetCache.push(img);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  });
}

const IsoTileImg: React.FC<{
  src: string;
  className: string;
}> = ({ src, className }) => (
  <div
    className={`${className} rounded-2xl overflow-hidden bg-[#EAE0D4] ring-1 ring-[#1F2A28]/10 shadow-[0_6px_14px_rgba(31,42,40,0.08)] flex items-center justify-center shrink-0`}
  >
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      draggable={false}
      className="w-full h-full object-cover scale-[1.03] select-none pointer-events-none"
    />
  </div>
);

const ClayIllustrationImg: React.FC<{
  src: string;
  className: string;
}> = ({ src, className }) => (
  <img
    src={src}
    alt=""
    aria-hidden="true"
    loading="eager"
    decoding="sync"
    referrerPolicy="no-referrer"
    draggable={false}
    className={`${className} object-contain select-none pointer-events-none [filter:saturate(0.9)_contrast(0.98)_brightness(0.98)]`}
  />
);

export const InsuranceHealthIllustration: React.FC<{ className?: string }> = ({
  className = 'w-24 h-24',
}) => <IsoTileImg src={isoInsHealthImg} className={className} />;

export const InsuranceAssetIllustration: React.FC<{ className?: string }> = ({
  className = 'w-24 h-24',
}) => <IsoTileImg src={isoInsAssetImg} className={className} />;

const PERSONAL_ASSET_IMAGES: Record<PersonalAssetId, string> = {
  car: isoAssetCarImg,
  house: isoAssetHouseImg,
  yacht: isoAssetYachtImg,
  villa: isoAssetVillaImg,
};

export const PersonalAssetIllustration: React.FC<{
  assetId: PersonalAssetId;
  className?: string;
}> = ({ assetId, className = 'w-24 h-24' }) => (
  <IsoTileImg
    src={PERSONAL_ASSET_IMAGES[assetId] ?? isoAssetHouseImg}
    className={className}
  />
);

export const HappinessIllustration: React.FC<{
  templateId?: string;
  itemId: string;
  className?: string;
}> = ({ templateId, itemId, className = 'w-24 h-24' }) => {
  const key = (templateId ?? itemId).toLowerCase();
  if (
    key.includes('book') ||
    key.includes('library') ||
    key.includes('poetry') ||
    key.includes('art')
  ) {
    return <IsoTileImg src={isoEduBooksImg} className={className} />;
  }
  if (
    key.includes('espresso') ||
    key.includes('tea') ||
    key.includes('dining') ||
    key.includes('feast') ||
    key.includes('lounge')
  ) {
    return <IsoTileImg src={isoEventRestaurantImg} className={className} />;
  }
  if (
    key.includes('cinema') ||
    key.includes('premiere') ||
    key.includes('theatre') ||
    key.includes('studio') ||
    key.includes('show') ||
    key.includes('festival')
  ) {
    return <IsoTileImg src={isoEventRoyaltyImg} className={className} />;
  }
  if (
    key.includes('kb') ||
    key.includes('desk') ||
    key.includes('gadget') ||
    key.includes('sim') ||
    key.includes('vr') ||
    key.includes('tools')
  ) {
    return <IsoTileImg src={isoEduOnlineImg} className={className} />;
  }
  if (key.includes('yacht') || key.includes('cruise')) {
    return <IsoTileImg src={isoAssetYachtImg} className={className} />;
  }
  if (key.includes('drive')) {
    return <IsoTileImg src={isoAssetCarImg} className={className} />;
  }
  if (key.includes('home') || key.includes('veranda')) {
    return <IsoTileImg src={isoAssetHouseImg} className={className} />;
  }
  if (
    key.includes('travel') ||
    key.includes('resort') ||
    key.includes('hill') ||
    key.includes('island') ||
    key.includes('cabin') ||
    key.includes('villa') ||
    key.includes('retreat') ||
    key.includes('garden') ||
    key.includes('tour') ||
    key.includes('pilgrimage') ||
    key.includes('umrah') ||
    key.includes('hajj')
  ) {
    return <IsoTileImg src={isoAssetVillaImg} className={className} />;
  }
  return <IsoTileImg src={isoEventMilestoneImg} className={className} />;
};

export const VentureIllustration: React.FC<{ className?: string }> = ({
  className = 'w-24 h-24',
}) => <IsoTileImg src={isoInvStocksImg} className={className} />;

const LOTTERY_TICKET_IMAGES: Record<LotteryTicketId, string> = {
  scratch_25: ticketScratchImg,
  national_75: ticketNationalImg,
  grand_200: ticketJackpotImg,
};

export const LotteryIllustration: React.FC<{
  ticketId?: LotteryTicketId;
  className?: string;
}> = ({ ticketId, className = 'w-[126px] h-[84px]' }) => {
  const src = ticketId ? LOTTERY_TICKET_IMAGES[ticketId] : clayLotteryImg;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      className={`${className} object-cover rounded-lg shadow-[0_6px_14px_rgba(18,28,26,0.28)] select-none pointer-events-none`}
    />
  );
};

const EDUCATION_TIER_IMAGES: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: isoEduOnlineImg,
  2: isoEduBooksImg,
  3: isoEduDegreeImg,
  4: isoEduExchangeImg,
  5: isoEduMbaImg,
};

export const EducationIllustration: React.FC<{
  tier: 1 | 2 | 3 | 4 | 5;
  className?: string;
}> = ({ tier, className = 'w-24 h-24' }) => (
  <IsoTileImg
    src={EDUCATION_TIER_IMAGES[tier] ?? isoEduOnlineImg}
    className={className}
  />
);

function getEventIllustrationSrc(
  templateId: string,
  category: 'opportunity' | 'expense_emergency' | 'life_event'
): string {
  // Stock & Market Opportunities
  if (templateId === 'opp_stock_nvda_block' || templateId === 'opp_stock_vltg_block') {
    return isoInvStocksImg;
  }
  // Land & Real Estate Deals
  if (templateId === 'opp_land_flip') {
    return isoEventLandImg;
  }
  if (
    templateId === 'opp_property_distressed_duplex' ||
    templateId === 'opp_property_starter_condo'
  ) {
    return isoAssetHouseImg;
  }
  // Food, Restaurant & Retail Share Opportunities
  if (templateId === 'opp_restaurant_share' || templateId === 'opp_clk_tiffin_batch') {
    return isoEventRestaurantImg;
  }
  if (
    templateId === 'opp_shop_share' ||
    templateId === 'opp_business_kiosk_partner' ||
    templateId === 'opp_clk_copy_center' ||
    templateId === 'opp_act_fan_merch' ||
    templateId === 'opp_board_game_publish'
  ) {
    return isoEventKioskImg;
  }
  // Teacher Opportunities
  if (templateId === 'opp_tea_coaching_center' || templateId === 'char_opp_teacher') {
    return isoEventCoachingImg;
  }
  if (templateId === 'opp_tea_batch_guides') {
    return isoEduBooksImg;
  }
  // Conferences, Seminars & Speaking
  if (
    templateId === 'opp_side_consulting' ||
    templateId === 'opp_medical_conference' ||
    templateId === 'opp_tea_school_seminar' ||
    templateId === 'opp_doc_health_conf' ||
    templateId === 'char_opp_lawyer' ||
    templateId === 'char_opp_freelancer'
  ) {
    return isoEventConferenceImg;
  }
  // Medical & Doctor Opportunities / Emergencies
  if (
    templateId === 'opp_doc_chamber' ||
    templateId === 'opp_doc_telemed' ||
    templateId === 'opp_doc_lab_share' ||
    templateId === 'char_opp_doctor' ||
    templateId === 'exp_medical'
  ) {
    return isoEventMedicalImg;
  }
  // Film, Media, Actress & Royalty Opportunities
  if (
    templateId === 'opp_act_indie_film' ||
    templateId === 'opp_act_movie_release' ||
    templateId === 'opp_act_ott_sale' ||
    templateId === 'opp_act_dubbing' ||
    templateId === 'opp_act_shortfilm' ||
    templateId === 'opp_royalty_license' ||
    templateId === 'char_opp_actor' ||
    templateId === 'char_opp_office_clerk'
  ) {
    return isoEventRoyaltyImg;
  }
  // Software, Innovation & Digital Tools
  if (
    templateId === 'opp_dev_innovation' ||
    templateId === 'opp_dev_bug_bounty' ||
    templateId === 'opp_dev_saas_plugin' ||
    templateId === 'opp_dev_api_tool' ||
    templateId === 'opp_clk_excel_kit' ||
    templateId === 'char_opp_software_developer'
  ) {
    return isoEduOnlineImg;
  }
  // Banking, Engineering & Business Signature Opportunities
  if (templateId === 'char_opp_business_owner' || templateId === 'char_opp_banker') {
    return isoInvBondsImg;
  }
  if (templateId === 'char_opp_engineer' || templateId === 'char_opp_government_employee') {
    return isoEventKioskImg;
  }
  // Expenses & Repairs
  if (templateId === 'exp_car_repair') {
    return isoEventCarRepairImg;
  }
  if (templateId === 'exp_home_repair') {
    return isoEventHomeRepairImg;
  }
  if (templateId === 'exp_tax_bill') {
    return isoEventTaxImg;
  }
  if (templateId === 'exp_education') {
    return isoEduBooksImg;
  }
  if (category === 'expense_emergency' || templateId === 'exp_family') {
    return isoEventExpenseImg;
  }
  // Life Events
  if (templateId === 'life_new_baby') {
    return isoEventBabyImg;
  }
  if (templateId === 'life_property_boom') {
    return isoAssetVillaImg;
  }
  if (templateId === 'life_market_crash') {
    return isoInflationCoinImg;
  }
  if (templateId === 'life_divorce') {
    return isoEventTaxImg;
  }
  if (templateId === 'life_salary_cut') {
    return isoEventExpenseImg;
  }
  if (templateId === 'life_salary_raise' || templateId === 'life_promotion') {
    return isoEventMilestoneImg;
  }
  return isoEventStocksImg;
}

export const EventCardIllustration: React.FC<{
  templateId: string;
  category: 'opportunity' | 'expense_emergency' | 'life_event';
  className?: string;
}> = ({ templateId, category, className = 'w-20 h-20 sm:w-24 sm:h-24' }) => {
  if (templateId === 'opp_property_distressed_duplex') {
    return <RealEstateArchitecture tier="economy" className={className} />;
  }
  if (templateId === 'opp_property_starter_condo') {
    return <RealEstateArchitecture tier="standard" className={className} />;
  }
  if (templateId === 'life_property_boom') {
    return <RealEstateArchitecture tier="premium" className={className} />;
  }
  return (
    <IsoTileImg
      src={getEventIllustrationSrc(templateId, category)}
      className={className}
    />
  );
};

export const RealEstateTierIllustration: React.FC<{
  tier: 'economy' | 'standard' | 'premium' | 'luxury';
  className?: string;
}> = ({ tier, className = 'w-36 h-36' }) => (
  <RealEstateArchitecture tier={tier} className={className} />
);

export type InvestmentCategoryIconId =
  | 'stocks'
  | 'bonds_savings'
  | 'crypto'
  | 'real_estate'
  | 'gold';

const INVESTMENT_CATEGORY_IMAGES: Record<InvestmentCategoryIconId, string> = {
  stocks: isoInvStocksImg,
  bonds_savings: isoInvBondsImg,
  crypto: isoInvCryptoImg,
  real_estate: isoMenuWealthHeroImg,
  gold: isoInvGoldImg,
};

export const InvestmentCategoryIllustration: React.FC<{
  categoryId: InvestmentCategoryIconId;
  className?: string;
}> = ({ categoryId, className = 'w-20 h-20 sm:w-24 sm:h-24' }) => (
  <IsoTileImg
    src={INVESTMENT_CATEGORY_IMAGES[categoryId] ?? isoInvStocksImg}
    className={className}
  />
);

export const TurnSummaryEventIllustration: React.FC<{
  kind: TurnEventSummaryCard['kind'];
  templateId?: string;
  isInsuredCard?: boolean;
  className?: string;
}> = ({
  kind,
  templateId,
  isInsuredCard = false,
  className = 'h-16 w-16 sm:h-20 sm:w-20 mx-auto',
}) => {
  if (kind === 'lottery_win' || kind === 'lottery_loss' || templateId === 'lottery') {
    return <ClayIllustrationImg src={clayLotteryImg} className={className} />;
  }

  let src = isoEventMilestoneImg;

  if (kind === 'inflation') {
    src = isoInflationCoinImg;
  } else if (isInsuredCard) {
    src = isoInsHealthImg;
  } else if (templateId) {
    const inferredCategory: 'opportunity' | 'expense_emergency' | 'life_event' =
      templateId.startsWith('exp_')
        ? 'expense_emergency'
        : templateId.startsWith('life_')
          ? 'life_event'
          : 'opportunity';
    src = getEventIllustrationSrc(templateId, inferredCategory);
  } else {
    switch (kind) {
      case 'venture_win':
        src = isoInvStocksImg;
        break;
      case 'venture_loss':
        src = isoEventExpenseImg;
        break;
      case 'black_swan':
        src = isoInflationCoinImg;
        break;
      case 'accident':
        src = isoEventMedicalImg;
        break;
      case 'baby':
        src = isoEventBabyImg;
        break;
      case 'divorce':
      case 'tax_zakat':
        src = isoEventTaxImg;
        break;
      case 'new_events':
        src = isoEventConferenceImg;
        break;
      case 'resolved_event':
      default:
        src = isoEventMilestoneImg;
        break;
    }
  }

  return <IsoTileImg src={src} className={className} />;
};
