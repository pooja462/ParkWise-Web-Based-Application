import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllLots } from "../api/lotApi";

function UserLot() {
  const navigate = useNavigate();

  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLots();
  }, []);

  const loadLots = async () => {
    try {
      const response = await getAllLots();
      setLots(response.data || []);
    } catch (error) {
      console.error("Error loading lots:", error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const activeLots = lots.filter(
    (lot) => lot.active ?? lot.isActive ?? false
  );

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

          <button className="uo-nav active">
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
          <button
            className="uo-nav"
            onClick={() => navigate("/user/profile")}
          >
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
            <p className="uo-eyebrow">PARKING</p>
            <h1>Find Parking</h1>
            <p className="uo-subtitle">
              Select a parking lot and choose an available slot.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="uo-empty">Loading parking lots...</div>
        ) : activeLots.length === 0 ? (
          <div className="uo-empty">
            No active parking lots available.
          </div>
        ) : (
          <div className="uo-card-grid">
            {activeLots.map((lot) => (
              <div className="uo-lot-card" key={lot.parkingLotId}>
                <div className="uo-card-top">
                  <div className="uo-lot-icon">P</div>

                  <span className="uo-status active-status">
                    Active
                  </span>
                </div>

                <h3>{lot.parkingLotName}</h3>

                <p className="uo-location">
                  📍 {lot.location || "Location not available"}
                </p>

                <div className="uo-details">
                  <div>
                    <small>Total Slots</small>
                    <strong>{lot.totalSlots ?? 0}</strong>
                  </div>

                  <div>
                    <small>Floors</small>
                    <strong>{lot.totalFloors ?? "—"}</strong>
                  </div>

                  <div>
                    <small>Price</small>
                    <strong>₹{lot.pricePerHour ?? 0}/hr</strong>
                  </div>
                </div>

                <div className="uo-hours">
                  <span>Opening</span>
                  <b>{lot.openTime || "—"}</b>
                  <span>Closing</span>
                  <b>{lot.closeTime || "—"}</b>
                </div>

                <button
                  className="uo-card-btn"
                 onClick={() =>
  navigate(`/user/slots?lotId=${lot.parkingLotId}`)
}
                >
                  View Available Slots →
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default UserLot;