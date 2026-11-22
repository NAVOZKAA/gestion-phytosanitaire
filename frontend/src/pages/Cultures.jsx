import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconCulture, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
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
    <div className="page-container">
      <div className="page-header-wrap">
        <div>
          <h2>Gestion des Cultures</h2>
          <p>Supervision des parcelles cultivées, types de productions et superficies</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconPlus size={16} />
            Ajouter une nouvelle culture
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="form-grid-horizontal">
          <div className="form-field">
            <label>Nom de la culture</label>
            <input
              type="text"
              placeholder="Ex: Blé dur, Olivier..."
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>Type de culture</label>
            <input
              type="text"
              placeholder="Ex: Céréale, Fruit..."
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>Superficie (ha)</label>
            <input
              type="number"
              step="0.01"
              placeholder="Ex: 12.5"
              value={surface}
              onChange={(e) => setSurface(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>Date de plantation</label>
            <input
              type="date"
              value={datePlantation}
              onChange={(e) => setDatePlantation(e.target.value)}
              required
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary-action">
              <IconCheck size={16} />
              Enregistrer la culture
            </button>
          </div>
        </form>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconCulture size={16} />
            Inventaire des parcelles enregistrées
          </h3>
        </div>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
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
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Aucune culture enregistrée pour le moment.
                  </td>
                </tr>
              ) : (
                cultures.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.id}</td>
                    <td><strong>{c.nom}</strong></td>
                    <td>{c.type}</td>
                    <td>{c.surface} ha</td>
                    <td>{c.date_plantation}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button onClick={() => handleEdit(c)} className="btn-table-edit">
                          <IconEdit size={14} />
                          Modifier
                        </button>
                        <button type="button" onClick={() => handleOpenDelete(c.id)} className="btn-table-delete">
                          <IconTrash size={14} />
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
