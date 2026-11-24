import React from 'react';
import { IconSearch, IconBell, IconCalendar } from './Icons';

function Header() {
  const todayStr = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date());

  return (
    <header className="main-header">
      <div className="header-left">
        <div className="header-search-bar">
          <IconSearch size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Rechercher une parcelle, un traitement, une maladie..."
          />
        </div>
      </div>

      <div className="header-right">
        <button className="header-alert-btn" title="3 nouvelles alertes">
          <IconBell size={18} color="#0f172a" />
          <span className="header-badge-count">3</span>
        </button>

        <div className="header-date-dropdown">
          <IconCalendar size={15} color="#0f172a" />
          <span>{todayStr}</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
