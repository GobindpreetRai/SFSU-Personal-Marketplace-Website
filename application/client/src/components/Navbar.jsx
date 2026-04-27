import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, getUser, clearUser, goToLogin } from "../utils/auth";
import sfsuLogo from "../home/sfsu-logo.jpg";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery]       = useState("");
  const [avatarOpen, setAvatarOpen] = useState(false);
  const searchRef = useRef(null);
  const avatarRef = useRef(null);

  const loggedIn = isLoggedIn();
  const user     = getUser();
  const initial  = (user?.username || user?.email || "U")[0].toUpperCase();
  const photo    = user?.photoUrl || null;

  useEffect(() => {
    if (location.pathname === "/" && searchRef.current) searchRef.current.focus();
  }, [location.pathname]);

  useEffect(() => {
    const close = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) setAvatarOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSearch = () => {
    const path = query.trim() ? `/listings?search=${encodeURIComponent(query.trim())}` : "/listings";
    navigate(path, { replace: location.pathname === "/listings" });
  };

  const handleLogout = async () => {
    try { await fetch("/api/logout", { method: "POST" }); } catch (_) {}
    clearUser();
    setAvatarOpen(false);
    navigate("/");
  };

  return (
    <nav className="shared-navbar">

      {/* ── Left: logo + brand ── */}
      <div className="navbar-left">
        <div className="navbar-brand" onClick={() => navigate("/")}>
          <img src={sfsuLogo} alt="SFSU Logo" className="navbar-logo-img" />
          <span className="navbar-brand-name">SFSU Student Marketplace</span>
        </div>
      </div>

      {/* ── Center: search ── */}
      <div className="navbar-search-area">
        <div className="navbar-search-pill">
          <span className="navbar-search-icon">🔍</span>
          <input
            ref={searchRef}
            type="text"
            className="navbar-search-input"
            placeholder="Search for textbooks, furniture, electronics..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className="navbar-search-btn" onClick={handleSearch}>Search</button>
        </div>
        <button
          className="navbar-browse-btn"
          onClick={() => navigate("/listings", { replace: location.pathname === "/listings" })}
        >
          Browse All
        </button>
      </div>

      {/* ── Right ── */}
      <div className="navbar-right">
        {loggedIn ? (
          <>
            <button className="navbar-text-link" onClick={() => navigate("/my-account")}>
              My Account
            </button>
            <button className="navbar-text-link" onClick={() => navigate("/my-listings")}>
              My Listings
            </button>
            <div className="navbar-divider" />
            <button className="navbar-add-btn" onClick={() => navigate("/post-listing", { replace: location.pathname === "/post-listing" })}>
              + Add a Listing
            </button>

            {/* Avatar — right of Add a Listing */}
            <div className="navbar-avatar-wrap" ref={avatarRef}>
              <button
                className="navbar-avatar"
                onClick={() => setAvatarOpen((o) => !o)}
                title={user?.username || user?.email}
              >
                {photo
                  ? <img src={photo} alt="profile" className="navbar-avatar-img" />
                  : initial}
                <span className="navbar-avatar-badge">6</span>
              </button>
              {avatarOpen && (
                <div className="navbar-avatar-dropdown">
                  <span className="navbar-avatar-name">{user?.username || user?.email}</span>
                  <hr className="navbar-dropdown-divider" />
                  <button
                    className="navbar-dropdown-item navbar-messages-item"
                    onClick={() => { setAvatarOpen(false); navigate("/messages"); }}
                  >
                    💬 Messages
                    <span className="navbar-unread-badge">6</span>
                  </button>
                  <hr className="navbar-dropdown-divider" />
                  <button className="navbar-dropdown-item danger" onClick={handleLogout}>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <button className="navbar-text-link" onClick={() => goToLogin(navigate, "/my-account")}>
              My Account
            </button>
            <button className="navbar-text-link" onClick={() => goToLogin(navigate, "/my-listings")}>
              My Listings
            </button>
            <div className="navbar-divider" />
            <button className="navbar-signin-btn" onClick={() => navigate("/login")}>
              Sign In / Sign Up
            </button>
          </>
        )}
      </div>

    </nav>
  );
}

export default Navbar;
