import React, { useEffect, useState } from "react";
import { cancelBooking, downloadBookingTicketPDF, fetchMyTrips } from "../services/api";
import { useNavigate } from "react-router-dom";
import "../styles/mytrips.css";

export default function MyTrips() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [viewingBooking, setViewingBooking] = useState(null);
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    const loadBookings = async () => {
      try {
        setLoading(true);
        setErrorMsg("");
        const res = await fetchMyTrips();
        setBookings(res.data || []);
      } catch (error) {
        console.error("Error loading bookings:", error);
        setErrorMsg(
          `Failed to load your bookings: ${error.response?.data?.detail || error.message || "Unknown error"}`
        );
      } finally {
        setLoading(false);
      }
    };
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setFeedback(null);
    try {
      await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, payment_status: "Cancelled" } : b))
      );
      setFeedback({ type: "success", text: `Booking BKG${bookingId} cancelled and seats released.` });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.detail || "Could not cancel booking.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const handleTicketPDF = async (booking, inline = false) => {
    setDownloadingId(booking.id);
    setFeedback(null);
    try {
      const res = await downloadBookingTicketPDF(booking.id, inline);
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      if (inline) {
        window.open(url, "_blank", "noopener,noreferrer");
        setTimeout(() => window.URL.revokeObjectURL(url), 10000);
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.download = `Flight_Ticket_BKG${booking.id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        setFeedback({
          type: "success",
          text: `Downloaded Flight_Ticket_BKG${booking.id}.pdf`,
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err.response?.status === 400
            ? "PDF ticket is only available for confirmed bookings."
            : "Failed to generate PDF ticket. Please try again.",
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const upcomingCount = bookings.filter(
    (b) => b.payment_status !== "Cancelled" && new Date(b.flight_details.departure_time) > new Date()
  ).length;
  const completedCount = bookings.filter(
    (b) => b.payment_status !== "Cancelled" && new Date(b.flight_details.departure_time) <= new Date()
  ).length;
  const cancelledCount = bookings.filter((b) => b.payment_status === "Cancelled").length;

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "all") return true;
    if (filter === "cancelled") return booking.payment_status === "Cancelled";
    if (filter === "upcoming") {
      return (
        booking.payment_status !== "Cancelled" &&
        new Date(booking.flight_details.departure_time) > new Date()
      );
    }
    if (filter === "completed") {
      return (
        booking.payment_status !== "Cancelled" &&
        new Date(booking.flight_details.departure_time) <= new Date()
      );
    }
    return true;
  });

  const formatDate = (dateTime) =>
    new Date(dateTime).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const formatTime = (dateTime) =>
    new Date(dateTime).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const getPillClass = (status) => {
    if (status === "Completed" || status === "On Time") return "success";
    if (status === "Pending" || status === "Delayed") return "warning";
    if (status === "Failed" || status === "Cancelled") return "danger";
    return "neutral";
  };

  return (
    <main className="mytrips-page">
      <div className="aviation-container animate-fade-up">
        <div className="page-header-row">
          <div>
            <span className="page-eyebrow">Travel History</span>
            <h1>My Bookings</h1>
            <p className="page-subtitle">Manage itineraries, view seat assignments, and download official PDF e-tickets.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => navigate("/dashboard")}>
            + Book New Flight
          </button>
        </div>

        <section className="kpi-grid">
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Total Bookings</span>
            <strong className="kpi-value tabular-nums">{bookings.length}</strong>
          </div>
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Upcoming Flights</span>
            <strong className="kpi-value tabular-nums">{upcomingCount}</strong>
          </div>
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Cancelled</span>
            <strong className="kpi-value tabular-nums">{cancelledCount}</strong>
          </div>
        </section>

        <div className="segmented-tabs">
          <button type="button" className={`seg-tab ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>
            All ({bookings.length})
          </button>
          <button type="button" className={`seg-tab ${filter === "upcoming" ? "active" : ""}`} onClick={() => setFilter("upcoming")}>
            Upcoming ({upcomingCount})
          </button>
          <button type="button" className={`seg-tab ${filter === "completed" ? "active" : ""}`} onClick={() => setFilter("completed")}>
            Completed ({completedCount})
          </button>
          <button type="button" className={`seg-tab ${filter === "cancelled" ? "active" : ""}`} onClick={() => setFilter("cancelled")}>
            Cancelled ({cancelledCount})
          </button>
        </div>

        {feedback && (
          <div className={`alert-banner ${feedback.type}`} role="status">
            <span>{feedback.text}</span>
            <button type="button" onClick={() => setFeedback(null)}>✕</button>
          </div>
        )}

        {errorMsg && (
          <div className="alert-banner error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading your bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✈️</div>
            <h3>No bookings found</h3>
            <p>
              {filter === "all" ? "You haven't booked any flights yet." : `No ${filter} bookings found.`}
            </p>
            <button type="button" onClick={() => navigate("/dashboard")} className="btn btn-primary" style={{ marginTop: "16px" }}>
              Explore Flights
            </button>
          </div>
        ) : (
          <div className="trips-list">
            {filteredBookings.map((booking) => {
              const durationHours = Math.max(
                1,
                Math.round(
                  (new Date(booking.flight_details.arrival_time) -
                    new Date(booking.flight_details.departure_time)) /
                    3600000
                )
              );
              const pnr = `AB${String(booking.id).padStart(6, "0")}`;
              const isConfirmed = booking.payment_status === "Completed";

              return (
                <article key={booking.id} className="trip-card aviation-card">
                  <div className="trip-card-top">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div className="airline-avatar" aria-hidden="true">
                        {booking.flight_details.airline.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="trip-title-group">
                        <h3>{booking.flight_details.airline} • {booking.flight_details.flight_number}</h3>
                        <span className="trip-ref">PNR: {pnr} • ID: BKG{booking.id}</span>
                      </div>
                    </div>
                    <div className="trip-badges">
                      <span className={`status-pill ${getPillClass(booking.payment_status)}`}>
                        Payment: {booking.payment_status}
                      </span>
                      <span className={`status-pill ${getPillClass(booking.flight_details.status)}`}>
                        {booking.flight_details.status}
                      </span>
                    </div>
                  </div>

                  <div className="trip-route-grid">
                    <div className="trip-endpoint">
                      <span className="trip-code">{booking.flight_details.origin}</span>
                      <span className="trip-time tabular-nums">{formatTime(booking.flight_details.departure_time)}</span>
                      <span className="trip-date">{formatDate(booking.flight_details.departure_time)}</span>
                    </div>
                    <div className="trip-connector">
                      <span className="duration-pill">{durationHours}h • Non-stop</span>
                      <div className="connector-bar" />
                    </div>
                    <div className="trip-endpoint right">
                      <span className="trip-code">{booking.flight_details.destination}</span>
                      <span className="trip-time tabular-nums">{formatTime(booking.flight_details.arrival_time)}</span>
                      <span className="trip-date">{formatDate(booking.flight_details.arrival_time)}</span>
                    </div>
                  </div>

                  <div className="trip-meta-grid">
                    <div className="meta-cell">
                      <span className="meta-label">Passengers</span>
                      <span className="meta-value">
                        {booking.passenger_names?.length
                          ? booking.passenger_names.join(", ")
                          : `${booking.passenger_count || 1} passenger(s)`}
                      </span>
                    </div>
                    <div className="meta-cell">
                      <span className="meta-label">Seats ({booking.seat_class})</span>
                      <span className="meta-value">
                        {booking.seat_numbers?.length ? booking.seat_numbers.join(", ") : "At Check-in"}
                      </span>
                    </div>
                    <div className="meta-cell">
                      <span className="meta-label">Booked On</span>
                      <span className="meta-value">{formatDate(booking.booking_date)}</span>
                    </div>
                    <div className="meta-cell">
                      <span className="meta-label">Total Paid</span>
                      <span className="meta-value tabular-nums highlight">
                        ${Number(booking.amount_paid || booking.flight_details.price).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="trip-actions">
                    <button
                      type="button"
                      onClick={() => setViewingBooking(booking)}
                      className="btn btn-secondary"
                    >
                      View Booking
                    </button>

                    {isConfirmed && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleTicketPDF(booking, true)}
                          disabled={downloadingId === booking.id}
                          className="btn btn-secondary"
                        >
                          View Ticket (PDF)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTicketPDF(booking, false)}
                          disabled={downloadingId === booking.id}
                          className="btn btn-primary"
                        >
                          {downloadingId === booking.id ? "Generating PDF..." : "⬇ Download Ticket (PDF)"}
                        </button>
                      </>
                    )}

                    {booking.payment_status !== "Cancelled" && (
                      <button
                        type="button"
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancellingId === booking.id}
                        className="btn btn-danger"
                      >
                        {cancellingId === booking.id ? "Cancelling..." : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* View Booking Detail Modal */}
        {viewingBooking && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1800,
              background: "rgba(8, 43, 80, 0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
            }}
            onClick={() => setViewingBooking(null)}
          >
            <div
              className="aviation-card animate-fade-up"
              style={{ maxWidth: "520px", width: "100%", padding: "24px" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--navy)" }}>
                  Booking Details • PNR AB{String(viewingBooking.id).padStart(6, "0")}
                </h2>
                <button type="button" onClick={() => setViewingBooking(null)}>✕</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem", marginBottom: "18px" }}>
                <div><strong>Flight:</strong> {viewingBooking.flight_details.airline} {viewingBooking.flight_details.flight_number}</div>
                <div><strong>Route:</strong> {viewingBooking.flight_details.origin} → {viewingBooking.flight_details.destination}</div>
                <div><strong>Departure:</strong> {new Date(viewingBooking.flight_details.departure_time).toLocaleString()}</div>
                <div><strong>Arrival:</strong> {new Date(viewingBooking.flight_details.arrival_time).toLocaleString()}</div>
                <div><strong>Class:</strong> {viewingBooking.seat_class}</div>
                <div><strong>Seats:</strong> {viewingBooking.seat_numbers?.join(", ") || "At Check-in"}</div>
                <div><strong>Passengers:</strong> {viewingBooking.passenger_names?.join(", ") || viewingBooking.passenger_count}</div>
                <div><strong>Contact:</strong> {viewingBooking.contact_email || "—"} {viewingBooking.contact_phone ? `• ${viewingBooking.contact_phone}` : ""}</div>
                <div><strong>Total Paid:</strong> ${Number(viewingBooking.amount_paid || viewingBooking.flight_details.price).toFixed(2)} ({viewingBooking.payment_status})</div>
              </div>
              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                {viewingBooking.payment_status === "Completed" && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleTicketPDF(viewingBooking, false)}
                  >
                    ⬇ Download PDF Ticket
                  </button>
                )}
                <button type="button" className="btn btn-secondary" onClick={() => setViewingBooking(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
