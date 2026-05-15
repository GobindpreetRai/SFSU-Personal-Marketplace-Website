import { useState, useRef, useEffect, startTransition } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, getUser, clearUser, goToLogin } from "../utils/auth";
import "./Navbar.css";

function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [query, setQuery]         = useState("");
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const searchRef = useRef(null);
  const avatarRef = useRef(null);
  const menuRef   = useRef(null);

  const loggedIn = isLoggedIn();
  const user     = getUser();
  const userId   = user?.user_id ?? null;
  const initial  = (user?.username || user?.email || "U")[0].toUpperCase();
  const photo    = user?.photoUrl || null;

  // Close mobile menu on route change
  useEffect(() => {
    startTransition(() => {
      setMenuOpen(false);
      setAvatarOpen(false);
    });
  }, [location.pathname]);

  // Fetch unread count on route change (also resets after visiting /messages)
  useEffect(() => {
    if (!loggedIn || !userId || location.pathname === "/messages") {
      startTransition(() => setUnreadCount(0));
      return;
    }
    fetch(`/api/messages/conversations?user_id=${userId}`)
      .then((r) => r.ok ? r.json() : { conversations: [] })
      .then((data) => {
        const total = (data.conversations || []).reduce(
          (sum, c) => sum + (Number(c.unread_count) || 0), 0
        );
        startTransition(() => setUnreadCount(total));
      })
      .catch(() => startTransition(() => setUnreadCount(0)));
  }, [location.pathname, loggedIn, userId]);

  // Real-time unread badge: open a WebSocket while away from /messages so
  // incoming messages increment the count without a page navigation.
  useEffect(() => {
    if (!loggedIn || !userId || location.pathname === "/messages") return;

    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${window.location.host}/ws`);

    ws.onopen = () => ws.send(JSON.stringify({ type: "auth", user_id: userId }));

    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data.type === "new_message") {
          startTransition(() => setUnreadCount((c) => c + 1));
        }
      } catch { /* ignore malformed frames */ }
    };

    return () => ws.close();
  }, [loggedIn, userId, location.pathname]);


  useEffect(() => {
    const close = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) setAvatarOpen(false);
      if (menuRef.current   && !menuRef.current.contains(e.target))   setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSearch = (e) => {
    e?.preventDefault();
    const path = query.trim() ? `/listings?search=${encodeURIComponent(query.trim())}` : "/listings";
    navigate(path, { replace: location.pathname === "/listings" });
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    try { await fetch("/api/logout", { method: "POST" }); } catch { /* ignored */ }
    clearUser();
    startTransition(() => {
      setAvatarOpen(false);
      setMenuOpen(false);
    });
    navigate("/");
  };

  const go = (path) => { navigate(path); setMenuOpen(false); };

  return (
    <>
    <div className="navbar-demo-bar">
      <span className="navbar-demo-icon">🎓</span>
      SFSU Software Engineering Project · CSC 648-848, Spring 2026 · For Demonstration Only
    </div>
    <nav className="shared-navbar" ref={menuRef}>

      {/* ── Left: logo + brand ── */}
      <div className="navbar-left">
        <div className="navbar-brand" onClick={() => go("/")}>
          <img src="/Logo2.png" alt="SFSU Logo" className="navbar-logo-img" />
          <span className="navbar-brand-name">SFSU Student Marketplace</span>
          <span className="navbar-brand-short">SFSU Market</span>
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
      </div>

      {/* ── Right: desktop links ── */}
      <div className="navbar-right">
        {loggedIn ? (
          <>
            <button className="navbar-text-link" onClick={() => go("/my-account")}>My Account</button>
            <button className="navbar-text-link" onClick={() => go("/my-listings")}>My Listings</button>
            <button className="navbar-text-link navbar-text-link--with-badge" onClick={() => go("/messages")}>
              Messages
              {unreadCount > 0 && (
                <span className="navbar-unread-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
              )}
            </button>
            <div className="navbar-divider" />
            <button className="navbar-add-btn" onClick={() => go("/post-listing")}>+ Add a Listing</button>

            <div className="navbar-avatar-wrap" ref={avatarRef}>
              <button
                className="navbar-avatar"
                onClick={() => setAvatarOpen((o) => !o)}
                title={user?.username || user?.email}
              >
                {photo
                  ? <img src={photo} alt="profile" className="navbar-avatar-img" />
                  : initial}
              </button>
              {avatarOpen && (
                <div className="navbar-avatar-dropdown">
                  <span className="navbar-avatar-name">{user?.username || user?.email}</span>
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
            <button className="navbar-text-link" onClick={() => goToLogin(navigate, "/my-account")}>My Account</button>
            <button className="navbar-text-link" onClick={() => goToLogin(navigate, "/my-listings")}>My Listings</button>
            <div className="navbar-divider" />
            <button className="navbar-signin-btn" onClick={() => go("/login")}>Sign In / Sign Up</button>
          </>
        )}
      </div>

      {/* ── Hamburger button (mobile only) ── */}
      <button
        className={`navbar-hamburger${menuOpen ? " navbar-hamburger--open" : ""}`}
        onClick={() => setMenuOpen((o) => !o)}
        aria-label="Toggle menu"
      >
        <span /><span /><span />
      </button>

      {/* ── Mobile menu ── */}
      {menuOpen && (
        <div className="navbar-mobile-menu">
          {/* Mobile search */}
          <div className="mobile-search-row">
            <div className="mobile-search-pill">
              <span className="navbar-search-icon">🔍</span>
              <input
                type="text"
                className="navbar-search-input"
                placeholder="Search listings…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <button className="navbar-search-btn" onClick={handleSearch}>Search</button>
          </div>

          <div className="mobile-divider" />

          {/* Mobile nav links */}
          <button className="mobile-nav-link" onClick={() => go("/listings")}>🔍 Browse All Listings</button>

          {loggedIn ? (
            <>
              <button className="mobile-nav-link" onClick={() => go("/my-account")}>👤 My Account</button>
              <button className="mobile-nav-link" onClick={() => go("/my-listings")}>🏷️ My Listings</button>
              <button className="mobile-nav-link navbar-messages-item" onClick={() => go("/messages")}>
                💬 Messages
                {unreadCount > 0 && (
                  <span className="navbar-unread-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
                )}
              </button>
              <div className="mobile-divider" />
              <button className="mobile-nav-link mobile-nav-link--accent" onClick={() => go("/post-listing")}>
                + Add a Listing
              </button>
              <div className="mobile-divider" />
              <button className="mobile-nav-link mobile-nav-link--danger" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button className="mobile-nav-link" onClick={() => goToLogin(navigate, "/my-account")}>👤 My Account</button>
              <button className="mobile-nav-link" onClick={() => goToLogin(navigate, "/my-listings")}>🏷️ My Listings</button>
              <div className="mobile-divider" />
              <button className="mobile-nav-link mobile-nav-link--accent" onClick={() => go("/login")}>
                Sign In / Sign Up
              </button>
            </>
          )}
        </div>
      )}

    </nav>
    </>
  );
}

export default Navbar;
