import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  Banknote,
  BarChart3,
  Briefcase,
  Building2,
  CalendarPlus,
  CreditCard,
  Flame,
  Frown,
  Gem,
  Home,
  Meh,
  Menu,
  PiggyBank,
  Rocket,
  Settings,
  Smile,
  X,
} from 'lucide-react';
import { getT } from '../../data/i18n';
import { localizeProfession } from '../../data/localization';
import { InvestmentSheetCategory } from '../../engine/gameEngine';
import { formatCurrency } from '../../engine/prng';
import {
  BusinessListing,
  CreditCardId,
  FinancialSummary,
  GameSettings,
  GameState,
  LoanCategory,
  LotteryTicketId,
  NavSection,
  PersonalAssetId,
  PropertyListing,
} from '../../types/game';
import menuWealthHeroImg from '../../assets/images/menu_wealth_hero_1795324461170.webp';
import victoryFreedomEmblemImg from '../../assets/images/victory_freedom_emblem_1795324460380.webp';
import { CashflowLogo } from '../common/CashflowLogo';
import { CrimsonAmbientBg } from '../common/CrimsonAmbientBg';
import { preloadCreditCardImages } from '../../data/creditCards';
import { preloadAllIllustrations } from '../common/LifestyleIllustrations';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { scrollToTopInstant } from '../../utils/scroll';
import { BusinessesView } from './BusinessesView';
import { CreditCardsView } from './CreditCardsView';
import { DashboardView } from './DashboardView';
import { EventsView } from './EventsView';
import { InvestmentMarketView } from './InvestmentMarketView';
import { LoansView } from './LoansView';
import { PropertiesView } from './PropertiesView';
import { ReportsView } from './ReportsView';

interface GameShellProps {
  game: GameState;
  summary: FinancialSummary;
  settings: GameSettings;
  activeSection: NavSection;
  onChangeSection: (section: NavSection) => void;
  onNextMonth: () => void;
  onPayMonthlyExpense: () => void;
  onBuyStock: (symbol: string, shares: number) => void;
  onSellStock: (symbol: string, shares: number) => void;
  onBuyCrypto: (symbol: string, units: number, exactSpendAmount?: number) => void;
  onSellCrypto: (symbol: string, units: number) => void;
  onInvestFixed: (productId: string, amount: number) => void;
  onRedeemFixed: (fixedId: string) => void;
  onWithdrawFixedAmount: (productId: string, amount: number) => void;
  onWithdrawCategory: (category: InvestmentSheetCategory) => void;
  onBuyProperty: (listing: PropertyListing, useFinancing: boolean) => void;
  onSellProperty: (propertyId: string) => void;
  onBuyBusiness: (listing: BusinessListing) => void;
  onAutomateBusiness: (businessId: string) => void;
  onSellBusiness: (businessId: string) => void;
  onStartCustomBusiness: (templateIndex: number, customName: string) => void;
  onApplyLoan: (
    category: LoanCategory,
    name: string,
    amount: number,
    termMonths: number,
    annualRate: number
  ) => void;
  onRepayLoan: (loanId: string, amount: number) => void;
  onResolveEvent: (eventId: string, choiceId: string) => void;
  onDismissEvent: (eventId: string) => void;
  onIgnoreAllEvents: () => void;
  onToggleIgnoreEvents: (ignore: boolean) => void;
  onBuyHappiness: (itemId: string) => void;
  onIgnoreHappinessCard: (cardId: string) => void;
  onBuyPersonalAsset: (assetId: PersonalAssetId) => void;
  onTogglePersonalAssetInsurance: (assetId: PersonalAssetId) => void;
  onMarry: () => void;
  onCompleteEducation: (courseId: string) => void;
  onToggleInsurance: (planId: 'health' | 'property') => void;
  onTryVenture: (
    ventureId: string
  ) => { outcomeType: 'win' | 'loss'; delta: number; ventureId: string } | undefined;
  onPlayLottery: (
    ticketId: LotteryTicketId
  ) => { outcomeType: 'win' | 'loss'; delta: number; ticketId: LotteryTicketId } | undefined;
  onIssueCreditCard: (cardId: CreditCardId) => void;
  onDrawCreditCard: (amount: number) => void;
  onRepayCreditCard: (amount: number) => void;
  onIncreaseCreditCardLimit: () => void;
  onCancelCreditCard: () => void;
  onViewLastTurnSummary?: () => void;
  onOpenSettings: () => void;
  onReturnToMenu: () => void;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  summary,
  settings,
  activeSection,
  onChangeSection,
  onNextMonth,
  onPayMonthlyExpense,
  onBuyStock,
  onSellStock,
  onBuyCrypto,
  onSellCrypto,
  onInvestFixed,
  onRedeemFixed,
  onWithdrawFixedAmount,
  onWithdrawCategory,
  onBuyProperty,
  onSellProperty,
  onBuyBusiness,
  onAutomateBusiness,
  onSellBusiness,
  onStartCustomBusiness,
  onApplyLoan,
  onRepayLoan,
  onResolveEvent,
  onDismissEvent,
  onIgnoreAllEvents,
  onToggleIgnoreEvents,
  onBuyHappiness,
  onIgnoreHappinessCard,
  onBuyPersonalAsset,
  onTogglePersonalAssetInsurance,
  onMarry,
  onCompleteEducation,
  onToggleInsurance,
  onTryVenture,
  onPlayLottery,
  onIssueCreditCard,
  onDrawCreditCard,
  onRepayCreditCard,
  onIncreaseCreditCardLimit,
  onCancelCreditCard,
  onViewLastTurnSummary,
  onOpenSettings,
  onReturnToMenu,
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [investmentSheetOpen, setInvestmentSheetOpen] = useState(false);

