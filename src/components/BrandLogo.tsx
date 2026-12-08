import React, { useState } from 'react';

const LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-11-24_at_16.16.58_ea517f93.jpeg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm' }) => {
  const [imgError, setImgError] = useState(false);

  const boxClass =
    size === 'lg'
      ? 'w-24 h-24 rounded-2xl'
      : size === 'md'
        ? 'w-14 h-14 rounded-xl'
        : 'w-11 h-11 rounded-lg';

  if (imgError) {
    return (
      <span
        className={`${boxClass} inline-flex items-center justify-center bg-amber-50 border border-amber-200 font-display font-extrabold text-amber-700 shrink-0`}
      >
        Б
      </span>
    );
  }

  return (
    <span
      className={`${boxClass} inline-flex items-center justify-center overflow-hidden bg-white border border-stone-200/80 shrink-0`}
    >
      <img
        src={LOGO_SRC}
        alt="Логотип БҮРКІТ оқу орталығы"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover object-[50%_51.5%] scale-[1.62]"
      />
    </span>
  );
};
