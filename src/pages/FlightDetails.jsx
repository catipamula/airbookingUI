import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { fetchFlightDetail } from "../services/api";
import FlightTransitionOverlay from "../components/FlightTransitionOverlay";

export default function FlightDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seatClass, setSeatClass] = useState(searchParams.get("seat") || "Economy");
  const [passengers, setPassengers] = useState(Number(searchParams.get("passengers") || 1));
  const [showTransition, setShowTransition] = useState(false);

  useEffect(() => {
    fetchFlightDetail(id)
      .then((res) => setFlight(res.data))
      .catch(() => setError("Unable to load flight details."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main style={{ padding: "40px 0" }}>
        <div className="aviation-container">
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading flight details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !flight) {
    return (
      <main style={{ padding: "40px 0" }}>
        <div className="aviation-container">
          <div className="empty-state">
            <h2>Flight not found</h2>
            <p>{error || "This flight could not be retrieved."}</p>
            <button type="button" className="btn btn-primary" style={{ marginTop: "16px" }} onClick={() => navigate("/dashboard")}>
              Back to Flights
            </button>
          </div>
        </div>
      </main>
    );
  }

  const durationHours = Math.max(
    1,
    Math.round((new Date(flight.arrival_time) - new Date(flight.departure_time)) / 3600000)
  );
  const baseFare = Number(flight.price);
  const multiplier = seatClass === "Business" ? 1.5 : seatClass === "Regular" ? 1.2 : 1;
  const estimatedPerPax = (baseFare * multiplier).toFixed(2);

  return (
    <main style={{ padding: "32px 0 64px", minHeight: "calc(100vh - 68px)" }}>
      {showTransition && <FlightTransitionOverlay flight={flight} />}
      <div className="aviation-container animate-fade-up">
        <div className="booking-stepper">
          <span className="stepper-step active">1. Flight Details</span>
          <span className="stepper-divider" />
          <span className="stepper-step">2. Seat Selection</span>
          <span className="stepper-divider" />
          <span className="stepper-step">3. Passengers</span>
          <span className="stepper-divider" />
          <span className="stepper-step">4. Review &amp; Pay</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "22px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--blue)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Flight Itinerary
            </span>
            <h1 style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--navy)" }}>
              {flight.airline} • {flight.flight_number}
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.94rem" }}>
              Aircraft: {flight.aircraft_type || "Boeing 737-800"} • {flight.available_seats ?? "Available"} seats remaining
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => navigate("/dashboard")}>
            ← Back to Search
          </button>
        </div>

        <div className="two-col-layout">
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <section className="aviation-card" style={{ padding: "26px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
                <h2 style={{ fontSize: "1.12rem", fontWeight: 700 }}>Journey Visualization</h2>
                <span className="status-pill success">{flight.status}</span>
              </div>

              <div className="itinerary-route-grid">
                <div>
                  <span style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--navy)", display: "block" }}>{flight.origin}</span>
                  <span className="tabular-nums" style={{ fontSize: "1rem", fontWeight: 600, display: "block" }}>
                    {new Date(flight.departure_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
                  </span>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                    {new Date(flight.departure_time).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>

                <div style={{ textAlign: "center" }}>
                  <span className="duration-pill">{durationHours}h • Non-stop</span>
                  <div style={{ height: "2px", background: "linear-gradient(90deg, var(--navy), var(--sky))", margin: "10px 0", position: "relative" }}>
                    <span style={{ position: "absolute", top: "-10px", left: "50%", transform: "translateX(-50%)", background: "var(--bg-subtle)", padding: "0 6px", color: "var(--blue)" }}>✈</span>
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{flight.aircraft_type || "Boeing 737-800"}</span>
                </div>

                <div className="itinerary-dest-col">
                  <span style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--navy)", display: "block" }}>{flight.destination}</span>
                  <span className="tabular-nums" style={{ fontSize: "1rem", fontWeight: 600, display: "block" }}>
                    {new Date(flight.arrival_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
                  </span>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                    {new Date(flight.arrival_time).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
              </div>
            </section>

            <section className="aviation-card" style={{ padding: "24px" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "14px" }}>Baggage &amp; Cabin Inclusions</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div style={{ background: "var(--bg-subtle)", padding: "14px", borderRadius: "10px", border: "1px solid var(--border)" }}>
                  <strong style={{ display: "block", fontSize: "0.9rem", color: "var(--navy)" }}>Carry-on Baggage</strong>
                  <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>1 × 7 kg cabin bag included</span>
                </div>
                <div style={{ background: "var(--bg-subtle)", padding: "14px", borderRadius: "10px", border: "1px solid var(--border)" }}>
                  <strong style={{ display: "block", fontSize: "0.9rem", color: "var(--navy)" }}>Checked Baggage</strong>
                  <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    {seatClass === "Business" ? "2 × 23 kg included" : "1 × 15 kg included"}
                  </span>
                </div>
                <div style={{ background: "var(--bg-subtle)", padding: "14px", borderRadius: "10px", border: "1px solid var(--border)" }}>
                  <strong style={{ display: "block", fontSize: "0.9rem", color: "var(--navy)" }}>In-Flight Dining</strong>
                  <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    {seatClass === "Business" ? "Gourmet multi-course" : "Complimentary refreshments"}
                  </span>
                </div>
              </div>
            </section>
          </div>

          <aside className="aviation-card sticky-summary-card" style={{ padding: "24px" }}>
            <h3 style={{ fontSize: "1.12rem", fontWeight: 700, marginBottom: "16px", color: "var(--navy)" }}>
              Configure Your Trip
            </h3>

            <div style={{ marginBottom: "14px" }}>
              <label htmlFor="fd-cabin" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>
                Travel Class
              </label>
              <select
                id="fd-cabin"
                className="aviation-select"
                value={seatClass}
                onChange={(e) => setSeatClass(e.target.value)}
              >
                <option value="Economy">Economy — ${baseFare.toFixed(2)}</option>
                <option value="Regular">Regular — ${(baseFare * 1.2).toFixed(2)}</option>
                <option value="Business">Business — ${(baseFare * 1.5).toFixed(2)}</option>
              </select>
            </div>

            <div style={{ marginBottom: "18px" }}>
              <label htmlFor="fd-pax" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>
                Passengers
              </label>
              <select
                id="fd-pax"
                className="aviation-select"
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Passenger" : "Passengers"}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "14px", marginBottom: "18px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Fare per passenger</span>
                <strong className="tabular-nums">${estimatedPerPax}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.08rem", fontWeight: 800, color: "var(--navy)", paddingTop: "8px", borderTop: "1px dashed var(--border-strong)" }}>
                <span>Subtotal ({passengers} pax)</span>
                <span className="tabular-nums">${(Number(estimatedPerPax) * passengers).toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: "100%", padding: "12px 18px" }}
              onClick={() => {
                setShowTransition(true);
                setTimeout(() => {
                  navigate(`/flights/${flight.id}/seats?seat=${encodeURIComponent(seatClass)}&passengers=${passengers}`);
                }, 950);
              }}
            >
              Continue to Seat Selection →
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
