import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconMaladie, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import './Maladies.css';

function Maladies() {
  const [maladies, setMaladies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette maladie ?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/maladies/${id}`);
      fetchMaladies();
    } catch (err) {
      setError('Erreur lors de la suppression de la maladie');
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement du répertoire des pathologies...</p>
      </div>
    );
  }

  return (
    <div className="maladies-container">
      <h2>Maladies & Ravageurs</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="maladie-form-card">
        <h3>
          <IconPlus size={16} />
          Ajouter une nouvelle maladie ou ravageur
        </h3>
        <form onSubmit={handleSubmit} className="maladie-form">
          <input
            type="text"
            placeholder="Nom de la maladie"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Description pathologique"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="text"
            placeholder="Symptômes observés"
            value={symptomes}
            onChange={(e) => setSymptomes(e.target.value)}
          />
          <button type="submit" className="btn-submit">
            <IconCheck size={16} />
            Enregistrer
          </button>
        </form>
      </div>

      <div className="table-responsive">
        <table className="maladies-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Description</th>
              <th>Symptômes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {maladies.map((m) => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td><strong>{m.nom}</strong></td>
                <td>{m.description || '-'}</td>
                <td>{m.symptomes || '-'}</td>
                <td className="actions-cell">
                  <button onClick={() => handleEdit(m)} className="btn-edit">
                    <IconEdit size={14} />
                    Modifier
                  </button>
                  <button onClick={() => handleDelete(m.id)} className="btn-delete">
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
                Modifier la Maladie #{editingId}
              </h3>
              <button type="button" className="modal-close-btn" onClick={handleCancel}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nom de la pathologie</label>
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
                    placeholder="Détails du champignon, virus ou insecte..."
                  ></textarea>
                </div>
                <div className="form-group">
                  <label>Symptômes observés sur le végétal</label>
                  <textarea
                    rows="3"
                    value={symptomes}
                    onChange={(e) => setSymptomes(e.target.value)}
                    placeholder="Taches foliaires, nécroses, flétrissement..."
                  ></textarea>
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

export default Maladies;
