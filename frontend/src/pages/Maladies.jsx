import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconMaladie, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import PageScenicHeader from '../components/PageScenicHeader';
import './Maladies.css';

function Maladies() {
  const [maladies, setMaladies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [symptomes, setSymptomes] = useState('');
  const [editingId, setEditingId] = useState(null);

  const fetchMaladies = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/maladies');
      setMaladies(res.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des maladies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaladies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:8000/api/maladies/${editingId}`, {
          nom,
          description,
          symptomes
        });
      } else {
        await axios.post('http://localhost:8000/api/maladies', {
          nom,
          description,
          symptomes
        });
      }

      setNom('');
      setDescription('');
      setSymptomes('');
      setEditingId(null);
      fetchMaladies();
    } catch (err) {
      setError("Erreur lors de l'enregistrement de la maladie");
    }
  };

  const handleEdit = (maladie) => {
    setNom(maladie.nom);
    setDescription(maladie.description || '');
    setSymptomes(maladie.symptomes || '');
    setEditingId(maladie.id);
  };

  const handleCancel = () => {
    setNom('');
    setDescription('');
    setSymptomes('');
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
      await axios.delete(`http://localhost:8000/api/maladies/${itemToDelete}`);
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchMaladies();
    } catch (err) {
      setError('Erreur lors de la suppression de la maladie');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement du répertoire des pathologies...</p>
      </div>
    );
  }

  return (
    <div className="page-scenic-container">
      <PageScenicHeader
        variant="orange"
        icon={<IconMaladie size={26} color="#ea580c" />}
        title="Observations : Maladies & Ravageurs"
        subtitle="Référentiel des bio-agresseurs, symptômes observés et diagnostics sanitaires"
      />

      {error && <div className="error-message">{error}</div>}

      <div className="panel-surface-card accent-orange">
        <div className="card-top-header">
          <span className="plus-badge-circle orange">
            <IconPlus size={14} color="#ffffff" />
          </span>
          <h2 className="card-title">Déclarer une nouvelle maladie ou ravageur</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="fields-grid-3">
            <div className="quick-field">
              <label className="quick-label">
                <IconMaladie size={13} color="#d97706" />
                <span>Nom de la maladie</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Mildiou, Oïdium..."
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <span>Description</span>
              </label>
              <input
                type="text"
                placeholder="Agent pathogène, conditions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <span>Symptômes observés</span>
              </label>
              <input
                type="text"
                placeholder="Taches foliaires, nécrose..."
                value={symptomes}
                onChange={(e) => setSymptomes(e.target.value)}
              />
            </div>
          </div>

          <div className="quick-form-actions">
            <button type="submit" className="btn-orange-submit">
              <IconCheck size={16} color="#ffffff" />
              <span>Enregistrer la pathologie</span>
            </button>
          </div>
        </form>
      </div>

      <div className="panel-surface-card accent-blue">
        <div className="card-top-header">
          <IconMaladie size={18} color="#ea580c" />
          <h2 className="card-title">Répertoire des pathologies et bio-agresseurs</h2>
        </div>

        <div className="table-responsive-wrapper">
          <table className="custom-app-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>ID</th>
                <th>Nom de la pathologie</th>
                <th>Description</th>
                <th>Symptômes</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {maladies.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Aucune pathologie répertoriée pour le moment.
                  </td>
                </tr>
              ) : (
                maladies.map((m) => (
                  <tr key={m.id}>
                    <td className="row-id">#{m.id}</td>
                    <td>
                      <div className="parcelle-cell">
                        <div className="parcelle-avatar" style={{ background: '#fffbeb' }}>
                          <IconMaladie size={15} color="#d97706" />
                        </div>
                        <span className="parcelle-name">{m.nom}</span>
                      </div>
                    </td>
                    <td>{m.description || '-'}</td>
                    <td>{m.symptomes || '-'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleEdit(m)} className="btn-pill-edit">
                          <IconEdit size={13} />
                          Modifier
                        </button>
                        <button type="button" onClick={() => handleOpenDelete(m.id)} className="btn-pill-delete">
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
                Modifier la pathologie #{editingId}
              </h3>
              <button type="button" className="modal-close-btn" onClick={handleCancel}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nom de la maladie</label>
                  <input
                    type="text"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description pathologique</label>
                  <textarea
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Description du champignon ou ravageur..."
                  ></textarea>
                </div>
                <div className="form-group">
                  <label>Symptômes observés sur le végétal</label>
                  <textarea
                    rows="3"
                    value={symptomes}
                    onChange={(e) => setSymptomes(e.target.value)}
                    placeholder="Symptômes détaillés..."
                  ></textarea>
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
        title="Supprimer cette maladie"
        message="Êtes-vous certain de vouloir supprimer cette pathologie du répertoire ? Les alertes associées pourraient être affectées."
        confirmText="Supprimer définitivement"
        cancelText="Conserver la pathologie"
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

export default Maladies;
