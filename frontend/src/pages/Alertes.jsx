import { useState, useEffect } from "react";
import api from "../services/api";
import "./Alertes.css";

function Alertes() {
    const [alertes, setAlertes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [titre, setTitre] = useState("");
    const [message, setMessage] = useState("");
    const [type, setType] = useState("Manuelle");
    const [dateAlerte, setDateAlerte] = useState("");

    const fetchAlertes = async () => {
        try {
            const response = await api.get("/alertes");
            setAlertes(response.data);
            setError("");
        } catch (err) {
            setError("Impossible de charger les alertes.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlertes();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!titre.trim() || !message.trim() || !dateAlerte) {
            alert("Veuillez remplir tous les champs obligatoires.");
            return;
        }

        const data = {
            titre,
            message,
            type,
            date_alerte: dateAlerte
        };

        try {
            await api.post("/alertes", data);

            setTitre("");
            setMessage("");
            setType("Manuelle");
            setDateAlerte("");

            await fetchAlertes();
        } catch (err) {
            console.error(err);
            alert("Erreur lors de l'enregistrement de l'alerte.");
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await api.patch(`/alertes/${id}/read`);
            await fetchAlertes();
        } catch (err) {
            console.error(err);
            alert("Erreur lors de la mise à jour de l'alerte.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Supprimer cette alerte ?")) {
            try {
                await api.delete(`/alertes/${id}`);
                await fetchAlertes();
            } catch (err) {
                console.error(err);
                alert("Erreur lors de la suppression.");
            }
        }
    };

    if (loading) {
        return (
            <div className="page-loading">
                <div className="loading-spinner"></div>
                <p>Chargement des alertes...</p>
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
        <div className="alertes-page">
            <div className="alertes-header">
                <div>
                    <h1 className="alertes-title">Gestion des alertes</h1>
                    <p className="alertes-subtitle">Notification et veille des risques phytosanitaires</p>
                </div>
            </div>

            <div className="alertes-content">
                <div className="alertes-card">
                    <div className="card-header">
                        <h2>Liste des alertes</h2>
                        <span className="card-caption">Signalements manuels et automatisés</span>
                    </div>

                    <div className="table-responsive">
                        <table className="alertes-table">
                            <thead>
                                <tr>
                                    <th>Titre</th>
                                    <th>Message</th>
                                    <th>Type</th>
                                    <th>Date</th>
                                    <th>Statut</th>
                                    <th className="th-actions">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {alertes.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="empty-state">
                                            Aucune alerte disponible.
                                        </td>
                                    </tr>
                                ) : (
                                    alertes.map((alerte) => (
                                        <tr key={alerte.id}>
                                            <td className="cell-alerte-titre">
                                                <span className="alerte-indicator"></span>
                                                {alerte.titre}
                                            </td>
                                            <td className="cell-message">{alerte.message}</td>
                                            <td>
                                                <span className="badge-type-alerte">{alerte.type}</span>
                                            </td>
                                            <td className="cell-date">
                                                {alerte.date_alerte || alerte.dateAlerte}
                                            </td>
                                            <td>
                                                <span className={alerte.lue ? "badge-statut-lue" : "badge-statut-non-lue"}>
                                                    {alerte.lue ? "Lue" : "Non lue"}
                                                </span>
                                            </td>
                                            <td className="cell-actions">
                                                {!alerte.lue && (
                                                    <button
                                                        type="button"
                                                        className="btn-mark-read"
                                                        onClick={() => handleMarkAsRead(alerte.id)}
                                                    >
                                                        Marquer comme lue
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    className="btn-delete"
                                                    onClick={() => handleDelete(alerte.id)}
                                                >
                                                    Supprimer
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="alertes-form-card">
                    <div className="card-header">
                        <h2>Créer une alerte</h2>
                        <span className="card-caption">Publier un nouveau signalement</span>
                    </div>

                    <form onSubmit={handleSubmit} className="alertes-form">
                        <div className="form-group">
                            <label htmlFor="titre">Titre de l'alerte</label>
                            <input
                                id="titre"
                                type="text"
                                placeholder="Ex: Risque de mildiou élevé..."
                                value={titre}
                                onChange={(e) => setTitre(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="message">Message détaillé</label>
                            <textarea
                                id="message"
                                placeholder="Détails du risque, conditions observées..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="type">Type d'alerte</label>
                            <select
                                id="type"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                            >
                                <option value="Manuelle">Manuelle</option>
                                <option value="Automatique">Automatique</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="dateAlerte">Date de l'alerte</label>
                            <input
                                id="dateAlerte"
                                type="date"
                                value={dateAlerte}
                                onChange={(e) => setDateAlerte(e.target.value)}
                            />
                        </div>

                        <button type="submit" className="btn-submit-alerte">
                            Créer une alerte
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Alertes;
