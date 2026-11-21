import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconTraitement, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import './Traitements.css';

function Traitements() {
  const [traitements, setTraitements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [nomCommercial, setNomCommercial] = useState('');
  const [matiereActive, setMatiereActive] = useState('');
  const [doseRecommandee, setDoseRecommandee] = useState('');
  const [delaiAvantRecolte, setDelaiAvantRecolte] = useState('');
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
      if (editingId) {
        await axios.put(`http://localhost:8000/api/traitements/${editingId}`, {
          nom_commercial: nomCommercial,
          matiere_active: matiereActive,
          dose_recommandee: doseRecommandee,
          delai_avant_recolte: delaiAvantRecolte
        });
      } else {
        await axios.post('http://localhost:8000/api/traitements', {
          nom_commercial: nomCommercial,
          matiere_active: matiereActive,
          dose_recommandee: doseRecommandee,
          delai_avant_recolte: delaiAvantRecolte
        });
      }

      setNomCommercial('');
      setMatiereActive('');
      setDoseRecommandee('');
      setDelaiAvantRecolte('');
      setEditingId(null);
      fetchTraitements();
    } catch (err) {
      setError("Erreur lors de l'enregistrement du traitement");
    }
  };

  const handleEdit = (traitement) => {
    setNomCommercial(traitement.nom_commercial);
    setMatiereActive(traitement.matiere_active);
    setDoseRecommandee(traitement.dose_recommandee);
    setDelaiAvantRecolte(traitement.delai_avant_recolte);
    setEditingId(traitement.id);
  };

  const handleCancel = () => {
    setNomCommercial('');
    setMatiereActive('');
    setDoseRecommandee('');
    setDelaiAvantRecolte('');
    setEditingId(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce traitement ?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/traitements/${id}`);
      fetchTraitements();
    } catch (err) {
      setError('Erreur lors de la suppression du traitement');
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement des produits phytosanitaires...</p>
      </div>
    );
  }

  return (
    <div className="traitements-container">
      <h2>Traitements Phytosanitaires</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="traitement-form-card">
        <h3>
          <IconPlus size={16} />
          Enregistrer un nouveau produit
        </h3>
        <form onSubmit={handleSubmit} className="traitement-form">
          <input
            type="text"
            placeholder="Nom commercial du produit"
            value={nomCommercial}
            onChange={(e) => setNomCommercial(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Matière active"
            value={matiereActive}
            onChange={(e) => setMatiereActive(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Dose recommandée (ex: 2.5 L/ha)"
            value={doseRecommandee}
            onChange={(e) => setDoseRecommandee(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Délai avant récolte (DAR en jours)"
            value={delaiAvantRecolte}
            onChange={(e) => setDelaiAvantRecolte(e.target.value)}
            required
          />
          <button type="submit" className="btn-submit">
            <IconCheck size={16} />
            Enregistrer
          </button>
        </form>
      </div>

      <div className="table-responsive">
        <table className="traitements-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom commercial</th>
              <th>Matière active</th>
              <th>Dose recommandée</th>
              <th>DAR (jours)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {traitements.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td><strong>{t.nom_commercial}</strong></td>
                <td>{t.matiere_active}</td>
                <td>{t.dose_recommandee}</td>
                <td><span className="dar-badge">{t.delai_avant_recolte} jours</span></td>
                <td className="actions-cell">
                  <button onClick={() => handleEdit(t)} className="btn-edit">
                    <IconEdit size={14} />
                    Modifier
                  </button>
                  <button onClick={() => handleDelete(t.id)} className="btn-delete">
                    <IconTrash size={14} />
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingId !== null && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>
                <IconEdit size={18} />
                Modifier le Traitement #{editingId}
              </h3>
              <button type="button" className="modal-close-btn" onClick={handleCancel}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nom commercial du produit</label>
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
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Traitements;
