import { useEffect, useState } from "react";
import "./Dashboard.css";
import api from "../services/api";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchDashboard() {
      try {
        const response = await api.get("/dashboard");
        if (!cancelled) {
          setDashboard(response.data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError("Impossible de charger les données du tableau de bord.");
          console.error(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Chargement du tableau de bord phytosanitaire...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error" role="alert">
        <span>⚠️</span> {error}
      </div>
    );
  }

  const stats = [
    { key: "cultures", title: "Cultures", icon: "🌾", value: dashboard.total_cultures, description: "Parcelles suivies", color: "#16a34a" },
    { key: "maladies", title: "Maladies", icon: "🦠", value: dashboard.total_maladies, description: "Pathologies recensées", color: "#e11d48" },
    { key: "traitements", title: "Traitements", icon: "💊", value: dashboard.total_traitements, description: "Protocoles validés", color: "#0d9488" },
    { key: "applications", title: "Applications", icon: "🚜", value: dashboard.total_applications, description: "Interventions enregistrées", color: "#7c3aed" },
    { key: "alertes", title: "Alertes", icon: "⚠️", value: dashboard.total_alertes, description: "Signalements actifs", color: "#d97706" },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h2>Tableau de bord phytosanitaire</h2>
          <p>Vue d'ensemble de la santé des cultures et des interventions agricoles</p>
        </div>
        <div className="heading-pill">
          <span className="dot-pulse"></span>
          <span>Données en temps réel</span>
        </div>
      </div>

      <div className="dashboard-cards">
        {stats.map((stat) => (
          <div className={`dashboard-card ${stat.key}`} key={stat.key}>
            <div className="card-top">
              <span className="card-icon">{stat.icon}</span>
              <span className="card-tag">{stat.title}</span>
            </div>
            <p className="card-number">{stat.value}</p>
            <span className="card-description">{stat.description}</span>
          </div>
        ))}
      </div>

      <div className="dashboard-recent">
        <section className="dashboard-section">
          <div className="section-header">
            <div className="section-title-wrap">
              <span className="section-icon">🚜</span>
              <h3>Dernières applications</h3>
            </div>
            <span className="section-badge">{dashboard.recent_applications.length} récentes</span>
          </div>

          {dashboard.recent_applications.length === 0 ? (
            <div className="recent-empty">
              <span>🌾</span>
              <p>Aucune application enregistrée récemment.</p>
            </div>
          ) : (
            <div className="recent-list">
              {dashboard.recent_applications.map((application) => (
                <div className="recent-item application-item" key={application.id}>
                  <div className="item-main">
                    <div className="item-tags">
                      <span className="mini-badge badge-culture">
                        🌾 {application.culture?.nom || "Culture"}
                      </span>
                      <span className="mini-badge badge-maladie">
                        🦠 {application.maladie?.nom || "Maladie"}
                      </span>
                    </div>
                    <span className="item-traitement">
                      💊 {application.traitement?.nom || "Traitement appliqué"}
                    </span>
                  </div>
                  <div className="item-date">
                    📅 {application.date_application}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <div className="section-title-wrap">
              <span className="section-icon">⚠️</span>
              <h3>Alertes récentes</h3>
            </div>
            <span className="section-badge badge-alert-count">{dashboard.recent_alertes.length} actives</span>
          </div>

          {dashboard.recent_alertes.length === 0 ? (
            <div className="recent-empty">
              <span>✅</span>
              <p>Aucune alerte sanitaire en cours.</p>
            </div>
          ) : (
            <div className="recent-list">
              {dashboard.recent_alertes.map((alerte) => (
                <div className="recent-item alerte-item" key={alerte.id}>
                  <div className="item-main">
                    <strong className="alerte-title">{alerte.titre}</strong>
                    <p className="alerte-desc">{alerte.message}</p>
                  </div>
                  <div className="item-date alerte-date">
                    ⏱️ {alerte.date_alerte}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
