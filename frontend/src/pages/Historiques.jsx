import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconHistorique, IconSprout, IconCalendar, IconClock, IconDownload, IconFileText } from '../components/Icons';
import PageScenicHeader from '../components/PageScenicHeader';
import { exportHistoriquesExcel, exportHistoriquesPdf } from '../utils/reportExport';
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
    <div className="page-scenic-container">
      <PageScenicHeader
        variant="blue"
        icon={<IconHistorique size={26} color="#2563eb" />}
        title="Rapports & Registre Phytosanitaire"
        subtitle="Registre officiel de traçabilité des interventions, doses épandues et délais avant récolte (DAR)"
      />

      {error && <div className="error-message">{error}</div>}

      <div className="panel-surface-card accent-blue">
        <div className="card-top-header historiques-toolbar">
          <div className="historiques-toolbar-title">
            <IconHistorique size={18} color="#2563eb" />
            <h2 className="card-title">Journal chronologique des interventions</h2>
          </div>
          <div className="historiques-export-actions">
            <button
              type="button"
              className="btn-export-excel"
              onClick={() => exportHistoriquesExcel(applications)}
              disabled={applications.length === 0}
              title="Télécharger le registre au format Excel (.csv)"
            >
              <IconDownload size={15} />
              <span>Exporter Excel</span>
            </button>
            <button
              type="button"
              className="btn-export-pdf"
              onClick={() => exportHistoriquesPdf(applications)}
              disabled={applications.length === 0}
              title="Générer le rapport PDF officiel"
            >
              <IconFileText size={15} />
              <span>Exporter PDF</span>
            </button>
          </div>
        </div>

        <div className="table-responsive-wrapper">
          <table className="custom-app-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>ID</th>
                <th>Date d'intervention</th>
                <th>Culture traitée</th>
                <th>Type de culture</th>
                <th>Superficie</th>
                <th>Traitement appliqué</th>
                <th>Matière active</th>
                <th>Dose réelle</th>
                <th>DAR (jours)</th>
                <th>Statut du contrôle</th>
                <th>Observations</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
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
                  let statusClass = 'amber';

                  if (app.controle_valide) {
                    statusBadgeText = app.resultat ? `Validé (${app.resultat})` : 'Validé';
                    statusClass = app.resultat === 'inefficace' ? 'red' : 'green';
                  } else if (dateAff !== '-') {
                    const dueDate = new Date(`${dateAff}T00:00:00`);
                    dueDate.setDate(dueDate.getDate() + trtDar);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                    if (diffDays <= 0) {
                      statusBadgeText = 'À contrôler (DAR échu)';
                      statusClass = 'amber';
                    } else {
                      statusBadgeText = `DAR en cours (${diffDays}j)`;
                      statusClass = 'blue';
                    }
                  }

                  return (
                    <tr key={app.id}>
                      <td className="row-id">#{app.id}</td>
                      <td>
                        <div className="cell-with-icon">
                          <IconCalendar size={14} color="#64748b" />
                          <span>{dateAff}</span>
                        </div>
                      </td>
                      <td>
                        <div className="parcelle-cell">
                          <div className="parcelle-avatar">
                            <IconSprout size={15} color="#16a34a" />
                          </div>
                          <span className="parcelle-name">{cultureNom}</span>
                        </div>
                      </td>
                      <td>{cultureType}</td>
                      <td>{cultureSurface !== '-' ? `${cultureSurface} ha` : '-'}</td>
                      <td><strong>{trtNom}</strong></td>
                      <td>{trtMatiere}</td>
                      <td>{trtDose}</td>
                      <td>
                        <span className="pill-badge blue">
                          <IconClock size={12} color="#2563eb" />
                          <span>{trtDar} j</span>
                        </span>
                      </td>
                      <td>
                        <span className={`pill-badge ${statusClass}`}>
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
