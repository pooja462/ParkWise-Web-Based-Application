
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllLots } from "./api/lotApi";

function ParkingPrediction() {
  const navigate = useNavigate();

  const [lots, setLots] = useState([]);
  const [predictions, setPredictions] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAllPredictions();
  }, []);

  const loadAllPredictions = async () => {
    try {
      setError("");

      const response = await getAllLots();

      const activeLots = (response.data || []).filter(
        (lot) => lot.active ?? lot.isActive ?? false
      );

      setLots(activeLots);

      const token = localStorage.getItem("token");

      const results = await Promise.all(
        activeLots.map(async (lot) => {
          try {
            const res = await fetch(
              `http://localhost:8080/api/parking-predictions/lot/${lot.parkingLotId}`,
              {
                method: "GET",
                headers: {
                  "Content-Type": "application/json",
                  ...(token
                    ? { Authorization: `Bearer ${token}` }
                    : {}),
                },
              }
            );

            if (!res.ok) {
              throw new Error(`API Error: ${res.status}`);
            }

            const data = await res.json();

            return {
              lotId: lot.parkingLotId,
              prediction: data,
              error: null,
            };
          } catch (err) {
            return {
              lotId: lot.parkingLotId,
              prediction: null,
              error: err.message,
            };
          }
        })
      );

      const predictionMap = {};

      results.forEach((item) => {
        predictionMap[item.lotId] = item;
      });

      setPredictions(predictionMap);
    } catch (err) {
      console.error("Error loading predictions:", err);
      setError("Unable to load parking lot predictions.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refreshPredictions = () => {
    setRefreshing(true);
    loadAllPredictions();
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

          <button className="uo-nav active">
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
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("role");
              localStorage.removeItem("user");
              navigate("/login");
            }}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="uo-main">
        <header className="uo-header">
          <div>
            <p className="uo-eyebrow">PARKWISE AI</p>
            <h1>AI Parking Predictions</h1>
            <p className="uo-subtitle">
              Individual next-hour parking availability
              and demand predictions for every active lot.
            </p>
          </div>

          <button
            className="uo-primary-btn"
            onClick={refreshPredictions}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>
        </header>

        {loading ? (
          <div className="uo-empty">
            Loading parking predictions...
          </div>
        ) : error ? (
          <div className="uo-empty">{error}</div>
        ) : lots.length === 0 ? (
          <div className="uo-empty">
            No active parking lots available.
          </div>
        ) : (
          <section className="uo-section">
            <div className="uo-section-heading">
              <div>
                <h2>Lot-wise AI Analysis</h2>
                <p>
                  Each prediction is calculated using that
                  parking lot's own slot occupancy.
                </p>
              </div>
            </div>

            <div className="uo-card-grid">
              {lots.map((lot) => {
                const result = predictions[lot.parkingLotId];
                const prediction = result?.prediction;

                return (
                  <div
                    className="uo-lot-card"
                    key={lot.parkingLotId}
                  >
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
                        Total Slots{" "}
                        <b>{lot.totalSlots ?? 0}</b>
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

                      {!result ? (
                        <p>Loading prediction...</p>
                      ) : prediction ? (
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
                      ) : (
                        <p>
                          Prediction unavailable:{" "}
                          {result.error}
                        </p>
                      )}
                    </div>

                    <button
  className="uo-card-btn"
  onClick={() =>
    navigate(`/user/slots?lotId=${lot.parkingLotId}`)
  }
>
  Review Slots →
</button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default ParkingPrediction;
