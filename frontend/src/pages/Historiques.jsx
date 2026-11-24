import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconHistorique } from '../components/Icons';
import './Historiques.css';

function Historiques() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistoriques = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/applications');
      setApplications(res.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement de l\'historique');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoriques();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    // Éliminer le format ISO 2026-11-18T00:00:00.000000Z
    return dateStr.split('T')[0];
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement du registre phytosanitaire officiel...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header-wrap">
        <div>
          <h2>Registre Phytosanitaire & Historique</h2>
          <p>Registre officiel de traçabilité des interventions, doses épandues et délais avant récolte (DAR)</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="panel-card">
        <div className="panel-card-header">
          <h3>
            <IconHistorique size={16} />
            Journal chronologique des interventions
          </h3>
        </div>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date d'intervention</th>
                <th>Culture traitée</th>
                <th>Type de culture</th>
                <th>Superficie</th>
                <th>Traitement appliqué</th>
                <th>Matière active</th>
                <th>Dose recommandée</th>
                <th>DAR (jours)</th>
                <th>Statut du contrôle</th>
                <th>Observations</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Aucune entrée dans le registre pour le moment.
                  </td>
                </tr>
              ) : (
                applications.map((app) => {
                  const dateAff = formatDate(app.date_application);
                  const cultureNom = app.culture?.nom || '-';
                  const cultureType = app.culture?.type || '-';
                  const cultureSurface = app.culture?.superficie || app.culture?.surface || '-';
                  const trtNom = app.traitement?.nom_commercial || app.traitement?.nom || '-';
                  const trtMatiere = app.traitement?.matiere_active || app.traitement?.produit || '-';
                  const trtDose = app.dose_reelle || app.traitement?.dose_recommandee || app.traitement?.dosage || '-';
                  const trtDar = app.traitement?.delai_avant_recolte ?? 7;
                  const obs = app.observations || app.remarques || '-';

                  let statusBadgeText = 'En attente DAR';
                  let statusBadgeBg = '#fef3c7';
                  let statusBadgeColor = '#b45309';

                  if (app.controle_valide) {
                    statusBadgeText = app.resultat ? `Validé (${app.resultat})` : 'Validé';
                    statusBadgeBg = app.resultat === 'inefficace' ? '#fee2e2' : '#dcfce7';
                    statusBadgeColor = app.resultat === 'inefficace' ? '#991b1b' : '#15803d';
                  } else if (dateAff !== '-') {
                    const dueDate = new Date(`${dateAff}T00:00:00`);
                    dueDate.setDate(dueDate.getDate() + trtDar);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                    if (diffDays <= 0) {
                      statusBadgeText = 'À contrôler (DAR échu)';
                      statusBadgeBg = '#fef3c7';
                      statusBadgeColor = '#b45309';
                    } else {
                      statusBadgeText = `DAR en cours (${diffDays}j)`;
                      statusBadgeBg = '#eff6ff';
                      statusBadgeColor = '#1d4ed8';
                    }
                  }

                  return (
                    <tr key={app.id}>
                      <td>#{app.id}</td>
                      <td>{dateAff}</td>
                      <td><strong>{cultureNom}</strong></td>
                      <td>{cultureType}</td>
                      <td>{cultureSurface !== '-' ? `${cultureSurface} ha` : '-'}</td>
                      <td><strong>{trtNom}</strong></td>
                      <td>{trtMatiere}</td>
                      <td>{trtDose}</td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontWeight: 600,
                          fontSize: '12px'
                        }}>
                          {trtDar} j
                        </span>
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          background: statusBadgeBg,
                          color: statusBadgeColor
                        }}>
                          {statusBadgeText}
                        </span>
                      </td>
                      <td>{obs}</td>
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

export default Historiques;
