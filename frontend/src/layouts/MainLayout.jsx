import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/Header";
import "./MainLayout.css";

function MainLayout() {
    const [unreadAlerts, setUnreadAlerts] = useState([]);
    const location = useLocation();

    const fetchUnreadAlerts = useCallback(async () => {
        try {
            const res = await axios.get("http://localhost:8000/api/alertes");
            const active = (res.data || []).filter((a) => !a.lue);
            setUnreadAlerts(active);
        } catch {
            // Silently ignore if backend is temporarily unreachable
        }
    }, []);

    useEffect(() => {
        fetchUnreadAlerts();
    }, [fetchUnreadAlerts, location.pathname]);

    useEffect(() => {
        const handleAlertsUpdated = () => fetchUnreadAlerts();
        window.addEventListener("alerts-updated", handleAlertsUpdated);
        return () => window.removeEventListener("alerts-updated", handleAlertsUpdated);
    }, [fetchUnreadAlerts]);

    return (
        <div className="layout">
            <Sidebar unreadCount={unreadAlerts.length} />

            <div className="content-area">
                <Header unreadAlerts={unreadAlerts} onRefreshAlerts={fetchUnreadAlerts} />

                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;