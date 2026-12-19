import { useNavigate } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { getApiError } from '../services/api';

export default function Header({ title, onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setLogoutError('');
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      setLogoutError(getApiError(error));
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="app-header">
      <div className="header-heading">
        <button
          className="icon-button mobile-menu-button"
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>
        <div>
          <p className="eyebrow">Internship application manager</p>
          <h1>{title}</h1>
        </div>
      </div>
      <div className="header-actions">
        {logoutError && <span className="form-error" role="alert">{logoutError}</span>}
        <div className="header-user">
          <span className="avatar" aria-hidden="true">
            {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
          </span>
          <span className="header-user-name">{user?.name || user?.email || 'Your account'}</span>
        </div>
        <button className="button button-quiet header-logout" type="button" onClick={handleLogout} disabled={isLoggingOut}>
          <LogOut size={17} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </header>
  );
}
