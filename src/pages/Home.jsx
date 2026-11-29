import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchFlights } from "../services/api";
import "../styles/home.css";

export default function Home() {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState("roundtrip");
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [seatClass, setSeatClass] = useState("Economy");
  const [passengers, setPassengers] = useState("1");
  const [featuredFlights, setFeaturedFlights] = useState([]);

  useEffect(() => {
    fetchFlights()
      .then((res) => setFeaturedFlights((res.data || []).slice(0, 3)))
      .catch(() => setFeaturedFlights([]));
  }, []);

  const handleSearch = () => {
    const query = (toCity || fromCity).trim();
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (seatClass) params.set("seat", seatClass);
    if (passengers) params.set("passengers", passengers);
    const token = localStorage.getItem("accessToken");
    const qs = params.toString();
    navigate(token ? `/dashboard${qs ? `?${qs}` : ""}` : `/LandingPage${qs ? `?${qs}` : ""}`);
  };

  const destinations = [
    { city: "London", img: "https://images.unsplash.com/photo-1505761671935-60b3a7427bad?auto=format&fit=crop&w=600&q=80" },
    { city: "Dubai", img: "https://images.pexels.com/photos/2044434/pexels-photo-2044434.jpeg" },
    { city: "Singapore", img: "https://images.pexels.com/photos/326699/pexels-photo-326699.jpeg" },
  ];

  const benefits = [
    { icon: "💺", title: "Interactive Cabin Seat Map", description: "Choose exact window, middle, or aisle seats in a realistic aircraft cabin." },
    { icon: "🛡️", title: "Verified Fare & Seat Locking", description: "Server-validated pricing and atomic seat reservations prevent double-booking." },
    { icon: "⚡", title: "Instant E-Ticket & Trips Hub", description: "Download printable boarding passes and manage bookings from My Bookings." },
  ];

  return (
    <div className="home">
      {/* Aviation Hero */}
      <section className="aviation-hero">
        <div className="hero-bg-image" aria-hidden="true" />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="aviation-container hero-content-wrap animate-fade-up">
          <div className="hero-text-block">
            <span className="hero-pill">Modern Aviation • Blue &amp; White</span>
            <h1>Discover the World, One Flight at a Time.</h1>
            <p>
              Experience precision flight search, realistic cabin seat selection, and Stripe-verified checkout.
            </p>
          </div>

          <div className="hero-search-card aviation-card">
            <div className="trip-toggle">
              <button
                type="button"
                className={`trip-toggle-btn ${tripType === "oneway" ? "active" : ""}`}
                onClick={() => setTripType("oneway")}
              >
                One-way
              </button>
              <button
                type="button"
                className={`trip-toggle-btn ${tripType === "roundtrip" ? "active" : ""}`}
                onClick={() => setTripType("roundtrip")}
              >
                Round-trip
              </button>
            </div>

            <div className="hero-form-grid">
              <div className="hero-input-group">
                <label>From</label>
                <input
                  type="text"
                  className="aviation-input"
                  placeholder="City or Airport"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                />
              </div>
              <div className="hero-input-group">
                <label>To</label>
                <input
                  type="text"
                  className="aviation-input"
                  placeholder="City or Airport"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                />
              </div>
              <div className="hero-input-group">
                <label>Departure</label>
                <input type="date" className="aviation-input" />
              </div>
              {tripType === "roundtrip" && (
                <div className="hero-input-group">
                  <label>Return</label>
                  <input type="date" className="aviation-input" />
                </div>
              )}
              <div className="hero-input-group">
                <label>Passengers</label>
                <select className="aviation-select" value={passengers} onChange={(e) => setPassengers(e.target.value)}>
                  <option value="1">1 Passenger</option>
                  <option value="2">2 Passengers</option>
                  <option value="3">3 Passengers</option>
                  <option value="4">4 Passengers</option>
                </select>
              </div>
              <div className="hero-input-group">
                <label>Travel Class</label>
                <select className="aviation-select" value={seatClass} onChange={(e) => setSeatClass(e.target.value)}>
                  <option value="Economy">Economy</option>
                  <option value="Regular">Regular</option>
                  <option value="Business">Business</option>
                </select>
              </div>
              <div className="hero-search-action">
                <button type="button" className="btn btn-primary hero-search-btn" onClick={handleSearch}>
                  Search Flights
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Live Flights */}
      {featuredFlights.length > 0 && (
        <section className="home-section aviation-container">
          <div className="section-heading">
            <span className="page-eyebrow">Live Schedules</span>
            <h2>Featured Flights</h2>
          </div>
          <div className="deals-grid">
            {featuredFlights.map((f) => (
              <div className="deal-card aviation-card" key={f.id}>
                <div className="deal-top">
                  <span className="status-pill neutral">{f.airline} • {f.flight_number}</span>
                  <span className="status-pill success">{f.status}</span>
                </div>
                <h3>{f.origin} → {f.destination}</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                  {new Date(f.departure_time).toLocaleDateString()} • {f.aircraft_type || "Boeing 737-800"}
                </p>
                <div className="deal-bottom">
                  <div>
                    <span className="deal-from">Economy from</span>
                    <strong className="deal-price tabular-nums">${Number(f.price).toLocaleString()}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate(`/flights/${f.id}?seat=${seatClass}&passengers=${passengers}`)}
                  >
                    Select Flight
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Why Choose Us / Travel Benefits */}
      <section id="about-section" className="home-section aviation-container">
        <div className="section-heading">
          <span className="page-eyebrow">Travel Benefits</span>
          <h2>Why Fly With AirBooking?</h2>
        </div>
        <div className="features-grid">
          {benefits.map((b, i) => (
            <div className="feature-card aviation-card" key={i}>
              <div className="feature-icon-box">{b.icon}</div>
              <h3>{b.title}</h3>
              <p>{b.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="home-section aviation-container">
        <div className="section-heading">
          <span className="page-eyebrow">Global Network</span>
          <h2>Popular Destinations</h2>
        </div>
        <div className="destinations-grid">
          {destinations.map((d) => (
            <div className="destination-card aviation-card" key={d.city}>
              <img src={d.img} alt={d.city} loading="lazy" />
              <div className="destination-body">
                <h3>{d.city}</h3>
                <p>Explore live flights</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact-section" className="home-section aviation-container">
        <div className="contact-grid">
          <div className="contact-info-card aviation-card">
            <span className="page-eyebrow">24/7 Passenger Support</span>
            <h2>Need Assistance?</h2>
            <p>Our aviation support specialists are available around the clock for itinerary changes and inquiries.</p>
            <div className="contact-methods">
              <div className="contact-method">
                <span className="contact-badge">📞</span>
                <div>
                  <strong>Phone Support</strong>
                  <p>+1 (555) 123-4567</p>
                </div>
              </div>
              <div className="contact-method">
                <span className="contact-badge">✉️</span>
                <div>
                  <strong>Email Support</strong>
                  <p>support@airbooking.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-card aviation-card">
            <h3>Send us a Message</h3>
            <form action="https://formspree.io/f/mdkdjazd" method="POST" className="contact-form-fields">
              <input type="text" name="name" className="aviation-input" placeholder="Your Name" required />
              <input type="email" name="email" className="aviation-input" placeholder="Your Email" required />
              <input type="text" name="subject" className="aviation-input" placeholder="Subject" required />
              <textarea name="message" className="aviation-textarea" placeholder="Your Message" rows="4" required />
              <button type="submit" className="btn btn-primary">Send Message</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
