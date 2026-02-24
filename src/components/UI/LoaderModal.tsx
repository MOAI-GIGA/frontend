import React from 'react';

interface LoaderModalProps {
  isVisible: boolean;
  message?: string;
}

const LoaderModal: React.FC<LoaderModalProps> = ({ 
  isVisible, 
  message = 'Loading...' 
}) => {
  if (!isVisible) return null;

  return (
    <div className="loader-modal-overlay">
      <div className="loader-modal-content">
        <div className="loader-spinner" />
        <p className="loader-message">{message}</p>
      </div>
    </div>
  );
};

export default LoaderModal;
