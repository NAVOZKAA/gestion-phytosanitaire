import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  IconLeaf,
  IconArrowUp,
  IconCheck,
  IconSpray,
  IconChevronRight,
  IconCalendar,
  IconAlerte,
  IconCulture,
  IconClose,
  IconShieldCheck,
  IconTrendingUp,
  IconFlask,
  IconMessageSquare,
  IconEdit,
  IconChevronDown
} from '../components/Icons';
import validationModalBg from '../assets/validation-modal-bg.jpg';
import './Dashboard.css';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTooltip, setActiveTooltip] = useState(null);

  // Modal de validation de contrôle
  const [selectedTask, setSelectedTask] = useState(null);
  const [controleResultat, setControleResultat] = useState('efficace');
  const [controleRemarques, setControleRemarques] = useState('');
  const [controleError, setControleError] = useState(null);
  const [validating, setValidating] = useState(false);

  let user = null;
  try {
    const rawUser = localStorage.getItem('user');
    user = rawUser ? JSON.parse(rawUser) : null;
  } catch {
    // A stale/corrupt saved session must not prevent the dashboard from loading.
    localStorage.removeItem('user');
  }
  const userName = user?.name || 'Mohamed Noureddine';

  const formatDate = (d) => {
    if (!d) return '-';
    return String(d).split('T')[0];
  };

  const fetchDashboardData = () => {
    axios
      .get('http://localhost:8000/api/dashboard')
      .then((res) => {
        setData(res.data);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Impossible de joindre le serveur pour charger les indicateurs.');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOpenControleModal = (task, e) => {
    e.preventDefault();
    setSelectedTask(task);
    setControleResultat('efficace');
    setControleRemarques('');
    setControleError(null);
  };

  const handleCloseControleModal = () => {
    setSelectedTask(null);
    setControleRemarques('');
    setControleError(null);
  };

  const handleSubmitControle = async (e) => {
    e.preventDefault();
    if (!selectedTask || !selectedTask.application_id) return;

    try {
      setValidating(true);
      setControleError(null);
      await axios.patch(
        `http://localhost:8000/api/applications/${selectedTask.application_id}/valider-controle`,
        {
          resultat: controleResultat,
          remarques: controleRemarques
        }
      );
      handleCloseControleModal();
      fetchDashboardData();
    } catch (err) {
      if (err.response?.status === 409) {
        handleCloseControleModal();
        fetchDashboardData();
      } else {
        setControleError(err.response?.data?.message || 'Erreur lors de la validation du contrôle. Veuillez vérifier les données et réessayer.');
      }
    } finally {
      setValidating(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement des statistiques de l'exploitation...</p>
      </div>
    );
  }

  if (error) {
    return <div className="page-error">{error}</div>;
  }

  const totalCultures = data?.total_cultures ?? 0;
  const totalSurface = data?.total_surface ?? 0;
  const totalApplications = data?.total_applications ?? 0;
  const totalMaladies = data?.total_maladies ?? 0;
  const totalAlertes = data?.total_alertes ?? 0;
  const alertesActives = data?.alertes_actives ?? 0;
  const conformite = data?.conformite_phyto ?? 98;
  const tasks = (data?.tasks ?? []).slice(0, 3);
  const chartData = data?.chart_data ?? [];

  const criticalPercent = Math.min(15, alertesActives * 2);
  const watchPercent = Math.min(25, (totalMaladies > 0 ? 8 : 4) + alertesActives);
  const healthyPercent = Math.max(60, 100 - (criticalPercent + watchPercent));

  const maxVal = Math.max(
    10,
    ...chartData.map((d) => Math.max(d.traitements || 0, d.observations || 0))
  );

  const chartHeight = 130;
  const baseY = 160;
  const startX = 60;
  const stepX = 60;

  const points = chartData.map((item, idx) => {
    const x = startX + idx * stepX;
    const hBar = Math.round(((item.traitements || 0) / maxVal) * chartHeight);
    const yBar = baseY - hBar;
    const hObs = Math.round(((item.observations || 0) / maxVal) * chartHeight);
    const yObs = baseY - hObs;
    return { ...item, x, hBar, yBar, yObs };
  });

  const pathD = points.reduce((acc, p, idx) => {
    if (idx === 0) return `M ${p.x} ${p.yObs}`;
    const prev = points[idx - 1];
    const cpX = (prev.x + p.x) / 2;
    return `${acc} Q ${cpX} ${prev.yObs}, ${p.x} ${p.yObs}`;
  }, '');

  return (
    <div className="dashboard-page">
      {/* Salutation Header */}
      <div className="dashboard-welcome">
        <div className="welcome-leaf-icon">
          <IconLeaf size={28} color="#2e8b57" />
        </div>
        <div>
          <h2>Bonjour {userName}</h2>
          <p>Voici un aperçu en temps réel de votre activité phytosanitaire aujourd'hui.</p>
        </div>
      </div>

      {/* 4 Cartes KPI Principales */}
      <div className="phyto-kpi-grid">
        <Link to="/cultures" className="phyto-kpi-card-link">
          <div className="phyto-kpi-card">
            <div className="kpi-icon-circle green">
              <IconCulture size={22} color="#2e8b57" />
            </div>
            <div className="kpi-content-wrap">
              <div className="kpi-number-row">
                <span className="kpi-big-value">{totalCultures}</span>
                <span className="kpi-trend up">
                  <IconArrowUp size={11} /> +1
                </span>
              </div>
              <span className="kpi-sub-title">Parcelles gérées</span>
            </div>
          </div>
        </Link>

        <Link to="/applications" className="phyto-kpi-card-link">
          <div className="phyto-kpi-card">
            <div className="kpi-icon-circle mint">
              <IconSpray size={20} color="#059669" />
            </div>
            <div className="kpi-content-wrap">
              <div className="kpi-number-row">
                <span className="kpi-big-value">{totalApplications}</span>
                <span className="kpi-trend up">
                  <IconArrowUp size={11} /> +1
                </span>
              </div>
              <span className="kpi-sub-title">Traitements réalisés</span>
            </div>
          </div>
        </Link>

        <Link to="/alertes" className="phyto-kpi-card-link">
          <div className="phyto-kpi-card">
            <div className="kpi-icon-circle emerald">
              <IconCheck size={20} color="#15803d" />
            </div>
            <div className="kpi-content-wrap">
              <div className="kpi-number-row">
                <span className="kpi-big-value">{conformite}%</span>
              </div>
              <span className="kpi-sub-title">Conformité Phyto</span>
            </div>
          </div>
        </Link>

        <Link to="/cultures" className="phyto-kpi-card-link">
          <div className="phyto-kpi-card surface-card">
            <div className="kpi-icon-circle light-green">
              <IconLeaf size={20} color="#16a34a" />
            </div>
            <div className="kpi-content-wrap">
              <div className="kpi-number-row">
                <span className="kpi-big-value">{totalSurface} ha</span>
              </div>
              <span className="kpi-sub-title">Surface totale cultivée</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Rangée Centrale */}
      <div className="dashboard-middle-row">
        {/* Graphique d'Activité Dynamique */}
        <div className="dash-card chart-card">
          <div className="dash-card-header">
            <h3>Activité des traitements</h3>
            <span className="filter-pill">6 derniers mois</span>
          </div>
          <div className="chart-legend">
            <span className="legend-item"><span className="dot dot-green"></span> Traitements appliqués</span>
            <span className="legend-item"><span className="dot dot-light"></span> Observations de terrain</span>
          </div>
          <div className="chart-wrapper">
            <svg viewBox="0 0 420 185" className="activity-svg-chart">
              <line x1="30" y1="30" x2="400" y2="30" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="70" x2="400" y2="70" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="110" x2="400" y2="110" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="150" x2="400" y2="150" stroke="#f1f5f9" strokeWidth="1" />

              <text x="15" y="34" fill="#94a3b8" fontSize="10">{maxVal}</text>
              <text x="15" y="74" fill="#94a3b8" fontSize="10">{Math.round(maxVal * 0.66)}</text>
              <text x="15" y="114" fill="#94a3b8" fontSize="10">{Math.round(maxVal * 0.33)}</text>
              <text x="15" y="154" fill="#94a3b8" fontSize="10">0</text>

              {points.map((p, idx) => (
                <g
                  key={`bar-${idx}`}
                  onMouseEnter={() => setActiveTooltip(p)}
                  onMouseLeave={() => setActiveTooltip(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={p.x - 10}
                    y={p.yBar}
                    width="20"
                    height={Math.max(4, p.hBar)}
                    rx="4"
                    fill={idx === points.length - 1 ? '#22c55e' : '#34d399'}
                    opacity={activeTooltip && activeTooltip.label !== p.label ? 0.6 : 1}
                    transition="all 0.2s"
                  />
                </g>
              ))}

              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#15803d"
                  strokeWidth="2.5"
                />
              )}

              {points.map((p, idx) => (
                <circle
                  key={`pt-${idx}`}
                  cx={p.x}
                  cy={p.yObs}
                  r={idx === points.length - 1 ? 5 : 4}
                  fill="#15803d"
                  stroke={idx === points.length - 1 ? '#ffffff' : 'none'}
                  strokeWidth="2"
                  onMouseEnter={() => setActiveTooltip(p)}
                  onMouseLeave={() => setActiveTooltip(null)}
                  style={{ cursor: 'pointer' }}
                />
              ))}

              {activeTooltip && (
                <g transform={`translate(${activeTooltip.x - 45}, ${Math.max(10, activeTooltip.yBar - 38)})`}>
                  <rect width="90" height="30" rx="6" fill="#13241d" />
                  <text x="45" y="15" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
                    {activeTooltip.traitements} traitement(s)
                  </text>
                  <text x="45" y="25" fill="#a7f3d0" fontSize="9" textAnchor="middle">
                    en {activeTooltip.label}
                  </text>
                </g>
              )}

              {points.map((p, idx) => (
                <text
                  key={`lbl-${idx}`}
                  x={p.x - 10}
                  y="178"
                  fill="#64748b"
                  fontSize="11"
                  fontWeight={idx === points.length - 1 ? 'bold' : 'normal'}
                >
                  {p.label}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* État Sanitaire Donut */}
        <div className="dash-card donut-card">
          <div className="dash-card-header">
            <h3>État sanitaire des cultures</h3>
          </div>
          <div className="donut-body">
            <div className="donut-chart-container">
              <svg width="130" height="130" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#22c55e"
                  strokeWidth="12"
                  strokeDasharray={`${(healthyPercent / 100) * 238} 238`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  fill="transparent"
                  transform="rotate(-90 50 50)"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#f59e0b"
                  strokeWidth="12"
                  strokeDasharray={`${(watchPercent / 100) * 238} 238`}
                  strokeDashoffset={`-${(healthyPercent / 100) * 238}`}
                  strokeLinecap="round"
                  fill="transparent"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="donut-inner-content">
                <IconLeaf size={20} color="#2e8b57" />
                <span className="donut-percentage">{healthyPercent}%</span>
                <span className="donut-label">Sain</span>
              </div>
            </div>

            <div className="donut-legend-list">
              <div className="legend-row">
                <span className="legend-dot green"></span>
                <span>Bon état</span>
                <strong>{healthyPercent}%</strong>
              </div>
              <div className="legend-row">
                <span className="legend-dot yellow"></span>
                <span>À surveiller</span>
                <strong>{watchPercent}%</strong>
              </div>
              <div className="legend-row">
                <span className="legend-dot red"></span>
                <span>Critique</span>
                <strong>{criticalPercent}%</strong>
              </div>
            </div>
          </div>
          <div className="donut-footer-alert">
            <IconCheck size={14} color="#15803d" />
            <span>
              {alertesActives > 0
                ? `${alertesActives} alerte(s) sanitaire(s) active(s)`
                : 'Aucune alerte majeure sur vos cultures'}
            </span>
          </div>
        </div>

        {/* Tâches & Contrôles avec Validation Intelligente */}
        <div className="dash-card tasks-card">
          <div className="dash-card-header">
            <h3>Tâches & Contrôles</h3>
            <Link to="/applications" className="link-see-all">
              Voir tout <IconChevronRight size={13} />
            </Link>
          </div>
          <div className="tasks-list">
            {tasks.length === 0 ? (
              <p className="empty-message">Toutes les vérifications et contrôles sont à jour !</p>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="task-item-card">
                  <Link to={task.link || '/applications'} className="task-main-clickable">
                    <div className={`task-icon ${task.type}`}>
                      {task.type === 'spray' && <IconSpray size={16} color="#059669" />}
                      {task.type === 'leaf' && <IconLeaf size={16} color="#16a34a" />}
                      {task.type === 'report' && <IconCalendar size={16} color="#0284c7" />}
                    </div>
                    <div className="task-info">
                      <strong>{task.titre}</strong>
                      <span>{task.description}</span>
                      <span className={`task-time ${task.time_class}`}>{task.time_label}</span>
                    </div>
                  </Link>

                  {/* Bouton d'action circulaire moderne pour valider le contrôle */}
                  {task.is_controllable ? (
                    <button
                      type="button"
                      className="btn-circle-check"
                      onClick={(e) => handleOpenControleModal(task, e)}
                      title="Valider le contrôle de traitement"
                      aria-label="Valider le contrôle"
                    >
                      <IconCheck size={16} />
                    </button>
                  ) : (
                    <Link
                      to={task.link || '/alertes'}
                      className="task-circle-arrow"
                      title="Consulter le détail"
                    >
                      <IconChevronRight size={14} />
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Rangée Inférieure */}
      <div className="dashboard-bottom-row">
        {/* Dernières Applications */}
        <div className="dash-card recent-card">
          <div className="dash-card-header">
            <h3>Dernières applications terrain</h3>
            <Link to="/historiques" className="link-see-all">
              Voir registre complet <IconChevronRight size={13} />
            </Link>
          </div>
          <div className="activities-timeline">
            {(!data?.recent_applications || data.recent_applications.length === 0) ? (
              <p className="empty-message">Aucune intervention enregistrée récemment.</p>
            ) : (
              data.recent_applications.map((app) => {
                const trtNom = app.traitement?.nom || app.traitement?.nom_commercial || 'Traitement phytopharmaceutique';
                const cultNom = app.culture?.nom || 'Parcelle';

                return (
                  <Link key={app.id} to="/historiques" className="timeline-item-link">
                    <div className="timeline-item">
                      <div className="timeline-icon-wrap">
                        <IconCheck size={14} color="#15803d" />
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-title-row">
                          <strong>{trtNom}</strong>
                          <span className="timeline-time">{app.date_application}</span>
                        </div>
                        <span className="timeline-sub">
                          {cultNom} — {app.observations || 'Application conforme aux doses prescrites'}
                        </span>
                        {app.resultat && (
                          <span className={`result-tag result-${app.resultat}`}>
                            Résultat : {app.resultat.toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* Alertes Sanitaires Réelles */}
        <div className="dash-card recent-card alerts-panel-card">
          <div className="dash-card-header">
            <h3>Vigilance & Alertes Sanitaires</h3>
            <Link to="/alertes" className="link-see-all">
              Gérer les alertes ({totalAlertes}) <IconChevronRight size={13} />
            </Link>
          </div>
          <div className="activities-timeline">
            {(!data?.recent_alertes || data.recent_alertes.length === 0) ? (
              <p className="empty-message">Aucune alerte sanitaire en cours. Situation saine.</p>
            ) : (
              data.recent_alertes.map((alt) => {
                const cultNom = alt.culture ? alt.culture.nom : (alt.culture_id ? `Culture #${alt.culture_id}` : 'Générale');
                const malNom = alt.maladie ? alt.maladie.nom : '';

                return (
                  <Link key={alt.id} to="/alertes" className="timeline-item-link">
                    <div className="timeline-item alert-timeline-item">
                      <div className="timeline-icon-wrap alert-wrap">
                        <IconAlerte size={14} color="#dc2626" />
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-title-row">
                          <strong className="alert-item-title">
                            {alt.titre || (malNom ? `Alerte ${malNom}` : 'Alerte Sanitaire')}
                          </strong>
                          <span className={`status-pill ${alt.lue ? 'pill-read' : 'pill-active'}`}>
                            {alt.lue ? 'Traitée' : 'Active'}
                          </span>
                        </div>
                        <span className="timeline-sub alert-message-text">{alt.message}</span>
                        <span className="timeline-date-label">
                          {cultNom}{malNom ? ` • ${malNom}` : ''} • Signalé le {formatDate(alt.date_alerte || alt.date_detection)}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* MODAL POPUP : ENREGISTRER LE RÉSULTAT DU CONTRÔLE */}
      {selectedTask && (
        <div className="modal-overlay" onMouseDown={handleCloseControleModal}>
          <div className="validation-modal-card" onMouseDown={(e) => e.stopPropagation()}>
            <div
              className="validation-modal-header"
              style={{
                backgroundImage: `linear-gradient(90deg, #ffffff 0%, #ffffff 42%, rgba(255,255,255,0.65) 62%, rgba(255,255,255,0.05) 100%), url(${validationModalBg})`
              }}
            >
              {/* Curved dark navy + lime corner shape */}
              <div className="validation-modal-corner" aria-hidden="true">
                <svg viewBox="0 0 130 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 0H116C116 0 124 58 84 92C44 122 0 112 0 112V0Z" fill="#84cc16" />
                  <path d="M0 0H108C108 0 114 50 78 82C42 112 0 100 0 100V0Z" fill="#07162c" />
                </svg>
                <div className="validation-modal-shield-ring">
                  <IconShieldCheck size={28} color="#84cc16" />
                </div>
              </div>

              <div className="validation-modal-header-text">
                <h3>Validation du contrôle de traitement</h3>
                <p>
                  Enregistrez vos observations sur l&apos;efficacité du traitement appliqué sur{' '}
                  <strong>{selectedTask.description}</strong>.
                </p>
              </div>

              <button
                type="button"
                className="validation-modal-close"
                onClick={handleCloseControleModal}
                aria-label="Fermer"
              >
                <IconClose size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmitControle}>
              <div className="validation-modal-body">
                {controleError && (
                  <div className="validation-error-banner">
                    {controleError}
                  </div>
                )}

                <div className="validation-field-group">
                  <label className="validation-label-row">
                    <span className="validation-label-icon">
                      <IconTrendingUp size={14} color="#3f6212" />
                    </span>
                    <span>Résultat de l&apos;intervention</span>
                  </label>
                  <div className="validation-select-wrap">
                    <span className="validation-input-icon">
                      <IconFlask size={17} color="#0284c7" />
                    </span>
                    <select
                      value={controleResultat}
                      onChange={(e) => setControleResultat(e.target.value)}
                      required
                    >
                      <option value="efficace">Efficace — Pathogène éradiqué, parcelle saine</option>
                      <option value="partiel">Partiellement efficace — Amélioration mais persistance</option>
                      <option value="inefficace">Inefficace — Aucun effet, maladie toujours active</option>
                    </select>
                    <span className="validation-select-chevron">
                      <IconChevronDown size={16} color="#07162c" />
                    </span>
                  </div>
                </div>

                <div className="validation-field-group">
                  <label className="validation-label-row">
                    <span className="validation-label-icon">
                      <IconMessageSquare size={14} color="#3f6212" />
                    </span>
                    <span>Remarques de l&apos;agronome &amp; Recommandations</span>
                  </label>
                  <div className="validation-textarea-wrap">
                    <span className="validation-textarea-icon">
                      <IconEdit size={16} color="#475569" />
                    </span>
                    <textarea
                      rows="3"
                      value={controleRemarques}
                      onChange={(e) => setControleRemarques(e.target.value)}
                      placeholder="Ex: Taches foliaires stoppées, ou au contraire apparition de nouvelles nécroses. Prévoir un fongicide alternatif..."
                      required={controleResultat !== 'efficace'}
                    ></textarea>
                  </div>
                </div>

                <div
                  className={`validation-auto-alert-collapse ${controleResultat !== 'efficace' ? 'is-open' : ''}`}
                  aria-hidden={controleResultat === 'efficace'}
                >
                  <div className="validation-auto-alert-inner">
                    <div className="validation-auto-alert-note">
                      <strong>Note automatique :</strong> En signalant une efficacité partielle ou inefficace, le système générera automatiquement une <strong>alerte sanitaire prioritaire</strong> pour planifier une nouvelle intervention corrective.
                    </div>
                  </div>
                </div>
              </div>

              <div className="validation-modal-footer">
                <svg className="validation-footer-leaf" viewBox="0 0 120 80" fill="none" aria-hidden="true">
                  <path d="M10 75C10 35 45 10 95 15C85 55 50 75 10 75Z" fill="#84cc16" fillOpacity="0.16" />
                  <path d="M40 78C45 48 70 30 108 35C98 65 70 80 40 78Z" fill="#22c55e" fillOpacity="0.12" />
                </svg>
                <button type="button" className="validation-btn-cancel" onClick={handleCloseControleModal}>
                  <IconClose size={14} />
                  Annuler
                </button>
                <button type="submit" className="validation-btn-submit" disabled={validating}>
                  <IconCheck size={15} />
                  {validating ? 'Enregistrement...' : 'Valider & Retirer des tâches'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
