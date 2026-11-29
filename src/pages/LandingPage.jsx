import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchFlights } from "../services/api";
import FlightCard from "../components/FlightCard";
import "../styles/LandingPage.css";

export default function LandingPage() {
  const [searchParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchFlights()
      .then((res) => setFlights(res.data || []))
      .catch((err) => {
        console.error("Error loading flights:", err);
        setError("Unable to load flights right now.");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectFlight = (flight) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login");
      return;
    }
    navigate(`/flights/${flight.id}`);
  };

  const filteredFlights = flights.filter(
    (f) =>
      f.airline.toLowerCase().includes(search.toLowerCase()) ||
      f.origin.toLowerCase().includes(search.toLowerCase()) ||
      f.destination.toLowerCase().includes(search.toLowerCase()) ||
      f.flight_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="landing-page">
      <section className="explorer-hero">
        <div className="aviation-container">
          <div className="explorer-hero-content animate-fade-up">
            <span className="explorer-pill">Live Flight Schedule</span>
            <h1>Explore Available Flights</h1>
            <p>Browse real-time routes, compare fares, and select your seat.</p>
            <div className="explorer-search-bar aviation-card">
              <span className="search-icon" aria-hidden="true">🔍</span>
              <input
                type="text"
                placeholder="Search by airline, flight #, origin, or destination..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="explorer-search-input"
              />
              {search && (
                <button type="button" className="clear-search-btn" onClick={() => setSearch("")}>
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="explorer-results aviation-container">
        <div className="explorer-results-header">
          <h2>Available Flights</h2>
          <span className="results-count-pill tabular-nums">
            {filteredFlights.length} {filteredFlights.length === 1 ? "flight" : "flights"}
          </span>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Loading live flights...</p>
          </div>
        ) : error ? (
          <div className="alert-banner error" role="alert">
            <span>{error}</span>
          </div>
        ) : filteredFlights.length === 0 ? (
          <div className="empty-state">
            <h3>No flights match &ldquo;{search}&rdquo;</h3>
            <p>Try clearing your search or searching a different city or airline.</p>
          </div>
        ) : (
          <div className="explorer-flights-list">
            {filteredFlights.map((flight, index) => (
              <FlightCard key={flight.id} flight={flight} index={index} onSelect={handleSelectFlight} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
