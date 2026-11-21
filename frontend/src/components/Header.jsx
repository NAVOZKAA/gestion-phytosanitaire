import React from 'react';
import { IconLogo, IconShield } from './Icons';

function Header() {
  const rawUser = localStorage.getItem('user');
  const user = rawUser ? JSON.parse(rawUser) : null;
  const userName = user?.name || 'Administrateur';
  const userEmail = user?.email || 'admin@agriphyto.com';
  const userRole = user?.role === 'admin' ? 'Administrateur' : 'Technicien';

  const todayStr = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date());

  return (
    <header className="main-header">
      <div className="header-left">
        <div className="system-status-indicator">
          <span className="status-dot-pulse"></span>
          <span className="status-text">Station Agro-Connectée : Active</span>
        </div>
        <span className="header-date-badge">
          {todayStr.charAt(0).toUpperCase() + todayStr.slice(1)}
        </span>
      </div>

      <div className="header-right">
        <div className="user-profile-widget">
          <div className="user-avatar-initials">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="user-meta">
            <span className="user-full-name">{userName}</span>
            <span className="user-role-label">
              <IconShield size={10} />
              {userRole}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
