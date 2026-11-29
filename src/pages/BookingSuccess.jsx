import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { downloadBookingTicketPDF, fetchFlightDetail } from "../services/api";
import "../styles/bookingSuccess.css";
import "../styles/cinematicAnimations.css";

export default function BookingSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const flightId = searchParams.get("flight");
  const seatClass = searchParams.get("seat") || "Economy";
  const total = searchParams.get("total") || "0.00";
  const bookingId = searchParams.get("booking") || `AB${Date.now()}`;
  const passengerCount = searchParams.get("passengers") || "1";
  const seatsParam = searchParams.get("seats") || "";
  const seatNumbers = seatsParam ? seatsParam.split(",").filter(Boolean) : [];
  const passengerNamesParam = searchParams.get("passengerNames");
  let passengerNames = [];
  if (passengerNamesParam) {
    try {
      const parsed = JSON.parse(decodeURIComponent(passengerNamesParam));
      if (Array.isArray(parsed)) passengerNames = parsed;
    } catch {
      passengerNames = [];
    }
  }

  useEffect(() => {
    const loadFlight = async () => {
      try {
        if (flightId) {
          const res = await fetchFlightDetail(flightId);
          setFlight(res.data);
        }
      } catch (error) {
        console.error("Error loading flight:", error);
      } finally {
        setLoading(false);
      }
    };
    loadFlight();
  }, [flightId]);

  const handleDownloadPdf = async () => {
    if (!bookingId || Number.isNaN(Number(bookingId))) {
      navigate("/my-trips");
      return;
    }
    setDownloadingPdf(true);
    try {
      const res = await downloadBookingTicketPDF(bookingId, false);
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Flight_Ticket_BKG${bookingId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download PDF:", err);
      alert("Unable to download PDF right now. You can also download it from My Bookings.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <main className="success-page">
        <div className="aviation-container">
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading booking confirmation...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="success-page">
      <div className="aviation-container success-shell animate-fade-up">
        <section className="success-banner aviation-card">
          <div className="takeoff-sky-box" aria-hidden="true">
            <div className="cloud takeoff-cloud-a" />
            <div className="cloud takeoff-cloud-b" />
            <div className="takeoff-plane">
              <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
              </svg>
            </div>
          </div>
          <div className="success-check">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" style={{ strokeDasharray: 48, animation: "checkDraw 0.6s ease forwards" }} />
            </svg>
          </div>
          <span className="status-pill success">Reservation Confirmed</span>
          <h1>Your journey is confirmed!</h1>
          <p>
            Your next adventure begins here. Have a wonderful flight! — Booking Reference <strong>#AB{bookingId}</strong>
          </p>
        </section>

        {flight && (
          <section className="receipt-card aviation-card">
            <div className="receipt-top">
              <div>
                <span className="drawer-eyebrow">Official Itinerary</span>
                <h2>{flight.airline} • {flight.flight_number}</h2>
              </div>
              <span className="status-pill success">Confirmed</span>
            </div>

            <div className="receipt-route">
              <div>
                <span className="receipt-code">{flight.origin}</span>
                <span className="receipt-time tabular-nums">
                  {new Date(flight.departure_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
                </span>
                <span className="receipt-date">
                  {new Date(flight.departure_time).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>

              <div className="receipt-mid">
                <span className="duration-pill">
                  {Math.max(1, Math.round((new Date(flight.arrival_time) - new Date(flight.departure_time)) / 3600000))}h
                </span>
                <div className="connector-bar" />
              </div>

              <div className="right">
                <span className="receipt-code">{flight.destination}</span>
                <span className="receipt-time tabular-nums">
                  {new Date(flight.arrival_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
                </span>
                <span className="receipt-date">
                  {new Date(flight.arrival_time).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
            </div>

            <div className="receipt-meta-grid">
              <div className="meta-cell">
                <span className="meta-label">Seat Class</span>
                <span className="meta-value">{seatClass}</span>
              </div>
              <div className="meta-cell">
                <span className="meta-label">Assigned Seats</span>
                <span className="meta-value">{seatNumbers.join(", ") || `${passengerCount} pax`}</span>
              </div>
              <div className="meta-cell">
                <span className="meta-label">Total Paid</span>
                <span className="meta-value tabular-nums highlight">${total}</span>
              </div>
            </div>

            {passengerNames.length > 0 && (
              <div className="receipt-passengers">
                <h4>Passenger Manifest</h4>
                <ul>
                  {passengerNames.map((name, idx) => (
                    <li key={idx}>
                      <span>Passenger {idx + 1} {seatNumbers[idx] ? `• Seat ${seatNumbers[idx]}` : ""}</span>
                      <strong>{name}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <div className="success-actions">
          <button type="button" onClick={handleDownloadPdf} disabled={downloadingPdf} className="btn btn-primary">
            {downloadingPdf ? "Generating PDF..." : "⬇ Download Ticket (PDF)"}
          </button>
          <button type="button" onClick={() => navigate("/my-trips")} className="btn btn-secondary">
            View My Bookings
          </button>
          <button type="button" onClick={() => navigate("/dashboard")} className="btn btn-secondary">
            Book Another Flight
          </button>
        </div>
      </div>
    </main>
  );
}
