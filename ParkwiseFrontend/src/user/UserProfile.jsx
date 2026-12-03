import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../api/userApi";

function UserProfile() {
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

      localStorage.setItem(
        "user",
        JSON.stringify(response.data)
      );
    } catch (error) {
      console.error("Profile error:", error);

      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error("Invalid saved user data");
        }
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
            onClick={() => navigate("/user")}
          >
            🏠 Dashboard
          </button>

          <button
            className="uo-nav"
            onClick={() => navigate("/user/lots")}
          >
            🅿 Find Parking
          </button>

          <button
            className="uo-nav"
            onClick={() => navigate("/user/bookings")}
          >
            📋 My Bookings
          </button>
        </nav>

        <div className="uo-sidebar-bottom">
          <button className="uo-nav active">
            👤 My Profile
          </button>

          <button
            className="uo-nav logout-btn"
            onClick={logout}
          >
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
              View your ParkWise account information.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="uo-empty">
            Loading profile...
          </div>
        ) : !user ? (
          <div className="uo-empty">
            <h3>Unable to load profile</h3>
            <p>Please login again.</p>

            <button
              className="uo-primary-btn"
              onClick={() => navigate("/login")}
            >
              Go to Login
            </button>
          </div>
        ) : (
          <div className="uo-profile-card">
            <div className="uo-profile-avatar">
              {(user.userName || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="uo-profile-info">
              <h2>{user.userName || "User"}</h2>

              <span className="uo-status active-status">
                {user.role || "USER"}
              </span>

              <div className="uo-profile-details">
                <div>
                  <small>Name</small>
                  <strong>
                    {user.userName || "—"}
                  </strong>
                </div>

                <div>
                  <small>Email</small>
                  <strong>
                    {user.userEmail || "—"}
                  </strong>
                </div>

                <div>
                  <small>Role</small>
                  <strong>
                    {user.role || "USER"}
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

export default UserProfile;