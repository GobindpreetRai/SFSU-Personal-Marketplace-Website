import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin } from "../utils/auth";

import "./Home.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import sfsuCampus from "./sfsuPic.png";

const homeCategories = [
  { label: "Textbooks",        navLabel: "Textbooks",         icon: "📚", sub: "Study smarter" },
  { label: "Dorm & Furniture", navLabel: "Dorm Furniture",    icon: "🪑", sub: "Make it home" },
  { label: "Electronics",      navLabel: "Electronics",       icon: "💻", sub: "Tech for less" },
  { label: "Daily Needs",      navLabel: "Daily Needs",       icon: "🛒", sub: "Everyday essentials" },
  { label: "Hobbies & Sports", navLabel: "Sports & Outdoors", icon: "🏀", sub: "Gear up & go" },
  { label: "View All",         navLabel: "",                  icon: "•••", sub: "Explore everything" },
];

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [listings, setListings] = useState([]);
  const [liked, setLiked]       = useState({});

  useEffect(() => {
<<<<<<< Updated upstream
    const loadStats = async () => {
      try {
        const res = await fetch("/api/stats");
        if (res.ok) {
          const data = await res.json();
          setStats({ listings: data.listings, users: data.users });
        }
      } catch {
        // keep defaults on error
      }
    };

    const loadListings = async () => {
      try {
        const response = await fetch("/api/listings");
        const data = await response.json();
        const items = (data.listings || []).slice(0, 6).map((item) => ({
          id:        item.listing_id,
          title:     item.title,
          category:  item.tags || "",
          price:     Number(item.price),
          condition: item.condition || null,
          photo:     item.photo || null,
        }));

        const withPhotos = await Promise.all(
          items.map(async (item) => {
            try {
              const res = await fetch(`/api/photos/${item.id}`);
              if (res.ok) {
                const photoData = await res.json();
                const first = photoData.photos?.[0];
                return { ...item, photo: first ? `/${first.image_file_path}` : null };
              }
            } catch { /* no photo */ }
            return item;
          })
        );
        setListings(withPhotos);
      } catch (error) {
        console.error("Failed to fetch listings", error);
        setListings([]);
      }
    };

    loadStats();
    loadListings();
=======
    fetch("/api/listings?limit=6&sort=newest")
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((data) => setListings(Array.isArray(data) ? data.slice(0, 6) : (data.listings ?? []).slice(0, 6)))
      .catch(() => {});
>>>>>>> Stashed changes
  }, []);

  const toggleLike = (id, e) => {
    e.stopPropagation();
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const cards = [...listings, ...Array(Math.max(0, 6 - listings.length)).fill(null)];

  return (
    <div className="home-container">
      <Navbar />

<<<<<<< Updated upstream
      {/* ── Split Hero Section ── */}
      <div className="hero-section">
        <div className="hero-bg" style={{ backgroundImage: `url(${sfsuCampus})` }} />

        <div className="hero-content hero-split">

          {/* LEFT: branding + actions */}
          <div className="hero-left">
            <div className="hero-logo-row">
              <img src={sfsuLogo} alt="SFSU Marketplace Logo" className="hero-logo-small" />
              <div className="hero-stats-inline">
                <span>🗂️ <strong>{stats.listings}</strong> Listings</span>
                <span>👥 <strong>{stats.users}</strong> Students</span>
                <span>✅ Verified Only</span>
              </div>
            </div>

            <p className="hero-tagline">Buy. Sell. Succeed.</p>
            <h1 className="hero-title">
              <span className="hero-title-gold">CSC 648</span> Spring 2026<br />Group 09 Marketplace
            </h1>
            <p className="hero-subtitle">
              The official marketplace for SF State students — buy and sell textbooks, furniture, electronics, and more.
=======
      <div className="home-main">

        {/* ── Hero ── */}
        <section className="hero-section">
          <div className="hero-bg" style={{ backgroundImage: `url(${sfsuCampus})` }} />

          {/* LEFT */}
          <div className="hero-left">
            <div className="hero-pill">
              <span className="hero-pill-dot" />
              SFSU Verified Marketplace
            </div>

            <h1 className="hero-title">
              <span className="hero-title-gold">CSC 648</span>{" "}
              <span className="hero-title-light">Spring 2026</span>
              <br />
              <span className="hero-title-white">Group&nbsp;09 Marketplace</span>
            </h1>

            <p className="hero-subtitle">
              Buy and sell textbooks, furniture, electronics and more — exclusively
              for SF State students.
>>>>>>> Stashed changes
            </p>

            <div className="hero-actions">
              <button className="hero-btn hero-btn--primary" onClick={() => navigate("/listings")}>
                ⊞ Browse Listings
              </button>
              <button
                className="hero-btn hero-btn--secondary"
                onClick={() =>
                  isLoggedIn()
                    ? navigate("/post-listing", { replace: location.pathname === "/post-listing" })
                    : goToLogin(navigate, "/post-listing")
                }
              >
                + Post an Item
              </button>
              <button
                className="hero-btn hero-btn--ghost"
                onClick={() =>
                  isLoggedIn() ? navigate("/messages") : goToLogin(navigate, "/messages")
                }
              >
                💬 Messages
              </button>
            </div>

<<<<<<< Updated upstream
            <p className="hero-campus-line">Your Campus, Your Community, Your Marketplace.</p>
          </div>

          {/* RIGHT: live listings preview */}
          <div className="hero-right hero-listings-panel">
            <div className="hero-listings-header">
              <h2 className="hero-listings-title">Recently Added</h2>
              <button className="view-all-btn-outline hero-view-all" onClick={() => navigate("/listings")}>
                View All →
              </button>
            </div>
            <div className="hero-listings-grid">
              {listings.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.9rem" }}>Loading listings...</p>
              ) : (
                listings.map((item) => (
                  <div
                    className="hero-listing-card"
                    key={item.id}
                    onClick={() => navigate(`/listings/${item.id}`)}
                  >
                    {item.photo ? (
                      <img src={item.photo} alt={item.title} className="hero-listing-image" />
                    ) : (
                      <div className="hero-listing-placeholder">No Image</div>
                    )}
                    <div className="hero-listing-body">
                      <p className="hero-listing-title">{item.title}</p>
                      <p className="hero-listing-price">${Number(item.price).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── Welcome Banner ── */}
      <div className="welcome-section">
        <div className="welcome-inner">
          <h2 className="welcome-title">Welcome to the SFSU Marketplace</h2>
          <p className="welcome-text">
            The official student-to-student marketplace exclusively for San Francisco State University. Find
            textbooks, dorm essentials, electronics, and more — all from verified SFSU students.
          </p>
          <div className="welcome-badges">
            <span className="welcome-badge">✅ Verified SFSU Students Only</span>
            <span className="welcome-badge">📍 Safe Campus Meetups</span>
            <span className="welcome-badge">🚫 Zero Fees</span>
          </div>
        </div>
      </div>

      {/* ── Categories ── */}
      <div className="categories-section">
        <div className="categories-grid">
          {homeCategories.map((cat, i) => (
            <div
              className="category-card"
              key={i}
              onClick={() => navigate(`/listings?category=${encodeURIComponent(cat.navLabel)}`)}
            >
              <span className="category-icon">{cat.icon}</span>
              <span className="category-label">{cat.label}</span>
              <span className="category-sub">{cat.sub}</span>
            </div>
          ))}
          <div className="category-card category-viewall" onClick={() => navigate("/listings")}>
            <span className="category-icon">•••</span>
            <span className="category-label">View All</span>
            <span className="category-sub">Explore everything</span>
          </div>
        </div>
      </div>

      {/* ── Why Section ── */}
      <div className="why-section">
        <h2 className="why-title">Why Use Our Marketplace?</h2>
        <p className="why-subtitle">Secure, trusted, and exclusively for SFSU students.</p>
        <div className="why-cards">
          <div className="why-card">
            <span className="why-icon">✅</span>
            <h3 className="why-card-title">Verified Students Only</h3>
            <p className="why-card-text">Only SFSU students with a valid @sfsu.edu email can buy and sell.</p>
          </div>
          <div className="why-card">
            <span className="why-icon">📍</span>
            <h3 className="why-card-title">Safe Campus Meetups</h3>
            <p className="why-card-text">Meet in campus locations you know and trust for every exchange.</p>
          </div>
          <div className="why-card">
            <span className="why-icon">🚫</span>
            <h3 className="why-card-title">No Fees</h3>
            <p className="why-card-text">Completely free to use — no listing fees, no commissions.</p>
          </div>
        </div>
=======
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat-num">2,400+</span>
                <span className="hero-stat-label">SFSU Students</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <span className="hero-stat-num">✓</span>
                <span className="hero-stat-label">Verified Only</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <span className="hero-stat-num">$0</span>
                <span className="hero-stat-label">No Fees Ever</span>
              </div>
            </div>
          </div>

          {/* RIGHT — Latest listings glass panel */}
          <div className="hero-right">
            <div className="listings-panel">

              <div className="panel-header">
                <div className="panel-header-left">
                  <span className="panel-live-dot" />
                  <span className="panel-title">Latest Listings</span>
                </div>
                <button className="panel-viewall" onClick={() => navigate("/listings")}>
                  View all →
                </button>
              </div>

              <div className="panel-grid">
                {cards.map((item, i) =>
                  item ? (
                    <div
                      key={item.listing_id ?? i}
                      className="panel-card"
                      style={{ animationDelay: `${i * 55}ms` }}
                      onClick={() => navigate(`/listings/${item.listing_id}`)}
                    >
                      <div className="panel-img-wrap">
                        {item.photo_url
                          ? <img src={item.photo_url} alt={item.title} className="panel-img" />
                          : <div className="panel-img-empty"><span>🛍️</span></div>}
                        <button
                          className={`panel-heart${liked[item.listing_id] ? " panel-heart--liked" : ""}`}
                          onClick={(e) => toggleLike(item.listing_id, e)}
                        >
                          {liked[item.listing_id] ? "❤️" : "♡"}
                        </button>
                      </div>
                      <div className="panel-card-body">
                        <div className="panel-card-row">
                          <span className="panel-tag">{item.category || "Item"}</span>
                          <span className="panel-price">${Number(item.price).toFixed(0)}</span>
                        </div>
                        <p className="panel-name">{item.title}</p>
                      </div>
                    </div>
                  ) : (
                    <div key={`sk-${i}`} className="panel-card panel-card--skeleton" style={{ animationDelay: `${i * 55}ms` }}>
                      <div className="skel-img" />
                      <div className="panel-card-body">
                        <div className="skel-line skel-line--short" />
                        <div className="skel-line" />
                      </div>
                    </div>
                  )
                )}
              </div>

            </div>
          </div>
        </section>

        {/* ── Categories ── */}
        <section className="categories-section">
          <div className="categories-inner">
            <h2 className="section-title">Shop by Category</h2>
            <div className="categories-grid">
              {homeCategories.map((cat, i) => (
                <div
                  key={i}
                  className={`category-card${cat.label === "View All" ? " category-card--viewall" : ""}`}
                  onClick={() =>
                    cat.label === "View All"
                      ? navigate("/listings")
                      : navigate(`/listings?category=${encodeURIComponent(cat.navLabel)}`)
                  }
                >
                  <span className="category-icon">{cat.icon}</span>
                  <span className="category-label">{cat.label}</span>
                  <span className="category-sub">{cat.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Why ── */}
        <section className="why-section">
          <div className="why-inner">
            <h2 className="section-title why-section-title">Why Use Our Marketplace?</h2>
            <div className="why-cards">
              <div className="why-card">
                <div className="why-icon-wrap why-icon-wrap--green">
                  <span className="why-icon-emoji">🛡️</span>
                  <span className="why-icon-badge why-icon-badge--green">✓</span>
                </div>
                <h3 className="why-card-title">Verified Students Only</h3>
                <p className="why-card-text">Only SFSU students with a valid @sfsu.edu email can buy and sell.</p>
              </div>
              <div className="why-card">
                <div className="why-icon-wrap why-icon-wrap--purple">
                  <span className="why-icon-emoji">📍</span>
                  <span className="why-icon-badge why-icon-badge--purple">✓</span>
                </div>
                <h3 className="why-card-title">Safe Campus Meetups</h3>
                <p className="why-card-text">Meet in campus locations you know and trust for every exchange.</p>
              </div>
              <div className="why-card">
                <div className="why-icon-wrap why-icon-wrap--orange">
                  <span className="why-icon-emoji">🏷️</span>
                  <span className="why-icon-badge why-icon-badge--orange">✓</span>
                </div>
                <h3 className="why-card-title">No Fees</h3>
                <p className="why-card-text">Completely free — no listing fees, no commissions, no hidden costs.</p>
              </div>
            </div>
          </div>
        </section>

>>>>>>> Stashed changes
      </div>

      <Footer />
    </div>
  );
}

export default Home;
