import React from "react";
import "./FlightCard.css";

export default function FlightCard({ flight, onSelect, isSelected, index = 0 }) {
  const formatTime = (dateTime) =>
    new Date(dateTime).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const formatDate = (dateTime) =>
    new Date(dateTime).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const durationHours = Math.max(
    1,
    Math.round((new Date(flight.arrival_time) - new Date(flight.departure_time)) / (1000 * 60 * 60))
  );

  const getStatusClass = (status) => {
    switch (status) {
      case "On Time":
        return "success";
      case "Delayed":
        return "warning";
      case "Cancelled":
        return "danger";
      default:
        return "neutral";
    }
  };

  return (
    <article
      className={`flight-card animate-fade-up ${isSelected ? "selected" : ""}`}
      style={{ animationDelay: `${Math.min(index * 60, 360)}ms` }}
    >
      <div className="flight-card-airline">
        <div className="airline-avatar" aria-hidden="true">
          {flight.airline ? flight.airline.slice(0, 2).toUpperCase() : "AB"}
        </div>
        <div className="airline-meta">
          <h3>{flight.airline}</h3>
          <div className="airline-sub">
            <span className="flight-number-tag">{flight.flight_number}</span>
            <span className={`status-pill ${getStatusClass(flight.status)}`}>{flight.status}</span>
          </div>
          {typeof flight.available_seats === "number" && (
            <span className="seats-left-text tabular-nums">
              {flight.available_seats} seats available
            </span>
          )}
        </div>
      </div>

      <div className="flight-card-route">
        <div className="route-endpoint">
          <span className="airport-code">{flight.origin}</span>
          <span className="route-time tabular-nums">{formatTime(flight.departure_time)}</span>
          <span className="route-date">{formatDate(flight.departure_time)}</span>
        </div>

        <div className="route-connector">
          <span className="duration-pill">{durationHours}h • Non-stop</span>
          <div className="connector-line">
            <span className="dot" />
            <span className="line" />
            <span className="plane-glyph" aria-hidden="true">✈</span>
          </div>
        </div>

        <div className="route-endpoint right">
          <span className="airport-code">{flight.destination}</span>
          <span className="route-time tabular-nums">{formatTime(flight.arrival_time)}</span>
          <span className="route-date">{formatDate(flight.arrival_time)}</span>
        </div>
      </div>

      <div className="flight-card-action">
        <div className="price-stack">
          <span className="price-caption">Economy from</span>
          <span className="flight-price tabular-nums">
            ${Number(flight.price).toLocaleString()}
          </span>
        </div>
        <button
          type="button"
          className={`select-flight-btn ${isSelected ? "selected" : ""}`}
          onClick={() => onSelect && onSelect(flight)}
        >
          {isSelected ? "Selected ✓" : "Select Flight"}
        </button>
      </div>
    </article>
  );
}
