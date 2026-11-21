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
        <div className="spinner"></div>
        <p>Chargement du registre phytosanitaire...</p>
      </div>
    );
  }

  return (
    <div className="historiques-container">
      <h2>Registre Phytosanitaire & Historique</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="table-responsive">
        <table className="historiques-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Date</th>
              <th>Culture</th>
              <th>Type</th>
              <th>Surface</th>
              <th>Traitement</th>
              <th>Matière Active</th>
              <th>Dose Appliquée</th>
              <th>DAR (Jours)</th>
              <th>Observations</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td>#{app.id}</td>
                <td>{app.date_application}</td>
                <td><strong>{app.culture ? app.culture.nom : '-'}</strong></td>
                <td>{app.culture ? app.culture.type : '-'}</td>
                <td>{app.culture ? `${app.culture.surface} ha` : '-'}</td>
                <td><strong>{app.traitement ? app.traitement.nom_commercial : '-'}</strong></td>
                <td>{app.traitement ? app.traitement.matiere_active : '-'}</td>
                <td>{app.dose_reelle}</td>
                <td>{app.traitement ? `${app.traitement.delai_avant_recolte} j` : '-'}</td>
                <td>{app.remarques || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Historiques;
