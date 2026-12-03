import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import "../App.css";
import "../auth.css";

function Register() {
const navigate = useNavigate();

const [formData, setFormData] = useState({
userName: "",
userEmail: "",
userPassword: ""
});

const handleChange = (e) => {
setFormData({
...formData,
[e.target.name]: e.target.value
});
};

const handleSubmit = async (e) => {
e.preventDefault();

try {
  await registerUser(formData);

  alert("Registration successful!");

  navigate("/login");

} catch (error) {
  console.error(error);

  alert(
    error.response?.data?.message ||
    "Registration failed"
  );
}


};

return ( <div className="auth-container">

  <div className="auth-card">

    <div className="logo">
      <h1>Park<span>Wise</span></h1>
    </div>

    <p className="subtitle">
      Create your account
    </p>

    <form onSubmit={handleSubmit}>

      <div className="form-group">

        <label>Full Name</label>

        <input
          type="text"
          name="userName"
          placeholder="Enter your name"
          value={formData.userName}
          onChange={handleChange}
          required
        />

      </div>


      <div className="form-group">

        <label>Email Address</label>

        <input
          type="email"
          name="userEmail"
          placeholder="Enter your email"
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
          placeholder="Create a password"
          value={formData.userPassword}
          onChange={handleChange}
          required
        />

      </div>


      <button
        type="submit"
        className="primary-btn"
      >
        Create Account
      </button>

    </form>


    <div className="auth-link">

      Already have an account?

      <button
        onClick={() => navigate("/login")}
      >
        Login
      </button>

    </div>

  </div>

</div>

);
}

export default Register;
