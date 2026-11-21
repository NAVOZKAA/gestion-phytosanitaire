import { useState, useEffect } from "react";
import api from "../services/api";
import "./Historiques.css";

function Historique() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchApplications = async () => {
        try {
            const response = await api.get("/applications");
            setApplications(response.data);
            setError("");
        } catch (err) {
            setError("Impossible de charger l'historique.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    if (loading) {
        return (
            <div className="page-loading">
                <div className="loading-spinner"></div>
                <p>Chargement de l'historique...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page-error" role="alert">
                <span>⚠️</span> {error}
            </div>
        );
    }

    return (
        <div className="historique-page">
            <div className="historique-header">
                <div>
                    <h1 className="historique-title">Historique des traitements</h1>
                    <p className="historique-subtitle">Consultation et traçabilité des interventions phytosanitaires</p>
                </div>
            </div>

            <div className="historique-card">
                <div className="card-header">
                    <h2>Historique des applications</h2>
                    <span className="card-caption">Traçabilité complète des interventions sur les cultures</span>
                </div>

                <div className="table-responsive">
                    <table className="historique-table">
                        <thead>
                            <tr>
                                <th>Culture</th>
                                <th>Maladie</th>
                                <th>Traitement</th>
                                <th>Date d'application</th>
                                <th>Date de suivi</th>
                                <th>Observations</th>
                                <th>Résultat</th>
                            </tr>
                        </thead>

                        <tbody>
                            {applications.map((application) => (
                                <tr key={application.id}>
                                    <td>
                                        <span className="badge-culture">
                                            {application.culture?.nom || "Culture #" + application.culture_id}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="badge-maladie">
                                            {application.maladie?.nom || "Maladie #" + application.maladie_id}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="badge-traitement">
                                            {application.traitement?.nom || "Traitement #" + application.traitement_id}
                                        </span>
                                    </td>
                                    <td className="cell-date">
                                        {application.date_application || application.dateApplication}
                                    </td>
                                    <td className="cell-date">
                                        {application.date_suivi || application.dateSuivi || "-"}
                                    </td>
                                    <td className="cell-obs">{application.observations || "-"}</td>
                                    <td>
                                        <span className="badge-resultat">
                                            {application.resultat || "À évaluer"}
                                        </span>
                                    </td>
                                </tr>
                            ))}

                            {applications.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="empty-state">
                                        Aucune application enregistrée.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Historique;
