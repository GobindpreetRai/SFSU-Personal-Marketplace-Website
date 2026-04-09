import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Home.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import sfsuLogo from "./sfsu-logo.jpg";

function Home() {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/listings?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const categories = [
    { label: "Textbooks", icon: "📚" },
    { label: "Dorm Furniture", icon: "🪑" },
    { label: "Electronics", icon: "💻" },
    { label: "Daily Needs", icon: "🛒" },
  ];

  useEffect(() => {
    const loadListings = async () => {
      try {
        const response = await fetch("/api/listings");
        const data = await response.json();
        const items = (data.listings || []).slice(0, 4).map((item) => ({
          id: item.listing_id,
          title: item.title,
          category: item.tags || "",
          price: Number(item.price),
          photo: null,
        }));

        // Fetch first photo for each listing in parallel
        const withPhotos = await Promise.all(
          items.map(async (item) => {
            try {
              const res = await fetch(`/api/photos/${item.id}`);
              if (res.ok) {
                const photoData = await res.json();
                const first = photoData.photos?.[0];
                return { ...item, photo: first ? `/${first.image_file_path}` : null };
              }
            } catch {
              // no photo
            }
            return item;
          })
        );
        setListings(withPhotos);
      } catch (error) {
        console.error("Failed to fetch listings", error);
      }
    };

    loadListings();
  }, []);

  return (
    <div className="home-container">

      <Navbar />

      {/* ── Search Bar ── */}
      <div className="search-section">
        <img src={sfsuLogo} alt="SFSU Marketplace Logo" className="hero-logo" />
        <h1 className="home-title">SFSU STUDENTS ONLY MARKETPLACE.</h1>
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search for textbooks, furniture, and more..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className="search-submit-btn" onClick={handleSearch}>Search</button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="home-main">

        {/* Featured Categories */}
        <div className="categories-section">
          <h2 className="section-title">FEATURED CATEGORIES</h2>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <div className="category-card" key={i} onClick={() => navigate(`/listings?category=${encodeURIComponent(cat.label)}`)}>
                <span className="category-icon">{cat.icon}</span>
                <span className="category-label">{cat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Banner */}
        <div className="hero-banner">
          <p className="hero-text">
            SAFE, TRUSTED,<br />
            CAMPUS ONLY EXCHANGES.<br />
            <strong>YOUR EXCLUSIVE SFSU MARKETPLACE.</strong>
          </p>
        </div>

      </div>

      {/* ── Latest Listings ── */}
      <div className="listings-section">
        <div className="listings-header">
          <h2 className="section-title">LATEST LISTINGS</h2>
          <button className="see-more-btn" onClick={() => navigate("/listings")}>See More</button>
        </div>
        <div className="listings-grid">
          {listings.length === 0 ? (
            <p style={{ color: "#888", fontSize: "0.9rem" }}>No listings available yet.</p>
          ) : (
            listings.map((item) => (
              <div className="listing-card" key={item.id}>
                {item.photo ? (
                  <img src={item.photo} alt={item.title} className="listing-image" />
                ) : (
                  <div className="listing-img-placeholder">No Image</div>
                )}
                <h3 className="listing-title">{item.title}</h3>
                <p className="listing-category">{item.category || "Uncategorized"}</p>
                <p className="listing-price">${Number(item.price).toFixed(2)}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <Footer />

    </div>
  );
}

export default Home;
