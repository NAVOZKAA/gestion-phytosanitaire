import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconAlerte, IconPlus, IconTrash, IconCheck } from '../components/Icons';
import './Alertes.css';

function Alertes() {
  const [alertes, setAlertes] = useState([]);
  const [cultures, setCultures] = useState([]);
  const [maladies, setMaladies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cultureId, setCultureId] = useState('');
  const [maladieId, setMaladieId] = useState('');
  const [niveauUrgence, setNiveauUrgence] = useState('moyen');
  const [message, setMessage] = useState('');
  const [dateDetection, setDateDetection] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [altRes, culRes, malRes] = await Promise.all([
        axios.get('http://localhost:8000/api/alertes'),
        axios.get('http://localhost:8000/api/cultures'),
        axios.get('http://localhost:8000/api/maladies')
      ]);
      setAlertes(altRes.data);
      setCultures(culRes.data);
      setMaladies(malRes.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des alertes');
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
      await axios.post('http://localhost:8000/api/alertes', {
        culture_id: cultureId,
        maladie_id: maladieId,
        niveau_urgence: niveauUrgence,
        message,
        date_detection: dateDetection
      });

      setCultureId('');
      setMaladieId('');
      setNiveauUrgence('moyen');
      setMessage('');
      setDateDetection('');
      fetchData();
    } catch (err) {
      setError("Erreur lors de la création de l'alerte");
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await axios.patch(`http://localhost:8000/api/alertes/${id}/read`);
      fetchData();
    } catch (err) {
      setError("Erreur lors de la mise à jour de l'alerte");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette alerte ?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/alertes/${id}`);
      fetchData();
    } catch (err) {
      setError("Erreur lors de la suppression de l'alerte");
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement des alertes sanitaires...</p>
      </div>
    );
  }

  return (
    <div className="alertes-container">
      <h2>Alertes Phytosanitaires & Vigilance</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="alerte-form-card">
        <h3>
          <IconPlus size={16} />
          Déclarer une nouvelle alerte sanitaire
        </h3>
        <form onSubmit={handleSubmit} className="alerte-form">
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
            value={maladieId}
            onChange={(e) => setMaladieId(e.target.value)}
            required
          >
            <option value="">Sélectionner une maladie</option>
            {maladies.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nom}
              </option>
            ))}
          </select>

          <select
            value={niveauUrgence}
            onChange={(e) => setNiveauUrgence(e.target.value)}
            required
          >
            <option value="faible">Niveau : Faible</option>
            <option value="moyen">Niveau : Moyen</option>
            <option value="eleve">Niveau : Élevé</option>
            <option value="critique">Niveau : Critique</option>
          </select>

          <input
            type="date"
            value={dateDetection}
            onChange={(e) => setDateDetection(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Message descriptif du risque"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />

          <button type="submit" className="btn-submit">
            <IconCheck size={16} />
            Publier l'alerte
          </button>
        </form>
      </div>

      <div className="table-responsive">
        <table className="alertes-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Culture</th>
              <th>Maladie</th>
              <th>Niveau</th>
              <th>Message</th>
              <th>Date détection</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {alertes.map((a) => (
              <tr key={a.id} className={a.est_lue ? 'row-read' : 'row-unread'}>
                <td>{a.id}</td>
                <td><strong>{a.culture ? a.culture.nom : `Culture #${a.culture_id}`}</strong></td>
                <td>{a.maladie ? a.maladie.nom : `Maladie #${a.maladie_id}`}</td>
                <td>
                  <span className={`badge-urgency badge-${a.niveau_urgence}`}>
                    {a.niveau_urgence}
                  </span>
                </td>
                <td>{a.message}</td>
                <td>{a.date_detection}</td>
                <td>
                  <span className={`status-pill ${a.est_lue ? 'pill-read' : 'pill-unread'}`}>
                    {a.est_lue ? 'Traitée' : 'Active'}
                  </span>
                </td>
                <td className="actions-cell">
                  {!a.est_lue && (
                    <button
                      onClick={() => handleMarkAsRead(a.id)}
                      className="btn-mark-read"
                    >
                      <IconCheck size={14} />
                      Marquer traitée
                    </button>
                  )}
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
    </div>
  );
}

export default Alertes;
