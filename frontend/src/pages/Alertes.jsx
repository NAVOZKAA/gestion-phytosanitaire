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
        <div className="loading-spinner"></div>
        <p>Chargement des alertes sanitaires...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header-wrap">
        <div>
          <h2>Alertes Phytosanitaires & Vigilance</h2>
          <p>Surveillance des seuils d'infestation, signaux météo à risque et alertes sanitaires</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="panel-card" style={{ borderLeft: '4px solid #f59e0b' }}>
        <div className="panel-card-header">
          <h3>
            <IconPlus size={16} />
            Déclarer une nouvelle alerte sanitaire
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="form-grid-horizontal">
          <div className="form-field">
            <label>Culture concernée</label>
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

          <div className="form-field">
            <label>Maladie / Risque</label>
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
          </div>

          <div className="form-field">
            <label>Niveau d'urgence</label>
            <select
              value={niveauUrgence}
              onChange={(e) => setNiveauUrgence(e.target.value)}
              required
            >
              <option value="faible">Faible (Surveillance)</option>
              <option value="moyen">Moyen (Vigilance)</option>
              <option value="eleve">Élevé (Traitement requis)</option>
              <option value="critique">Critique (Urgence absolue)</option>
            </select>
          </div>

          <div className="form-field">
            <label>Date de détection</label>
            <input
              type="date"
              value={dateDetection}
              onChange={(e) => setDateDetection(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Description du risque</label>
            <input
              type="text"
              placeholder="Ex: Symptômes apparus sur feuilles basses"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary-action" style={{ background: '#d97706' }}>
              <IconCheck size={16} />
              Publier l'alerte
            </button>
          </div>
        </form>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconAlerte size={16} color="#d97706" />
            Registre des alertes sanitaires
          </h3>
        </div>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Culture</th>
                <th>Maladie</th>
                <th>Niveau d'urgence</th>
                <th>Message descriptif</th>
                <th>Date de détection</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {alertes.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Aucune alerte sanitaire active. Situation saine.
                  </td>
                </tr>
              ) : (
                alertes.map((a) => {
                  let badgeBg = '#fef3c7';
                  let badgeColor = '#92400e';
                  if (a.niveau_urgence === 'critique') {
                    badgeBg = '#fee2e2';
                    badgeColor = '#991b1b';
                  } else if (a.niveau_urgence === 'eleve') {
                    badgeBg = '#ffedd5';
                    badgeColor = '#9a3412';
                  } else if (a.niveau_urgence === 'faible') {
                    badgeBg = '#f1f5f9';
                    badgeColor = '#475569';
                  }

                  return (
                    <tr key={a.id} style={{ opacity: a.est_lue ? 0.7 : 1 }}>
                      <td>#{a.id}</td>
                      <td><strong>{a.culture ? a.culture.nom : `Culture #${a.culture_id}`}</strong></td>
                      <td>{a.maladie ? a.maladie.nom : `Maladie #${a.maladie_id}`}</td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          background: badgeBg,
                          color: badgeColor,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          textTransform: 'uppercase'
                        }}>
                          {a.niveau_urgence}
                        </span>
                      </td>
                      <td>{a.message}</td>
                      <td>{a.date_detection}</td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          background: a.est_lue ? '#f1f5f9' : '#dcfce7',
                          color: a.est_lue ? '#64748b' : '#166534'
                        }}>
                          {a.est_lue ? 'Traitée' : 'Active'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          {!a.est_lue && (
                            <button onClick={() => handleMarkAsRead(a.id)} className="btn-table-action">
                              <IconCheck size={14} />
                              Marquer traitée
                            </button>
                          )}
                          <button onClick={() => handleDelete(a.id)} className="btn-table-delete">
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
    </div>
  );
}

export default Alertes;
