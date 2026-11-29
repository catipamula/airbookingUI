import React, { useState } from "react";
import { loginUser } from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import "../styles/loginmodule.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({
    username: localStorage.getItem("rememberedUsername") || "",
    password: "",
  }));
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(localStorage.getItem("rememberedUsername"))
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await loginUser(form);
      if (rememberMe) {
        localStorage.setItem("rememberedUsername", form.username);
      } else {
        localStorage.removeItem("rememberedUsername");
      }
      localStorage.setItem("accessToken", res.data.access);
      if (res.data.refresh) {
        localStorage.setItem("refreshToken", res.data.refresh);
      }
      if (res.data.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }
      window.dispatchEvent(new Event("authChange"));
      navigate(res.data.user?.is_staff ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-split-page">
      {/* Left Aviation Visual Panel */}
      <section className="auth-visual-panel" aria-hidden="true">
        <div className="auth-visual-bg" />
        <div className="auth-visual-overlay" />
        <div className="auth-deco-cloud c1" />
        <div className="auth-deco-cloud c2" />

        <div className="auth-visual-content">
          <span className="auth-brand-badge">✈ AirBooking Aviation</span>
        </div>

        <div className="auth-visual-hero">
          <h2>Your Next Journey Starts Here.</h2>
          <p>
            Welcome back! Sign in to discover flights, select your preferred cabin seat, and continue your journey.
          </p>
        </div>

        <div className="auth-route-graphic">
          <span>DEL</span>
          <span>•••• ✈ ••••</span>
          <span>BOM</span>
          <span style={{ opacity: 0.75 }}>| Live Fleet Access</span>
        </div>
      </section>

      {/* Right Authentication Form */}
      <section className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <span className="auth-eyebrow">Passenger Sign In</span>
            <h1>Welcome Back</h1>
            <p>Sign in to manage your journeys and bookings.</p>
          </div>

          {error && (
            <div className="alert-banner error" role="alert">
              <span>{error}</span>
            </div>
          )}

          {showForgotNote && (
            <div className="alert-banner info" role="status">
              <span>
                Need a password reset? Contact support@airbooking.com or your account administrator.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label htmlFor="login-username">Username</label>
              <input
                id="login-username"
                className="aviation-input"
                name="username"
                placeholder="Enter your username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  className="aviation-input"
                  name="password"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="auth-options-row">
              <label className="auth-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => setShowForgotNote((prev) => !prev)}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-inline" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="auth-switch-row">
            <span>New to AirBooking?</span>
            <Link to="/register">Create Account</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
