import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
getAllBookings
} from "../api/bookingApi";

function AllBookings() {

const navigate = useNavigate();

const [bookings, setBookings] =
useState([]);

useEffect(() => {


fetchBookings();


}, []);

const fetchBookings = async () => {


try {

 const response = await getAllBookings();
setBookings(
  Array.isArray(response.data) ? response.data : []
);

} catch (error) {

  console.error(error);

  alert("Unable to load bookings");

}


};

return (


<div className="page-container">

  <div className="page-header">

    <h1>All Bookings</h1>

    <button
      className="secondary-btn"
      onClick={() => navigate("/admin")}
    >
      Back
    </button>

  </div>


  <div className="booking-grid">

    {bookings.map((booking) => (

      <div
        className="booking-card"
        key={booking.bookingId}
      >

        <h3>
          Booking #{booking.bookingId}
        </h3>


        <p>

          <strong>
            Vehicle:
          </strong>

          {" "}

          {booking.vehicleNumber}

        </p>


        <p>

          <strong>
            Status:
          </strong>

          {" "}

          {booking.status}

        </p>


        {booking.user && (

          <p>

            <strong>
              User:
            </strong>

            {" "}

            {booking.user.userName}

          </p>

        )}


        {booking.parkingSlot && (

          <p>

            <strong>
              Slot:
            </strong>

            {" "}

            {booking.parkingSlot.slotNumber}

          </p>

        )}

      </div>

    ))}

  </div>

</div>


);
}

export default AllBookings;
