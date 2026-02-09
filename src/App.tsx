import React, { useState, useEffect } from 'react';
import { MapContainer } from './components/Map';
import { LoginModal } from './components/UI';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLogin, setShowLogin] = useState(true);
  const [user, setUser] = useState<string | null>(null);
  
  useEffect(() => {
    const savedAuth = localStorage.getItem('giga-auth');
    const savedUser = localStorage.getItem('giga-user');
    if (savedAuth === 'true' && savedUser) {
      setIsAuthenticated(true);
      setUser(savedUser);
      setShowLogin(false);
    }
  }, []);

  const handleLogin = (username: string, password: string) => {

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
      {/* Login Modal */}
      <LoginModal 
      isOpen={showLogin} onLogin={handleLogin} onClose={handleLogout} />
      {/* Map Container */}
      <div className={`app-content ${!isAuthenticated ? 'app-blurred' : ''}`}>
      <MapContainer />
      </div>
      {isAuthenticated && (
        <button className="logout-button" onClick={handleLogout} title={`Cerrar sesión de ${user}`}>
          {user} | Logout
        </button>
      )}
    </div>
  );
}

export default App;
