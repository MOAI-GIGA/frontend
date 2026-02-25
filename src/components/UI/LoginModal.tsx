import React, { useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onLogin: (username: string, password: string) => void;
  onClose: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onLogin, onClose }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Validación simple
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      setIsLoading(false);
      return;
    }

    try {
      // Simulación de login - puedes cambiar por tu lógica de autenticación
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Credenciales por defecto (cambiar por tu sistema real)
      if (username === 'admin' && password === 'giga2026') {
        onLogin(username, password);
        setUsername('');
        setPassword('');
      } else {
        setError('Incorrect credentials');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setUsername('');
    setPassword('');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="login-modal-overlay">
      <div className="login-modal-backdrop" onClick={handleClose} />
      
      <div className="login-modal-container">
        <div className="login-modal-header">
          <div className="login-modal-logos">
            <img src="/img/giga_logo.png" alt="GIGA" className="login-modal-logo login-modal-logo-white" />
            <span className="login-modal-logo-separator">|</span>
            <img src="/img/moai_logo.jpg" alt="MOAI" className="login-modal-logo" />
          </div>
          <h2 className="login-modal-title">Access Control</h2>
        </div>

        <form onSubmit={handleSubmit} className="login-modal-form">
          <div className="login-form-group">
            <label htmlFor="username" className="login-form-label">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="login-form-input"
              placeholder="Enter your username"
              disabled={isLoading}
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="password" className="login-form-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-form-input"
              placeholder="Enter your password"
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="login-error-message">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-submit-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="login-loading-content">
                <span className="login-spinner"></span>
                Logging in...
              </span>
            ) : (
              'Log In'
            )}
          </button>
        </form>

      </div>
    </div>
  );
};

export default LoginModal;