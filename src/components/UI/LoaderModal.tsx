import React from 'react';

interface LoaderModalProps {
  isVisible: boolean;
  message?: string;
}

const LoaderModal: React.FC<LoaderModalProps> = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className="loader-modal-overlay">
      <div className="loader-modal-content">
        <div className="loader-logo-container">
          <div className="loader-track">
            <div className="loader-track-line" />
          </div>
          <img
            src="/img/isotipo_giga.png"
            alt="GIGA"
            className="loader-logo loader-logo-giga"
          />
          <img
            src="/img/isotipo_moai.png"
            alt="MOAI"
            className="loader-logo loader-logo-moai"
          />
        </div>
      </div>
    </div>
  );
};

export default LoaderModal;
