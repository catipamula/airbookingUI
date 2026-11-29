import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/navbar.css";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState(() => localStorage.getItem("accessToken"));
  const [user, setUser] = useState(() => getStoredUser());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      setToken(localStorage.getItem("accessToken"));
      setUser(getStoredUser());
    };
    syncAuth();
    setMenuOpen(false);
    window.addEventListener("authChange", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("authChange", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, [location.pathname]);

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("authChange"));
    setMenuOpen(false);
    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname.toLowerCase() === path.toLowerCase() ? "nav-link active" : "nav-link";

  return (
    <header className="aviation-navbar">
      <div className="aviation-navbar-inner">
        <Link to="/" className="nav-brand">
          <span className="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
            </svg>
          </span>
          <span className="brand-text">AirBooking</span>
        </Link>

        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-menu ${menuOpen ? "open" : ""}`}>
          <div className="nav-links-group">
            <Link to="/" className={isActive("/")}>
              Home
            </Link>
            <Link to={token ? "/dashboard" : "/LandingPage"} className={isActive(token ? "/dashboard" : "/LandingPage")}>
              Search Flights
            </Link>
            {token && (
              <>
                <Link to="/my-trips" className={isActive("/my-trips")}>
                  My Bookings
                </Link>
                {user?.is_staff && (
                  <Link to="/admin" className={isActive("/admin")}>
                    Admin
                  </Link>
                )}
              </>
            )}
            <a href="/#about-section" className="nav-link">
              About
            </a>
            <a href="/#contact-section" className="nav-link">
              Contact
            </a>
          </div>

          <div className="nav-actions-group">
            {token ? (
              <>
                <Link to="/profile" className="nav-user-pill" title="Account Profile">
                  <span className="nav-user-avatar">
                    {(user?.username?.[0] || "U").toUpperCase()}
                  </span>
                  <span className="nav-username">{user?.username || "Profile"}</span>
                </Link>
                <button type="button" onClick={logout} className="nav-logout-btn">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-login-btn">
                  Sign in
                </Link>
                <Link to="/register" className="nav-register-btn">
                  Join Now
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
