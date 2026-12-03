import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../api/userApi";

function OfficerProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await getCurrentUser();
      setUser(response.data);
    } catch (error) {
      console.error("Profile error:", error);

      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="uo-page">
      <aside className="uo-sidebar">
        <div className="uo-logo">
          PARK<span>WISE</span>
        </div>

        <nav>
          <button
            className="uo-nav"
            onClick={() => navigate("/officer")}
          >
            🏠 Dashboard
          </button>

          <button
            className="uo-nav"
            onClick={() =>
              navigate("/officer/bookings")
            }
          >
            📋 Manage Bookings
          </button>
        </nav>

        <div className="uo-sidebar-bottom">
          <button className="uo-nav active">
            👤 My Profile
          </button>

          <button className="uo-nav logout-btn" onClick={logout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="uo-main">
        <header className="uo-header">
          <div>
            <p className="uo-eyebrow">ACCOUNT</p>
            <h1>My Profile</h1>
            <p className="uo-subtitle">
              Your ParkWise officer account details.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="uo-empty">Loading profile...</div>
        ) : (
          <div className="uo-profile-card">
            <div className="uo-profile-avatar">
              {(user?.userName || "O")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="uo-profile-info">
              <h2>{user?.userName || "Officer"}</h2>

              <span className="uo-status">
                TRAFFIC OFFICER
              </span>

              <div className="uo-profile-details">
                <div>
                  <small>Name</small>
                  <strong>
                    {user?.userName || "—"}
                  </strong>
                </div>

                <div>
                  <small>Email</small>
                  <strong>
                    {user?.userEmail || "—"}
                  </strong>
                </div>

                <div>
                  <small>Role</small>
                  <strong>
                    {user?.role || "TRAFFIC_OFFICER"}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default OfficerProfile;