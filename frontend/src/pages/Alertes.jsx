import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconAlerte, IconPlus, IconTrash, IconCheck, IconSprout, IconCalendar } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import PageScenicHeader from '../components/PageScenicHeader';
import './Alertes.css';

function Alertes() {
  const [alertes, setAlertes] = useState([]);
  const [cultures, setCultures] = useState([]);
  const [maladies, setMaladies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [cultureId, setCultureId] = useState('');
  const [maladieId, setMaladieId] = useState('');
  const [niveauUrgence, setNiveauUrgence] = useState('moyen');
  const [message, setMessage] = useState('');
  const [dateDetection, setDateDetection] = useState('');

  const formatDate = (d) => {
    if (!d) return '-';
    return String(d).split('T')[0];
  };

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
      const selectedCulture = cultures.find((c) => String(c.id) === String(cultureId));
      const selectedMaladie = maladies.find((m) => String(m.id) === String(maladieId));
      const titre = selectedMaladie
        ? `Alerte ${selectedMaladie.nom}`
        : 'Alerte Sanitaire Parcelle';

      await axios.post('http://localhost:8000/api/alertes', {
        titre,
        culture_id: cultureId ? parseInt(cultureId) : null,
        maladie_id: maladieId ? parseInt(maladieId) : null,
        niveau_urgence: niveauUrgence,
        message,
        date_detection: dateDetection,
        date_alerte: dateDetection,
        type: 'Manuelle'
      });

      setCultureId('');
      setMaladieId('');
      setNiveauUrgence('moyen');
      setMessage('');
      setDateDetection('');
      fetchData();
      window.dispatchEvent(new Event('alerts-updated'));
    } catch (err) {
      setError("Erreur lors de la création de l'alerte");
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await axios.patch(`http://localhost:8000/api/alertes/${id}/read`);
      fetchData();
      window.dispatchEvent(new Event('alerts-updated'));
    } catch (err) {
      setError("Erreur lors de la mise à jour de l'alerte");
    }
  };

  const handleOpenDelete = (id) => {
    setItemToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      setDeleteLoading(true);
      await axios.delete(`http://localhost:8000/api/alertes/${itemToDelete}`);
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchData();
      window.dispatchEvent(new Event('alerts-updated'));
    } catch (err) {
      setError("Erreur lors de la suppression de l'alerte");
    } finally {
      setDeleteLoading(false);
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
    <div className="page-scenic-container">
      <PageScenicHeader
        variant="orange"
        icon={<IconAlerte size={26} color="#ea580c" />}
        title="Alertes Phytosanitaires & Vigilance"
        subtitle="Surveillance des seuils d'infestation, signaux météo à risque et alertes sanitaires"
      />

      {error && <div className="error-message">{error}</div>}

      <div className="panel-surface-card accent-orange">
        <div className="card-top-header">
          <span className="plus-badge-circle orange">
            <IconPlus size={14} color="#ffffff" />
          </span>
          <h2 className="card-title">Déclarer une nouvelle alerte sanitaire</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="five-fields-grid">
            <div className="quick-field">
              <label className="quick-label">
                <IconSprout size={13} color="#84cc16" />
                <span>Culture concernée</span>
              </label>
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

            <div className="quick-field">
              <label className="quick-label">
                <span>Maladie / Risque</span>
              </label>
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

            <div className="quick-field">
              <label className="quick-label">
                <span>Niveau d'urgence</span>
              </label>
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

            <div className="quick-field">
              <label className="quick-label">
                <IconCalendar size={13} color="#16a34a" />
                <span>Date de détection</span>
              </label>
              <input
                type="date"
                value={dateDetection}
                onChange={(e) => setDateDetection(e.target.value)}
                required
              />
            </div>

            <div className="quick-field">
              <label className="quick-label">
                <span>Description du risque</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Symptômes sur feuilles basses"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="quick-form-actions">
            <button type="submit" className="btn-orange-submit">
              <IconCheck size={16} color="#ffffff" />
              <span>Publier l'alerte</span>
            </button>
          </div>
        </form>
      </div>

      <div className="panel-surface-card accent-blue">
        <div className="card-top-header">
          <IconAlerte size={18} color="#ea580c" />
          <h2 className="card-title">Registre des alertes sanitaires</h2>
        </div>

        <div className="table-responsive-wrapper">
          <table className="custom-app-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>ID</th>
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
                  <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Aucune alerte sanitaire active. Situation saine.
                  </td>
                </tr>
              ) : (
                alertes.map((a) => {
                  const urgence = a.niveau_urgence || 'moyen';
                  let urgenceClass = 'amber';
                  if (urgence === 'critique') urgenceClass = 'red';
                  else if (urgence === 'eleve') urgenceClass = 'amber';
                  else if (urgence === 'faible') urgenceClass = 'dark';

                  const cultureNom = a.culture
                    ? a.culture.nom
                    : a.culture_id
                      ? `Culture #${a.culture_id}`
                      : 'Générale';

                  const maladieNom = a.maladie
                    ? a.maladie.nom
                    : a.maladie_id
                      ? `Maladie #${a.maladie_id}`
                      : (a.titre || '-');

                  const dateAffichage = formatDate(a.date_detection || a.date_alerte);

                  return (
                    <tr key={a.id} style={{ opacity: a.lue ? 0.65 : 1 }}>
                      <td className="row-id">#{a.id}</td>
                      <td>
                        <div className="parcelle-cell">
                          <div className="parcelle-avatar">
                            <IconSprout size={15} color="#16a34a" />
                          </div>
                          <span className="parcelle-name">{cultureNom}</span>
                        </div>
                      </td>
                      <td><strong>{maladieNom}</strong></td>
                      <td>
                        <span className={`pill-badge ${urgenceClass}`} style={{ textTransform: 'uppercase' }}>
                          {urgence}
                        </span>
                      </td>
                      <td>{a.message}</td>
                      <td>
                        <div className="cell-with-icon">
                          <IconCalendar size={14} color="#64748b" />
                          <span>{dateAffichage}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`pill-badge ${a.lue ? 'dark' : 'green'}`}>
                          {a.lue ? 'Traitée' : 'Active'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          {!a.lue && (
                            <button
                              type="button"
                              onClick={() => handleMarkAsRead(a.id)}
                              className="btn-pill-action"
                              title="Marquer cette alerte comme résolue / traitée"
                            >
                              <IconCheck size={13} />
                              Marquer traitée
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenDelete(a.id)}
                            className="btn-pill-delete"
                            title="Supprimer cette alerte"
                          >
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

      {/* Modal moderne de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Supprimer l'alerte sanitaire"
        message="Êtes-vous certain de vouloir supprimer cette alerte sanitaire ? Cette action retirera définitivement ce signalement du registre."
        confirmText="Supprimer définitivement"
        cancelText="Conserver l'alerte"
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

export default Alertes;
