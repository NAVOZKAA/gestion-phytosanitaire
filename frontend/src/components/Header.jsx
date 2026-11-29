import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  IconSearch,
  IconBell,
  IconCalendar,
  IconCheck,
  IconClose,
  IconSprout,
  IconTraitement,
  IconMaladie,
  IconApplication,
  IconChevronRight
} from './Icons';

function Header({ unreadAlerts = [], onRefreshAlerts }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [markingId, setMarkingId] = useState(null);
  const [catalog, setCatalog] = useState({
    cultures: [],
    traitements: [],
    maladies: [],
    applications: [],
    loaded: false
  });

  const searchRef = useRef(null);
  const notifRef = useRef(null);

  const todayStr = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date());

  const loadSearchCatalog = async () => {
    try {
      const [culRes, trtRes, malRes, appRes] = await Promise.all([
        axios.get('http://localhost:8000/api/cultures'),
        axios.get('http://localhost:8000/api/traitements'),
        axios.get('http://localhost:8000/api/maladies'),
        axios.get('http://localhost:8000/api/applications')
      ]);
      setCatalog({
        cultures: culRes.data || [],
        traitements: trtRes.data || [],
        maladies: malRes.data || [],
        applications: appRes.data || [],
        loaded: true
      });
    } catch {
      // Keep existing catalog if request fails
    }
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleSearchFocus = () => {
    setSearchOpen(true);
    setNotifOpen(false);
    if (!catalog.loaded) {
      loadSearchCatalog();
    }
  };

  const handleMarkAlertRead = async (e, id) => {
    e.stopPropagation();
    try {
      setMarkingId(id);
      await axios.patch(`http://localhost:8000/api/alertes/${id}/read`);
      if (onRefreshAlerts) await onRefreshAlerts();
      window.dispatchEvent(new Event('alerts-updated'));
    } finally {
      setMarkingId(null);
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const results = [];

  if (q.length > 0) {
    catalog.cultures.forEach((c) => {
      if (`${c.nom} ${c.type}`.toLowerCase().includes(q)) {
        results.push({
          key: `culture-${c.id}`,
          category: 'Parcelle',
          badgeClass: 'green',
          title: c.nom,
          subtitle: `${c.type} • ${c.surface} ha`,
          path: '/cultures',
          icon: <IconSprout size={15} color="#16a34a" />
        });
      }
    });

    catalog.traitements.forEach((t) => {
      const nom = t.nom_commercial || t.nom || '';
      const matiere = t.matiere_active || t.produit || '';
      if (`${nom} ${matiere}`.toLowerCase().includes(q)) {
        results.push({
          key: `traitement-${t.id}`,
          category: 'Produit',
          badgeClass: 'blue',
          title: nom,
          subtitle: `${matiere} • DAR ${t.delai_avant_recolte ?? 7}j`,
          path: '/traitements',
          icon: <IconTraitement size={15} color="#2563eb" />
        });
      }
    });

    catalog.maladies.forEach((m) => {
      if (`${m.nom} ${m.symptomes || ''} ${m.description || ''}`.toLowerCase().includes(q)) {
        results.push({
          key: `maladie-${m.id}`,
          category: 'Observation',
          badgeClass: 'amber',
          title: m.nom,
          subtitle: m.symptomes || m.description || 'Pathologie répertoriée',
          path: '/maladies',
          icon: <IconMaladie size={15} color="#ea580c" />
        });
      }
    });

    catalog.applications.forEach((a) => {
      const cNom = a.culture?.nom || '';
      const tNom = a.traitement?.nom_commercial || a.traitement?.nom || '';
      const obs = a.observations || a.remarques || '';
      if (`${cNom} ${tNom} ${obs}`.toLowerCase().includes(q)) {
        results.push({
          key: `app-${a.id}`,
          category: 'Intervention',
          badgeClass: 'dark',
          title: `${cNom} — ${tNom}`,
          subtitle: `Intervention #${a.id} • ${String(a.date_application || '').split('T')[0]}`,
          path: `/applications?focus=${a.id}`,
          icon: <IconApplication size={15} color="#07162c" />
        });
      }
    });
  }

  const displayedResults = results.slice(0, 8);
  const unreadCount = unreadAlerts.length;

  return (
    <header className="main-header">
      <div className="header-left" ref={searchRef}>
        <div className="header-search-bar">
          <IconSearch size={16} color="#64748b" />
          <input
            type="text"
            value={searchQuery}
            onFocus={handleSearchFocus}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Rechercher une parcelle, un traitement, une maladie..."
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              title="Effacer la recherche"
            >
              <IconClose size={14} color="#64748b" />
            </button>
          )}
        </div>

        {/* RÉSULTATS DE RECHERCHE EN DIRECT */}
        {searchOpen && q.length > 0 && (
          <div className="header-dropdown-panel search-dropdown">
            <div className="dropdown-panel-header">
              <span>Résultats de recherche ({results.length})</span>
            </div>
            {displayedResults.length === 0 ? (
              <div className="dropdown-empty-state">
                Aucun élément trouvé pour « {searchQuery} »
              </div>
            ) : (
              <div className="dropdown-items-list">
                {displayedResults.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className="search-result-row"
                    onClick={() => {
                      navigate(item.path);
                      setSearchOpen(false);
                    }}
                  >
                    <div className="result-row-icon">{item.icon}</div>
                    <div className="result-row-text">
                      <span className="result-row-title">{item.title}</span>
                      <span className="result-row-sub">{item.subtitle}</span>
                    </div>
                    <span className={`pill-badge ${item.badgeClass}`}>{item.category}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="header-right">
        {/* CLOCHE DE NOTIFICATION INTERACTIVE */}
        <div className="header-notif-wrap" ref={notifRef}>
          <button
            type="button"
            className={`header-alert-btn ${notifOpen ? 'active' : ''}`}
            onClick={() => {
              setNotifOpen(!notifOpen);
              setSearchOpen(false);
            }}
            title={unreadCount > 0 ? `${unreadCount} alerte(s) active(s)` : 'Aucune alerte active'}
          >
            <IconBell size={18} color="#0f172a" />
            {unreadCount > 0 && <span className="header-badge-count">{unreadCount}</span>}
          </button>

          {notifOpen && (
            <div className="header-dropdown-panel notif-dropdown">
              <div className="dropdown-panel-header">
                <span>Alertes sanitaires</span>
                <span className={`pill-badge ${unreadCount > 0 ? 'red' : 'green'}`}>
                  {unreadCount} active{unreadCount > 1 ? 's' : ''}
                </span>
              </div>

              {unreadCount === 0 ? (
                <div className="dropdown-empty-state">
                  Situation saine — aucune alerte active.
                </div>
              ) : (
                <div className="dropdown-items-list">
                  {unreadAlerts.slice(0, 5).map((alert) => {
                    const urgence = alert.niveau_urgence || 'moyen';
                    const badgeClass =
                      urgence === 'critique' ? 'red' : urgence === 'eleve' || urgence === 'moyen' ? 'amber' : 'dark';
                    const cultureName = alert.culture?.nom || 'Exploitation';

                    return (
                      <div
                        key={alert.id}
                        className="notif-item-row"
                        onClick={() => {
                          navigate('/alertes');
                          setNotifOpen(false);
                        }}
                      >
                        <div className="notif-item-body">
                          <div className="notif-item-top">
                            <span className={`pill-badge ${badgeClass}`} style={{ textTransform: 'uppercase', fontSize: '10px', padding: '2px 8px' }}>
                              {urgence}
                            </span>
                            <span className="notif-culture-tag">{cultureName}</span>
                          </div>
                          <p className="notif-message-text">{alert.message || alert.titre}</p>
                        </div>
                        <button
                          type="button"
                          className="notif-read-btn"
                          disabled={markingId === alert.id}
                          onClick={(e) => handleMarkAlertRead(e, alert.id)}
                          title="Marquer comme traitée"
                        >
                          <IconCheck size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                className="dropdown-footer-link"
                onClick={() => {
                  navigate('/alertes');
                  setNotifOpen(false);
                }}
              >
                <span>Voir toutes les alertes</span>
                <IconChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="header-date-dropdown">
          <IconCalendar size={15} color="#0f172a" />
          <span>{todayStr}</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
