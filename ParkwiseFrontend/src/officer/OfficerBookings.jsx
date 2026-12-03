
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5QrcodeScanner } from "html5-qrcode";
import {
  getAllBookings,
  checkOutBooking,
  verifyBookingQr,
} from "../api/bookingApi";

function OfficerBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await getAllBookings();
      setBookings(response.data || []);
    } catch (error) {
      console.error("Bookings error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Start QR scanner only when scanner is opened
  useEffect(() => {
    if (!scannerOpen) return;

    const scanner = new Html5QrcodeScanner(
      "officer-qr-reader",
      {
        fps: 10,
        qrbox: { width: 230, height: 230 },
        rememberLastUsedCamera: true,
      },
      false
    );

    scanner.render(
      async (decodedText) => {
        if (scanning) return;

        setScanning(true);
        setScanMessage("QR detected. Verifying booking...");

        try {
          await scanner.clear();

          const response = await verifyBookingQr(decodedText);

          setScanMessage(
            response.data?.message ||
              "QR verified and check-in successful."
          );

          await loadBookings();
        } catch (error) {
          console.error("QR verification error:", error);

          setScanMessage(
            error.response?.data?.message ||
              "Invalid QR or check-in failed."
          );
        } finally {
          setScanning(false);
        }
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scannerOpen]);

  const closeScanner = () => {
    setScannerOpen(false);
    setScanning(false);
    setScanMessage("");
  };

  const handleCheckOut = async (id) => {
    try {
      await checkOutBooking(id);
      alert("Vehicle checked out successfully.");
      loadBookings();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to check out vehicle."
      );
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      String(booking.bookingId || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      String(booking.vehicleNumber || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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

          <button className="uo-nav active">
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
            <p className="uo-eyebrow">MANAGEMENT</p>
            <h1>Manage Bookings</h1>
            <p className="uo-subtitle">
              Scan booking QR codes and manage vehicle check-ins.
            </p>
          </div>

          <button
            className="uo-primary-btn"
            onClick={() => setScannerOpen(true)}
          >
            📷 Scan QR
          </button>
        </header>

        {scannerOpen && (
          <section className="uo-section">
            <div className="uo-section-heading">
              <div>
                <h2>Scan Booking QR</h2>
                <p>Place the customer's booking QR in front of the camera.</p>
              </div>

              <button
                className="uo-outline-btn"
                onClick={closeScanner}
              >
                Close Scanner
              </button>
            </div>

            <div id="officer-qr-reader" />

            {scanMessage && (
              <p role="status">{scanMessage}</p>
            )}
          </section>
        )}

        <div className="uo-toolbar">
          <input
            className="uo-search"
            type="text"
            placeholder="Search booking or vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="uo-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="BOOKED">Booked</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="uo-empty">Loading bookings...</div>
        ) : filteredBookings.length === 0 ? (
          <div className="uo-empty">No bookings found.</div>
        ) : (
          <div className="uo-table-wrap">
            <table className="uo-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Vehicle</th>
                  <th>Slot</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.bookingId}>
                    <td>#{booking.bookingId}</td>
                    <td>{booking.vehicleNumber || "—"}</td>
                    <td>
                      {booking.parkingSlot?.slotNumber ||
                        booking.parkingSlot?.parkingSlotNumber ||
                        booking.parkingSlot?.parkingSlotId ||
                        "—"}
                    </td>
                    <td>{booking.startTime || "—"}</td>
                    <td>{booking.endTime || "—"}</td>
                    <td>
                      <span className="uo-status">
                        {booking.status}
                      </span>
                    </td>
                    <td>
                      {booking.status === "CHECKED_IN" ? (
                        <button
                          className="uo-small-btn"
                          onClick={() =>
                            handleCheckOut(booking.bookingId)
                          }
                        >
                          Check Out
                        </button>
                      ) : booking.status === "BOOKED" ? (
                        <span className="uo-muted">
                          Scan QR to check in
                        </span>
                      ) : (
                        <span className="uo-muted">
                          No action
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default OfficerBookings;
