import React, { useEffect, useState } from "react";
import { changePassword, fetchCurrentUser, updateProfile } from "../services/api";

export default function Profile() {
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    approval_status: "",
    date_joined: "",
  });
  const [passwords, setPasswords] = useState({ old_password: "", new_password: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchCurrentUser()
      .then((res) => setProfile(res.data))
      .catch(() => setFeedback({ type: "error", text: "Failed to load profile." }))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await updateProfile({
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email,
      });
      setProfile(res.data);
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...stored, ...res.data }));
      window.dispatchEvent(new Event("authChange"));
      setFeedback({ type: "success", text: "Profile updated successfully." });
    } catch {
      setFeedback({ type: "error", text: "Could not update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await changePassword(passwords);
      setPasswords({ old_password: "", new_password: "" });
      setFeedback({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.error || "Password update failed." });
    }
  };

  if (loading) {
    return (
      <main style={{ padding: "40px 0" }}>
        <div className="aviation-container">
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading profile...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ padding: "32px 0 64px", minHeight: "calc(100vh - 68px)" }}>
      <div className="aviation-container animate-fade-up" style={{ maxWidth: "820px" }}>
        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--blue)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Account Settings
        </span>
        <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--navy)", marginBottom: "20px" }}>
          Traveler Profile
        </h1>

        {feedback && (
          <div className={`alert-banner ${feedback.type}`} role="status">
            <span>{feedback.text}</span>
          </div>
        )}

        <div style={{ display: "grid", gap: "20px" }}>
          <section className="aviation-card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div>
                <h2 style={{ fontSize: "1.12rem", fontWeight: 700, color: "var(--navy)" }}>Personal Information</h2>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  Username: <strong>{profile.username}</strong>
                </p>
              </div>
              <span className="status-pill success">{profile.approval_status || "Approved"}</span>
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="form-two-grid">
                <div>
                  <label htmlFor="prof-fn" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>First Name</label>
                  <input
                    id="prof-fn"
                    className="aviation-input"
                    value={profile.first_name || ""}
                    onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="prof-ln" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>Last Name</label>
                  <input
                    id="prof-ln"
                    className="aviation-input"
                    value={profile.last_name || ""}
                    onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="prof-email" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>Email Address</label>
                <input
                  id="prof-email"
                  type="email"
                  className="aviation-input"
                  value={profile.email || ""}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile Changes"}
                </button>
              </div>
            </form>
          </section>

          <section className="aviation-card" style={{ padding: "24px" }}>
            <h2 style={{ fontSize: "1.12rem", fontWeight: 700, color: "var(--navy)", marginBottom: "14px" }}>
              Security &amp; Password
            </h2>
            <form onSubmit={handlePasswordChange} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="form-two-grid">
                <div>
                  <label htmlFor="old-pw" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>Current Password</label>
                  <input
                    id="old-pw"
                    type="password"
                    className="aviation-input"
                    value={passwords.old_password}
                    onChange={(e) => setPasswords({ ...passwords, old_password: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="new-pw" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>New Password</label>
                  <input
                    id="new-pw"
                    type="password"
                    className="aviation-input"
                    minLength={6}
                    value={passwords.new_password}
                    onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <button type="submit" className="btn btn-secondary">Update Password</button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
