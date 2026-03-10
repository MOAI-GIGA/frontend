import React from 'react';
import { MdClose } from 'react-icons/md';

interface ConnectedSchoolsBannerProps {
  count: number;
  scoringAverage: number;
  isVisible: boolean;
  onClose: () => void;
}

const ConnectedSchoolsBanner: React.FC<ConnectedSchoolsBannerProps> = ({
  count,
  scoringAverage,
  isVisible,
  onClose,
}) => {
  if (!isVisible || count <= 0) return null;

  return (
    <div className="connected-schools-banner">
      <div className="connected-schools-banner-icon">
        <img
          src="/icons/house.svg"
          alt="Schools"
          style={{
            width: '20px',
            height: '20px',
            /* Este filtro exacto convierte el color negro a #2563eb */
            filter:
              'invert(34%) sepia(82%) saturate(3475%) hue-rotate(210deg) brightness(96%) contrast(95%)',
          }}
        />
      </div>
      <span className="connected-schools-banner-text">
        New <strong>{count}</strong> schools connected! &nbsp;·&nbsp; Average score:{' '}
        <strong>{(scoringAverage * 100).toFixed(0)}%</strong>
      </span>
      <button
        className="connected-schools-banner-close"
        onClick={onClose}
        title="Dismiss"
        aria-label="Dismiss notification"
      >
        <MdClose size={16} />
      </button>
    </div>
  );
};

export default ConnectedSchoolsBanner;
