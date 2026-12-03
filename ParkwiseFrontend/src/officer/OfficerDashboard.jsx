import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBookings } from "../api/bookingApi";
import { getAllSlots } from "../api/slotApi";

function OfficerDashboard() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [bookingResponse, slotResponse] = await Promise.all([
        getAllBookings(),
        getAllSlots(),
      ]);

      setBookings(bookingResponse.data || []);
      setSlots(slotResponse.data || []);
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const activeBookings = bookings.filter(
    (booking) =>
      booking.status === "BOOKED" ||
      booking.status === "CHECKED_IN"
  );

  const checkedIn = bookings.filter(
    (booking) => booking.status === "CHECKED_IN"
  );

  const freeSlots = slots.filter(
    (slot) =>
      slot.status === "AVAILABLE" ||
      slot.status === "FREE" ||
      slot.isAvailable === true ||
      slot.available === true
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
            onClick={() => navigate("/officer")}
          >
            🏠 Dashboard
          </button>

          <button
            className="uo-nav"
            onClick={() => navigate("/officer/bookings")}
          >
            📋 Manage Bookings
          </button>
        </nav>

        <div className="uo-sidebar-bottom">
          <button
            className="uo-nav"
            onClick={() => navigate("/officer/profile")}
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
            <p className="uo-eyebrow">TRAFFIC OFFICER</p>
            <h1>Officer Dashboard</h1>
            <p className="uo-subtitle">
              Monitor parking activity and manage vehicle check-ins.
            </p>
          </div>

          <button
            className="uo-primary-btn"
            onClick={() => navigate("/officer/bookings")}
          >
            Manage Bookings
          </button>
        </header>

        {loading ? (
          <div className="uo-empty">Loading dashboard...</div>
        ) : (
          <>
            <section className="uo-stats">
              <div className="uo-stat-card">
                <span className="uo-stat-icon">📋</span>
                <div>
                  <p>Total Bookings</p>
                  <strong>{bookings.length}</strong>
                </div>
              </div>

              <div className="uo-stat-card">
                <span className="uo-stat-icon">🚗</span>
                <div>
                  <p>Active Bookings</p>
                  <strong>{activeBookings.length}</strong>
                </div>
              </div>

              <div className="uo-stat-card">
                <span className="uo-stat-icon">✓</span>
                <div>
                  <p>Checked In</p>
                  <strong>{checkedIn.length}</strong>
                </div>
              </div>

              <div className="uo-stat-card">
                <span className="uo-stat-icon">🅿</span>
                <div>
                  <p>Free Slots</p>
                  <strong>{freeSlots.length}</strong>
                </div>
              </div>
            </section>

            <section className="uo-section">
              <div className="uo-section-heading">
                <div>
                  <h2>Recent Bookings</h2>
                  <p>Latest parking activity.</p>
                </div>

                <button
                  className="uo-outline-btn"
                  onClick={() =>
                    navigate("/officer/bookings")
                  }
                >
                  View All
                </button>
              </div>

              {bookings.length === 0 ? (
                <div className="uo-empty">
                  No bookings found.
                </div>
              ) : (
                <div className="uo-table-wrap">
                  <table className="uo-table">
                    <thead>
                      <tr>
                        <th>Booking</th>
                        <th>Vehicle</th>
                        <th>Slot</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {bookings.slice(0, 5).map((booking) => (
                        <tr key={booking.bookingId}>
                          <td>#{booking.bookingId}</td>

                          <td>
                            {booking.vehicleNumber || "—"}
                          </td>

                          <td>
                            {booking.parkingSlot?.slotNumber ||
                              booking.parkingSlot
                                ?.parkingSlotNumber ||
                              booking.parkingSlot
                                ?.parkingSlotId ||
                              "—"}
                          </td>

                          <td>
                            <span className="uo-status">
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default OfficerDashboard;