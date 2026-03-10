import { useState } from 'react';
import { MapContainer } from './components/Map';
import { LoginModal, InfoModal, LogoutConfirmModal } from './components/UI';
import { MdInfo } from 'react-icons/md';

/** Restore persisted auth session from localStorage. */
function getInitialAuth() {
  const savedAuth = localStorage.getItem('giga-auth');
  const savedUser = localStorage.getItem('giga-user');
  return savedAuth === 'true' && savedUser ? { authenticated: true, user: savedUser } : null;
}

function App() {
  const initial = getInitialAuth();
  const [isAuthenticated, setIsAuthenticated] = useState(!!initial);
  const [showLogin, setShowLogin] = useState(!initial);
  const [user, setUser] = useState<string | null>(initial?.user ?? null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogin = (username: string) => {
    localStorage.setItem('giga-auth', 'true');
    localStorage.setItem('giga-user', username);
    setIsAuthenticated(true);
    setUser(username);
    setShowLogin(false);
    // Mostrar modal de información después del login
    setShowInfoModal(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('giga-auth');
    localStorage.removeItem('giga-user');
    setIsAuthenticated(false);
    setUser(null);
    setShowLogin(true);
  };

  const handleLogoutConfirm = () => {
    handleLogout();
    setShowLogoutConfirm(false);
  };

  return (
    <div className="App">
      <LoginModal isOpen={showLogin} onLogin={handleLogin} onClose={handleLogout} />
      <InfoModal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} />
      <LogoutConfirmModal
        isOpen={showLogoutConfirm}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        user={user}
      />
      <div className={`app-content ${!isAuthenticated ? 'app-blurred' : ''}`}>
        <MapContainer 
          onLogout={() => setShowLogoutConfirm(true)}
          onShowInfo={() => setShowInfoModal(true)}
          user={user}
        />
      </div>
      {isAuthenticated && (
        <div className="admin-header">
          <button className="logout-button" onClick={handleLogout} title={`Sign out (${user})`}>
            {user} | Logout
          </button>
          <button
            className="info-button"
            onClick={() => setShowInfoModal(true)}
            title="Help & Information"
          >
            <MdInfo size={20} />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
