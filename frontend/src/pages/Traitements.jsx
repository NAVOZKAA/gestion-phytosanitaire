import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconTraitement, IconPlus, IconEdit, IconTrash, IconClose, IconCheck, IconCube, IconDrop, IconClock } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import PageScenicHeader from '../components/PageScenicHeader';
import './Traitements.css';

function Traitements() {
  const [traitements, setTraitements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [nomCommercial, setNomCommercial] = useState('');
  const [matiereActive, setMatiereActive] = useState('');
  const [doseRecommandee, setDoseRecommandee] = useState('');
  const [delaiAvantRecolte, setDelaiAvantRecolte] = useState('7');
  const [editingId, setEditingId] = useState(null);

  const fetchTraitements = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/traitements');
      setTraitements(res.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des traitements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTraitements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nom: nomCommercial,
        nom_commercial: nomCommercial,
        produit: matiereActive,
        matiere_active: matiereActive,
        dosage: doseRecommandee,
        dose_recommandee: doseRecommandee,
        delai_avant_recolte: parseInt(delaiAvantRecolte) || 7
      };

      if (editingId) {
        await axios.put(`http://localhost:8000/api/traitements/${editingId}`, payload);
      } else {
        await axios.post('http://localhost:8000/api/traitements', payload);
      }

      setNomCommercial('');
      setMatiereActive('');
      setDoseRecommandee('');
      setDelaiAvantRecolte('7');
      setEditingId(null);
      fetchTraitements();
    } catch (err) {
      setError("Erreur lors de l'enregistrement du traitement");
    }
  };

  const handleEdit = (t) => {
    setNomCommercial(t.nom_commercial || t.nom || '');
    setMatiereActive(t.matiere_active || t.produit || '');
    setDoseRecommandee(t.dose_recommandee || t.dosage || '');
    setDelaiAvantRecolte(String(t.delai_avant_recolte || 7));
    setEditingId(t.id);
  };

  const handleCancel = () => {
    setNomCommercial('');
    setMatiereActive('');
    setDoseRecommandee('');
    setDelaiAvantRecolte('7');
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
      await axios.delete(`http://localhost:8000/api/traitements/${itemToDelete}`);
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchTraitements();
    } catch (err) {
      setError('Erreur lors de la suppression du traitement');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement des produits phytosanitaires...</p>
      </div>
    );
  }

  return (
    <div className="page-scenic-container">
      <PageScenicHeader
        variant="blue"
        icon={<IconTraitement size={26} color="#2563eb" />}
        title="Produits Phytosanitaires"
        subtitle="Catalogue des produits homologués, matières actives, doses recommandées et DAR"
      />

      {error && <div className="error-message">{error}</div>}

      <div className="panel-surface-card accent-blue">
        <div className="card-top-header">
          <span className="plus-badge-circle blue">
            <IconPlus size={14} color="#ffffff" />
          </span>
          <h2 className="card-title">Enregistrer un nouveau produit phytosanitaire</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="fields-grid-4">
            <div className="quick-field">
              <label className="quick-label">
                <IconCube size={13} color="#07162c" />
                <span>Nom commercial</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Cuprofix Ultra 30"
                value={nomCommercial}
                onChange={(e) => setNomCommercial(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <IconTraitement size={13} color="#16a34a" />
                <span>Matière active</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Sulfate de cuivre"
                value={matiereActive}
                onChange={(e) => setMatiereActive(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <IconDrop size={13} color="#2563eb" />
                <span>Dose recommandée</span>
              </label>
              <input
                type="text"
                placeholder="Ex: 2.5 kg/ha"
                value={doseRecommandee}
                onChange={(e) => setDoseRecommandee(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <IconClock size={13} color="#d97706" />
                <span>Délai DAR (jours)</span>
              </label>
              <input
                type="number"
                placeholder="Ex: 14"
                value={delaiAvantRecolte}
                onChange={(e) => setDelaiAvantRecolte(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="quick-form-actions">
            <button type="submit" className="btn-blue-submit">
              <IconCheck size={16} color="#ffffff" />
              <span>Enregistrer le produit</span>
            </button>
          </div>
        </form>
      </div>

      <div className="panel-surface-card accent-green">
        <div className="card-top-header">
          <IconTraitement size={18} color="#2563eb" />
          <h2 className="card-title">Catalogue des solutions homologuées</h2>
        </div>

        <div className="table-responsive-wrapper">
          <table className="custom-app-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>ID</th>
                <th>Nom commercial</th>
                <th>Matière active</th>
                <th>Dose recommandée</th>
                <th>DAR (jours)</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {traitements.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Aucun traitement homologué pour le moment.
                  </td>
                </tr>
              ) : (
                traitements.map((t) => {
                  const nomAff = t.nom_commercial || t.nom || '-';
                  const matAff = t.matiere_active || t.produit || '-';
                  const doseAff = t.dose_recommandee || t.dosage || '-';
                  const darAff = t.delai_avant_recolte ?? 7;

                  return (
                    <tr key={t.id}>
                      <td className="row-id">#{t.id}</td>
                      <td>
                        <div className="parcelle-cell">
                          <div className="parcelle-avatar" style={{ background: '#eff6ff' }}>
                            <IconTraitement size={15} color="#2563eb" />
                          </div>
                          <span className="parcelle-name">{nomAff}</span>
                        </div>
                      </td>
                      <td>{matAff}</td>
                      <td>
                        <div className="cell-with-icon">
                          <IconDrop size={13} color="#64748b" />
                          <span>{doseAff}</span>
                        </div>
                      </td>
                      <td>
                        <span className="pill-badge blue">
                          <IconClock size={12} color="#2563eb" />
                          <span>{darAff} jours</span>
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button onClick={() => handleEdit(t)} className="btn-pill-edit">
                            <IconEdit size={13} />
                            Modifier
                          </button>
                          <button type="button" onClick={() => handleOpenDelete(t.id)} className="btn-pill-delete">
                            <IconTrash size={13} />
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
                Modifier le produit #{editingId}
              </h3>
              <button type="button" className="modal-close-btn" onClick={handleCancel}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nom commercial</label>
                  <input
                    type="text"
                    value={nomCommercial}
                    onChange={(e) => setNomCommercial(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Matière active</label>
                  <input
                    type="text"
                    value={matiereActive}
                    onChange={(e) => setMatiereActive(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Dose recommandée</label>
                  <input
                    type="text"
                    value={doseRecommandee}
                    onChange={(e) => setDoseRecommandee(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Délai avant récolte (DAR en jours)</label>
                  <input
                    type="number"
                    value={delaiAvantRecolte}
                    onChange={(e) => setDelaiAvantRecolte(e.target.value)}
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
        title="Supprimer ce produit homologué"
        message="Êtes-vous certain de vouloir supprimer cette solution de traitement du catalogue ? Les applications associées pourraient être impactées."
        confirmText="Supprimer définitivement"
        cancelText="Conserver le produit"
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

export default Traitements;
