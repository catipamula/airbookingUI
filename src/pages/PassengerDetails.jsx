import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { fetchFlightDetail } from "../services/api";

export default function PassengerDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const seatClass = searchParams.get("seat") || "Economy";
  const passengerCount = Math.max(1, Math.min(9, Number(searchParams.get("passengers") || 1)));
  const seatsParam = searchParams.get("seats") || "";
  const selectedSeats = seatsParam ? seatsParam.split(",").filter(Boolean) : [];

  const [flight, setFlight] = useState(null);
  const [contactEmail, setContactEmail] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return u.email || "";
    } catch {
      return "";
    }
  });
  const [contactPhone, setContactPhone] = useState("");
  const [passengerNames, setPassengerNames] = useState(() => Array(passengerCount).fill(""));
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchFlightDetail(id)
      .then((res) => setFlight(res.data))
      .catch(() => setErrorMsg("Unable to load flight information."));
  }, [id]);

  const handleNameChange = (idx, value) => {
    setPassengerNames((prev) => prev.map((n, i) => (i === idx ? value : n)));
  };

  const handleContinue = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!contactEmail.trim() || !contactPhone.trim()) {
      setErrorMsg("Please enter both contact email and phone number.");
      return;
    }
    if (passengerNames.some((n) => !n.trim())) {
      setErrorMsg("Please enter the full name for every passenger.");
      return;
    }

    const params = new URLSearchParams({
      seat: seatClass,
      passengers: String(passengerCount),
      seats: selectedSeats.join(","),
      email: contactEmail.trim(),
      phone: contactPhone.trim(),
      names: JSON.stringify(passengerNames.map((n) => n.trim())),
    });
    navigate(`/flights/${id}/review?${params.toString()}`);
  };

  return (
    <main style={{ padding: "32px 0 64px", minHeight: "calc(100vh - 68px)" }}>
      <div className="aviation-container animate-fade-up">
        <div className="booking-stepper">
          <span className="stepper-step done">✓ Flight Details</span>
          <span className="stepper-divider" />
          <span className="stepper-step done">✓ Seat Selection</span>
          <span className="stepper-divider" />
          <span className="stepper-step active">3. Passengers</span>
          <span className="stepper-divider" />
          <span className="stepper-step">4. Review &amp; Pay</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "22px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--blue)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Traveler Manifest
            </span>
            <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--navy)" }}>
              Passenger &amp; Contact Details
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.94rem" }}>
              Enter passenger names exactly as they appear on government-issued photo ID.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(`/flights/${id}/seats?seat=${encodeURIComponent(seatClass)}&passengers=${passengerCount}`)}
          >
            ← Change Seats
          </button>
        </div>

        {errorMsg && (
          <div className="alert-banner error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="two-col-layout">
          <form onSubmit={handleContinue} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <section className="aviation-card" style={{ padding: "24px" }}>
              <h2 style={{ fontSize: "1.08rem", fontWeight: 700, color: "var(--navy)", marginBottom: "14px" }}>
                Contact Information
              </h2>
              <div className="form-two-grid">
                <div>
                  <label htmlFor="pax-email" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>
                    Contact Email *
                  </label>
                  <input
                    id="pax-email"
                    type="email"
                    className="aviation-input"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="traveler@example.com"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="pax-phone" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>
                    Phone Number *
                  </label>
                  <input
                    id="pax-phone"
                    type="tel"
                    className="aviation-input"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+1 555 0199"
                    required
                  />
                </div>
              </div>
            </section>

            {passengerNames.map((name, idx) => (
              <section key={idx} className="aviation-card" style={{ padding: "22px 24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 700, color: "var(--navy)" }}>
                    Passenger {idx + 1}
                  </h3>
                  {selectedSeats[idx] && (
                    <span className="status-pill neutral">Seat {selectedSeats[idx]}</span>
                  )}
                </div>
                <label htmlFor={`pax-name-${idx}`} style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "6px" }}>
                  Full Name *
                </label>
                <input
                  id={`pax-name-${idx}`}
                  type="text"
                  className="aviation-input"
                  value={name}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  placeholder={`Enter full legal name for Passenger ${idx + 1}`}
                  required
                />
              </section>
            ))}

            <button type="submit" className="btn btn-primary" style={{ padding: "13px 20px", fontSize: "1rem" }}>
              Continue to Booking Review →
            </button>
          </form>

          <aside className="aviation-card" style={{ padding: "24px", position: "sticky", top: "88px" }}>
            <h3 style={{ fontSize: "1.08rem", fontWeight: 700, color: "var(--navy)", marginBottom: "14px" }}>
              Booking Summary
            </h3>
            {flight && (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.9rem" }}>
                <div style={{ padding: "12px", background: "var(--bg-subtle)", borderRadius: "8px", border: "1px solid var(--border)" }}>
                  <strong style={{ display: "block", color: "var(--navy)" }}>
                    {flight.airline} • {flight.flight_number}
                  </strong>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.84rem" }}>
                    {flight.origin} → {flight.destination}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Cabin Class</span>
                  <strong>{seatClass}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Passengers</span>
                  <strong className="tabular-nums">{passengerCount}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Assigned Seats</span>
                  <strong style={{ color: "var(--blue)" }}>{selectedSeats.join(", ") || "—"}</strong>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
