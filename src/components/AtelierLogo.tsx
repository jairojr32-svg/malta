import React, { useId } from 'react';

interface AtelierLogoProps {
  isLight?: boolean;
  className?: string;
}

/**
 * Emblema puro da Maison Atelier by Malta (sem texto):
 * Cartela barroca chanfrada + monograma escultórico entrelaçado A·M em ouro metálico vetorial.
 */
export const AtelierLogo: React.FC<AtelierLogoProps> = ({ isLight = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `malta-gold-${uid}`;

  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`h-[33px] w-[33px] shrink-0 select-none ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          {isLight ? (
            <>
              <stop offset="0%" stopColor="#A67E38" />
              <stop offset="50%" stopColor="#7A5922" />
              <stop offset="100%" stopColor="#4F3812" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F5E1A8" />
              <stop offset="48%" stopColor="#CFA759" />
              <stop offset="100%" stopColor="#8E6A2A" />
            </>
          )}
        </linearGradient>
      </defs>

      {/* Moldura barroca octogonal chanfrada externa */}
      <path
        d="M10.5 3.5H33.5L40.5 10.5V33.5L33.5 40.5H10.5L3.5 33.5V10.5L10.5 3.5Z"
        stroke={`url(#${gradId})`}
        strokeWidth="1.45"
      />

      {/* Friso interno delicado com ornamentos nos 4 cantos */}
      <path
        d="M12.2 6.8H31.8L37.2 12.2V31.8L31.8 37.2H12.2L6.8 31.8V12.2L12.2 6.8Z"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="0.85"
      />

      {/* 4 pontos de joalheria nos eixos cardeais */}
      <path d="M22 8.8L23.2 10.4L22 12L20.8 10.4L22 8.8Z" fill={`url(#${gradId})`} />
      <circle cx="22" cy="34.2" r="1.05" fill={`url(#${gradId})`} opacity="0.85" />

      {/* Monograma M escultórico com serifas clássicas */}
      <path
        d="M11.6 30.2V15.4L22 25.8L32.4 15.4V30.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Serifas horizontais sutis nos pés do M */}
      <path
        d="M9.8 30.2H13.6M30.4 30.2H34.2M10.2 15.4H12.8M31.2 15.4H33.8"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* A renascentista dourado entrelaçado no eixo central */}
      <path
        d="M16.4 30.2L22 16.4L27.6 30.2"
        stroke={`url(#${gradId})`}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.6 25.6H25.4"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};
