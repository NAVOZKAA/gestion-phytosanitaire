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

function Sidebar() {
  const navigate = useNavigate();
  const rawUser = localStorage.getItem('user');
  const user = rawUser ? JSON.parse(rawUser) : null;
  const isAdmin = user && user.role === 'admin';
  const userName = user?.name || 'Mohamed Noureddine';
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
      <div className="sidebar-brand">
        <div className="brand-logo-badge">
          <IconLogo size={32} />
        </div>
        <div className="brand-text">
          <span className="brand-title">PhytoGestion</span>
          <span className="brand-subtitle">Cultivons en sécurité</span>
        </div>
      </div>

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
          <span className="nav-badge-count">3</span>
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

      <div className="sidebar-promo-card">
        <div className="promo-tag">
          <IconCheck size={11} color="#ffffff" />
          <span>Éco-responsable</span>
        </div>
        <p className="promo-title">Une agriculture plus saine et durable</p>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user-brief">
          <div className="sidebar-avatar-circle">{initials}</div>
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
    </aside>
  );
}

export default Sidebar;
