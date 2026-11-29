import React, { useEffect, useState } from "react";
import {
  approveUser,
  createAdminFlight,
  deleteAdminFlight,
  fetchAdminBookings,
  fetchAdminFlights,
  fetchPendingUsers,
  updateAdminFlightStatus,
} from "../services/api";
import "../styles/adminPanel.css";

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("users"); // users | flights | bookings
  const [pendingUsers, setPendingUsers] = useState([]);
  const [flights, setFlights] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [newFlight, setNewFlight] = useState({
    airline: "",
    flight_number: "",
    origin: "",
    destination: "",
    departure_time: "",
    arrival_time: "",
    price: "",
    aircraft_type: "Boeing 737-800",
    status: "On Time",
  });

  const loadAll = async () => {
    try {
      setLoading(true);
      const [usersRes, flightsRes, bookingsRes] = await Promise.all([
        fetchPendingUsers(),
        fetchAdminFlights(),
        fetchAdminBookings(),
      ]);
      setPendingUsers(usersRes.data || []);
      setFlights(flightsRes.data || []);
      setBookings(bookingsRes.data || []);
    } catch (error) {
      console.error("Error loading admin data:", error);
      setFeedback({ type: "error", text: "Failed to load admin data." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleApproval = async (userId, action) => {
    try {
      setProcessing((prev) => ({ ...prev, [userId]: true }));
      await approveUser(userId, action);
      setPendingUsers((prev) => prev.filter((u) => u.id !== userId));
      setFeedback({
        type: "success",
        text: `User ${action === "approve" ? "approved" : "rejected"} successfully.`,
      });
    } catch {
      setFeedback({ type: "error", text: `Failed to ${action} user.` });
    } finally {
      setProcessing((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const handleCreateFlight = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await createAdminFlight(newFlight);
      setFlights((prev) => [...prev, res.data]);
      setNewFlight({
        airline: "",
        flight_number: "",
        origin: "",
        destination: "",
        departure_time: "",
        arrival_time: "",
        price: "",
        aircraft_type: "Boeing 737-800",
        status: "On Time",
      });
      setFeedback({ type: "success", text: "Flight added successfully." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data ? JSON.stringify(err.response.data) : "Failed to create flight.",
      });
    }
  };

  const handleStatusChange = async (flightId, status) => {
    try {
      await updateAdminFlightStatus(flightId, status);
      setFlights((prev) => prev.map((f) => (f.id === flightId ? { ...f, status } : f)));
      setFeedback({ type: "success", text: `Flight status updated to ${status}.` });
    } catch {
      setFeedback({ type: "error", text: "Failed to update flight status." });
    }
  };

  const handleDeleteFlight = async (flightId) => {
    try {
      await deleteAdminFlight(flightId);
      setFlights((prev) => prev.filter((f) => f.id !== flightId));
      setFeedback({ type: "success", text: "Flight removed." });
    } catch {
      setFeedback({ type: "error", text: "Failed to delete flight." });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const d = new Date(dateString);
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
  };

  const totalRevenue = bookings
    .filter((b) => b.payment_status === "Completed")
    .reduce((sum, b) => sum + Number(b.amount_paid || 0), 0);

  return (
    <main className="admin-panel">
      <div className="aviation-container animate-fade-up">
        <div className="page-header-row">
          <div>
            <span className="page-eyebrow">Aviation Operations Console</span>
            <h1>Admin Dashboard</h1>
            <p className="page-subtitle">Manage user approvals, flight schedules, and booking revenue.</p>
          </div>
        </div>

        <section className="kpi-grid">
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Pending User Approvals</span>
            <strong className="kpi-value tabular-nums">{pendingUsers.length}</strong>
          </div>
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Active Flights</span>
            <strong className="kpi-value tabular-nums">{flights.length}</strong>
          </div>
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Confirmed Revenue</span>
            <strong className="kpi-value tabular-nums text-success">
              ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </strong>
          </div>
        </section>

        <div className="segmented-tabs">
          <button type="button" className={`seg-tab ${activeTab === "users" ? "active" : ""}`} onClick={() => setActiveTab("users")}>
            Pending Users ({pendingUsers.length})
          </button>
          <button type="button" className={`seg-tab ${activeTab === "flights" ? "active" : ""}`} onClick={() => setActiveTab("flights")}>
            Flights ({flights.length})
          </button>
          <button type="button" className={`seg-tab ${activeTab === "bookings" ? "active" : ""}`} onClick={() => setActiveTab("bookings")}>
            Bookings &amp; Payments ({bookings.length})
          </button>
        </div>

        {feedback && (
          <div className={`alert-banner ${feedback.type}`} role="status">
            <span>{feedback.text}</span>
            <button type="button" onClick={() => setFeedback(null)}>✕</button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading operations data...</p>
          </div>
        ) : activeTab === "users" ? (
          pendingUsers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <h3>All caught up!</h3>
              <p>No pending user registrations at the moment.</p>
            </div>
          ) : (
            <div className="admin-users-grid">
              {pendingUsers.map((user) => (
                <article key={user.id} className="admin-user-card aviation-card">
                  <div className="admin-user-top">
                    <div className="admin-avatar">{user.username[0].toUpperCase()}</div>
                    <div className="admin-user-title">
                      <h3>{user.username}</h3>
                      <p>{user.email}</p>
                    </div>
                    <span className="status-pill warning">{user.approval_status}</span>
                  </div>
                  <div className="admin-user-meta">
                    <div className="meta-row">
                      <span>Registered</span>
                      <strong>{formatDate(user.date_joined)}</strong>
                    </div>
                  </div>
                  <div className="admin-user-actions">
                    <button type="button" onClick={() => handleApproval(user.id, "approve")} disabled={processing[user.id]} className="btn btn-success">
                      Approve
                    </button>
                    <button type="button" onClick={() => handleApproval(user.id, "reject")} disabled={processing[user.id]} className="btn btn-danger">
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : activeTab === "flights" ? (
          <div style={{ display: "grid", gap: "20px" }}>
            <section className="aviation-card" style={{ padding: "22px" }}>
              <h2 style={{ fontSize: "1.08rem", fontWeight: 700, color: "var(--navy)", marginBottom: "14px" }}>
                Add New Flight
              </h2>
              <form onSubmit={handleCreateFlight} className="admin-flight-form">
                <input className="aviation-input" placeholder="Airline (e.g. IndiGo)" value={newFlight.airline} onChange={(e) => setNewFlight({ ...newFlight, airline: e.target.value })} required />
                <input className="aviation-input" placeholder="Flight # (e.g. 6E505)" value={newFlight.flight_number} onChange={(e) => setNewFlight({ ...newFlight, flight_number: e.target.value })} required />
                <input className="aviation-input" placeholder="Origin (e.g. Delhi)" value={newFlight.origin} onChange={(e) => setNewFlight({ ...newFlight, origin: e.target.value })} required />
                <input className="aviation-input" placeholder="Destination (e.g. Mumbai)" value={newFlight.destination} onChange={(e) => setNewFlight({ ...newFlight, destination: e.target.value })} required />
                <input className="aviation-input" type="datetime-local" value={newFlight.departure_time} onChange={(e) => setNewFlight({ ...newFlight, departure_time: e.target.value })} required />
                <input className="aviation-input" type="datetime-local" value={newFlight.arrival_time} onChange={(e) => setNewFlight({ ...newFlight, arrival_time: e.target.value })} required />
                <input className="aviation-input" type="number" step="0.01" placeholder="Price ($)" value={newFlight.price} onChange={(e) => setNewFlight({ ...newFlight, price: e.target.value })} required />
                <button type="submit" className="btn btn-primary">+ Add Flight</button>
              </form>
            </section>

            <section className="aviation-card" style={{ padding: "20px", overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Flight</th>
                    <th>Route</th>
                    <th>Departure</th>
                    <th>Fare</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {flights.map((f) => (
                    <tr key={f.id}>
                      <td><strong>{f.airline}</strong> • {f.flight_number}</td>
                      <td>{f.origin} → {f.destination}</td>
                      <td>{formatDate(f.departure_time)}</td>
                      <td className="tabular-nums">${Number(f.price).toFixed(2)}</td>
                      <td>
                        <select
                          className="aviation-select"
                          value={f.status}
                          onChange={(e) => handleStatusChange(f.id, e.target.value)}
                          style={{ padding: "6px 10px", fontSize: "0.84rem" }}
                        >
                          <option value="On Time">On Time</option>
                          <option value="Delayed">Delayed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <button type="button" className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "0.82rem" }} onClick={() => handleDeleteFlight(f.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        ) : (
          <section className="aviation-card" style={{ padding: "20px", overflowX: "auto" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>User</th>
                  <th>Flight</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td><strong>#AB{b.id}</strong></td>
                    <td>{b.username || b.user}</td>
                    <td>{b.flight_number}</td>
                    <td>{b.seat_numbers?.length ? b.seat_numbers.join(", ") : `${b.passenger_count} pax`}</td>
                    <td className="tabular-nums">${Number(b.amount_paid || 0).toFixed(2)}</td>
                    <td>
                      <span className={`status-pill ${b.payment_status === "Completed" ? "success" : b.payment_status === "Cancelled" ? "danger" : "warning"}`}>
                        {b.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  );
}
