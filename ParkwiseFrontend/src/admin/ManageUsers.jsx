import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
getAllUsers,
deleteUser
} from "../api/userApi";

function ManageUsers() {
const navigate = useNavigate();

const [users, setUsers] = useState([]);
const [loading, setLoading] = useState(true);

// Logged-in user ki ID
const currentUserId = localStorage.getItem("userId");

useEffect(() => {
fetchUsers();
}, []);

const fetchUsers = async () => {
try {
const response = await getAllUsers();
setUsers(Array.isArray(response.data) ? response.data : []);
} catch (error) {
console.error("Error loading users:", error);
alert("Unable to load users");
} finally {
setLoading(false);
}
};

const handleDelete = async (id) => {
// Extra frontend protection
if (String(id) === String(currentUserId)) {
alert("You cannot delete your own account.");
return;
}


const confirmDelete = window.confirm(
  "Are you sure you want to delete this user?"
);

if (!confirmDelete) return;

try {
  await deleteUser(id);
  alert("User deleted successfully");
  fetchUsers();
} catch (error) {
  console.error("Delete error:", error);
  alert(
    error.response?.data?.message ||
    "Unable to delete user"
  );
}


};

return ( <div className="page-container"> <div className="page-header"> <h1>Manage Users</h1>


    <button
      className="secondary-btn"
      onClick={() => navigate("/admin")}
    >
      Back
    </button>
  </div>

  {loading ? (
    <p>Loading users...</p>
  ) : users.length === 0 ? (
    <p>No users found.</p>
  ) : (
    <div className="booking-grid">
      {users.map((user) => {
        const isCurrentUser =
          String(user.userId) === String(currentUserId);

        return (
          <div
            className="booking-card"
            key={user.userId}
          >
            <h3>{user.userName}</h3>

            <p>{user.userEmail}</p>

            <p>
              <strong>Role:</strong> {user.role}
            </p>

            {isCurrentUser ? (
              <p className="current-user-label">
                Your Account
              </p>
            ) : (
              <button
                className="danger-btn"
                onClick={() =>
                  handleDelete(user.userId)
                }
              >
                Delete User
              </button>
            )}
          </div>
        );
      })}
    </div>
  )}
</div>


);
}

export default ManageUsers;
