import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getAllSlots } from "../api/slotApi";
import { getAllLots } from "../api/lotApi";
import "./ParkingSlots.css";

function ParkingSlots() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const selectedLotId = searchParams.get("lotId");

  const [lots, setLots] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [lotResponse, slotResponse] = await Promise.all([
        getAllLots(),
        getAllSlots(),
      ]);

      setLots(lotResponse.data || []);
      setSlots(slotResponse.data || []);
    } catch (error) {
      console.error("Error loading parking data:", error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // Show only slots belonging to selected parking lot
  const filteredSlots = selectedLotId
    ? slots.filter(
        (slot) =>
          String(slot.parkingLot?.parkingLotId) ===
          String(selectedLotId)
      )
    : [];

  const selectedLot = lots.find(
    (lot) =>
      String(lot.parkingLotId) === String(selectedLotId)
  );
  // Smart recommendation: FREE slots, lower floor first
const recommendedSlots = [...filteredSlots]
  .filter((slot) => slot.slotStatus === "FREE")
  .sort((a, b) => {
    const floorDifference = Number(a.floor) - Number(b.floor);

    if (floorDifference !== 0) {
      return floorDifference;
    }

    return (
      Number(selectedLot?.pricePerHour || 0) -
      Number(selectedLot?.pricePerHour || 0)
    );
  });

const recommendedSlotId = recommendedSlots[0]?.parkingSlotId;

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
            className="uo-nav active"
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
            <p className="uo-eyebrow">PARKING SLOTS</p>

            <h1>
              {selectedLot
                ? selectedLot.parkingLotName
                : "Parking Slots"}
            </h1>

            <p className="uo-subtitle">
              {selectedLot
                ? `Available slots at ${selectedLot.parkingLotName}`
                : "Select a parking lot first."}
            </p>
          </div>

          <button
            className="uo-outline-btn"
            onClick={() => navigate("/user/lots")}
          >
            ← Back to Lots
          </button>
        </header>

        {loading ? (
          <div className="uo-empty">
            Loading parking slots...
          </div>
        ) : !selectedLotId ? (
          <div className="uo-empty">
            <h3>No parking lot selected</h3>
            <p>Please select a parking lot to view its slots.</p>

            <button
              className="uo-primary-btn"
              onClick={() => navigate("/user/lots")}
            >
              View Parking Lots
            </button>
          </div>
        ) : filteredSlots.length === 0 ? (
          <div className="uo-empty">
            <h3>No slots found</h3>
            <p>
              This parking lot currently has no parking slots.
            </p>
          </div>
        ) : (
          <>
            <div className="uo-slot-summary">
              <div>
                <span>Total Slots</span>
                <strong>{filteredSlots.length}</strong>
              </div>

              <div>
                <span>Free</span>
                <strong>
                  {
                    filteredSlots.filter(
                      (slot) => slot.slotStatus === "FREE"
                    ).length
                  }
                </strong>
              </div>

              <div>
                <span>Occupied</span>
                <strong>
                  {
                    filteredSlots.filter(
                      (slot) => slot.slotStatus === "OCCUPIED"
                    ).length
                  }
                </strong>
              </div>
            </div>

            <div className="uo-slot-grid">
              {filteredSlots.map((slot) => {
                const isFree = slot.slotStatus === "FREE";
                const isRecommended =
  slot.parkingSlotId === recommendedSlotId;

                return (
                  <div
  className={`uo-slot-card ${
    isFree
      ? "slot-available"
      : "slot-unavailable"
  } ${isRecommended ? "recommended-slot" : ""}`}
  key={slot.parkingSlotId}
>
                    <div className="uo-slot-number">
                      {slot.slotNumber}
                    </div>

                    <div className="uo-slot-info">
                      <div>
                        <h3>Slot {slot.slotNumber}</h3>
                        {isRecommended && (
  <span className="recommended-label">
    ⭐ Recommended for you
  </span>
)}

                        <p className="uo-slot-floor">
                          Floor {slot.floor}
                        </p>
                      </div>

                      <span
                        className={`uo-status ${
                          isFree
                            ? "active-status"
                            : "status-cancelled"
                        }`}
                      >
                        {slot.slotStatus}
                      </span>
                    </div>

                    {isFree ? (
                      <button
                        className="uo-card-btn"
                        onClick={() =>
                          navigate(
                            `/user/book/${slot.parkingSlotId}`
                          )
                        }
                      >
                        Book This Slot →
                      </button>
                    ) : (
                      <button
                        className="uo-card-btn"
                        disabled
                      >
                        Currently Occupied
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default ParkingSlots;