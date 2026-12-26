import React from 'react';
import actorImg from '../../assets/images/char_actor.webp';
import bankerImg from '../../assets/images/char_banker_1795407453116.webp';
import businessOwnerImg from '../../assets/images/char_business_owner_1795407486713.webp';
import doctorImg from '../../assets/images/char_doctor_1795407452094.webp';
import engineerImg from '../../assets/images/char_engineer_1795407452483.webp';
import freelancerImg from '../../assets/images/char_freelancer_1795407666907.webp';
import govtEmployeeImg from '../../assets/images/char_govt_employee_1795407452891.webp';
import lawyerImg from '../../assets/images/char_lawyer_1795407451689.webp';
import officeClerkImg from '../../assets/images/char_office_clerk_1795407452406.webp';
import softwareDevImg from '../../assets/images/char_software_dev_1795407453037.webp';
import teacherImg from '../../assets/images/char_teacher_1795407453109.webp';

interface ProfessionAvatarProps {
  professionId: string;
  className?: string;
}

const PROFESSION_PORTRAITS: Record<string, string> = {
  office_clerk: officeClerkImg,
  doctor: doctorImg,
  actor: actorImg,
  software_developer: softwareDevImg,
  teacher: teacherImg,
  engineer: engineerImg,
  government_employee: govtEmployeeImg,
  business_owner: businessOwnerImg,
  lawyer: lawyerImg,
  banker: bankerImg,
  freelancer: freelancerImg,
};

let portraitsPreloaded = false;
const decodedPortraitCache: HTMLImageElement[] = [];

/**
 * Eagerly preloads and decodes all 10 transparent profession portraits so swiping
 * between professions is instantaneous with zero flicker or decoding lag.
 */
export function preloadProfessionPortraits(): void {
  if (portraitsPreloaded || typeof window === 'undefined') return;
  portraitsPreloaded = true;
  Object.values(PROFESSION_PORTRAITS).forEach((url) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    decodedPortraitCache.push(img);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  });
}

/**
 * Transparent 3D character portraits for each of the 10 playable professions.
 * Background is removed to true alpha transparency so every portrait sits directly on its card background.
 */
export const ProfessionAvatar: React.FC<ProfessionAvatarProps> = ({
  professionId,
  className = 'w-48 h-48',
}) => {
  const src = PROFESSION_PORTRAITS[professionId] ?? officeClerkImg;

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      className={`${className} object-contain object-bottom select-none [filter:saturate(0.92)_contrast(0.98)_brightness(0.98)]`}
    />
  );
};
