import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconTraitement, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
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
    <div className="page-container">
      <div className="page-header-wrap">
        <div>
          <h2>Traitements Phytosanitaires</h2>
          <p>Catalogue des produits homologués, matières actives, doses recommandées et DAR</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconPlus size={16} />
            Enregistrer un nouveau produit phytosanitaire
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="form-grid-horizontal">
          <div className="form-field">
            <label>Nom commercial</label>
            <input
              type="text"
              placeholder="Ex: Cuprofix Ultra 30"
              value={nomCommercial}
              onChange={(e) => setNomCommercial(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>Matière active</label>
            <input
              type="text"
              placeholder="Ex: Sulfate de cuivre"
              value={matiereActive}
              onChange={(e) => setMatiereActive(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>Dose recommandée</label>
            <input
              type="text"
              placeholder="Ex: 2.5 kg/ha"
              value={doseRecommandee}
              onChange={(e) => setDoseRecommandee(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>Délai avant récolte (DAR en jours)</label>
            <input
              type="number"
              placeholder="Ex: 14"
              value={delaiAvantRecolte}
              onChange={(e) => setDelaiAvantRecolte(e.target.value)}
              required
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary-action">
              <IconCheck size={16} />
              Enregistrer
            </button>
          </div>
        </form>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconTraitement size={16} />
            Catalogue des solutions de traitement homologuées
          </h3>
        </div>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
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
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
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
                      <td>#{t.id}</td>
                      <td><strong>{nomAff}</strong></td>
                      <td>{matAff}</td>
                      <td>{doseAff}</td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontWeight: 600,
                          fontSize: '12px'
                        }}>
                          {darAff} jours
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button onClick={() => handleEdit(t)} className="btn-table-edit">
                            <IconEdit size={14} />
                            Modifier
                          </button>
                          <button type="button" onClick={() => handleOpenDelete(t.id)} className="btn-table-delete">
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
