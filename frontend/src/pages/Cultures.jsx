import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconCulture, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import './Cultures.css';

function Cultures() {
  const [cultures, setCultures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette culture ?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/cultures/${id}`);
      fetchCultures();
    } catch (err) {
      setError('Erreur lors de la suppression de la culture');
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement des cultures en cours...</p>
      </div>
    );
  }

  return (
    <div className="cultures-container">
      <h2>Gestion des Cultures</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="culture-form-card">
        <h3>
          <IconPlus size={16} />
          Ajouter une nouvelle culture
        </h3>
        <form onSubmit={handleSubmit} className="culture-form">
          <input
            type="text"
            placeholder="Nom de la culture"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Type (ex: Céréale, Fruit)"
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          />
          <input
            type="number"
            step="0.01"
            placeholder="Surface (ha)"
            value={surface}
            onChange={(e) => setSurface(e.target.value)}
            required
          />
          <input
            type="date"
            placeholder="Date de plantation"
            value={datePlantation}
            onChange={(e) => setDatePlantation(e.target.value)}
            required
          />
          <button type="submit" className="btn-submit">
            <IconCheck size={16} />
            Enregistrer
          </button>
        </form>
      </div>

      <div className="table-responsive">
        <table className="cultures-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Type</th>
              <th>Surface</th>
              <th>Date de plantation</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cultures.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td><strong>{c.nom}</strong></td>
                <td>{c.type}</td>
                <td>{c.surface} ha</td>
                <td>{c.date_plantation}</td>
                <td className="actions-cell">
                  <button onClick={() => handleEdit(c)} className="btn-edit">
                    <IconEdit size={14} />
                    Modifier
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="btn-delete">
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
                Modifier la Culture #{editingId}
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
                  <label>Type (ex: Céréale, Fruit, Maraîchage)</label>
                  <input
                    type="text"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Surface (hectares)</label>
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

export default Cultures;
