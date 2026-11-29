import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";
import "../styles/register.css";

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "transparent" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 25, label: "Weak", color: "#D94848" };
  if (score === 2) return { score: 50, label: "Fair", color: "#D97706" };
  if (score === 3) return { score: 75, label: "Good", color: "#1265A8" };
  return { score: 100, label: "Strong", color: "#15966A" };
}

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const strength = getPasswordStrength(password);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptTerms) {
      setError("Please accept the Terms & Conditions to create an account.");
      return;
    }

    const parts = fullName.trim().split(/\s+/);
    const first_name = parts[0] || "";
    const last_name = parts.slice(1).join(" ") || "";

    setSubmitting(true);
    try {
      const response = await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
        first_name,
        last_name,
      });

      if (response.status === 201 || response.status === 200) {
        setSuccessMsg("Account created! Your registration is pending admin approval.");
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (err) {
      console.error("Registration error:", err);
      const data = err.response?.data;
      if (data && typeof data === "object") {
        const firstError = Object.entries(data)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(", ") : val}`)
          .join(" | ");
        setError(firstError);
      } else {
        setError("Registration failed. Please try again.");
      }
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
          <h2>Explore More. Travel Further.</h2>
          <p>
            Create your account and discover a smarter, simpler way to search flights, pick cabin seats, and travel.
          </p>
        </div>

        <div className="auth-route-graphic">
          <span>HYD</span>
          <span>•••• ✈ ••••</span>
          <span>DXB</span>
          <span style={{ opacity: 0.75 }}>| Instant E-Tickets</span>
        </div>
      </section>

      {/* Right Registration Form */}
      <section className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <span className="auth-eyebrow">New Traveler</span>
            <h1>Create Your Account</h1>
            <p>Join us and make your next journey memorable.</p>
          </div>

          {error && (
            <div className="alert-banner error" role="alert">
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="alert-banner success" role="status">
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="auth-form">
            <div className="auth-field">
              <label htmlFor="reg-fullname">Full Name</label>
              <input
                id="reg-fullname"
                className="aviation-input"
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reg-username">Username</label>
              <input
                id="reg-username"
                className="aviation-input"
                type="text"
                placeholder="Choose a unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                className="aviation-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reg-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="reg-password"
                  className="aviation-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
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
              {password && (
                <div className="strength-meter">
                  <div className="strength-bar-track">
                    <div
                      className="strength-bar-fill"
                      style={{ width: `${strength.score}%`, backgroundColor: strength.color }}
                    />
                  </div>
                  <span className="strength-label" style={{ color: strength.color }}>
                    Password strength: {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                className="aviation-input"
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>

            <label className="auth-checkbox-label">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
              />
              <span>I agree to the AirBooking Terms &amp; Privacy Policy</span>
            </label>

            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-inline" aria-hidden="true" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="auth-switch-row">
            <span>Already have an account?</span>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
