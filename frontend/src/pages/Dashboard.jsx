import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  IconCulture,
  IconMaladie,
  IconTraitement,
  IconApplication,
  IconAlerte,
  IconCalendar,
  IconCheck
} from '../components/Icons';
import './Dashboard.css';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get('http://localhost:8000/api/dashboard')
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Impossible de joindre le serveur pour charger les indicateurs.');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement des indicateurs agro-écologiques...</p>
      </div>
    );
  }

  if (error) {
    return <div className="page-error">{error}</div>;
  }

  const kpis = [
    {
      title: 'Cultures Suivies',
      value: data?.total_cultures ?? 0,
      icon: <IconCulture size={20} color="#16a34a" />,
      tag: 'Parcelles actives',
      color: 'green'
    },
    {
      title: 'Maladies Détectées',
      value: data?.total_maladies ?? 0,
      icon: <IconMaladie size={20} color="#ea580c" />,
      tag: 'Ravageurs & pathogènes',
      color: 'orange'
    },
    {
      title: 'Traitements Homologués',
      value: data?.total_traitements ?? 0,
      icon: <IconTraitement size={20} color="#0284c7" />,
      tag: 'Solutions disponibles',
      color: 'blue'
    },
    {
      title: 'Interventions Terrain',
      value: data?.total_applications ?? 0,
      icon: <IconApplication size={20} color="#7c3aed" />,
      tag: 'Traitements appliqués',
      color: 'purple'
    },
    {
      title: 'Alertes Sanitaires',
      value: data?.total_alertes ?? 0,
      icon: <IconAlerte size={20} color="#dc2626" />,
      tag: 'Surveillance active',
      color: 'red'
    }
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div className="hero-text">
          <h2>Supervision Phytosanitaire de l'Exploitation</h2>
          <p>
            Synthèse en temps réel de l'état sanitaire, des parcelles cultivées et des programmes de traitement phytopharmaceutique.
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((kpi, idx) => (
          <div key={idx} className={`kpi-card kpi-${kpi.color}`}>
            <div className="kpi-header">
              <span className="kpi-title">{kpi.title}</span>
              <span className="kpi-icon-badge">{kpi.icon}</span>
            </div>
            <div className="kpi-value">{kpi.value}</div>
            <div className="kpi-footer">
              <span className="kpi-tag">{kpi.tag}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-columns">
        <div className="dashboard-panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <IconApplication size={16} color="#16a34a" />
              <h3>Dernières Applications Réalisées</h3>
            </div>
            <span className="panel-badge">Registre officiel</span>
          </div>
          <div className="panel-content">
            {(!data?.recent_applications || data.recent_applications.length === 0) ? (
              <p className="empty-message">Aucune intervention enregistrée récemment.</p>
            ) : (
              <ul className="activity-list">
                {data.recent_applications.map((app) => (
                  <li key={app.id} className="activity-item">
                    <div className="activity-meta">
                      <span className="activity-date">
                        <IconCalendar size={13} />
                        {app.date_application}
                      </span>
                      <span className="activity-status status-done">
                        <IconCheck size={12} />
                        Effectué
                      </span>
                    </div>
                    <div className="activity-details">
                      <strong>{app.traitement?.nom_commercial || `Traitement #${app.traitement_id}`}</strong>
                      <span className="activity-culture">
                        sur <em>{app.culture?.nom || `Culture #${app.culture_id}`}</em>
                      </span>
                      {app.dose_reelle && (
                        <span className="activity-dose">Dose : {app.dose_reelle}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <IconAlerte size={16} color="#dc2626" />
              <h3>Alertes Phytosanitaires Prioritaires</h3>
            </div>
            <span className="panel-badge badge-alert">Vigilance</span>
          </div>
          <div className="panel-content">
            {(!data?.recent_alertes || data.recent_alertes.length === 0) ? (
              <p className="empty-message">Aucune alerte sanitaire en cours. Situation saine.</p>
            ) : (
              <ul className="alerts-list">
                {data.recent_alertes.map((alt) => (
                  <li key={alt.id} className={`alert-card-item level-${alt.niveau_urgence || 'info'}`}>
                    <div className="alert-card-top">
                      <span className="alert-level-tag">
                        {alt.niveau_urgence?.toUpperCase() || 'INFO'}
                      </span>
                      <span className="alert-card-date">{alt.date_detection}</span>
                    </div>
                    <p className="alert-card-message">{alt.message}</p>
                    <div className="alert-card-footer">
                      <span>Culture : {alt.culture?.nom || 'Générale'}</span>
                      {alt.maladie && <span> | Maladie : {alt.maladie.nom}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
