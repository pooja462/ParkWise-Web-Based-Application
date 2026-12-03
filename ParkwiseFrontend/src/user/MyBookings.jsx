
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MyBookings.css";

import {
  getMyBookings,
  cancelBooking,
} from "../api/bookingApi";

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrImages, setQrImages] = useState({});
  const [qrErrors, setQrErrors] = useState({});

  const API_BASE_URL = "http://localhost:8080";
  const token = localStorage.getItem("token");

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await getMyBookings();
      setBookings(response.data || []);
    } catch (error) {
      console.error("Error loading bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load QR images
  useEffect(() => {
    let cancelled = false;
    const objectUrls = [];

    const loadQrImages = async () => {
      const activeBookings = bookings.filter(
        (booking) =>
          booking.status === "BOOKED" ||
          booking.status === "CHECKED_IN"
      );

      for (const booking of activeBookings) {
        try {
          const response = await axios.get(
            `${API_BASE_URL}/bookings/${booking.bookingId}/qr`,
            {
              responseType: "blob",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (cancelled) return;

          const imageUrl = URL.createObjectURL(response.data);
          objectUrls.push(imageUrl);

          setQrImages((prev) => ({
            ...prev,
            [booking.bookingId]: imageUrl,
          }));
        } catch (error) {
          if (cancelled) return;

          console.error(
            `QR loading error for booking ${booking.bookingId}:`,
            error
          );

          setQrErrors((prev) => ({
            ...prev,
            [booking.bookingId]: true,
          }));
        }
      }
    };

    if (token && bookings.length > 0) {
      loadQrImages();
    }

    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [bookings, token]);

  const handleCancel = async (id) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
      await cancelBooking(id);

      alert("Booking cancelled successfully.");

      setQrImages((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });

      loadBookings();
    } catch (error) {
      console.error("Cancel error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to cancel booking."
      );
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const getStatusClass = (status) => {
    if (status === "BOOKED") return "status-booked";
    if (status === "CHECKED_IN") return "status-checkedin";
    if (status === "COMPLETED") return "status-completed";
    if (status === "CANCELLED") return "status-cancelled";
    return "";
  };

  const formatDateTime = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatTime = (value) => {
    if (!value) return "—";

    const parts = value.split(":");

    if (parts.length < 2) return value;

    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return value;
    }

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) return "—";

    return `₹${Number(price).toFixed(2)}`;
  };

  return (
    <div className="uo-page">

      {/* Sidebar */}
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

          <button className="uo-nav active">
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

      {/* Main Content */}
      <main className="uo-main">
        <header className="uo-header">
          <div>
            <p className="uo-eyebrow">BOOKINGS</p>
            <h1>My Bookings</h1>
            <p className="uo-subtitle">
              View and manage your parking bookings.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="uo-empty">
            Loading bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="uo-empty">
            <h3>No bookings yet</h3>
            <p>
              Book a parking slot to see it here.
            </p>

            <button
              className="uo-primary-btn"
              onClick={() => navigate("/user/lots")}
            >
              Find Parking
            </button>
          </div>
        ) : (
          <div className="uo-bookings">

            {bookings.map((booking) => {
              const slot = booking.parkingSlot || {};
              const lot = slot.parkingLot || {};

              const lotName =
                lot.parkingLotName ||
                lot.lotName ||
                lot.name ||
                "—";

              const floor =
                slot.floorNumber ??
                slot.floor ??
                lot.floorNumber ??
                lot.floor ??
                "—";

              const slotNumber =
                slot.slotNumber ||
                slot.parkingSlotNumber ||
                slot.parkingSlotId ||
                "—";

              return (
                <div
                  className="uo-booking-card"
                  key={booking.bookingId}
                >

                  {/* Booking Header */}
                  <div className="uo-booking-header">
                    <div>
                      <p className="uo-eyebrow">
                        BOOKING
                      </p>
                      <h3>#{booking.bookingId}</h3>
                    </div>

                    <span
                      className={`uo-status ${getStatusClass(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {/* Parking Details */}
                  <div className="uo-booking-details">

                    <div>
                      <small>Parking Lot</small>
                      <strong>{lotName}</strong>
                    </div>

                    <div>
                      <small>Floor</small>
                      <strong>{floor}</strong>
                    </div>

                    <div>
                      <small>Parking Slot</small>
                      <strong>{slotNumber}</strong>
                    </div>

                    <div>
                      <small>Vehicle Number</small>
                      <strong>
                        {booking.vehicleNumber || "—"}
                      </strong>
                    </div>

                  </div>

                  {/* Lot Timings */}
                  <div className="uo-booking-details">
                    <div>
                      <small>Lot Opening Time</small>
                      <strong>
                        {formatTime(lot.openTime)}
                      </strong>
                    </div>

                    <div>
                      <small>Lot Closing Time</small>
                      <strong>
                        {formatTime(lot.closeTime)}
                      </strong>
                    </div>
                  </div>

                  {/* Booking Timings */}
                  <div className="uo-booking-details">
                    <div>
                      <small>Booking Start</small>
                      <strong>
                        {formatDateTime(booking.startTime)}
                      </strong>
                    </div>

                    <div>
                      <small>Booking End</small>
                      <strong>
                        {formatDateTime(booking.endTime)}
                      </strong>
                    </div>
                  </div>

                  {/* Total Price */}
                  <div className="uo-booking-details">
                    <div>
                      <small>Total Parking Price</small>
                      <strong>
                        {formatPrice(booking.totalPrice)}
                      </strong>
                    </div>

                    <div>
                      <small>Hourly Rate</small>
                      <strong>
                        {formatPrice(lot.pricePerHour)}
                        {lot.pricePerHour != null ? "/hour" : ""}
                      </strong>
                    </div>
                  </div>

                  {/* QR Code */}
                  {(booking.status === "BOOKED" ||
                    booking.status === "CHECKED_IN") && (
                    <div className="uo-qr-section">
                      <h4>🎟️ Your Parking QR Code</h4>

                      {qrErrors[booking.bookingId] ? (
                        <p className="uo-qr-error">
                          Unable to load QR code.
                          Please refresh the page.
                        </p>
                      ) : qrImages[booking.bookingId] ? (
                        <img
                          src={qrImages[booking.bookingId]}
                          alt={`QR code for booking ${booking.bookingId}`}
                          className="uo-qr-image"
                        />
                      ) : (
                        <p>Loading QR code...</p>
                      )}

                      <p>
                        Show this QR code to parking staff
                        for booking verification.
                      </p>
                    </div>
                  )}

                  {/* Cancel Button */}
                  {booking.status === "BOOKED" && (
                    <div className="uo-booking-actions">
                      <button
                        className="uo-danger-btn"
                        onClick={() =>
                          handleCancel(booking.bookingId)
                        }
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}

                </div>
              );
            })}

          </div>
        )}
      </main>
    </div>
  );
}

export default MyBookings;
