import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  fetchFlightDetail,
  validateFlightSeats,
  createPaymentIntent,
  confirmPayment,
} from "../services/api";
import "../styles/payment.css";

const PAYMENT_STAGES = [
  "Preparing your journey...",
  "Securing your reservation...",
  "Processing your payment...",
  "Confirming your flight...",
];

export default function Payment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const flightId = searchParams.get("flight");
  const seatClass = searchParams.get("seat") || "Economy";
  const initialPassengers = Math.max(1, Number(searchParams.get("passengers") || 1));
  const seatsParam = searchParams.get("seats") || "";
  const selectedSeats = seatsParam ? seatsParam.split(",").filter(Boolean) : [];
  const prefillEmail = searchParams.get("email") || "";
  const prefillPhone = searchParams.get("phone") || "";
  let prefillNames = [];
  try {
    const rawNames = searchParams.get("passengerNames");
    if (rawNames) prefillNames = JSON.parse(rawNames);
  } catch {
    prefillNames = [];
  }

  const [flight, setFlight] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentState, setPaymentState] = useState("idle"); // idle | processing | success | failed | cancelled
  const [stageIndex, setStageIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: prefillEmail,
    phone: prefillPhone,
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    billingAddress: "",
    city: "",
    zipCode: "",
    passengerCount: initialPassengers,
    passengerNames:
      prefillNames.length === initialPassengers
        ? prefillNames
        : Array(initialPassengers).fill(""),
  });

  useEffect(() => {
    const loadCheckout = async () => {
      try {
        if (flightId) {
          const res = await fetchFlightDetail(flightId);
          setFlight(res.data);
          if (selectedSeats.length === initialPassengers) {
            const valRes = await validateFlightSeats(flightId, {
              seat_class: seatClass,
              passenger_count: initialPassengers,
              seat_numbers: selectedSeats,
            });
            setBreakdown(valRes.data);
          }
        }
      } catch (error) {
        console.error("Error loading checkout:", error);
        setErrorMsg(error.response?.data?.error || "Failed to load flight checkout details.");
      } finally {
        setLoading(false);
      }
    };
    loadCheckout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flightId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const calculateFallbackTotal = () => {
    if (!flight) return 0;
    const base = Number(flight.price) * formData.passengerCount;
    const mult = seatClass === "Business" ? 1.5 : seatClass === "Regular" ? 1.2 : 1;
    const subtotal = base * mult;
    return subtotal * 1.12;
  };

  const displayTotal = breakdown ? breakdown.total : calculateFallbackTotal();

  const handlePassengerCountChange = (count) => {
    const newCount = Math.max(1, Math.min(9, count));
    setFormData((prev) => ({
      ...prev,
      passengerCount: newCount,
      passengerNames: Array(newCount)
        .fill("")
        .map((_, index) => prev.passengerNames[index] || ""),
    }));
  };

  const handlePassengerNameChange = (index, name) => {
    setFormData((prev) => ({
      ...prev,
      passengerNames: prev.passengerNames.map((n, i) => (i === index ? name : n)),
    }));
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setPaymentState("processing");
    setStageIndex(0);

    const stageTimer = setInterval(() => {
      setStageIndex((prev) => (prev < PAYMENT_STAGES.length - 1 ? prev + 1 : prev));
    }, 550);

    try {
      const paymentIntent = await createPaymentIntent({
        currency: "usd",
        flight_id: flightId,
        seat_class: seatClass,
        passenger_count: formData.passengerCount,
        seat_numbers: selectedSeats,
      });

      setStageIndex(2);

      const confirmResult = await confirmPayment({
        payment_intent_id: paymentIntent.data.payment_intent_id,
        flight_id: flightId,
        seat_class: seatClass,
        passenger_count: formData.passengerCount,
        seat_numbers: selectedSeats,
        contact_email: formData.email,
        contact_phone: formData.phone,
        passenger_names: formData.passengerNames,
      });

      setStageIndex(3);
      setPaymentState("success");

      setTimeout(() => {
        navigate(
          `/booking-success?flight=${flightId}&seat=${encodeURIComponent(seatClass)}&total=${Number(confirmResult.data.amount_paid || displayTotal).toFixed(2)}&booking=${confirmResult.data.booking_id}&passengers=${formData.passengerCount}&seats=${encodeURIComponent((confirmResult.data.seat_numbers || selectedSeats).join(","))}&passengerNames=${encodeURIComponent(JSON.stringify(formData.passengerNames))}`
        );
      }, 900);
    } catch (error) {
      console.error("Payment failed:", error);
      setPaymentState("failed");
      if (error.response?.status === 401) {
        localStorage.removeItem("accessToken");
        navigate("/login");
        return;
      }
      setErrorMsg(
        error.response?.data?.error ||
          error.message ||
          "Payment could not be completed. Please try again."
      );
    } finally {
      clearInterval(stageTimer);
    }
  };

  if (loading) {
    return (
      <main className="payment-page">
        <div className="aviation-container">
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Preparing secure checkout...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!flight) {
    return (
      <main className="payment-page">
        <div className="aviation-container">
          <div className="empty-state">
            <h2>Flight not found</h2>
            <p>The selected flight is no longer available.</p>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="btn btn-primary"
              style={{ marginTop: "16px" }}
            >
              Back to Flights
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="payment-page">
      <div className="aviation-container animate-fade-up">
        <div className="page-header-row">
          <div>
            <span className="page-eyebrow">Encrypted Checkout</span>
            <h1>Complete Your Payment</h1>
            <p className="page-subtitle">Stripe-verified reservation &amp; instant e-ticket issuance.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setPaymentState("cancelled")}
            disabled={paymentState === "processing"}
          >
            Cancel Checkout
          </button>
        </div>

        {paymentState === "cancelled" && (
          <div className="alert-banner info" role="status">
            <span>Checkout cancelled. Your seats have not been charged.</span>
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/dashboard")}>
              Return to Flights
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="alert-banner error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        {paymentState === "processing" && (
          <div className="payment-status-overlay aviation-card">
            <div className="loading-spinner" />
            <h3>{PAYMENT_STAGES[stageIndex]}</h3>
            <div className="payment-progress-track">
              <div
                className="payment-progress-fill"
                style={{ width: `${((stageIndex + 1) / PAYMENT_STAGES.length) * 100}%` }}
              />
            </div>
            <p>Please do not refresh or close this window.</p>
          </div>
        )}

        {paymentState === "success" && (
          <div className="payment-status-overlay aviation-card success">
            <div className="animated-check-circle">✓</div>
            <h3>Payment Verified!</h3>
            <p>Issuing your airline reservation...</p>
          </div>
        )}

        <div className="checkout-grid">
          <form onSubmit={handlePayment} className="checkout-form-column">
            <section className="checkout-section aviation-card">
              <h3>1. Contact Information</h3>
              <div className="form-two-col">
                <div className="checkout-field">
                  <label htmlFor="firstName">First Name *</label>
                  <input id="firstName" className="aviation-input" type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} required />
                </div>
                <div className="checkout-field">
                  <label htmlFor="lastName">Last Name *</label>
                  <input id="lastName" className="aviation-input" type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="form-two-col">
                <div className="checkout-field">
                  <label htmlFor="email">Email *</label>
                  <input id="email" className="aviation-input" type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                </div>
                <div className="checkout-field">
                  <label htmlFor="phone">Phone *</label>
                  <input id="phone" className="aviation-input" type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required />
                </div>
              </div>
            </section>

            <section className="checkout-section aviation-card">
              <div className="section-head-inline">
                <h3>2. Passengers {selectedSeats.length > 0 && `(${selectedSeats.join(", ")})`}</h3>
                {selectedSeats.length === 0 && (
                  <div className="passenger-stepper">
                    <button
                      type="button"
                      onClick={() => handlePassengerCountChange(formData.passengerCount - 1)}
                      disabled={formData.passengerCount <= 1}
                      className="stepper-btn"
                    >
                      −
                    </button>
                    <span className="stepper-value tabular-nums">{formData.passengerCount}</span>
                    <button
                      type="button"
                      onClick={() => handlePassengerCountChange(formData.passengerCount + 1)}
                      disabled={formData.passengerCount >= 9}
                      className="stepper-btn"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>

              <div className="passenger-inputs-stack">
                {formData.passengerNames.map((name, index) => (
                  <div key={index} className="checkout-field">
                    <label htmlFor={`passenger-${index}`}>
                      Passenger {index + 1} Full Name * {selectedSeats[index] ? `(Seat ${selectedSeats[index]})` : ""}
                    </label>
                    <input
                      id={`passenger-${index}`}
                      className="aviation-input"
                      type="text"
                      value={name}
                      onChange={(e) => handlePassengerNameChange(index, e.target.value)}
                      placeholder={`Enter passenger ${index + 1} full name`}
                      required
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="checkout-section aviation-card">
              <h3>3. Payment Method (Card)</h3>
              <div className="checkout-field">
                <label htmlFor="cardNumber">Card Number *</label>
                <input id="cardNumber" className="aviation-input" type="text" name="cardNumber" value={formData.cardNumber} onChange={handleInputChange} placeholder="1234 5678 9012 3456" maxLength="19" required />
              </div>
              <div className="form-two-col">
                <div className="checkout-field">
                  <label htmlFor="expiryDate">Expiry Date *</label>
                  <input id="expiryDate" className="aviation-input" type="text" name="expiryDate" value={formData.expiryDate} onChange={handleInputChange} placeholder="MM/YY" maxLength="5" required />
                </div>
                <div className="checkout-field">
                  <label htmlFor="cvv">CVV *</label>
                  <input id="cvv" className="aviation-input" type="text" name="cvv" value={formData.cvv} onChange={handleInputChange} placeholder="123" maxLength="4" required />
                </div>
              </div>
            </section>

            <section className="checkout-section aviation-card">
              <h3>4. Billing Address</h3>
              <div className="checkout-field">
                <label htmlFor="billingAddress">Street Address *</label>
                <input id="billingAddress" className="aviation-input" type="text" name="billingAddress" value={formData.billingAddress} onChange={handleInputChange} required />
              </div>
              <div className="form-two-col">
                <div className="checkout-field">
                  <label htmlFor="city">City *</label>
                  <input id="city" className="aviation-input" type="text" name="city" value={formData.city} onChange={handleInputChange} required />
                </div>
                <div className="checkout-field">
                  <label htmlFor="zipCode">ZIP Code *</label>
                  <input id="zipCode" className="aviation-input" type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} required />
                </div>
              </div>
            </section>

            <button
              type="submit"
              className="btn btn-primary checkout-submit-btn"
              disabled={paymentState === "processing" || paymentState === "success"}
            >
              {paymentState === "processing" ? (
                <>
                  <span className="spinner-inline" aria-hidden="true" />
                  {PAYMENT_STAGES[stageIndex]}
                </>
              ) : (
                `Pay $${displayTotal.toFixed(2)} & Confirm Reservation`
              )}
            </button>
          </form>

          <aside className="checkout-summary-column">
            <div className="checkout-summary-card aviation-card">
              <div className="summary-top">
                <span className="drawer-eyebrow">Reservation Summary</span>
                <h3>{flight.airline} • {flight.flight_number}</h3>
                <span className="status-pill success">{flight.status}</span>
              </div>

              <div className="summary-route">
                <div>
                  <span className="summary-airport">{flight.origin}</span>
                  <span className="summary-time tabular-nums">
                    {new Date(flight.departure_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
                  </span>
                </div>
                <span className="summary-arrow">→</span>
                <div className="right">
                  <span className="summary-airport">{flight.destination}</span>
                  <span className="summary-time tabular-nums">
                    {new Date(flight.arrival_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
                  </span>
                </div>
              </div>

              <div className="summary-breakdown">
                <div className="breakdown-row">
                  <span>Base Fare ({formData.passengerCount} pax)</span>
                  <span className="tabular-nums">
                    ${(breakdown ? breakdown.base_fare : Number(flight.price) * formData.passengerCount).toFixed(2)}
                  </span>
                </div>
                {breakdown && breakdown.cabin_upgrade > 0 && (
                  <div className="breakdown-row">
                    <span>Cabin ({seatClass})</span>
                    <span className="tabular-nums">+${breakdown.cabin_upgrade.toFixed(2)}</span>
                  </div>
                )}
                {breakdown && breakdown.seat_fee > 0 && (
                  <div className="breakdown-row">
                    <span>Seat Fees ({selectedSeats.join(", ")})</span>
                    <span className="tabular-nums">+${breakdown.seat_fee.toFixed(2)}</span>
                  </div>
                )}
                <div className="breakdown-row">
                  <span>Taxes &amp; Fees (12%)</span>
                  <span className="tabular-nums">
                    ${(breakdown ? breakdown.taxes : displayTotal - displayTotal / 1.12).toFixed(2)}
                  </span>
                </div>
                <div className="breakdown-row total">
                  <span>Total Due</span>
                  <span className="tabular-nums">${displayTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="security-note">
                🔒 Verified backend pricing &amp; atomic seat reservation
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
