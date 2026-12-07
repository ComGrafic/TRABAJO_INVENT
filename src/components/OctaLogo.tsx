import React from 'react';

interface OctaLogoProps {
  className?: string;
  compact?: boolean;
}

export const OctaLogo: React.FC<OctaLogoProps> = ({ className = '', compact = false }) => {
  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <polygon
          points="11,2 25,2 34,11 34,25 25,34 11,34 2,25 2,11"
          fill="#1A365D"
        />
        <polygon
          points="13.5,8 22.5,8 28,13.5 28,22.5 22.5,28 13.5,28 8,22.5 8,13.5"
          stroke="#D6E3FF"
          strokeWidth="2"
          fill="none"
        />
        <circle cx="18" cy="18" r="3.5" fill="#EA580C" />
      </svg>
      <span className="font-display font-bold tracking-tight text-light-primary text-lg leading-none">
        OCTA
      </span>
    </div>
  );
};
