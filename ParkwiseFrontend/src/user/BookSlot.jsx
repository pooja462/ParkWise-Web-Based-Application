
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSlotById } from "../api/slotApi";
import { createBooking } from "../api/bookingApi";

function BookSlot() {
  const navigate = useNavigate();
  const { slotId } = useParams();

  const [slot, setSlot] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadSlot();
  }, [slotId]);

  const loadSlot = async () => {
    try {
      const response = await getSlotById(slotId);
      setSlot(response.data);
    } catch (error) {
      console.error("Error loading slot:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!vehicleNumber.trim()) {
      alert("Please enter vehicle number.");
      return;
    }

    if (!startTime || !endTime) {
      alert("Please select start and end time.");
      return;
    }

    if (new Date(endTime) <= new Date(startTime)) {
      alert("End time must be after start time.");
      return;
    }

    const bookingData = {
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      startTime: startTime,
      endTime: endTime,
      parkingSlot: {
        parkingSlotId: Number(slotId),
      },
    };

    console.log("===== FRONTEND BOOKING DEBUG =====");
    console.log("Booking Data:", bookingData);
    console.log("START TIME:", bookingData.startTime);
    console.log("END TIME:", bookingData.endTime);
    console.log("SLOT ID:", bookingData.parkingSlot.parkingSlotId);
    console.log("==================================");

    try {
      setSubmitting(true);

      const response = await createBooking(bookingData);

      console.log("===== BOOKING RESPONSE =====");
      console.log("Booking ID:", response.data.bookingId);
      console.log("Saved Start:", response.data.startTime);
      console.log("Saved End:", response.data.endTime);
      console.log("QR Token:", response.data.qrToken);
      console.log("============================");

      alert(
        `Booking created successfully! Booking ID: ${response.data.bookingId}`
      );

      navigate("/user/bookings");
    } catch (error) {
      console.error("Booking error:", error);
      console.error("Backend response:", error.response?.data);

      alert(
        error.response?.data?.message ||
        "Failed to create booking."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="uo-page">
        <main className="uo-main">Loading slot...</main>
      </div>
    );
  }

  return (
    <div className="uo-page">
      <aside className="uo-sidebar">
        <div className="uo-logo">
          PARK<span>WISE</span>
        </div>

        <nav>
          <button className="uo-nav" onClick={() => navigate("/user")}>
            Dashboard
          </button>

          <button
            className="uo-nav"
            onClick={() => navigate("/user/lots")}
          >
            Find Parking
          </button>

          <button
            className="uo-nav"
            onClick={() => navigate("/user/bookings")}
          >
            My Bookings
          </button>
        </nav>
      </aside>

      <main className="uo-main">
        <header className="uo-header">
          <div>
            <p className="uo-eyebrow">BOOKING</p>
            <h1>Book Parking Slot</h1>
            <p className="uo-subtitle">
              Enter your vehicle details and booking time.
            </p>
          </div>
        </header>

        <div className="uo-form-card">
          <div className="uo-booking-slot">
            <span>Parking Slot</span>
            <strong>
              {slot?.slotNumber ||
                slot?.parkingSlotNumber ||
                slot?.parkingSlotId ||
                slotId}
            </strong>
          </div>

          <form onSubmit={handleSubmit}>
            <label>Vehicle Number</label>

            <input
              type="text"
              placeholder="e.g. UP32AB1234"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              required
            />

            <label>Start Time</label>

            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />

            <label>End Time</label>

            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />

            <div className="uo-form-actions">
              <button
                type="button"
                className="uo-outline-btn"
                onClick={() => navigate("/user/slots")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="uo-primary-btn"
                disabled={submitting}
              >
                {submitting ? "Booking..." : "Confirm Booking"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default BookSlot;
