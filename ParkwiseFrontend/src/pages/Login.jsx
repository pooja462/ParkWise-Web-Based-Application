
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axiosConfig";
import "../UserOfficer.css";

function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch (error) {
    return null;
  }
}

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    userEmail: "",
    userPassword: "",
    officerCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.userEmail || !formData.userPassword) {
      setError("Email and password are required.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        userEmail: formData.userEmail,
        userPassword: formData.userPassword,
      };

      // Officer code is required by backend only for traffic officers.
      if (formData.officerCode.trim()) {
        payload.officerCode = formData.officerCode.trim();
      }

      const response = await api.post("/auth/login", payload);

      const token = response.data.token;
const refreshToken = response.data.refreshToken;

if (!token || !refreshToken) {
  throw new Error("Access or refresh token was not received from server.");
}

localStorage.setItem("token", token);
localStorage.setItem("refreshToken", refreshToken);

      const decoded = decodeToken(token);

      if (!decoded) {
        throw new Error("Invalid authentication token.");
      }

      const role = decoded.role;
      const userId = decoded.sub;

      localStorage.setItem("role", role);
      localStorage.setItem("userId", userId);

      // Get complete logged-in user profile
      const userResponse = await api.get("/users/me");

      localStorage.setItem(
        "user",
        JSON.stringify(userResponse.data)
      );

      if (role === "ADMIN") {
        navigate("/admin");
      } else if (role === "TRAFFIC_OFFICER") {
        navigate("/officer");
      } else {
        navigate("/user");
      }
    } catch (err) {
  console.log("Error message:", err.message);
  console.log("Request URL:", err.config?.url);
  console.log("Status:", err.response?.status);
  console.log("Response data:", err.response?.data);

  const message =
    err.response?.data?.message ||
    err.response?.data ||
    "Login failed. Please check your credentials.";

  setError(
    typeof message === "string"
      ? message
      : "Login failed. Please check your credentials."
  );
}
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="brand-section">
          <div className="brand-logo">P</div>
          <h1>ParkWise</h1>
          <p>Smart Parking Management System</p>
        </div>

        <h2>Welcome Back</h2>
        <p className="auth-subtitle">
          Login to continue to your account
        </p>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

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
              placeholder="Enter your password"
              value={formData.userPassword}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>
              Officer Code
              <span className="optional-label">
                {" "} (Traffic Officer only)
              </span>
            </label>

            <input
              type="text"
              name="officerCode"
              placeholder="Enter officer code if applicable"
              value={formData.officerCode}
              onChange={handleChange}
              maxLength="6"
            />
          </div>

          <button
            type="submit"
            className="primary-btn full-width"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <div className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">
            Create Account
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Login;

