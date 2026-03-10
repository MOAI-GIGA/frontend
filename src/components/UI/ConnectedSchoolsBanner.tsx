import React from 'react';
import { MdHome, MdClose } from 'react-icons/md';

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
        <MdHome size={20} />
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
