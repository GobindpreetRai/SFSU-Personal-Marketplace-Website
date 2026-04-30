import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin } from "../utils/auth";

import "./Home.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import sfsuLogo from "./sfsu-logo.jpg";
import sfsuCampus from "./sfsuPic.webp";

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({ listings: "...", users: "..." });

  const homeCategories = [
    { label: "Textbooks",        navLabel: "Textbooks",       icon: "📚", sub: "Find study materials" },
    { label: "Dorm & Furniture", navLabel: "Dorm Furniture",  icon: "🪑", sub: "Make your space home" },
    { label: "Electronics",      navLabel: "Electronics",     icon: "💻", sub: "Tech for less" },
    { label: "Daily Needs",      navLabel: "Daily Needs",     icon: "🛒", sub: "Everyday essentials" },
    { label: "Hobbies & Sports", navLabel: "Sports & Outdoors", icon: "🏀", sub: "Gear up & save" },
  ];

  useEffect(() => {
    // ── Fetch live marketplace stats ──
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

    // ── Fetch latest listings with photos ──
    const loadListings = async () => {
      try {
        const response = await fetch("/api/listings");
        const data = await response.json();
        const items = (data.listings || []).slice(0, 8).map((item) => ({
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
  }, []);

  return (
    <div className="home-container">

      <Navbar />

      {/* ── Hero Section ── */}
      <div className="hero-section">
        <div className="hero-bg" style={{ backgroundImage: `url(${sfsuCampus})` }} />

        <div className="hero-content">
          {/* Left: text */}
          <div className="hero-left">
            <p className="hero-tagline">Buy. Sell. Succeed.</p>
            <h1 className="hero-title">
              <span className="hero-title-gold">CSC 648</span> Spring 2026 Group 09 Marketplace
            </h1>
            <p className="hero-subtitle">
              The official marketplace for SF State students.<br />
              Buy and sell textbooks, furniture, electronics, and more —<br />
              all within your campus community.
            </p>

            <p className="hero-campus-line">
              Your Campus, Your Community, Your Marketplace.
            </p>

            <div className="hero-actions">
              <button className="hero-btn primary" onClick={() => navigate("/listings")}>
                ⊞ Browse Listings
              </button>
              <button
                className="hero-btn secondary"
                onClick={() => isLoggedIn() ? navigate("/post-listing", { replace: location.pathname === "/post-listing" }) : goToLogin(navigate, "/post-listing")}
              >
                + Post an Item
              </button>
              <button
                className="hero-btn ghost"
                onClick={() => isLoggedIn() ? navigate("/messages") : goToLogin(navigate, "/messages")}
              >
                💬 Messages
              </button>
            </div>
          </div>

          {/* Right: logo floats above the frosted stats card */}
          <div className="hero-right">
            <div className="hero-logo-wrapper">
              <img src={sfsuLogo} alt="SFSU Marketplace Logo" className="hero-logo" />
              <div className="hero-stats-card">
                <div className="stats-card-item">
                  <span className="stats-card-icon">🗂️</span>
                  <span><strong>{stats.listings}</strong> Listings</span>
                </div>
                <div className="stats-card-item">
                  <span className="stats-card-icon">👥</span>
                  <span><strong>{stats.users}</strong> Students</span>
                </div>
                <div className="stats-card-item">
                  <span className="stats-card-icon">✅</span>
                  <span>Verified Only</span>
                </div>
              </div>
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
      </div>

      {/* ── Recently Added ── */}
      <div className="listings-section">
        <div className="listings-header">
          <h2 className="listings-heading">Recently Added</h2>
          <button className="view-all-btn-outline" onClick={() => navigate("/listings")}>
            View All Listings
          </button>
        </div>

        <div className="listings-grid">
          {listings.length === 0 ? (
            <p style={{ color: "#888", fontSize: "0.9rem" }}>No listings available yet.</p>
          ) : (
            listings.map((item) => (
              <div
                className="listing-card"
                key={item.id}
                onClick={() => navigate(`/listings/${item.id}`)}
              >
                {item.photo ? (
                  <img src={item.photo} alt={item.title} className="listing-image" />
                ) : (
                  <div className="listing-img-placeholder">No Image</div>
                )}
                <div className="listing-card-body">
                  <h3 className="listing-title">{item.title}</h3>
                  <p className="listing-category">{item.category || "Uncategorized"}</p>
                  {item.condition && (
                    <span className={`home-cond-badge home-cond-badge--${item.condition.toLowerCase().replace(" ", "-")}`}>
                      {item.condition}
                    </span>
                  )}
                  <p className="listing-price">${Number(item.price).toFixed(2)}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="listings-bottom">
          <button className="view-all-btn-filled" onClick={() => navigate("/listings")}>
            View All Listings ›
          </button>
        </div>
      </div>

      <Footer />

    </div>
  );
}

export default Home;