  useEffect(() => {
    preloadAllIllustrations();
    preloadCreditCardImages();
    [menuWealthHeroImg, victoryFreedomEmblemImg].forEach((url) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      if (typeof img.decode === 'function') img.decode().catch(() => {});
    });
  }, []);

  useLayoutEffect(() => {
    setInvestmentSheetOpen(false);
    scrollToTopInstant();
    const raf = window.requestAnimationFrame(() => scrollToTopInstant());
    return () => window.cancelAnimationFrame(raf);
  }, [activeSection]);

  useLayoutEffect(() => {
    scrollToTopInstant();
  }, [mobileDrawerOpen]);

  const handleSelectTab = (section: NavSection) => {
    setMobileDrawerOpen(false);
    scrollToTopInstant();
    onChangeSection(section);
  };

  const lang = settings.language;
  const t = getT(lang);
  const translatedProfessionName = localizeProfession(game.professionId, lang).name;
  const investedTotal = Math.max(0, summary.totalAssets - summary.cashAsset);

  const handleOpenHappinessPanel = () => {
    onChangeSection('dashboard');
    window.setTimeout(() => {
      const el = document.getElementById('happiness-panel');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: Gem },
    { id: 'investments', label: t.nav.investments, icon: PiggyBank },
    { id: 'properties', label: t.nav.properties, icon: Building2 },
    { id: 'businesses', label: t.nav.businesses, icon: Briefcase },
    { id: 'loans', label: t.nav.loans, icon: CreditCard },
    { id: 'take_loan', label: t.nav.takeLoan, icon: Banknote },
    {
      id: 'credit_card',
      label: lang === 'bn' ? 'ক্রেডিট কার্ড' : 'Credit Card',
      icon: CreditCard,
    },
    { id: 'events', label: t.nav.events, icon: Flame },
    { id: 'reports', label: t.nav.reports, icon: BarChart3 },
  ];

  const mobileDrawerItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: Gem },
    { id: 'take_loan', label: t.nav.takeLoan, icon: Banknote },
    {
      id: 'credit_card',
      label: lang === 'bn' ? 'ক্রেডিট কার্ড' : 'Credit Card',
      icon: CreditCard,
    },
    { id: 'reports', label: t.nav.reports, icon: BarChart3 },
  ];

  const handleNextMonthClick = () => {
    onNextMonth();
  };

  const isDrawerSectionActive = [
    'properties',
    'businesses',
    'loans',
    'take_loan',
    'credit_card',
    'reports',
  ].includes(activeSection);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#182522] text-[#F5F1E8] flex flex-col lg:flex-row">
      <CrimsonAmbientBg />

      {/* DESKTOP SIDEBAR (lg+) — Solid deep matte pine so content never bleeds through */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-white/12 bg-[#182522] text-[#F5F1E8] shadow-[4px_0_28px_rgba(8,14,12,0.5)]">
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
          <button
            type="button"
            onClick={onReturnToMenu}
            className="flex items-center gap-2 text-left hover:opacity-90 transition-opacity"
            aria-label={t.victory.mainMenuBtn}
          >
            <CashflowLogo className="h-9 w-auto" language={lang} variant="light" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`flex w-full min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#2F6F5E] text-[#F8F5EF] font-bold shadow-[0_6px_18px_rgba(18,28,26,0.3)]'
                    : 'text-[#D2DDD8]/80 hover:bg-white/10 hover:text-[#F5F1E8]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${active ? 'text-[#F8F5EF]' : 'text-[#8CC7B0]'}`} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar Actions */}
        <div className="border-t border-white/12 p-4 space-y-2.5 bg-[#121D1A]">
          <button
            type="button"
            onClick={handleNextMonthClick}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F6F5E] hover:bg-[#3A8470] px-4 py-2.5 text-sm font-bold text-[#F8F5EF] shadow-[0_6px_18px_rgba(18,28,26,0.35)] transition-colors"
          >
            <CalendarPlus className="h-4 w-4" />
            {t.nextMonth}
          </button>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/6 text-xs font-semibold text-[#E6ECE9] hover:bg-white/14 transition-colors"
            >
              <Settings className="h-3.5 w-3.5 text-[#8CC7B0]" />
              {t.settings}
            </button>
            <button
              type="button"
              onClick={onReturnToMenu}
              className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/6 text-xs font-semibold text-[#E6ECE9] hover:bg-white/14 transition-colors"
            >
              <Home className="h-3.5 w-3.5 text-[#D4B47A]" />
              {t.common.menu}
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN AREA — Locked viewport column: Top Bar | Scroll Region | Bottom Nav */}
      <div
        className={`relative z-10 flex-1 lg:pl-64 flex-col min-w-0 h-full overflow-hidden ${
          mobileDrawerOpen ? 'hidden lg:flex' : 'flex'
        }`}
      >
        {/* TOP BAR + TOP 3 KPI CARDS — Flush edge-to-edge above scroll container */}
        <div
          className={`shrink-0 w-full z-30 bg-[#182522] text-[#F5F1E8] border-b border-white/12 shadow-[0_6px_20px_rgba(8,14,12,0.45)] ${
            investmentSheetOpen ? 'max-sm:hidden' : ''
          }`}
        >
          <header className="px-3 sm:px-6 pt-2.5 pb-2">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 sm:gap-5">
              {/* Left: Mobile Hamburger + Desktop Context */}
              <div className="flex items-center gap-2.5 min-w-0 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="lg:hidden min-h-[40px] min-w-[40px] -ml-1 flex items-center justify-center rounded-xl text-[#8CC7B0] hover:bg-white/10 transition-colors"
                  aria-label={t.shell.openMenuAria}
                >
                  <Menu className="h-6 w-6 stroke-[2.25]" />
                </button>

                <span className="hidden lg:inline font-display text-sm font-bold text-[#F5F1E8] truncate">
                  {translatedProfessionName} · {t.yearLabel}{' '}
                  {lang === 'bn'
                    ? String(game.year).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
                    : game.year}{' '}
                  <span className="text-xs font-medium text-[#9ED5BE]">
                    ({t.monthLabel}{' '}
                    {lang === 'bn'
                      ? String(game.month).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
                      : game.month}
                    )
                  </span>
                </span>
              </div>

              {/* Center: Prominent Year X (Month Y) Header on Mobile */}
              <div className="lg:hidden text-center">
                <div className="font-year-heading text-[28px] sm:text-[32px] leading-none font-bold text-[#F5F1E8] whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.28)]">
                  <span>{t.yearLabel}</span>{' '}
                  <span className="text-[#9ED5BE]">
                    {lang === 'bn'
                      ? String(game.year).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
                      : game.year}
                  </span>{' '}
                  <span className="text-[13px] sm:text-[14px] font-normal text-[#A8C9BA] align-middle">
                    ({t.monthLabel}{' '}
                    {lang === 'bn'
                      ? String(game.month).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
                      : game.month}
                    )
                  </span>
                </div>
              </div>

              {/* Center/Right: Spaced Passive/Exp & Cash metrics */}
              <div className="hidden sm:flex flex-1 items-center justify-end lg:justify-center gap-3 md:gap-4 min-w-0">
                <div className="inline-flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/8 px-3 py-1.5 whitespace-nowrap">
                  <span className="text-xs font-medium text-[#D2DDD8]">{t.shell.passiveExp}</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums">
                    <span className="text-[#7FD1A6]">{formatCurrency(summary.passiveIncome)}</span>
                    <span className="text-white/30">/</span>
                    <span className="text-[#E8A59E]">{formatCurrency(summary.totalExpenses)}</span>
                  </span>
                </div>

                <div className="hidden md:inline-flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/8 px-3 py-1.5 whitespace-nowrap">
                  <span className="text-xs font-medium text-[#D2DDD8]">{t.cashOnHand}</span>
                  <span className="font-mono text-sm font-bold text-[#D4B47A] tabular-nums">
                    {formatCurrency(summary.cashAsset)}
                  </span>
                </div>
              </div>

              {/* Right: Clean spacer on mobile dashboard, Next Month on desktop/other views */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="hidden md:block">
                  <PWAInstallButton language={lang} />
                </div>

                {activeSection === 'dashboard' ? (
                  <>
                    <div className="w-10 sm:hidden" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={handleNextMonthClick}
                      className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#2F6F5E] hover:bg-[#3A8470] px-3.5 sm:px-4 py-1.5 text-xs font-bold text-[#F8F5EF] shadow-[0_4px_14px_rgba(18,28,26,0.35)] transition-colors whitespace-nowrap shrink-0"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>{t.nextMonth}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextMonthClick}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#2F6F5E] hover:bg-[#3A8470] px-3 sm:px-4 py-1.5 text-xs font-bold text-[#F8F5EF] shadow-[0_4px_14px_rgba(18,28,26,0.35)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t.nextMonth}</span>
                    <span className="sm:hidden">{t.nextMonthShort}</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* SIGNATURE SPLIT KPI BAR: Eucalyptus hairline above calm Warm Ivory-Linen 3-column KPI grid */}
          <div className="px-3 sm:px-6 pb-3 pt-0.5">
            <section className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#C9C1B2]/45 shadow-[0_10px_28px_rgba(18,28,26,0.36)]">
              <div className="cf-crimson-hero h-1.5 w-full" aria-hidden="true" />
              <div className="bg-[#F4EFE6] grid grid-cols-3 divide-x divide-[#D3CAB9]">
                <button
                  type="button"
                  onClick={() => handleSelectTab('investments')}
                  className="min-w-0 px-2 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 text-center sm:text-left hover:bg-[#EBE4D8] transition-colors"
                >
                  <span className="inline-flex h-6 w-6 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-[#E3DBD0] text-[#1F2A28]">
                    <PiggyBank className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-[15px] sm:text-lg font-bold text-[#1F2A28] tabular-nums whitespace-nowrap leading-tight">
                      {formatCurrency(investedTotal)}
                    </div>
                    <div className="font-display text-[14.5px] sm:text-[15px] font-bold text-[#1F2A28] whitespace-nowrap leading-tight mt-0.5">
                      {t.investmentsLabel}
                    </div>
                  </div>
                </button>

                <div className="min-w-0 px-2 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 text-center sm:text-left">
                  <span className="inline-flex h-6 w-6 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-[#DDE8E3] text-[#2C6B59]">
                    <Banknote className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-[15px] sm:text-lg font-bold text-[#2C6B59] tabular-nums whitespace-nowrap leading-tight">
                      {formatCurrency(summary.cashAsset)}
                    </div>
                    <div className="font-display text-[14.5px] sm:text-[15px] font-bold text-[#1F2A28] whitespace-nowrap leading-tight mt-0.5">
                      {t.cashOnHand}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenHappinessPanel}
                  className="min-w-0 px-2 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 text-center sm:text-left hover:bg-[#EBE4D8] transition-colors"
                >
                  <div className="flex h-6 w-6 sm:h-8 sm:w-8 shrink-0 items-center justify-center">
                    {summary.happiness <= 55 ? (
                      <span className="inline-flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#9F4B43] text-[#F5F1E8] shadow-sm">
                        <Frown className="h-4 w-4 sm:h-5 sm:w-5" />
                      </span>
                    ) : summary.happiness < 70 ? (
                      <span className="inline-flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#B5894A] text-[#F5F1E8] shadow-sm">
                        <Meh className="h-4 w-4 sm:h-5 sm:w-5" />
                      </span>
                    ) : (
                      <span className="inline-flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#2F6F5E] text-[#F5F1E8] shadow-sm">
                        <Smile className="h-4 w-4 sm:h-5 sm:w-5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`font-mono text-[16px] sm:text-xl font-extrabold tabular-nums whitespace-nowrap leading-tight ${
                        summary.happiness <= 55
                          ? 'text-[#8E322B]'
                          : summary.happiness < 70
                            ? 'text-[#9A6F32]'
                            : 'text-[#2C6B59]'
                      }`}
                    >
                      {summary.happiness}
                    </div>
                    <div className="font-display text-[14.5px] sm:text-[15px] font-bold text-[#1F2A28] whitespace-nowrap leading-tight mt-0.5">
                      {t.happinessLabel}
                    </div>
                  </div>
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* LOCKED SCROLL REGION — Content physically clips cleanly at top and bottom nav borders */}
        <div
          data-scroll-container
          className={`flex-1 min-h-0 flex flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain cf-scroll-area ${
            investmentSheetOpen ? 'max-sm:bg-[#293A37]' : ''
          }`}
        >
          {/* Active View Content */}
          <main
            className={`mx-auto w-full max-w-6xl ${
              investmentSheetOpen
                ? 'max-sm:p-0'
                : 'px-4 py-4 pb-6'
            } sm:px-6 lg:py-6 lg:pb-8`}
          >
          {activeSection === 'dashboard' && (
            <DashboardView
              game={game}
              summary={summary}
              settings={settings}
              onNextMonth={handleNextMonthClick}
              onPayMonthlyExpense={onPayMonthlyExpense}
              onNavigate={onChangeSection}
              onBuyHappiness={onBuyHappiness}
              onIgnoreHappinessCard={onIgnoreHappinessCard}
              onBuyPersonalAsset={onBuyPersonalAsset}
              onTogglePersonalAssetInsurance={onTogglePersonalAssetInsurance}
              onMarry={onMarry}
              onCompleteEducation={onCompleteEducation}
              onToggleInsurance={onToggleInsurance}
              onTryVenture={onTryVenture}
              onPlayLottery={onPlayLottery}
            />
          )}
          {activeSection === 'investments' && (
            <InvestmentMarketView
              game={game}
              summary={summary}
              language={lang}
              onBuyStock={onBuyStock}
              onSellStock={onSellStock}
              onBuyCrypto={onBuyCrypto}
              onSellCrypto={onSellCrypto}
              onInvestFixed={onInvestFixed}
              onRedeemFixed={onRedeemFixed}
              onWithdrawFixedAmount={onWithdrawFixedAmount}
              onWithdrawCategory={onWithdrawCategory}
              onBuyProperty={onBuyProperty}
              onSellProperty={onSellProperty}
              onNavigate={onChangeSection}
              onSheetOpenChange={setInvestmentSheetOpen}
            />
          )}
          {activeSection === 'properties' && (
            <PropertiesView
              game={game}
              summary={summary}
              language={lang}
              onBuyProperty={onBuyProperty}
              onSellProperty={onSellProperty}
            />
          )}
          {activeSection === 'businesses' && (
            <BusinessesView
              game={game}
              summary={summary}
              language={lang}
              onBuyBusiness={onBuyBusiness}
              onAutomateBusiness={onAutomateBusiness}
              onSellBusiness={onSellBusiness}
              onStartCustomBusiness={onStartCustomBusiness}
            />
          )}
          {(activeSection === 'loans' || activeSection === 'take_loan') && (
            <LoansView
              game={game}
              summary={summary}
              language={lang}
              mode={activeSection === 'take_loan' ? 'apply' : 'liabilities'}
              onApplyLoan={onApplyLoan}
              onRepayLoan={onRepayLoan}
            />
          )}
          {activeSection === 'credit_card' && (
            <CreditCardsView
              game={game}
              summary={summary}
              language={lang}
              onIssueCard={onIssueCreditCard}
              onDrawCard={onDrawCreditCard}
              onRepayCard={onRepayCreditCard}
              onIncreaseLimit={onIncreaseCreditCardLimit}
              onCancelCard={onCancelCreditCard}
            />
          )}
          {activeSection === 'events' && (
            <EventsView
              game={game}
              summary={summary}
              language={lang}
              ignoreEvents={Boolean(settings.ignoreEvents)}
              onResolveEvent={onResolveEvent}
              onDismissEvent={onDismissEvent}
              onIgnoreAllEvents={onIgnoreAllEvents}
              onToggleIgnoreEvents={onToggleIgnoreEvents}
            />
          )}
          {activeSection === 'reports' && (
            <ReportsView
              game={game}
              summary={summary}
              language={lang}
              onViewLastTurnSummary={onViewLastTurnSummary}
            />
          )}
          </main>
        </div>

        {/* MOBILE BOTTOM NAVIGATION BAR (< lg) — Flush edge-to-edge below scroll container */}
        <nav
          aria-label={t.shell.allSections}
          className={`lg:hidden shrink-0 w-full z-40 border-t border-white/12 bg-[#182522] shadow-[0_-6px_20px_rgba(8,14,12,0.5)] grid grid-cols-4 pt-1.5 pb-[calc(12px+env(safe-area-inset-bottom,0px))] ${
            investmentSheetOpen ? 'max-sm:hidden' : ''
          }`}
        >
        {[
          { id: 'dashboard' as NavSection, label: t.nav.dashboard, icon: Gem },
          { id: 'investments' as NavSection, label: t.nav.investments, icon: PiggyBank },
          { id: 'events' as NavSection, label: t.nav.events, icon: Flame },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center min-h-[46px] px-0.5 text-[12px] font-semibold transition-colors ${
                active ? 'text-[#F5F1E8]' : 'text-[#A8B8B2]/75 hover:text-[#F5F1E8]'
              }`}
            >
              {active && (
                <span className="absolute -top-1.5 inset-x-4 h-[2.5px] rounded-full bg-[#8CC7B0] shadow-[0_0_10px_rgba(140,199,176,0.65)]" aria-hidden="true" />
              )}
              <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-[#8CC7B0]' : 'text-[#A8B8B2]/75'}`} />
              <span className="mt-0.5 whitespace-nowrap leading-tight">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className={`relative flex flex-col items-center justify-center min-h-[46px] px-0.5 text-[12px] font-semibold transition-colors ${
            isDrawerSectionActive ? 'text-[#F5F1E8]' : 'text-[#A8B8B2]/75 hover:text-[#F5F1E8]'
          }`}
        >
          {isDrawerSectionActive && (
            <span className="absolute -top-1.5 inset-x-4 h-[2.5px] rounded-full bg-[#8CC7B0] shadow-[0_0_10px_rgba(140,199,176,0.65)]" aria-hidden="true" />
          )}
          <Rocket className={`h-5 w-5 shrink-0 ${isDrawerSectionActive ? 'text-[#8CC7B0]' : 'text-[#A8B8B2]/75'}`} />
          <span className="mt-0.5 whitespace-nowrap leading-tight">{t.common.more}</span>
        </button>
        </nav>
      </div>

      {/* FULL-PAGE ALL-SECTIONS NAVIGATION SCREEN (< lg) */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.shell.allSections}
          className="lg:hidden fixed inset-0 z-50 flex flex-col w-full h-[100dvh] bg-[#182522] text-[#F5F1E8] overflow-hidden"
        >
          <CrimsonAmbientBg />
          {/* Top Header — Flush solid deep pine */}
          <div className="relative z-10 shrink-0 flex items-center justify-between px-5 py-4 border-b border-white/12 bg-[#182522] text-[#F5F1E8] shadow-[0_6px_20px_rgba(8,14,12,0.45)]">
            <div>
              <h3 className="font-display text-xl font-bold text-[#F5F1E8]">
                {translatedProfessionName}
              </h3>
              <div className="font-mono text-xs sm:text-sm font-semibold text-[#D4B47A] mt-0.5">
                {formatCurrency(summary.cashAsset)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-white/15 bg-white/8 text-[#F5F1E8] hover:bg-[#2F6F5E] hover:border-[#8CC7B0] transition-colors"
              aria-label={t.shell.closeMenuAria}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Main Full-Page Stacked List */}
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto cf-scroll-area px-4 py-5 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <div
                className={`px-1 text-xs font-semibold text-[#8CC7B0] ${
                  lang === 'bn' ? 'tracking-normal' : 'uppercase tracking-[0.18em]'
                }`}
              >
                {t.shell.allSections}
              </div>
              <div className="space-y-2.5">
                {mobileDrawerItems.map((item, idx) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  const iconColors = [
                    'text-[#8CC7B0]',
                    'text-[#D4B47A]',
                    'text-[#A5C4D4]',
                    'text-[#9CC9A8]',
                    'text-[#D9A7A0]',
                    'text-[#C7B8D6]',
                  ];
                  const iconTint = active ? 'text-[#F8F5EF]' : iconColors[idx % iconColors.length];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`flex w-full min-h-[56px] items-center justify-between rounded-2xl border px-4 py-3 text-base font-semibold transition-all shadow-[0_8px_22px_rgba(18,28,26,0.28)] ${
                        active
                          ? 'border-[#8CC7B0]/60 bg-[#2F6F5E] text-[#F8F5EF] shadow-[0_8px_22px_rgba(18,28,26,0.35)]'
                          : 'border-white/12 bg-[#2B3F3B]/92 text-[#F5F1E8] hover:border-[#8CC7B0]/55 hover:bg-[#354E48]'
                      }`}
                    >
                      <span className="flex items-center gap-3.5 min-w-0">
                        <Icon className={`h-5 w-5 shrink-0 ${iconTint}`} />
                        <span className="leading-snug">{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="border-t border-white/10 pt-4 pb-[calc(18px+env(safe-area-inset-bottom,0px))] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onOpenSettings();
                  }}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#2B3F3B] hover:bg-[#354E48] text-sm font-bold text-[#F5F1E8] shadow-sm transition-colors"
                >
                  <Settings className="h-4 w-4 text-[#8CC7B0]" />
                  {t.settings}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onReturnToMenu();
                  }}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#2B3F3B] hover:bg-[#354E48] text-sm font-bold text-[#F5F1E8] shadow-sm transition-colors"
                >
                  <Home className="h-4 w-4 text-[#D4B47A]" />
                  {t.victory.mainMenuBtn}
                </button>
              </div>

              <div className="flex justify-center pt-1">
                <PWAInstallButton language={lang} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
