import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../css/Login.css";

const apiUrl= import.meta.env.VITE_API;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();


  const handleLogin = async () => {
  setLoading(true);
  setError("");
  try {
    const { data } = await axios.post(`${apiUrl}/adminLogin`, {
      email,
      password,
    });
    if (!data.success) throw new Error(data.message);
    localStorage.setItem("adminToken", data.token);
    localStorage.setItem("adminRole", data.role);
    navigate("/dashboard");
  } catch (e) {
    setError(e.response?.data?.message || e.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <img src="/screen.svg" alt="logo" />
        </div>
        <h1 className="login-title">Welcome Back</h1>
        <p className="login-subtitle">Sign in to your account to continue</p>

        <div className="login-form">
          <div className="login-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="login-options">
            <label className="login-remember">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <a href="#!" className="login-forgot">Forgot Password?</a>
          </div>
          {error && <p style={{ color: "red", fontSize: 13 }}>{error}</p>}
         <button type="button" className="login-btn" onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
        </div>

        <p className="login-footer">
          Don&apos;t have an account? <a href="#!">Contact Admin</a>
        </p>
      </div>
    </div>
  );
}
