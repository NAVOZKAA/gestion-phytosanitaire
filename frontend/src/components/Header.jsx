import { useState, useEffect } from "react";
import "../layouts/MainLayout.css";

function Header() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        try {
            const stored = localStorage.getItem("user");
            if (stored) {
                setUser(JSON.parse(stored));
            }
        } catch {
            setUser(null);
        }
    }, []);

    const today = new Date().toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const capitalizedDate = today.charAt(0).toUpperCase() + today.slice(1);

    return (
        <header className="header">
            <div className="header-left">
                <span className="header-badge">🌱 Suivi des cultures</span>
                <span className="header-date">{capitalizedDate}</span>
            </div>

            <div className="header-right">
                <div className="header-status">
                    <span className="status-dot"></span>
                    <span className="status-text">Station connectée</span>
                </div>

                <div className="header-user">
                    <div className="user-avatar">
                        {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
                    </div>
                    <div className="user-info">
                        <span className="user-name">{user?.name || "Exploitant agricole"}</span>
                        <span className="user-role">{user?.email || "Gestionnaire"}</span>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
