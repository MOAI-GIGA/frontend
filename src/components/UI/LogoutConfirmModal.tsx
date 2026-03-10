import React from 'react';
import { MdClose, MdLogout } from 'react-icons/md';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  user?: string | null;
}

const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  user,
}) => {
  if (!isOpen) return null;

  return (
    <div className="logout-modal-overlay" onClick={onCancel}>
      <div className="logout-modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="logout-modal-header">
          <h2 className="logout-modal-title">Confirm Logout</h2>
          <button className="logout-modal-close" onClick={onCancel} title="Cancel">
            <MdClose size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="logout-modal-body">
          <p className="logout-modal-text">
            {user
              ? `Are you sure you want to logout, ${user}?`
              : 'Are you sure you want to logout?'}
          </p>
          <p className="logout-modal-hint">
            You will need to sign in again to access the application.
          </p>
        </div>

        {/* Footer */}
        <div className="logout-modal-footer">
          <button className="logout-modal-cancel-button" onClick={onCancel}>
            Cancel
          </button>
          <button className="logout-modal-confirm-button" onClick={onConfirm}>
            <MdLogout size={16} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutConfirmModal;
