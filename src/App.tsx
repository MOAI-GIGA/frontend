import { useState } from 'react';
import { MapContainer } from './components/Map';
import { LoginModal } from './components/UI';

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

  const handleLogin = (username: string) => {
    localStorage.setItem('giga-auth', 'true');
    localStorage.setItem('giga-user', username);
    setIsAuthenticated(true);
    setUser(username);
    setShowLogin(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('giga-auth');
    localStorage.removeItem('giga-user');
    setIsAuthenticated(false);
    setUser(null);
    setShowLogin(true);
  };

  return (
    <div className="App">
      <LoginModal isOpen={showLogin} onLogin={handleLogin} onClose={handleLogout} />
      <div className={`app-content ${!isAuthenticated ? 'app-blurred' : ''}`}>
        <MapContainer />
      </div>
      {isAuthenticated && (
        <button className="logout-button" onClick={handleLogout} title={`Sign out (${user})`}>
          {user} | Logout
        </button>
      )}
    </div>
  );
}

export default App;
