
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

// Admin
import AdminDashboard from "./admin/AdminDashboard";
import ManageLots from "./admin/ManageLots";
import ManageSlots from "./admin/ManageSlots";
import ManageUsers from "./admin/ManageUsers";
import ManageOfficers from "./admin/ManageOfficers";
import AllBookings from "./admin/AllBookings";

// User
import UserDashboard from "./user/UserDashboard";
import UserLot from "./user/UserLot";
import BookSlot from "./user/BookSlot";
import MyBookings from "./user/MyBookings";
import ParkingSlots from "./user/ParkingSlots";
import UserProfile from "./user/UserProfile";

// Officer
import OfficerDashboard from "./officer/OfficerDashboard";
import OfficerBookings from "./officer/OfficerBookings";
import OfficerProfile from "./officer/OfficerProfile";

// ML Prediction
import ParkingPrediction from "./ParkingPrediction";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* AUTHENTICATION */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* USER */}
        <Route path="/user" element={<UserDashboard />} />
        <Route path="/user/lots" element={<UserLot />} />
        <Route path="/user/slots" element={<ParkingSlots />} />
        <Route path="/user/book/:slotId" element={<BookSlot />} />
        <Route path="/user/bookings" element={<MyBookings />} />
        <Route path="/user/profile" element={<UserProfile />} />

        {/* ML PREDICTION */}
        <Route
          path="/parking-prediction"
          element={<ParkingPrediction />}
        />

        {/* ADMIN */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/lots" element={<ManageLots />} />
        <Route path="/admin/slots" element={<ManageSlots />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/officers" element={<ManageOfficers />} />
        <Route path="/admin/bookings" element={<AllBookings />} />

        {/* OFFICER */}
        <Route path="/officer" element={<OfficerDashboard />} />
        <Route path="/officer/bookings" element={<OfficerBookings />} />
        <Route path="/officer/profile" element={<OfficerProfile />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
