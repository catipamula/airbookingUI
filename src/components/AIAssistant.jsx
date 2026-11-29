import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { aiFlightSearch } from "../services/api";
import FlightCard from "./FlightCard";
import FlightTransitionOverlay from "./FlightTransitionOverlay";
import "../styles/aiAssistant.css";

const QUICK_PROMPTS = [
  "Cheapest flights",
  "Morning flights",
  "Direct flights",
  "Weekend trips",
  "Budget-friendly travel",
];

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Hi! I'm your AirBooking Trip Assistant. Tell me where and when you'd like to fly, your budget, or cabin preference, and I'll find real matching flights.",
  flights: [],
  suggestions: [],
};

export default function AIAssistant() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [transitionFlight, setTransitionFlight] = useState(null);

  const sendQuery = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setErrorMsg("");
    const userMsg = { role: "user", content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setQuery("");
    setLoading(true);

    try {
      const historyPayload = nextMessages
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));
      const res = await aiFlightSearch(trimmed, historyPayload);
      const data = res.data;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.assistant?.message || "Here is what I found.",
          flights: data.flights || [],
          suggestions: data.assistant?.suggestions || [],
          parsedIntent: data.parsed_intent,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          "Unable to reach the AI assistant right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFlight = (flight, parsedIntent) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login");
      return;
    }
    setTransitionFlight(flight);
    const seatClass = parsedIntent?.travel_class || "Economy";
    const pax = parsedIntent?.passengers || 1;
    setTimeout(() => {
      navigate(`/flights/${flight.id}/seats?seat=${encodeURIComponent(seatClass)}&passengers=${pax}`);
    }, 1050);
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
    setErrorMsg("");
    setQuery("");
  };

  return (
    <>
      {transitionFlight && <FlightTransitionOverlay flight={transitionFlight} />}

      <section className="ai-assistant-shell" aria-label="AI Flight Search Assistant">
        <div className="ai-assistant-header">
          <div className="ai-title-row">
            <span className="ai-pulse-orb" aria-hidden="true">✦</span>
            <div>
              <h2>Where would you like to fly today?</h2>
              <p>Tell me your travel plans. I&apos;ll help you find the right flight.</p>
            </div>
          </div>
          <button type="button" className="ai-clear-btn" onClick={handleClear}>
            Clear Search
          </button>
        </div>

        <div className="ai-quick-prompts">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="ai-chip"
              onClick={() => sendQuery(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="ai-chat-feed">
          {messages.map((msg, idx) => (
            <div key={idx} className={`ai-msg-row ${msg.role}`}>
              <div className="ai-bubble">{msg.content}</div>

              {msg.suggestions && msg.suggestions.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {msg.suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="ai-chip"
                      onClick={() => sendQuery(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {msg.flights && msg.flights.length > 0 && (
                <div className="ai-results-stack">
                  {msg.flights.map((flight, fIdx) => (
                    <FlightCard
                      key={flight.id}
                      flight={flight}
                      index={fIdx}
                      onSelect={(f) => handleSelectFlight(f, msg.parsedIntent)}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="ai-msg-row assistant">
              <div className="ai-bubble">
                <div className="ai-typing-dots" aria-label="AI is searching">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="alert-banner error" role="alert">
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        <form
          className="ai-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(query);
          }}
        >
          <input
            type="text"
            className="aviation-input"
            placeholder="e.g., Find the cheapest morning flight from Mumbai to Delhi..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !query.trim()}>
            {loading ? "Searching..." : "Ask AI ✈"}
          </button>
        </form>
      </section>
    </>
  );
}
