import React from "react";
import "../styles/cinematicAnimations.css";

export default function FlightTransitionOverlay({ flight, message = "Preparing your cabin seat map..." }) {
  if (!flight) return null;

  return (
    <div className="flight-transition-backdrop" role="status" aria-live="polite">
      <div className="flight-transition-card">
        <div className="sky-stage" aria-hidden="true">
          <div className="cloud cloud-1" />
          <div className="cloud cloud-2" />
          <div className="flying-plane-track">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
            </svg>
          </div>
        </div>
        <div className="flight-route-banner">
          <span>{flight.origin}</span>
          <span>✈</span>
          <span>{flight.destination}</span>
        </div>
        <h2 style={{ fontSize: "1.35rem", fontWeight: 800, marginBottom: "6px" }}>
          {flight.airline} • {flight.flight_number}
        </h2>
        <p style={{ color: "#d6e9fb", fontSize: "0.94rem" }}>{message}</p>
      </div>
    </div>
  );
}
