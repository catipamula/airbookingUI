import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { fetchFlightDetail, fetchFlightSeats, validateFlightSeats } from "../services/api";
import AircraftCabinMap, { getSeatPosition } from "../components/AircraftCabinMap";
import "../styles/seatSelection.css";

export default function SeatSelection() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const seatClass = searchParams.get("seat") || "Economy";
  const passengerCount = Math.max(1, Math.min(9, Number(searchParams.get("passengers") || 1)));

  const [flight, setFlight] = useState(null);
  const [seatData, setSeatData] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatMeta, setSeatMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [flightRes, seatsRes] = await Promise.all([
          fetchFlightDetail(id),
          fetchFlightSeats(id),
        ]);
        setFlight(flightRes.data);
        setSeatData(seatsRes.data);
      } catch (err) {
        console.error(err);
        setErrorMsg("Unable to load live aircraft seat map.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleToggleSeat = (code, meta) => {
    setErrorMsg("");
    setSeatMeta((prev) => ({ ...prev, [code]: meta }));
    setSelectedSeats((prev) => {
      if (prev.includes(code)) {
        return prev.filter((s) => s !== code);
      }
      if (passengerCount === 1) {
        return [code];
      }
      if (prev.length >= passengerCount) {
        return [...prev.slice(1), code];
      }
      return [...prev, code];
    });
  };

  const cfg = seatData?.seat_config || {};
  const colsLeft = cfg.columns_left || ["A", "B", "C"];
  const colsRight = cfg.columns_right || ["D", "E", "F"];

  const getSeatFee = (code) => {
    const meta = seatMeta[code];
    if (!meta) return 0;
    if (meta.isBusiness) return Number(cfg.business_seat_fee ?? 45);
    if (meta.isExit) return Number(cfg.extra_legroom_fee ?? 15);
    return 0;
  };

  const baseFare = flight ? Number(flight.price) * passengerCount : 0;
  const multiplier = seatClass === "Business" ? 1.5 : seatClass === "Regular" ? 1.2 : 1;
  const cabinUpgrade = baseFare * (multiplier - 1);
  const totalSeatFees = selectedSeats.reduce((sum, s) => sum + getSeatFee(s), 0);
  const subtotal = baseFare + cabinUpgrade + totalSeatFees;
  const taxes = subtotal * 0.12;
  const grandTotal = subtotal + taxes;

  const handleContinue = async () => {
    if (selectedSeats.length !== passengerCount) {
      setErrorMsg(`Please select ${passengerCount} seat(s) to continue.`);
      return;
    }
    setValidating(true);
    setErrorMsg("");
    try {
      await validateFlightSeats(id, {
        seat_class: seatClass,
        passenger_count: passengerCount,
        seat_numbers: selectedSeats,
      });
      const params = new URLSearchParams({
        seat: seatClass,
        passengers: String(passengerCount),
        seats: selectedSeats.join(","),
      });
      navigate(`/flights/${id}/passengers?${params.toString()}`);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Selected seat(s) could not be validated. Please refresh.");
    } finally {
      setValidating(false);
    }
  };

  if (loading) {
    return (
      <main className="seat-selection-page">
        <div className="aviation-container">
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Preparing aircraft cabin layout...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="seat-selection-page">
      <div className="aviation-container animate-fade-up">
        <div className="booking-stepper">
          <span className="stepper-step done">✓ Flight Details</span>
          <span className="stepper-divider" />
          <span className="stepper-step active">2. Seat Selection</span>
          <span className="stepper-divider" />
          <span className="stepper-step">3. Passengers</span>
          <span className="stepper-divider" />
          <span className="stepper-step">4. Review &amp; Pay</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--blue)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Interactive Cabin Map
            </span>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--navy)" }}>
              Select Your Seat{passengerCount > 1 ? "s" : ""} ({selectedSeats.length}/{passengerCount})
            </h1>
            {flight && (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.94rem" }}>
                {flight.airline} {flight.flight_number} • {flight.origin} → {flight.destination} • {seatData?.aircraft_type}
              </p>
            )}
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(`/flights/${id}`)}>
            ← Flight Details
          </button>
        </div>

        {errorMsg && (
          <div className="alert-banner error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="seat-workspace">
          <section className="cabin-stage">
            <div className="seat-legend">
              <span className="legend-item"><span className="legend-swatch available" /> Available</span>
              <span className="legend-item"><span className="legend-swatch selected" /> Selected</span>
              <span className="legend-item"><span className="legend-swatch occupied" /> Occupied</span>
              <span className="legend-item"><span className="legend-swatch business" /> Business (+${cfg.business_seat_fee ?? 45})</span>
              <span className="legend-item"><span className="legend-swatch exit" /> Exit Legroom (+${cfg.extra_legroom_fee ?? 15})</span>
            </div>

            <AircraftCabinMap
              seatConfig={cfg}
              occupiedSeats={seatData?.occupied_seats || []}
              selectedSeats={selectedSeats}
              onToggleSeat={handleToggleSeat}
              aircraftType={seatData?.aircraft_type}
            />
          </section>

          <aside className="seat-summary-panel aviation-card">
            <h3 style={{ fontSize: "1.12rem", fontWeight: 800, color: "var(--navy)", marginBottom: "14px" }}>
              Seat &amp; Fare Summary
            </h3>

            {selectedSeats.length === 0 ? (
              <div style={{ padding: "18px", background: "var(--bg-subtle)", borderRadius: "10px", textAlign: "center", color: "var(--text-secondary)", fontSize: "0.88rem", marginBottom: "16px" }}>
                Click any light-blue seat in the cabin map to select your seat.
              </div>
            ) : (
              <div style={{ marginBottom: "16px" }}>
                {selectedSeats.map((code) => {
                  const col = code.replace(/\d+/g, "");
                  const meta = seatMeta[code] || {
                    position: getSeatPosition(col, colsLeft, colsRight),
                    isBusiness: (cfg.business_rows || [1, 2, 3]).includes(parseInt(code, 10)),
                    isExit: (cfg.exit_rows || [10, 11]).includes(parseInt(code, 10)),
                  };
                  const fee = getSeatFee(code);
                  return (
                    <div key={code} className="selected-seat-pill">
                      <div>
                        <strong style={{ color: "var(--navy)", display: "block", fontSize: "0.95rem" }}>
                          Seat {code} • {meta.position}
                        </strong>
                        <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                          {meta.isBusiness ? "Business Cabin" : "Economy Cabin"}
                          {meta.isExit ? " • Extra Legroom" : ""}
                        </span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <strong className="tabular-nums" style={{ color: "var(--blue)", display: "block", fontSize: "0.9rem" }}>
                          {fee > 0 ? `+$${fee.toFixed(2)}` : "Included"}
                        </strong>
                        <button
                          type="button"
                          onClick={() => handleToggleSeat(code, meta)}
                          style={{ fontSize: "0.75rem", color: "var(--danger)", fontWeight: 600 }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "14px", marginBottom: "18px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Base Fare ({passengerCount} pax)</span>
                <span className="tabular-nums">${baseFare.toFixed(2)}</span>
              </div>
              {cabinUpgrade > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>{seatClass} Upgrade</span>
                  <span className="tabular-nums">+${cabinUpgrade.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Seat Selection Fees</span>
                <span className="tabular-nums">+${totalSeatFees.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Taxes &amp; Aviation Fees (12%)</span>
                <span className="tabular-nums">${taxes.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "10px", borderTop: "1px dashed var(--border-strong)", fontSize: "1.12rem", fontWeight: 800, color: "var(--navy)" }}>
                <span>Total Amount</span>
                <span className="tabular-nums">${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: "100%", padding: "12px 18px" }}
              disabled={validating || selectedSeats.length !== passengerCount}
              onClick={handleContinue}
            >
              {validating ? "Verifying Seat Availability..." : "Continue to Passenger Details →"}
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
