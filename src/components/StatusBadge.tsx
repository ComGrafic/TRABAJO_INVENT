import React from 'react';
import type { AssetStatus } from '../types';

interface StatusBadgeProps {
  status: AssetStatus;
  showDot?: boolean;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showDot = false,
  size = 'sm',
}) => {
  const config: Record<AssetStatus, { container: string; dot: string }> = {
    Disponible: {
      container: 'bg-success-container text-on-success-container',
      dot: 'bg-success',
    },
    Asignado: {
      container: 'bg-info-container text-on-info-container',
      dot: 'bg-info',
    },
    Mantenimiento: {
      container: 'bg-warning-container text-on-warning-container',
      dot: 'bg-warning',
    },
    'Dado de baja': {
      container: 'bg-light-error-container text-light-on-error-container',
      dot: 'bg-light-error',
    },
  };

  const styles = config[status] || config.Disponible;
  const pad = size === 'md' ? 'px-3 py-1 text-label-md' : 'px-2.5 py-0.5 text-label-sm';

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full font-label whitespace-nowrap shrink-0 ${pad} ${styles.container}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />}
      <span>{status}</span>
    </span>
  );
};
