import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconApplication, IconPlus, IconEdit, IconTrash, IconClose, IconCheck } from '../components/Icons';
import './Applications.css';

function Applications({ applications, setApplications }) {
  const [cultures, setCultures] = useState([]);
  const [traitements, setTraitements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cultureId, setCultureId] = useState('');
  const [traitementId, setTraitementId] = useState('');
  const [dateApplication, setDateApplication] = useState('');
  const [doseReelle, setDoseReelle] = useState('');
  const [remarques, setRemarques] = useState('');
  const [editingId, setEditingId] = useState(null);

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
      if (editingId) {
        await axios.put(`http://localhost:8000/api/applications/${editingId}`, {
          culture_id: cultureId,
          traitement_id: traitementId,
          date_application: dateApplication,
          dose_reelle: doseReelle,
          remarques: remarques
        });
      } else {
        await axios.post('http://localhost:8000/api/applications', {
          culture_id: cultureId,
          traitement_id: traitementId,
          date_application: dateApplication,
          dose_reelle: doseReelle,
          remarques: remarques
        });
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
    setDateApplication(app.date_application);
    setDoseReelle(app.dose_reelle);
    setRemarques(app.remarques || '');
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

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette application ?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/applications/${id}`);
      fetchData();
    } catch (err) {
      setError("Erreur lors de la suppression de l'application");
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement des interventions phytosanitaires...</p>
      </div>
    );
  }

  return (
    <div className="applications-container">
      <h2>Interventions & Applications</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="application-form-card">
        <h3>
          <IconPlus size={16} />
          Enregistrer une intervention terrain
        </h3>
        <form onSubmit={handleSubmit} className="application-form">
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

          <select
            value={traitementId}
            onChange={(e) => setTraitementId(e.target.value)}
            required
          >
            <option value="">Sélectionner un produit</option>
            {traitements.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nom_commercial}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateApplication}
            onChange={(e) => setDateApplication(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Dose réelle appliquée"
            value={doseReelle}
            onChange={(e) => setDoseReelle(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Observations / Remarques"
            value={remarques}
            onChange={(e) => setRemarques(e.target.value)}
          />

          <button type="submit" className="btn-submit">
            <IconCheck size={16} />
            Enregistrer
          </button>
        </form>
      </div>

      <div className="table-responsive">
        <table className="applications-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Culture</th>
              <th>Traitement</th>
              <th>Date</th>
              <th>Dose appliquée</th>
              <th>Remarques</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td><strong>{a.culture ? a.culture.nom : `Culture #${a.culture_id}`}</strong></td>
                <td>{a.traitement ? a.traitement.nom_commercial : `Traitement #${a.traitement_id}`}</td>
                <td>{a.date_application}</td>
                <td>{a.dose_reelle}</td>
                <td>{a.remarques || '-'}</td>
                <td className="actions-cell">
                  <button onClick={() => handleEdit(a)} className="btn-edit">
                    <IconEdit size={14} />
                    Modifier
                  </button>
                  <button onClick={() => handleDelete(a.id)} className="btn-delete">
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
                Modifier l'Intervention #{editingId}
              </h3>
              <button type="button" className="modal-close-btn" onClick={handleCancel}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Culture traitée</label>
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
                  <label>Produit / Traitement</label>
                  <select
                    value={traitementId}
                    onChange={(e) => setTraitementId(e.target.value)}
                    required
                  >
                    <option value="">Sélectionner un produit</option>
                    {traitements.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nom_commercial}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date de l'application</label>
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
                  <label>Remarques / Conditions météo</label>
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

export default Applications;
