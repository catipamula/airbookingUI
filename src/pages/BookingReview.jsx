import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { fetchFlightDetail, validateFlightSeats } from "../services/api";

export default function BookingReview() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const seatClass = searchParams.get("seat") || "Economy";
  const passengerCount = Math.max(1, Number(searchParams.get("passengers") || 1));
  const seatsParam = searchParams.get("seats") || "";
  const selectedSeats = seatsParam ? seatsParam.split(",").filter(Boolean) : [];
  const contactEmail = searchParams.get("email") || "";
  const contactPhone = searchParams.get("phone") || "";
  let passengerNames = [];
  try {
    passengerNames = JSON.parse(searchParams.get("names") || "[]");
  } catch {
    passengerNames = [];
  }

  const [flight, setFlight] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const loadReview = async () => {
      try {
        setLoading(true);
        const [flightRes, valRes] = await Promise.all([
          fetchFlightDetail(id),
          validateFlightSeats(id, {
            seat_class: seatClass,
            passenger_count: passengerCount,
            seat_numbers: selectedSeats,
          }),
        ]);
        setFlight(flightRes.data);
        setBreakdown(valRes.data);
      } catch (err) {
        setErrorMsg(err.response?.data?.error || "Unable to validate booking review.");
      } finally {
        setLoading(false);
      }
    };
    loadReview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleProceedToPayment = () => {
    const params = new URLSearchParams({
      flight: id,
      seat: seatClass,
      passengers: String(passengerCount),
      seats: selectedSeats.join(","),
      email: contactEmail,
      phone: contactPhone,
      passengerNames: JSON.stringify(passengerNames),
    });
    navigate(`/payment?${params.toString()}`);
  };

  if (loading) {
    return (
      <main style={{ padding: "40px 0" }}>
        <div className="aviation-container">
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Validating fare breakdown &amp; seat reservation...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ padding: "32px 0 64px", minHeight: "calc(100vh - 68px)" }}>
      <div className="aviation-container animate-fade-up" style={{ maxWidth: "960px" }}>
        <div className="booking-stepper">
          <span className="stepper-step done">✓ Flight Details</span>
          <span className="stepper-divider" />
          <span className="stepper-step done">✓ Seat Selection</span>
          <span className="stepper-divider" />
          <span className="stepper-step done">✓ Passengers</span>
          <span className="stepper-divider" />
          <span className="stepper-step active">4. Review &amp; Pay</span>
        </div>

        <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--navy)", marginBottom: "6px" }}>
          Review Your Booking
        </h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "22px" }}>
          Confirm your itinerary, seat assignments, and server-verified fare breakdown before payment.
        </p>

        {errorMsg && (
          <div className="alert-banner error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        {flight && breakdown && (
          <div className="two-col-layout">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <section className="aviation-card" style={{ padding: "22px" }}>
                <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--navy)", marginBottom: "12px" }}>
                  Flight Details
                </h2>
                <p style={{ fontWeight: 700, fontSize: "1.02rem" }}>
                  {flight.airline} • {flight.flight_number} ({flight.origin} → {flight.destination})
                </p>
                <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                  Departure: {new Date(flight.departure_time).toLocaleString()}
                </p>
                <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                  Arrival: {new Date(flight.arrival_time).toLocaleString()}
                </p>
              </section>

              <section className="aviation-card" style={{ padding: "22px" }}>
                <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--navy)", marginBottom: "12px" }}>
                  Passengers &amp; Assigned Seats
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {passengerNames.map((name, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "10px 12px",
                        background: "var(--bg-subtle)",
                        borderRadius: "8px",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <span><strong>{idx + 1}. {name}</strong></span>
                      <span className="status-pill neutral">Seat {selectedSeats[idx] || "Auto"}</span>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "12px" }}>
                  Contact: {contactEmail} • {contactPhone}
                </p>
              </section>
            </div>

            <aside className="aviation-card" style={{ padding: "24px" }}>
              <h2 style={{ fontSize: "1.08rem", fontWeight: 800, color: "var(--navy)", marginBottom: "16px" }}>
                Validated Fare Summary
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.92rem", marginBottom: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Base Fare ({passengerCount} pax)</span>
                  <span className="tabular-nums">${breakdown.base_fare.toFixed(2)}</span>
                </div>
                {breakdown.cabin_upgrade > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text-secondary)" }}>Cabin Upgrade ({seatClass})</span>
                    <span className="tabular-nums">+${breakdown.cabin_upgrade.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Seat Selection Fees</span>
                  <span className="tabular-nums">+${breakdown.seat_fee.toFixed(2)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Taxes &amp; Aviation Fees (12%)</span>
                  <span className="tabular-nums">${breakdown.taxes.toFixed(2)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "12px", borderTop: "1px dashed var(--border-strong)", fontSize: "1.18rem", fontWeight: 800, color: "var(--navy)" }}>
                  <span>Final Payable</span>
                  <span className="tabular-nums">${breakdown.total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: "100%", padding: "13px 18px" }}
                onClick={handleProceedToPayment}
              >
                Proceed to Secure Payment →
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
