import { NavLink, useNavigate } from "react-router-dom";
import "../layouts/MainLayout.css";
import api from "../services/api";

function Sidebar() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await api.post("/logout");
        } catch (error) {
            console.error("Erreur de déconnexion :", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
        }
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-logo">🌱</div>
                <div className="brand-text">
                    <h2>AgriPhyto</h2>
                    <span>Gestion Phytosanitaire</span>
                </div>
            </div>

            <div className="sidebar-section-title">Navigation principale</div>

            <nav className="sidebar-nav">
                <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
                    <span className="nav-icon">📊</span>
                    <span className="nav-label">Dashboard</span>
                </NavLink>

                <NavLink to="/cultures" className={({ isActive }) => (isActive ? "active" : "")}>
                    <span className="nav-icon">🌾</span>
                    <span className="nav-label">Cultures</span>
                </NavLink>

                <NavLink to="/maladies" className={({ isActive }) => (isActive ? "active" : "")}>
                    <span className="nav-icon">🦠</span>
                    <span className="nav-label">Maladies</span>
                </NavLink>

                <NavLink to="/traitements" className={({ isActive }) => (isActive ? "active" : "")}>
                    <span className="nav-icon">💊</span>
                    <span className="nav-label">Traitements</span>
                </NavLink>

                <NavLink to="/alertes" className={({ isActive }) => (isActive ? "active" : "")}>
                    <span className="nav-icon">⚠️</span>
                    <span className="nav-label">Alertes</span>
                </NavLink>

                <NavLink to="/applications" className={({ isActive }) => (isActive ? "active" : "")}>
                    <span className="nav-icon">🚜</span>
                    <span className="nav-label">Applications</span>
                </NavLink>

                <NavLink to="/historiques" className={({ isActive }) => (isActive ? "active" : "")}>
                    <span className="nav-icon">📜</span>
                    <span className="nav-label">Historiques</span>
                </NavLink>
            </nav>

            <div className="sidebar-footer">
                <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
                    <span className="logout-icon">🚪</span>
                    <span>Déconnexion</span>
                </button>
                <div className="sidebar-version">AgriPhyto v1.0 • Santé Végétale</div>
            </div>
        </aside>
    );
}

export default Sidebar;
