import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchFlights } from "../services/api";
import FlightCard from "../components/FlightCard";
import AIAssistant from "../components/AIAssistant";
import FlightTransitionOverlay from "../components/FlightTransitionOverlay";
import "../styles/dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [seatType, setSeatType] = useState(searchParams.get("seat") || "Economy");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [airlineFilter, setAirlineFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("price");
  const [filterBy, setFilterBy] = useState("all");
  const [showAI, setShowAI] = useState(false);
  const [transitionFlight, setTransitionFlight] = useState(null);

  useEffect(() => {
    const loadFlights = async () => {
      try {
        setLoading(true);
        setErrorMsg("");
        const res = await fetchFlights();
        setFlights(res.data || []);
      } catch (error) {
        console.error("Error loading flights:", error);
        if (error.response?.status === 401) {
          setErrorMsg("Authentication required. Please sign in first.");
        } else if (error.response?.status === 403) {
          setErrorMsg("Your account is not approved yet. Please contact an administrator.");
        } else {
          setErrorMsg(
            `Failed to load flights: ${error.response?.data?.detail || error.message || "Unknown error"}`
          );
        }
      } finally {
        setLoading(false);
      }
    };
    loadFlights();
  }, []);

  const airlines = Array.from(new Set(flights.map((f) => f.airline)));

  const filteredFlights = flights
    .filter((flight) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        flight.airline.toLowerCase().includes(q) ||
        flight.origin.toLowerCase().includes(q) ||
        flight.destination.toLowerCase().includes(q) ||
        flight.flight_number.toLowerCase().includes(q);
      const matchesStatus = filterBy === "all" || flight.status === filterBy;
      const matchesAirline = airlineFilter === "all" || flight.airline === airlineFilter;
      const matchesPrice = !maxPrice || Number(flight.price) <= Number(maxPrice);

      const depHour = new Date(flight.departure_time).getUTCHours();
      const matchesTime =
        timeFilter === "all" ||
        (timeFilter === "morning" && depHour >= 5 && depHour < 12) ||
        (timeFilter === "afternoon" && depHour >= 12 && depHour < 18) ||
        (timeFilter === "evening" && (depHour >= 18 || depHour < 5));

      return matchesSearch && matchesStatus && matchesAirline && matchesPrice && matchesTime;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price":
          return Number(a.price) - Number(b.price);
        case "duration":
          return (
            new Date(a.arrival_time) -
            new Date(a.departure_time) -
            (new Date(b.arrival_time) - new Date(b.departure_time))
          );
        case "departure":
          return new Date(a.departure_time) - new Date(b.departure_time);
        case "airline":
          return a.airline.localeCompare(b.airline);
        default:
          return 0;
      }
    });

  const onTimeCount = flights.filter((f) => f.status === "On Time").length;
  const lowestFare = flights.length ? Math.min(...flights.map((f) => Number(f.price))) : 0;

  return (
    <main className="dashboard-page">
      <div className="aviation-container animate-fade-up">
        <div className="page-header-row">
          <div>
            <span className="page-eyebrow">Flight Search &amp; Booking</span>
            <h1>Available Flights</h1>
            <p className="page-subtitle">
              Compare schedules, inspect aircraft details, and choose your cabin seat.
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowAI((prev) => !prev)}
            >
              {showAI ? "Hide AI Assistant" : "✦ Ask AI Assistant"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/my-trips")}
            >
              My Bookings →
            </button>
          </div>
        </div>

        {transitionFlight && <FlightTransitionOverlay flight={transitionFlight} message="Loading flight details & cabin..." />}

        {showAI && (
          <div style={{ marginBottom: "24px" }}>
            <AIAssistant />
          </div>
        )}

        <section className="kpi-grid">
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Available Flights</span>
            <strong className="kpi-value tabular-nums">{flights.length}</strong>
          </div>
          <div className="kpi-card aviation-card">
            <span className="kpi-label">On-Time Departures</span>
            <strong className="kpi-value tabular-nums text-success">{onTimeCount}</strong>
          </div>
          <div className="kpi-card aviation-card">
            <span className="kpi-label">Lowest Economy Fare</span>
            <strong className="kpi-value tabular-nums">
              {lowestFare ? `$${lowestFare.toLocaleString()}` : "—"}
            </strong>
          </div>
        </section>

        <section className="toolbar-card aviation-card">
          <div className="toolbar-search">
            <input
              type="text"
              placeholder="Search by airline, flight number, origin, or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="aviation-input"
            />
          </div>
          <div className="toolbar-filters">
            <select
              value={airlineFilter}
              onChange={(e) => setAirlineFilter(e.target.value)}
              className="aviation-select"
              aria-label="Filter by airline"
            >
              <option value="all">All Airlines</option>
              {airlines.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="aviation-select"
              aria-label="Filter by departure time"
            >
              <option value="all">Any Departure Time</option>
              <option value="morning">Morning (05:00–12:00)</option>
              <option value="afternoon">Afternoon (12:00–18:00)</option>
              <option value="evening">Evening / Night</option>
            </select>
            <input
              type="number"
              min="0"
              placeholder="Max Price ($)"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="aviation-input"
              style={{ width: "130px" }}
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="aviation-select"
              aria-label="Sort flights"
            >
              <option value="price">Sort: Lowest Fare</option>
              <option value="duration">Sort: Shortest Duration</option>
              <option value="departure">Sort: Earliest Departure</option>
              <option value="airline">Sort: Airline (A–Z)</option>
            </select>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="aviation-select"
              aria-label="Filter flight status"
            >
              <option value="all">Status: All</option>
              <option value="On Time">On Time</option>
              <option value="Delayed">Delayed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </section>

        {errorMsg && (
          <div className="alert-banner error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        <div className={`dashboard-workspace ${selectedFlight ? "has-selection" : ""}`}>
          <section className="flights-column">
            <div className="section-bar">
              <h2>Search Results</h2>
              <span className="count-badge tabular-nums">{filteredFlights.length}</span>
            </div>

            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner" />
                <p>Loading live flight schedules...</p>
              </div>
            ) : filteredFlights.length === 0 ? (
              <div className="empty-state">
                <h3>No flights found</h3>
                <p>Try adjusting your search query or filters.</p>
              </div>
            ) : (
              <div className="flight-list">
                {filteredFlights.map((flight, index) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    index={index}
                    onSelect={setSelectedFlight}
                    isSelected={selectedFlight?.id === flight.id}
                  />
                ))}
              </div>
            )}
          </section>

          {selectedFlight && (
            <aside className="booking-drawer aviation-card animate-fade-up">
              <div className="booking-drawer-header">
                <div>
                  <span className="drawer-eyebrow">Selected Flight</span>
                  <h3>
                    {selectedFlight.airline} • {selectedFlight.flight_number}
                  </h3>
                </div>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setSelectedFlight(null)}
                  aria-label="Close panel"
                >
                  ✕
                </button>
              </div>

              <div className="drawer-route-box">
                <div>
                  <span className="drawer-city">{selectedFlight.origin}</span>
                  <span className="drawer-time">
                    {new Date(selectedFlight.departure_time).toLocaleString()}
                  </span>
                </div>
                <div className="drawer-arrow">↓</div>
                <div>
                  <span className="drawer-city">{selectedFlight.destination}</span>
                  <span className="drawer-time">
                    {new Date(selectedFlight.arrival_time).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="drawer-field">
                <label htmlFor="seat-class-select">Cabin Class</label>
                <select
                  id="seat-class-select"
                  value={seatType}
                  onChange={(e) => setSeatType(e.target.value)}
                  className="aviation-select"
                >
                  <option value="Economy">Economy — ${Number(selectedFlight.price).toFixed(2)}</option>
                  <option value="Regular">Regular — ${(Number(selectedFlight.price) * 1.2).toFixed(2)}</option>
                  <option value="Business">Business — ${(Number(selectedFlight.price) * 1.5).toFixed(2)}</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setTransitionFlight(selectedFlight);
                  setTimeout(() => {
                    navigate(`/flights/${selectedFlight.id}?seat=${encodeURIComponent(seatType)}`);
                  }, 950);
                }}
                className="btn btn-primary drawer-cta"
              >
                View Details &amp; Select Seats →
              </button>
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}
