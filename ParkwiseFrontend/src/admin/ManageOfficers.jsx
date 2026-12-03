import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
createOfficer,
getAllOfficers
} from "../api/authApi";

function ManageOfficers() {
const navigate = useNavigate();

const [officers, setOfficers] =
useState([]);

const [formData, setFormData] = useState({
userName: "",
userEmail: "",
userPassword: ""
});

const fetchOfficers = async () => {
try {
const response = await getAllOfficers();
setOfficers(
  Array.isArray(response.data) ? response.data : []
);

} catch (error) {
  console.error(error);

  alert(
    error.response?.data?.message ||
    "Unable to load officers"
  );
}


};

useEffect(() => {
fetchOfficers();
}, []);

const handleChange = (e) => {
setFormData({
...formData,
[e.target.name]:
e.target.value
});
};

const handleSubmit = async (e) => {
e.preventDefault();


try {
  const response =
    await createOfficer(formData);
    console.log("CREATE OFFICER RESPONSE:", response);

 alert(
  `Officer created successfully!\n\n` +
  `Email: ${response.data.officerEmail}\n` +
  `Officer Code: ${response.data.officerCode}`
);

  setFormData({
    userName: "",
    userEmail: "",
    userPassword: ""
  });

  fetchOfficers();

} catch (error) {
  console.error(error);

  alert(
    error.response?.data?.message ||
    "Unable to create officer"
  );
}


};

return ( <div className="page-container">

```
  <div className="page-header">

    <div>
      <h1>Manage Officers</h1>
      <p>
        Create and view traffic officers
      </p>
    </div>

    <button
      className="secondary-btn"
      onClick={() => navigate("/admin")}
    >
      Back to Dashboard
    </button>

  </div>

  <div className="form-card">

    <h2>
      Create Traffic Officer
    </h2>

    <br />

    <form onSubmit={handleSubmit}>

      <div className="form-group">
        <label>Officer Name</label>

        <input
          type="text"
          name="userName"
          value={formData.userName}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Officer Email</label>

        <input
          type="email"
          name="userEmail"
          value={formData.userEmail}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Password</label>

        <input
          type="password"
          name="userPassword"
          value={formData.userPassword}
          onChange={handleChange}
          required
        />
      </div>

      <button
        type="submit"
        className="primary-btn"
      >
        Create Officer
      </button>

    </form>

  </div>

  <br />
  <br />

  <h2>All Traffic Officers</h2>

  <br />

  {officers.length === 0 ? (

    <div className="empty-card">
      <h3>No Officers Found</h3>
    </div>

  ) : (

    <div className="booking-grid">

      {officers.map((officer) => (

        <div
          className="booking-card"
          key={officer.userId}
        >

          <h2>
            {officer.userName}
          </h2>

          <hr />

          <p>
            <strong>User ID:</strong>{" "}
            {officer.userId}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {officer.userEmail}
          </p>

          <p>
            <strong>Role:</strong>{" "}
            {officer.role}
          </p>

          <p>
            <strong>Officer Activated:</strong>{" "}
            {officer.officerActivated
              ? "✅ Yes"
              : "❌ No"}
          </p>

        </div>

      ))}

    </div>

  )}

</div>

);
}

export default ManageOfficers;
