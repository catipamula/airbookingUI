import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { aiFlightSearch } from "../services/api";
import "../styles/globalChatAssistant.css";

const INITIAL_SUGGESTIONS = [
  "Book a Flight",
  "My Bookings",
  "Travel Assistance",
  "Flight Information",
  "Trip Planner",
];

function getContextPrompt(pathname) {
  if (pathname === "/" || pathname.toLowerCase() === "/home") {
    return "Where would you like to fly today?";
  }
  if (pathname.includes("/seats")) {
    return "Would you prefer a window seat or an aisle seat?";
  }
  if (pathname.includes("/payment")) {
    return "Would you like help understanding your fare breakdown?";
  }
  if (pathname.includes("/my-trips")) {
    return "Would you like to view your booking or download your PDF ticket?";
  }
  if (pathname.includes("/dashboard") || pathname.includes("/LandingPage")) {
    return "Would you like help comparing flights?";
  }
  return "How can Aero AI assist with your journey?";
}

const WELCOME_MSG = {
  role: "assistant",
  content:
    "Hello! I'm Aero AI, your AirBooking travel assistant. Ask me to search flights, compare fares, pick window or aisle seats, or help with your bookings.",
  flights: [],
  suggestions: INITIAL_SUGGESTIONS,
};

export default function GlobalChatAssistant() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  // Clear sensitive session chat on logout
  useEffect(() => {
    const handleAuthChange = () => {
      if (!localStorage.getItem("accessToken")) {
        setMessages([WELCOME_MSG]);
      }
    };
    window.addEventListener("authChange", handleAuthChange);
    return () => window.removeEventListener("authChange", handleAuthChange);
  }, []);

  // Hide on admin console to keep operations uncluttered
  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  const contextHint = getContextPrompt(location.pathname);

  const handleQuickAction = (label) => {
    if (label === "My Bookings") {
      setIsOpen(false);
      navigate(localStorage.getItem("accessToken") ? "/my-trips" : "/login");
      return;
    }
    if (label === "Book a Flight") {
      sendMessage("Find the cheapest available flights");
      return;
    }
    if (label === "Flight Information") {
      sendMessage("Show all morning and afternoon flights");
      return;
    }
    if (label === "Travel Assistance") {
      setMessages((prev) => [
        ...prev,
        { role: "user", content: label },
        {
          role: "assistant",
          content:
            "I can help with baggage rules (7kg cabin + 15kg checked in Economy, 2x23kg in Business), seat selection (Window A/F vs Aisle C/D), or finding flights under your budget.",
          suggestions: ["Cheapest flights", "Business class flights", "My Bookings"],
        },
      ]);
      return;
    }
    if (label === "Trip Planner") {
      sendMessage("Plan a weekend trip with affordable flights");
      return;
    }
    sendMessage(label);
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: "user", content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const historyPayload = nextHistory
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
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err.response?.data?.error ||
            "I couldn't reach the flight assistant service right now. Please try again.",
          suggestions: ["Cheapest flights", "My Bookings"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const speechSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  if (!isOpen) {
    return (
      <button
        type="button"
        className="global-chat-launcher"
        onClick={() => {
          setIsOpen(true);
          setIsMinimized(false);
        }}
        aria-label="Open Aero AI Assistant"
      >
        <span className="launcher-badge" aria-hidden="true">✦</span>
        <span>Aero AI</span>
        <span className="launcher-online-dot" aria-hidden="true" />
      </button>
    );
  }

  return (
    <aside
      className={`global-chat-window ${isMinimized ? "minimized" : ""}`}
      aria-label="Aero AI Travel Assistant"
    >
      <div className="chat-header">
        <div className="chat-header-left">
          <span className="chat-logo-orb" aria-hidden="true">✈</span>
          <div>
            <div className="chat-header-title">Aero AI Assistant</div>
            <div className="chat-status-line">
              <span className="launcher-online-dot" />
              <span>Online • Gemini Powered</span>
            </div>
          </div>
        </div>
        <div className="chat-header-actions">
          <button
            type="button"
            className="chat-icon-btn"
            onClick={() => setIsMinimized((prev) => !prev)}
            aria-label={isMinimized ? "Expand chat" : "Minimize chat"}
            title={isMinimized ? "Expand" : "Minimize"}
          >
            {isMinimized ? "▢" : "—"}
          </button>
          <button
            type="button"
            className="chat-icon-btn"
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="chat-context-strip">
            <span>{contextHint}</span>
            <button
              type="button"
              className="chat-clear-link"
              onClick={() => setMessages([WELCOME_MSG])}
            >
              Clear
            </button>
          </div>

          <div className="chat-body">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-msg ${msg.role}`}>
                <div className="chat-bubble">{msg.content}</div>

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="chat-suggestions">
                    {msg.suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="chat-chip"
                        onClick={() => handleQuickAction(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                {msg.flights && msg.flights.length > 0 && (
                  <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {msg.flights.map((f) => (
                      <div key={f.id} className="chat-mini-flight">
                        <div>
                          <strong>{f.airline} • {f.flight_number}</strong>
                          <span>{f.origin} → {f.destination} • ${Number(f.price).toLocaleString()}</span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: "6px 12px", fontSize: "0.78rem" }}
                          onClick={() => {
                            const token = localStorage.getItem("accessToken");
                            setIsOpen(false);
                            if (!token) {
                              navigate("/login");
                              return;
                            }
                            const seatClass = msg.parsedIntent?.travel_class || "Economy";
                            const pax = msg.parsedIntent?.passengers || 1;
                            navigate(`/flights/${f.id}/seats?seat=${encodeURIComponent(seatClass)}&passengers=${pax}`);
                          }}
                        >
                          Select
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="chat-msg assistant">
                <div className="chat-bubble">
                  <div className="ai-typing-dots" aria-label="Aero AI typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}
          </div>

          <form
            className="chat-footer"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              type="text"
              className="aviation-input"
              placeholder="Ask Aero AI anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            {speechSupported && (
              <button
                type="button"
                className={`chat-mic-btn ${listening ? "listening" : ""}`}
                onClick={handleVoiceInput}
                aria-label="Voice input"
                title="Voice search"
              >
                🎤
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: "9px 14px" }}
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </form>
        </>
      )}
    </aside>
  );
}
