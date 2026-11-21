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
                <th>Dose réelle</th>
                <th>DAR (jours)</th>
                <th>Observations</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Aucune entrée dans le registre pour le moment.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id}>
                    <td>#{app.id}</td>
                    <td>{app.date_application}</td>
                    <td><strong>{app.culture ? app.culture.nom : '-'}</strong></td>
                    <td>{app.culture ? app.culture.type : '-'}</td>
                    <td>{app.culture ? `${app.culture.surface} ha` : '-'}</td>
                    <td><strong>{app.traitement ? app.traitement.nom_commercial : '-'}</strong></td>
                    <td>{app.traitement ? app.traitement.matiere_active : '-'}</td>
                    <td>{app.dose_reelle}</td>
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
                        {app.traitement ? `${app.traitement.delai_avant_recolte} j` : '-'}
                      </span>
                    </td>
                    <td>{app.remarques || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Historiques;
