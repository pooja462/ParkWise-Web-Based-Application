import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getAllLots } from "../api/lotApi";
import { getAllSlots } from "../api/slotApi";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    lots: 0,
    slots: 0,
    activeLots: 0,
    freeSlots: 0,
  });

  const [loading, setLoading] = useState(true);

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  useEffect(() => {
    const loadStats = async () => {
      try {
        const results = await Promise.allSettled([
          getAllLots(),
          getAllSlots(),
        ]);

        const lots =
  results[0].status === "fulfilled"
    ? results[0].value.data
    : [];

const slots =
  results[1].status === "fulfilled"
    ? results[1].value.data
    : [];

        const activeLots = lots.filter(
          (lot) => lot.active ?? lot.isActive
        ).length;

        const freeSlots = slots.filter(
          (slot) =>
            slot.slotStatus?.toUpperCase() === "FREE"
        ).length;

        setStats({
          lots: lots.length,
          slots: slots.length,
          activeLots,
          freeSlots,
        });
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">P</div>

          <div>
            <strong>ParkWise</strong>
            <span>Admin Panel</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className="nav-item active"
            onClick={() => navigate("/admin")}
          >
            Dashboard
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/admin/lots")}
          >
            Parking Lots
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/admin/slots")}
          >
            Parking Slots
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/admin/users")}
          >
            Users
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/admin/officers")}
          >
            Officers
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/admin/bookings")}
          >
            Bookings
          </button>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">PARKWISE ADMIN</p>
            <h1>Dashboard</h1>
            <p>
              Welcome back
              {user?.name ? `, ${user.name}` : ""}.
              Manage your parking system from here.
            </p>
          </div>
        </header>

        <section className="stat-grid">
          <div className="stat-card">
            <span>Total Parking Lots</span>
            <strong>{loading ? "..." : stats.lots}</strong>
            <small>All registered locations</small>
          </div>

          <div className="stat-card">
            <span>Active Lots</span>
            <strong>
              {loading ? "..." : stats.activeLots}
            </strong>
            <small>Currently active</small>
          </div>

          <div className="stat-card">
            <span>Total Slots</span>
            <strong>{loading ? "..." : stats.slots}</strong>
            <small>Across all parking lots</small>
          </div>

          <div className="stat-card">
            <span>Free Slots</span>
            <strong>
              {loading ? "..." : stats.freeSlots}
            </strong>
            <small>Currently available</small>
          </div>
        </section>

        <section className="quick-section">
          <div className="section-heading-row">
            <div>
              <h2>Quick Management</h2>
              <p>Access the main parking management modules.</p>
            </div>
          </div>

          <div className="quick-grid">
            <button
              className="quick-card"
              onClick={() => navigate("/admin/lots")}
            >
              <div className="quick-icon">L</div>
              <h3>Manage Lots</h3>
              <p>
                Create, edit, search and delete parking lots.
              </p>
              <span>Open Lots →</span>
            </button>

            <button
              className="quick-card"
              onClick={() => navigate("/admin/slots")}
            >
              <div className="quick-icon">S</div>
              <h3>Manage Slots</h3>
              <p>
                Search lots and manage their parking slots.
              </p>
              <span>Open Slots →</span>
            </button>

            <button
              className="quick-card"
              onClick={() => navigate("/admin/users")}
            >
              <div className="quick-icon">U</div>
              <h3>Manage Users</h3>
              <p>
                View and manage registered users.
              </p>
              <span>Open Users →</span>
            </button>

            <button
              className="quick-card"
              onClick={() => navigate("/admin/bookings")}
            >
              <div className="quick-icon">B</div>
              <h3>Bookings</h3>
              <p>
                Monitor parking bookings and activity.
              </p>
              <span>Open Bookings →</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;