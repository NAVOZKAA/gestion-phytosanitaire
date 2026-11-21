import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  IconDashboard,
  IconCulture,
  IconMaladie,
  IconTraitement,
  IconApplication,
  IconHistorique,
  IconAlerte,
  IconUsers,
  IconLogout,
  IconLogo
} from './Icons';

function Sidebar() {
  const navigate = useNavigate();
  const rawUser = localStorage.getItem('user');
  const user = rawUser ? JSON.parse(rawUser) : null;
  const isAdmin = user && user.role === 'admin';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo-badge">
          <IconLogo size={22} color="#22c55e" />
        </div>
        <div className="brand-text">
          <span className="brand-title">AgriPhyto</span>
          <span className="brand-subtitle">Gestion Phytosanitaire</span>
        </div>
      </div>

      <div className="sidebar-section-title">Navigation Principale</div>

      <nav className="sidebar-nav">
        <NavLink
          to="/"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          end
        >
          <span className="nav-icon"><IconDashboard size={18} /></span>
          <span className="nav-label">Tableau de bord</span>
        </NavLink>

        <NavLink
          to="/cultures"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconCulture size={18} /></span>
          <span className="nav-label">Cultures</span>
        </NavLink>

        <NavLink
          to="/maladies"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconMaladie size={18} /></span>
          <span className="nav-label">Maladies & Ravageurs</span>
        </NavLink>

        <NavLink
          to="/traitements"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconTraitement size={18} /></span>
          <span className="nav-label">Traitements</span>
        </NavLink>

        <NavLink
          to="/alertes"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconAlerte size={18} /></span>
          <span className="nav-label">Alertes Sanitaires</span>
        </NavLink>

        <div className="sidebar-section-title">Interventions Terrain</div>

        <NavLink
          to="/applications"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconApplication size={18} /></span>
          <span className="nav-label">Applications</span>
        </NavLink>

        <NavLink
          to="/historiques"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          <span className="nav-icon"><IconHistorique size={18} /></span>
          <span className="nav-label">Registre Historique</span>
        </NavLink>

        {isAdmin && (
          <>
            <div className="sidebar-section-title">Administration</div>
            <NavLink
              to="/users"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <span className="nav-icon"><IconUsers size={18} /></span>
              <span className="nav-label">Utilisateurs & Rôles</span>
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-logout-btn" onClick={handleLogout} title="Déconnexion du système">
          <IconLogout size={16} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
