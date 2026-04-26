import React, { useState, useEffect } from "react";
import { registerUser } from "../utils/api";
import { useNavigate, Link } from "react-router-dom";
import "../App.css";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "citizen",
    password: "",
    location: "",
    latitude: null,
    longitude: null,
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // 📍 Get user geolocation
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setForm((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
        },
        (error) => {
          console.warn("Geolocation error:", error.message);
        }
      );
    }
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    const res = await registerUser(form);

   if (res.success && res.user?.role) {
      setMsg("Registration successful! Redirecting...");
      setTimeout(() => {
       if (res.user.role === "citizen") {
    navigate("/dashboard");
  } else if (res.user.role === "official") {
    navigate("/admin/dashboard");
  } else if (res.user.role === "volunteer") {
    navigate("/volunteer/dashboard");
  } else if (res.user.role === "admin") {
    navigate("/admin/dashboard");
  } else {
    navigate("/dashboard");
      }
    }, 500);
    } else {
      setMsg(res.error || "Registration failed");
    }

    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <p style={{ fontSize: "4rem" }}>CIVIX</p>
        <p style={{ fontSize: "1.5rem" }}>
          Your voice. Your rights. Your platform.
        </p>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h2>Sign Up</h2>

          <form onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Name"
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              required
            />

            {/* 🔐 Role REMOVED — backend controls role */}
             <select name="role" onChange={handleChange} required value={form.role}>
  <option value="citizen">citizen</option>
  <option value="official">official</option>
  <option value="admin">admin</option>
  <option value="volunteer">Volunteer</option>
</select>

            <select
              name="location"
              onChange={handleChange}
              required
              value={form.location}
            >
              <option value="">Select State</option>
              <option value="Punjab">Punjab</option>
              <option value="Haryana">Haryana</option>
              <option value="Delhi">Delhi</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Rajasthan">Rajasthan</option>
            </select>

            <button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          {form.latitude && form.longitude && (
            <p>
              📍 {form.latitude.toFixed(4)}, {form.longitude.toFixed(4)}
            </p>
          )}

          {msg && <p style={{ color: "red" }}>{msg}</p>}

          <p className="auth-links">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
