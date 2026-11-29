import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconCulture, IconPlus, IconEdit, IconTrash, IconClose, IconCheck, IconSprout, IconCalendar } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import PageScenicHeader from '../components/PageScenicHeader';
import './Cultures.css';

function Cultures() {
  const [cultures, setCultures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [nom, setNom] = useState('');
  const [type, setType] = useState('');
  const [surface, setSurface] = useState('');
  const [datePlantation, setDatePlantation] = useState('');
  const [editingId, setEditingId] = useState(null);

  const fetchCultures = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/cultures');
      setCultures(res.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des cultures');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCultures();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:8000/api/cultures/${editingId}`, {
          nom,
          type,
          surface,
          date_plantation: datePlantation
        });
      } else {
        await axios.post('http://localhost:8000/api/cultures', {
          nom,
          type,
          surface,
          date_plantation: datePlantation
        });
      }

      setNom('');
      setType('');
      setSurface('');
      setDatePlantation('');
      setEditingId(null);
      fetchCultures();
    } catch (err) {
      setError("Erreur lors de l'enregistrement de la culture");
    }
  };

  const handleEdit = (culture) => {
    setNom(culture.nom);
    setType(culture.type);
    setSurface(culture.surface);
    setDatePlantation(culture.date_plantation);
    setEditingId(culture.id);
  };

  const handleCancel = () => {
    setNom('');
    setType('');
    setSurface('');
    setDatePlantation('');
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
      await axios.delete(`http://localhost:8000/api/cultures/${itemToDelete}`);
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchCultures();
    } catch (err) {
      setError('Erreur lors de la suppression de la culture');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement des cultures en cours...</p>
      </div>
    );
  }

  return (
    <div className="page-scenic-container">
      <PageScenicHeader
        icon={<IconCulture size={26} color="#84cc16" />}
        title="Gestion des Parcelles & Cultures"
        subtitle="Supervision des parcelles cultivées, types de productions et superficies"
      />

      {error && <div className="error-message">{error}</div>}

      <div className="panel-surface-card">
        <div className="card-top-header">
          <span className="plus-badge-circle">
            <IconPlus size={14} color="#07162c" />
          </span>
          <h2 className="card-title">Ajouter une nouvelle parcelle / culture</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="fields-grid-4">
            <div className="quick-field">
              <label className="quick-label">
                <IconSprout size={13} color="#84cc16" />
                <span>Nom de la culture</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Blé dur, Olivier..."
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <IconCulture size={13} color="#07162c" />
                <span>Type de culture</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Céréale, Fruit..."
                value={type}
                onChange={(e) => setType(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <span>Superficie (ha)</span>
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="Ex: 12.5"
                value={surface}
                onChange={(e) => setSurface(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <IconCalendar size={13} color="#16a34a" />
                <span>Date de plantation</span>
              </label>
              <input
                type="date"
                value={datePlantation}
                onChange={(e) => setDatePlantation(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="quick-form-actions">
            <button type="submit" className="btn-green-submit">
              <IconCheck size={16} color="#07162c" />
              <span>Enregistrer la culture</span>
            </button>
          </div>
        </form>
      </div>

      <div className="panel-surface-card accent-blue">
        <div className="card-top-header">
          <IconCulture size={18} color="#2563eb" />
          <h2 className="card-title">Inventaire des parcelles enregistrées</h2>
        </div>

        <div className="table-responsive-wrapper">
          <table className="custom-app-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>ID</th>
                <th>Nom de la culture</th>
                <th>Type</th>
                <th>Superficie</th>
                <th>Date de plantation</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cultures.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Aucune culture enregistrée pour le moment.
                  </td>
                </tr>
              ) : (
                cultures.map((c) => (
                  <tr key={c.id}>
                    <td className="row-id">#{c.id}</td>
                    <td>
                      <div className="parcelle-cell">
                        <div className="parcelle-avatar">
                          <IconSprout size={16} color="#16a34a" />
                        </div>
                        <span className="parcelle-name">{c.nom}</span>
                      </div>
                    </td>
                    <td>
                      <span className="pill-badge green">{c.type}</span>
                    </td>
                    <td>
                      <span className="pill-badge blue">{c.surface} ha</span>
                    </td>
                    <td>
                      <div className="cell-with-icon">
                        <IconCalendar size={14} color="#64748b" />
                        <span>{c.date_plantation}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleEdit(c)} className="btn-pill-edit">
                          <IconEdit size={13} />
                          Modifier
                        </button>
                        <button type="button" onClick={() => handleOpenDelete(c.id)} className="btn-pill-delete">
                          <IconTrash size={13} />
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
                Modifier la culture #{editingId}
              </h3>
              <button type="button" className="modal-close-btn" onClick={handleCancel}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nom de la culture</label>
                  <input
                    type="text"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Type de production</label>
                  <input
                    type="text"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Superficie (hectares)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={surface}
                    onChange={(e) => setSurface(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Date de plantation</label>
                  <input
                    type="date"
                    value={datePlantation}
                    onChange={(e) => setDatePlantation(e.target.value)}
                    required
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
        title="Supprimer cette culture / parcelle"
        message="Êtes-vous certain de vouloir supprimer cette culture ? Toutes les parcelles et historiques associés seront également retirés."
        confirmText="Supprimer définitivement"
        cancelText="Conserver la culture"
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

export default Cultures;
