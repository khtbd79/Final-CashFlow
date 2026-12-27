import React from 'react';
import { RealEstateTierId } from '../../types/game';
import isoEconomyImg from '../../assets/images/iso_re_economy.webp?inline';
import isoStandardImg from '../../assets/images/iso_re_standard.webp?inline';
import isoPremiumImg from '../../assets/images/iso_re_premium.webp?inline';
import isoLuxuryImg from '../../assets/images/iso_re_luxury.webp?inline';

export const REAL_ESTATE_ISO_ASSETS: string[] = [
  isoEconomyImg,
  isoStandardImg,
  isoPremiumImg,
  isoLuxuryImg,
];

const REAL_ESTATE_TIER_IMAGES: Record<RealEstateTierId, string> = {
  economy: isoEconomyImg,
  standard: isoStandardImg,
  premium: isoPremiumImg,
  luxury: isoLuxuryImg,
};

interface RealEstateArchitectureProps {
  tier: RealEstateTierId;
  className?: string;
}

/**
 * 3D isometric miniature architectural models matching the app's Calm Eucalyptus
 * (#2F6F5E), Warm Linen (#F5F1E8 / #EAE0D4), reflective sage-teal glass, and
 * subtle brushed bronze (#B88E4F) palette.
 * Pre-optimized to compact WebP (~11-16 KB each) and eagerly preloaded on mount.
 */
export const RealEstateArchitecture: React.FC<RealEstateArchitectureProps> = ({
  tier,
  className = 'w-36 h-36',
}) => {
  const src = REAL_ESTATE_TIER_IMAGES[tier] ?? isoEconomyImg;
  return (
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
        className="w-full h-full object-cover scale-[1.04] select-none pointer-events-none"
      />
    </div>
  );
};
