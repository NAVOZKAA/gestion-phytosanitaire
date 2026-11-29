import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconClose,
  IconCheck,
  IconClock,
  IconSprout,
  IconDrop,
  IconCube,
  IconCalendar,
  IconDotsVertical,
  IconTraitement,
  IconLeaf
} from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import './Applications.css';

function Applications({ applications, setApplications }) {
  const location = useLocation();
  const [cultures, setCultures] = useState([]);
  const [traitements, setTraitements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Menu kebab contextuel par ligne
  const [activeMenuId, setActiveMenuId] = useState(null);

  const [cultureId, setCultureId] = useState('');
  const [traitementId, setTraitementId] = useState('');
  const [dateApplication, setDateApplication] = useState('');
  const [doseReelle, setDoseReelle] = useState('');
  const [remarques, setRemarques] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [selectedControl, setSelectedControl] = useState(null);
  const [controlForm, setControlForm] = useState(null);
  const [controlSubmitting, setControlSubmitting] = useState(false);
  const [focusedApplicationId, setFocusedApplicationId] = useState(null);

  const formatDate = (d) => {
    if (!d) return '-';
    return String(d).split('T')[0];
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appRes, culRes, trtRes] = await Promise.all([
        axios.get('http://localhost:8000/api/applications'),
        axios.get('http://localhost:8000/api/cultures'),
        axios.get('http://localhost:8000/api/traitements')
      ]);
      setApplications(appRes.data);
      setCultures(culRes.data);
      setTraitements(trtRes.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fermer le menu kebab lors d'un clic extérieur
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.table-kebab-wrap')) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  useEffect(() => {
    const focusId = new URLSearchParams(location.search).get('focus');
    if (!focusId || !applications.some((application) => String(application.id) === focusId)) return;

    setFocusedApplicationId(focusId);
    requestAnimationFrame(() =>
      document.getElementById(`application-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    );
    const timeout = setTimeout(() => setFocusedApplicationId(null), 5000);
    return () => clearTimeout(timeout);
  }, [applications, location.search]);

  const getControlNotes = (application) => {
    if (application.controle_remarques) return application.controle_remarques;
    return (application.observations || '')
      .split('|')
      .map((part) => part.trim())
      .filter((part) => part.toLowerCase().startsWith('contrôle:'))
      .map((part) => part.replace(/^contrôle:\s*/i, ''))
      .join('\n');
  };

  const getDarStatus = (application) => {
    if (application.controle_valide) {
      const lib =
        application.resultat === 'efficace'
          ? 'Efficace'
          : application.resultat === 'partiel'
          ? 'Partiel'
          : 'Inefficace';
      return {
        label: lib,
        className: `controle-${application.resultat || 'valide'}`,
        isDue: true,
        daysRemaining: 0,
        subtext: 'Contrôle validé'
      };
    }

    const applicationDate = formatDate(application.date_application);
    if (applicationDate === '-') {
      return {
        label: 'Date inconnue',
        className: 'controle-pending',
        isDue: false,
        daysRemaining: 0,
        subtext: '-'
      };
    }

    const dar = Number(application.traitement?.delai_avant_recolte ?? 7);
    const dueDate = new Date(`${applicationDate}T00:00:00`);
    dueDate.setDate(dueDate.getDate() + dar);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return {
        label: 'À valider (DAR échu)',
        className: 'controle-due',
        isDue: true,
        daysRemaining: 0,
        subtext: `Délai de ${dar}j écoulé — Contrôle d'efficacité requis`
      };
    } else {
      return {
        label: `DAR en cours (${diffDays}j restants)`,
        className: 'controle-waiting',
        isDue: false,
        daysRemaining: diffDays,
        subtext: `Validation disponible le ${dueDate.toLocaleDateString('fr-FR')} (${diffDays}j restants)`
      };
    }
  };

  const openControlForm = (application) => {
    setControlForm({
      application,
      resultat: application.resultat || 'efficace',
      remarques: getControlNotes(application)
    });
    setError(null);
  };

  const handleControlSubmit = async (event) => {
    event.preventDefault();
    if (!controlForm) return;
    try {
      setControlSubmitting(true);
      await axios.patch(
        `http://localhost:8000/api/applications/${controlForm.application.id}/valider-controle`,
        {
          resultat: controlForm.resultat,
          remarques: controlForm.remarques
        }
      );
      setControlForm(null);
      fetchData();
      window.dispatchEvent(new Event('alerts-updated'));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’enregistrement du contrôle.');
    } finally {
      setControlSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        culture_id: cultureId,
        traitement_id: traitementId,
        date_application: dateApplication,
        dose_reelle: doseReelle,
        remarques: remarques,
        observations: remarques
      };

      if (editingId) {
        await axios.put(`http://localhost:8000/api/applications/${editingId}`, payload);
      } else {
        await axios.post('http://localhost:8000/api/applications', payload);
      }

      setCultureId('');
      setTraitementId('');
      setDateApplication('');
      setDoseReelle('');
      setRemarques('');
      setEditingId(null);
      fetchData();
    } catch (err) {
      setError("Erreur lors de l'enregistrement de l'application");
    }
  };

  const handleEdit = (app) => {
    setCultureId(app.culture_id);
    setTraitementId(app.traitement_id);
    setDateApplication(formatDate(app.date_application));
    setDoseReelle(app.dose_reelle || (app.traitement?.dosage || ''));
    setRemarques(app.remarques || app.observations || '');
    setEditingId(app.id);
    setActiveMenuId(null);
  };

  const handleCancel = () => {
    setCultureId('');
    setTraitementId('');
    setDateApplication('');
    setDoseReelle('');
    setRemarques('');
    setEditingId(null);
  };

  const handleOpenDelete = (id) => {
    setItemToDelete(id);
    setDeleteModalOpen(true);
    setActiveMenuId(null);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      setDeleteLoading(true);
      await axios.delete(`http://localhost:8000/api/applications/${itemToDelete}`);
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchData();
    } catch (err) {
      setError("Erreur lors de la suppression de l'application");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement des interventions phytosanitaires...</p>
      </div>
    );
  }

  return (
    <div className="applications-view-container">
      {/* ========================================================
          BANNIÈRE SUPÉRIEURE SCÉNIQUE & TITRE DE PAGE
          ======================================================== */}
      <div className="scenic-header-banner">
        {/* Décoration collines et feuilles agricoles en SVG dans le fond */}
        <div className="scenic-hills-svg" aria-hidden="true">
          <svg viewBox="0 0 900 220" fill="none" preserveAspectRatio="none">
            <path
              d="M0,180 C240,110 460,200 900,100 L900,220 L0,220 Z"
              fill="#e2f2e9"
              opacity="0.6"
            />
            <path
              d="M200,200 C480,120 720,160 900,130 L900,220 L200,220 Z"
              fill="#cbe8d7"
              opacity="0.5"
            />
            {/* Feuilles vertes stylisées */}
            <path
              d="M780,180 C780,180 810,120 860,110 C860,110 870,160 820,190 Z"
              fill="#84cc16"
              opacity="0.8"
            />
            <path
              d="M820,190 C820,190 850,140 895,135 C895,135 905,175 855,200 Z"
              fill="#22c55e"
              opacity="0.8"
            />
          </svg>
        </div>

        <div className="header-title-block">
          <div className="header-badge-circle">
            <IconTraitement size={28} color="#84cc16" />
          </div>
          <div className="header-text-group">
            <h1 className="main-title">Interventions & Traitements Terrain</h1>
            <p className="main-subtitle">
              Enregistrement des passages phytosanitaires sur les parcelles et traçabilité
            </p>
          </div>
        </div>
      </div>

      {error && <div className="error-message-box">{error}</div>}

      {/* ========================================================
          CARTE 1 : CONSIGNER UNE NOUVELLE INTERVENTION (5 CHAMPS)
          ======================================================== */}
      <div className="panel-surface-card accent-green form-panel">
        <div className="card-top-header">
          <span className="plus-badge-circle">
            <IconPlus size={15} color="#07162c" />
          </span>
          <h2 className="card-title">Consigner une nouvelle intervention</h2>
        </div>

        <form onSubmit={handleSubmit} className="intervention-quick-form">
          <div className="five-fields-grid">
            {/* Champ 1 : Parcelle / Culture */}
            <div className="quick-field">
              <label className="quick-label">
                <IconLeaf size={14} color="#84cc16" />
                <span>PARCELLE / CULTURE</span>
              </label>
              <div className="quick-select-wrap">
                <select
                  value={cultureId}
                  onChange={(e) => setCultureId(e.target.value)}
                  required
                >
                  <option value="">Sélectionner une culture</option>
                  {cultures.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom} ({c.type})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Champ 2 : Produit appliqué */}
            <div className="quick-field">
              <label className="quick-label">
                <IconCube size={14} color="#07162c" />
                <span>PRODUIT APPLIQUÉ</span>
              </label>
              <div className="quick-select-wrap">
                <select
                  value={traitementId}
                  onChange={(e) => setTraitementId(e.target.value)}
                  required
                >
                  <option value="">Sélectionner un produit</option>
                  {traitements.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nom_commercial || t.nom} ({t.matiere_active || t.produit})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Champ 3 : Date de l'intervention */}
            <div className="quick-field">
              <label className="quick-label">
                <IconCalendar size={14} color="#16a34a" />
                <span>DATE DE L'INTERVENTION</span>
              </label>
              <input
                type="date"
                value={dateApplication}
                onChange={(e) => setDateApplication(e.target.value)}
                required
              />
            </div>

            {/* Champ 4 : Dose réelle appliquée */}
            <div className="quick-field">
              <label className="quick-label">
                <IconDrop size={14} color="#07162c" />
                <span>DOSE RÉELLE APPLIQUÉE</span>
              </label>
              <input
                type="text"
                placeholder="Ex : 2.5 L/ha"
                value={doseReelle}
                onChange={(e) => setDoseReelle(e.target.value)}
                required
              />
            </div>

            {/* Champ 5 : Observations terrain */}
            <div className="quick-field">
              <label className="quick-label">
                <IconSprout size={14} color="#16a34a" />
                <span>OBSERVATIONS TERRAIN</span>
              </label>
              <input
                type="text"
                placeholder="Ex : Traitement matinal, vent nul"
                value={remarques}
                onChange={(e) => setRemarques(e.target.value)}
              />
            </div>
          </div>

          <div className="quick-form-actions">
            <button type="submit" className="btn-green-submit">
              <IconCheck size={16} color="#07162c" />
              <span>Enregistrer l'intervention</span>
            </button>
          </div>
        </form>
      </div>

      {/* ========================================================
          CARTE 2 : HISTORIQUE DES APPLICATIONS ENREGISTRÉES
          ======================================================== */}
      <div className="panel-surface-card accent-blue table-panel">
        <div className="card-top-header">
          <IconClock size={18} color="#2563eb" />
          <h2 className="card-title">Historique des applications enregistrées</h2>
        </div>

        <div className="table-responsive-wrapper">
          <table className="custom-app-table">
            <thead>
              <tr>
                <th style={{ width: '45px' }}>ID</th>
                <th>CULTURE / PARCELLE</th>
                <th>TRAITEMENT APPLIQUÉ</th>
                <th>DATE D'INTERVENTION</th>
                <th>DOSE RÉELLE</th>
                <th>CONTRÔLE</th>
                <th>RÉSULTAT & REMARQUES DU CONTRÔLE</th>
                <th>OBSERVATIONS</th>
                <th style={{ width: '40px', textAlign: 'center' }}></th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-table-cell">
                    Aucune intervention consignée pour le moment.
                  </td>
                </tr>
              ) : (
                applications.map((a) => {
                  const cultureNom = a.culture ? a.culture.nom : `Culture #${a.culture_id}`;
                  const traitementNom = a.traitement
                    ? a.traitement.nom_commercial || a.traitement.nom
                    : `Traitement #${a.traitement_id}`;
                  const dateAff = formatDate(a.date_application);
                  const obsAff = a.observations || a.remarques || '-';
                  const darStatus = getDarStatus(a);
                  const controleLibelle = darStatus.label;
                  const legacyControleRemarques = (a.observations || '')
                    .split('|')
                    .map((part) => part.trim())
                    .filter((part) => part.toLowerCase().startsWith('contrôle:'))
                    .map((part) => part.replace(/^contrôle:\s*/i, ''));
                  const controleRemarques = a.controle_remarques
                    ? [a.controle_remarques]
                    : legacyControleRemarques;

                  return (
                    <tr
                      key={a.id}
                      id={`application-${a.id}`}
                      className={String(a.id) === focusedApplicationId ? 'highlight-row' : ''}
                    >
                      <td className="row-id">#{a.id}</td>

                      {/* Culture / Parcelle avec avatar plante */}
                      <td>
                        <div className="parcelle-cell">
                          <div className="parcelle-avatar">
                            <IconSprout size={16} color="#16a34a" />
                          </div>
                          <span className="parcelle-name">{cultureNom}</span>
                        </div>
                      </td>

                      {/* Traitement appliqué avec icône fiole */}
                      <td>
                        <div className="traitement-cell">
                          <IconTraitement size={16} color="#3b82f6" />
                          <span>{traitementNom}</span>
                        </div>
                      </td>

                      {/* Date d'intervention */}
                      <td>
                        <div className="date-cell">
                          <IconCalendar size={15} color="#64748b" />
                          <span>{dateAff}</span>
                        </div>
                      </td>

                      {/* Dose réelle */}
                      <td>
                        <div className="dose-cell">
                          <IconDrop size={14} color="#64748b" />
                          <span>{a.dose_reelle || (a.traitement?.dosage || '-')}</span>
                        </div>
                      </td>

                      {/* Contrôle (Pilule bleue / Bouton vert / Badge efficace) */}
                      <td>
                        {a.controle_valide ? (
                          <span className="dar-pill validated">
                            <IconCheck size={12} color="#16a34a" />
                            <span>{controleLibelle}</span>
                          </span>
                        ) : darStatus.isDue ? (
                          <button
                            type="button"
                            className="dar-pill ready-btn"
                            onClick={() => openControlForm(a)}
                            title="Le délai DAR est écoulé : cliquer pour valider l'efficacité"
                          >
                            <IconCheck size={12} color="#ffffff" />
                            <span>Valider le contrôle</span>
                          </button>
                        ) : (
                          <span className="dar-pill in-progress">
                            <IconClock size={12} color="#2563eb" />
                            <span>{controleLibelle}</span>
                          </span>
                        )}
                      </td>

                      {/* Résultat & Remarques */}
                      <td>
                        {a.controle_valide ? (
                          <div className="control-result-text">
                            <span className="result-headline">{controleLibelle}</span>
                            <span className="result-note">
                              {controleRemarques[0] || 'Contrôle enregistré avec succès.'}
                            </span>
                            <button
                              type="button"
                              className="btn-details-link"
                              onClick={() =>
                                setSelectedControl({ ...a, controleLibelle, controleRemarques })
                              }
                            >
                              Détails
                            </button>
                          </div>
                        ) : (
                          <span className="dar-waiting-text">{darStatus.subtext}</span>
                        )}
                      </td>

                      {/* Observations terrain */}
                      <td className="observations-cell">{obsAff}</td>

                      {/* Menu 3-points (Kebab) d'actions */}
                      <td style={{ textAlign: 'center' }}>
                        <div className="table-kebab-wrap">
                          <button
                            type="button"
                            className="btn-kebab"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === a.id ? null : a.id);
                            }}
                            title="Actions"
                          >
                            <IconDotsVertical size={16} color="#0f172a" />
                          </button>

                          {activeMenuId === a.id && (
                            <div className="kebab-dropdown-menu">
                              {!a.controle_valide && darStatus.isDue && (
                                <button
                                  type="button"
                                  className="dropdown-item green"
                                  onClick={() => {
                                    openControlForm(a);
                                    setActiveMenuId(null);
                                  }}
                                >
                                  <IconCheck size={14} /> Valider le contrôle
                                </button>
                              )}
                              <button
                                type="button"
                                className="dropdown-item"
                                onClick={() => handleEdit(a)}
                              >
                                <IconEdit size={14} /> Modifier
                              </button>
                              <button
                                type="button"
                                className="dropdown-item danger"
                                onClick={() => handleOpenDelete(a.id)}
                              >
                                <IconTrash size={14} /> Supprimer
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL ÉDITION INTERVENTION */}
      {editingId !== null && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>
                <IconEdit size={16} />
                Modifier l'intervention #{editingId}
              </h3>
              <button type="button" className="modal-close-btn" onClick={handleCancel}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Culture / Parcelle</label>
                  <select
                    value={cultureId}
                    onChange={(e) => setCultureId(e.target.value)}
                    required
                  >
                    <option value="">Sélectionner une culture</option>
                    {cultures.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nom} ({c.type})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Produit appliqué</label>
                  <select
                    value={traitementId}
                    onChange={(e) => setTraitementId(e.target.value)}
                    required
                  >
                    <option value="">Sélectionner un produit</option>
                    {traitements.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nom_commercial || t.nom}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date de l'intervention</label>
                  <input
                    type="date"
                    value={dateApplication}
                    onChange={(e) => setDateApplication(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Dose réelle appliquée (L/ha ou kg/ha)</label>
                  <input
                    type="text"
                    value={doseReelle}
                    onChange={(e) => setDoseReelle(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Observations / Conditions météo</label>
                  <input
                    type="text"
                    value={remarques}
                    onChange={(e) => setRemarques(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={handleCancel}>
                  Annuler
                </button>
                <button type="submit" className="btn-submit">
                  <IconCheck size={16} />
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DÉTAILS CONTRÔLE */}
      {selectedControl && (
        <div className="modal-overlay" onMouseDown={() => setSelectedControl(null)}>
          <div
            className="modal-card control-result-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>
                <IconCheck size={16} /> Résultat du contrôle
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedControl(null)}
              >
                <IconClose size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p className="control-result-context">
                <strong>{selectedControl.culture?.nom || 'Parcelle'}</strong> —{' '}
                {selectedControl.traitement?.nom_commercial ||
                  selectedControl.traitement?.nom ||
                  'Traitement'}
              </p>
              <div
                className={`control-result-banner controle-${
                  selectedControl.resultat || 'valide'
                }`}
              >
                Résultat : {selectedControl.controleLibelle}
              </div>
              <div className="form-group">
                <label>Remarques de l'agronome & recommandations</label>
                <p className="control-result-notes">
                  {selectedControl.controleRemarques.length > 0
                    ? selectedControl.controleRemarques.join('\n')
                    : 'Aucune remarque enregistrée.'}
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-submit"
                onClick={() => setSelectedControl(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL VALIDATION DU CONTRÔLE */}
      {controlForm && (
        <div
          className="modal-overlay"
          onMouseDown={() => !controlSubmitting && setControlForm(null)}
        >
          <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <IconCheck size={16} />{' '}
                {controlForm.application.controle_valide
                  ? 'Modifier le résultat du contrôle'
                  : 'Valider le contrôle de traitement'}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                disabled={controlSubmitting}
                onClick={() => setControlForm(null)}
              >
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleControlSubmit}>
              <div className="modal-body">
                <p className="control-result-context">
                  <strong>{controlForm.application.culture?.nom || 'Parcelle'}</strong> —{' '}
                  {controlForm.application.traitement?.nom_commercial ||
                    controlForm.application.traitement?.nom ||
                    'Traitement'}
                </p>
                <div className="form-group">
                  <label>Résultat de l’intervention</label>
                  <select
                    value={controlForm.resultat}
                    onChange={(e) =>
                      setControlForm({ ...controlForm, resultat: e.target.value })
                    }
                    required
                  >
                    <option value="efficace">Efficace — Pathogène éradiqué, parcelle saine</option>
                    <option value="partiel">
                      Partiellement efficace — Amélioration mais persistance
                    </option>
                    <option value="inefficace">
                      Inefficace — Aucun effet, maladie toujours active
                    </option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Remarques de l’agronome & recommandations</label>
                  <textarea
                    rows="4"
                    value={controlForm.remarques}
                    onChange={(e) =>
                      setControlForm({ ...controlForm, remarques: e.target.value })
                    }
                    required={controlForm.resultat !== 'efficace'}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-cancel"
                  disabled={controlSubmitting}
                  onClick={() => setControlForm(null)}
                >
                  Annuler
                </button>
                <button type="submit" className="btn-submit" disabled={controlSubmitting}>
                  <IconCheck size={16} />
                  {controlSubmitting ? 'Enregistrement...' : 'Enregistrer le contrôle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal moderne de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Supprimer cette application"
        message="Êtes-vous certain de vouloir supprimer cette intervention phytosanitaire ? Cette action retirera définitivement cette application du registre des traitements."
        confirmText="Supprimer définitivement"
        cancelText="Conserver l'intervention"
        type="danger"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
      />
    </div>
  );
}

export default Applications;
