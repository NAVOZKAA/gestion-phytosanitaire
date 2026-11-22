import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconApplication, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import './Applications.css';

function Applications({ applications, setApplications }) {
  const [cultures, setCultures] = useState([]);
  const [traitements, setTraitements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [cultureId, setCultureId] = useState('');
  const [traitementId, setTraitementId] = useState('');
  const [dateApplication, setDateApplication] = useState('');
  const [doseReelle, setDoseReelle] = useState('');
  const [remarques, setRemarques] = useState('');
  const [editingId, setEditingId] = useState(null);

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
    <div className="page-container">
      <div className="page-header-wrap">
        <div>
          <h2>Interventions & Traitements Terrain</h2>
          <p>Enregistrement des passages phytosanitaires sur les parcelles et traçabilité</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconPlus size={16} />
            Consigner une nouvelle intervention
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="form-grid-horizontal">
          <div className="form-field">
            <label>Parcelle / Culture</label>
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

          <div className="form-field">
            <label>Produit appliqué</label>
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

          <div className="form-field">
            <label>Date de l'intervention</label>
            <input
              type="date"
              value={dateApplication}
              onChange={(e) => setDateApplication(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Dose réelle appliquée</label>
            <input
              type="text"
              placeholder="Ex: 2.5 L/ha"
              value={doseReelle}
              onChange={(e) => setDoseReelle(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Observations terrain</label>
            <input
              type="text"
              placeholder="Ex: Traitement matinal, vent nul"
              value={remarques}
              onChange={(e) => setRemarques(e.target.value)}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary-action">
              <IconCheck size={16} />
              Enregistrer l'intervention
            </button>
          </div>
        </form>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconApplication size={16} />
            Historique des applications enregistrées
          </h3>
        </div>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Culture / Parcelle</th>
                <th>Traitement appliqué</th>
                <th>Date d'intervention</th>
                <th>Dose réelle</th>
                <th>Observations</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Aucune intervention consignée pour le moment.
                  </td>
                </tr>
              ) : (
                applications.map((a) => {
                  const cultureNom = a.culture ? a.culture.nom : `Culture #${a.culture_id}`;
                  const traitementNom = a.traitement ? (a.traitement.nom_commercial || a.traitement.nom) : `Traitement #${a.traitement_id}`;
                  const dateAff = formatDate(a.date_application);
                  const obsAff = a.observations || a.remarques || '-';

                  return (
                    <tr key={a.id}>
                      <td>#{a.id}</td>
                      <td><strong>{cultureNom}</strong></td>
                      <td>{traitementNom}</td>
                      <td>{dateAff}</td>
                      <td>{a.dose_reelle || (a.traitement?.dosage || '-')}</td>
                      <td>{obsAff}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button onClick={() => handleEdit(a)} className="btn-table-edit">
                            <IconEdit size={14} />
                            Modifier
                          </button>
                          <button type="button" onClick={() => handleOpenDelete(a.id)} className="btn-table-delete">
                            <IconTrash size={14} />
                            Supprimer
                          </button>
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
