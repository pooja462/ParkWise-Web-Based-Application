import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllLots } from "../api/lotApi";

function UserDashboard() {
  const navigate = useNavigate();

  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState({});
  const [predictionLoading, setPredictionLoading] = useState({});

  useEffect(() => {
    loadLots();
  }, []);

  const loadLots = async () => {
    try {
      const response = await getAllLots();
      const allLots = response.data || [];

      setLots(allLots);

      const active = allLots.filter(
        (lot) => lot.active ?? lot.isActive ?? false
      );

      loadPredictions(active);
    } catch (error) {
      console.error("Error loading parking lots:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadPredictions = async (activeLots) => {
    const token = localStorage.getItem("token");

    activeLots.forEach(async (lot) => {
      const lotId = lot.parkingLotId;

      setPredictionLoading((prev) => ({
        ...prev,
        [lotId]: true,
      }));

      try {
        const response = await fetch(
          `http://localhost:8080/api/parking-predictions/lot/${lotId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Prediction API Error: ${response.status}`);
        }

        const data = await response.json();

        setPredictions((prev) => ({
          ...prev,
          [lotId]: data,
        }));
      } catch (error) {
        console.error(
          `Prediction failed for lot ${lotId}:`,
          error
        );

        setPredictions((prev) => ({
          ...prev,
          [lotId]: null,
        }));
      } finally {
        setPredictionLoading((prev) => ({
          ...prev,
          [lotId]: false,
        }));
      }
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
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
            className="uo-nav active"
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

          <button
            className="uo-nav"
            onClick={() => navigate("/parking-prediction")}
          >
            🤖 AI Parking Prediction
          </button>
        </nav>

        <div className="uo-sidebar-bottom">
          <button
            className="uo-nav"
            onClick={() => navigate("/user/profile")}
          >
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
            <p className="uo-eyebrow">USER DASHBOARD</p>
            <h1>Welcome to ParkWise</h1>
            <p className="uo-subtitle">
              Find a parking space quickly and manage your bookings.
            </p>
          </div>

          <button
            className="uo-primary-btn"
            onClick={() => navigate("/user/lots")}
          >
            Find Parking
          </button>
        </header>

        <section className="uo-stats">
          <div className="uo-stat-card">
            <span className="uo-stat-icon">🅿</span>
            <div>
              <p>Parking Lots</p>
              <strong>{lots.length}</strong>
            </div>
          </div>

          <div className="uo-stat-card">
            <span className="uo-stat-icon">✓</span>
            <div>
              <p>Active Lots</p>
              <strong>{activeLots.length}</strong>
            </div>
          </div>
        </section>

        <section className="uo-section">
          <div className="uo-section-heading">
            <div>
              <h2>Parking Lots & AI Predictions</h2>
              <p>
                Each parking lot has its own next-hour availability prediction.
              </p>
            </div>

            <button
              className="uo-outline-btn"
              onClick={() => navigate("/user/lots")}
            >
              View All
            </button>
          </div>

          {loading ? (
            <div className="uo-empty">
              Loading parking lots...
            </div>
          ) : activeLots.length === 0 ? (
            <div className="uo-empty">
              No active parking lots available.
            </div>
          ) : (
            <div className="uo-card-grid">
              {activeLots.map((lot) => {
                const lotId = lot.parkingLotId;
                const prediction = predictions[lotId];
                const isPredicting = predictionLoading[lotId];

                return (
                  <div className="uo-lot-card" key={lotId}>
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

                    <div className="uo-lot-info">
                      <span>
                        Total Slots <b>{lot.totalSlots ?? 0}</b>
                      </span>

                      <span>
                        ₹{lot.pricePerHour ?? 0}/hr
                      </span>
                    </div>

                    <div className="uo-prediction-box">
                      <h4>🤖 AI Prediction</h4>
                      <p className="uo-prediction-subtitle">
                        Expected occupancy in the next hour
                      </p>

                      {isPredicting ? (
                        <p>Calculating prediction...</p>
                      ) : prediction ? (
                        <>
                          <div className="uo-prediction-info">
                            <div>
                              <strong>
                                {prediction.availableSlots}
                              </strong>
                              <span>Predicted Available</span>
                            </div>

                            <div>
                              <strong>
                                {prediction.predictedOccupancy}
                              </strong>
                              <span>Predicted Occupied</span>
                            </div>

                            <div>
                              <strong>
                                {Number(
                                  prediction.demandPercentage
                                ).toFixed(1)}%
                              </strong>
                              <span>Predicted Demand</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <p>
                          Prediction unavailable. Check whether this
                          parking lot has slots registered.
                        </p>
                      )}
                    </div>

                    <button
                      className="uo-card-btn"
                      onClick={() => navigate("/user/lots")}
                    >
                      View Slots →
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default UserDashboard;