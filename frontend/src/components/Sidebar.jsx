import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  IconDashboard,
  IconParcelle,
  IconSpray,
  IconTraitement,
  IconMaladie,
  IconAlerte,
  IconHistorique,
  IconUsers,
  IconLogout,
  IconLogo,
  IconCheck
} from './Icons';

function Sidebar({ unreadCount = 0 }) {
  const navigate = useNavigate();
  const rawUser = localStorage.getItem('user');
  const user = rawUser ? JSON.parse(rawUser) : null;
  const isAdmin = user && user.role === 'admin';
  const userName = user?.name || 'Directeur Exploitation';
  const userRole = user?.role === 'admin' ? 'Administrateur' : 'Technicien';
  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      {/* VAGUE SVG ORGANIQUE SUR LA BORDURE DROITE AVEC LISERÉ VERT FLUO */}
      <svg
        className="sidebar-wave-divider"
        viewBox="0 0 50 1000"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Prolongation bleu nuit fusionnée avec le sidebar */}
        <path
          d="M0,0 L24,0 C42,160 48,260 26,450 C8,620 22,780 44,1000 L0,1000 Z"
          fill="#07162c"
        />
        {/* Liseré vert vibrant organique (#84cc16) */}
        <path
          d="M24,0 C42,160 48,260 26,450 C8,620 22,780 44,1000"
          stroke="#84cc16"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Touche d'accentuation verte en haut */}
        <path
          d="M24,0 C32,30 40,45 48,0 Z"
          fill="#84cc16"
        />
      </svg>

      {/* BRAND LOGO */}
      <div className="sidebar-brand">
        <div className="brand-logo-badge">
          <IconLogo size={32} color="#84cc16" />
        </div>
        <div className="brand-text">
          <span className="brand-title">Gestion</span>
          <span className="brand-subtitle">Phytosanitaire</span>
        </div>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="sidebar-nav">
        <NavLink
          to="/"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          end
        >
          <span className="nav-icon"><IconDashboard size={18} /></span>
          <span className="nav-label">Dashboard</span>
        </NavLink>

        <NavLink
          to="/cultures"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconParcelle size={18} /></span>
          <span className="nav-label">Parcelles</span>
        </NavLink>

        <NavLink
          to="/applications"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconSpray size={18} /></span>
          <span className="nav-label">Traitements</span>
        </NavLink>

        <NavLink
          to="/traitements"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconTraitement size={18} /></span>
          <span className="nav-label">Produits Phyto</span>
        </NavLink>

        <NavLink
          to="/maladies"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconMaladie size={18} /></span>
          <span className="nav-label">Observations</span>
        </NavLink>

        <NavLink
          to="/alertes"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconAlerte size={18} /></span>
          <span className="nav-label">Alertes</span>
          {unreadCount > 0 && <span className="nav-badge-count">{unreadCount}</span>}
        </NavLink>

        <NavLink
          to="/historiques"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconHistorique size={18} /></span>
          <span className="nav-label">Rapports</span>
        </NavLink>

        {isAdmin && (
          <NavLink
            to="/users"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            <span className="nav-icon"><IconUsers size={18} /></span>
            <span className="nav-label">Paramètres</span>
          </NavLink>
        )}
      </nav>

      {/* CARTE ÉCO-RESPONSABLE */}
      <div className="sidebar-promo-card">
        <div className="promo-tag">
          <IconCheck size={11} color="#07162c" />
          <span>Éco-responsable</span>
        </div>
        <p className="promo-title">Une agriculture plus saine et durable</p>
      </div>

      {/* USER FOOTER & DÉCONNEXION */}
      <div className="sidebar-footer">
        <div className="sidebar-user-brief">
          <div className="sidebar-avatar-circle">{initials || 'DE'}</div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{userName}</span>
            <span className="sidebar-user-role">{userRole}</span>
          </div>
        </div>

        <button className="sidebar-logout-btn" onClick={handleLogout} title="Déconnexion">
          <IconLogout size={15} />
          <span>Déconnexion</span>
        </button>
      </div>

      {/* Décoration feuille de fond en bas à gauche */}
      <div className="sidebar-corner-leaf" aria-hidden="true">
        <IconLogo size={120} color="#84cc16" />
      </div>
    </aside>
  );
}

export default Sidebar;
