import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      style={{
        background: "#082b50",
        color: "#cfe3f7",
        paddingTop: "48px",
        marginTop: "auto",
      }}
    >
      <div
        className="aviation-container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "28px",
          paddingBottom: "36px",
          borderBottom: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <div>
          <h4 style={{ color: "#ffffff", marginBottom: "10px", fontSize: "1.05rem" }}>AirBooking</h4>
          <p style={{ fontSize: "0.88rem", color: "#9fc1e3" }}>
            Modern aviation platform delivering seamless flight discovery, realistic cabin seat selection, and verified checkout.
          </p>
        </div>
        <div>
          <h4 style={{ color: "#ffffff", marginBottom: "10px", fontSize: "0.95rem" }}>Travel</h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.88rem" }}>
            <li><Link to="/LandingPage">Explore Flights</Link></li>
            <li><Link to="/dashboard">Book a Flight</Link></li>
            <li><Link to="/my-trips">My Bookings</Link></li>
          </ul>
        </div>
        <div>
          <h4 style={{ color: "#ffffff", marginBottom: "10px", fontSize: "0.95rem" }}>Account</h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.88rem" }}>
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/register">Create Account</Link></li>
            <li><Link to="/profile">Profile Settings</Link></li>
          </ul>
        </div>
        <div>
          <h4 style={{ color: "#ffffff", marginBottom: "10px", fontSize: "0.95rem" }}>Support</h4>
          <p style={{ fontSize: "0.88rem", marginBottom: "4px" }}>+1 (555) 123-4567</p>
          <p style={{ fontSize: "0.88rem" }}>support@airbooking.com</p>
        </div>
      </div>
      <div style={{ textAlign: "center", padding: "18px 16px", fontSize: "0.82rem", color: "#8cb3d9" }}>
        © 2025 AirBooking Aviation Systems. All rights reserved.
      </div>
    </footer>
  );
}
