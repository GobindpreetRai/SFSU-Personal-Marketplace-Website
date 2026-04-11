import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import sfsuLogo from "../home/sfsu-logo.jpg";
import "./Navbar.css";

const categories = [
  { label: "Textbooks",           icon: "📚" },
  { label: "Dorm Furniture",      icon: "🪑" },
  { label: "Electronics",         icon: "💻" },
  { label: "Daily Needs",         icon: "🛒" },
  { label: "Bicycles",            icon: "🚲" },
  { label: "Clothing",            icon: "👕" },
  { label: "Sports & Outdoors",   icon: "⚽" },
  { label: "Musical Instruments", icon: "🎸" },
  { label: "Study & Office",      icon: "✏️" },
  { label: "Appliances",          icon: "🏠" },
];

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isHome     = location.pathname === "/";
  const isListings = location.pathname === "/listings";

  return (
    <nav className="shared-navbar">

      {/* ── Left: logo + brand name ── */}
      <div className="navbar-brand" onClick={() => navigate("/")}>
        <img
          src={sfsuLogo}
          alt="SFSU Logo"
          className="shared-navbar-logo-img"
        />
        <span className="navbar-brand-name">SFSU Student Marketplace</span>
      </div>

      {/* ── Center: nav links ── */}
      <div className="shared-navbar-links">
        <button
          className={`shared-nav-link ${isHome ? "active" : ""}`}
          onClick={() => navigate("/")}
        >
          Home
        </button>

        {/* Categories dropdown */}
        <div
          className="shared-nav-dropdown"
          onMouseEnter={() => setDropdownOpen(true)}
          onMouseLeave={() => setDropdownOpen(false)}
        >
          <button className={`shared-nav-link ${isListings ? "active" : ""}`}>
            Categories ▾
          </button>

          {dropdownOpen && (
            <div className="shared-dropdown-menu">
              {categories.map((cat, i) => (
                <button
                  key={i}
                  className="shared-dropdown-item"
                  onClick={() => { navigate(`/listings?category=${encodeURIComponent(cat.label)}`); setDropdownOpen(false); }}
                >
                  <span className="shared-dropdown-icon">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button className="shared-nav-link disabled" disabled>
          My Listings
        </button>

        <button className="shared-nav-link" disabled>
          💬 Messages
        </button>
      </div>

      {/* ── Right: post button + login ── */}
      <div className="navbar-right">
        <button className="nav-post-btn">
          + Post a Listing
        </button>
        <button
          className="shared-nav-link login"
          onClick={() => navigate("/login")}
        >
          Log In
        </button>
      </div>

    </nav>
  );
}

export default Navbar;
