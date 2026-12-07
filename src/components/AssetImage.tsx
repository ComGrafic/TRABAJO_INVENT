import React, { useState } from 'react';

interface AssetImageProps {
  src?: string;
  alt: string;
  className?: string;
  icon?: string;
}

export const AssetImage: React.FC<AssetImageProps> = ({
  src,
  alt,
  className = '',
  icon = 'inventory_2',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-light-primary-container/60 to-light-surface-container text-light-primary ${className}`}
      >
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          {icon}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
