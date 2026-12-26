import React from 'react';
import { getT } from '../../data/i18n';
import { LanguageCode } from '../../types/game';

export const CashflowLogo: React.FC<{
  className?: string;
  language?: LanguageCode;
  variant?: 'light' | 'dark';
}> = ({ className = 'w-48 h-10', language = 'en', variant = 'light' }) => {
  const t = getT(language);
  const isBangla = language === 'bn';
  const textColor = variant === 'dark' ? '#1F2A28' : '#F5F1E8';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`} aria-label={t.logoText}>
      <span
        className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg shadow-[0_4px_14px_rgba(201,164,107,0.3)]"
        style={{
          background: 'linear-gradient(135deg, #D0AD74 0%, #9E7B47 100%)',
        }}
      >
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 sm:h-5 sm:w-5" fill="none" aria-hidden="true">
          <path
            d="M4 16l5-5 4 4 7-7"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 8h5v5"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={`font-display leading-none whitespace-nowrap ${
          isBangla
            ? 'text-[19px] sm:text-[21px] font-bold tracking-normal'
            : 'text-[17px] sm:text-[19px] font-extrabold uppercase tracking-[0.06em]'
        }`}
        style={{ color: textColor }}
      >
        {isBangla ? 'ক্যাশফ্লো' : 'CASHFLOW'}
      </span>
    </div>
  );
};
