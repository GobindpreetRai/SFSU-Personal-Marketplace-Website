import { useNavigate } from "react-router-dom";
import "./Home.css";
import sfsuLogo from "./sfsu-logo.jpg";
import introBook from "./IntroBook.jpg";
import keyboard from "./Keyboard.jpg";
import bicycle from "./bicycle.jpg";
import smallChair from "./smallChair.jpg";

function Home() {
  const navigate = useNavigate();

  const categories = [
    { label: "Textbooks", icon: "📚" },
    { label: "Dorm Furniture", icon: "🪑" },
    { label: "Electronics", icon: "💻" },
    { label: "Daily Needs", icon: "🛒" },
  ];

  const listings = [
    {
      title: "Intro to Econ Textbook",
      description: "Great condition, includes all notes and highlights.",
      price: "$25",
      verified: true,
      img: introBook,
    },
    {
      title: "Small Desk Chair",
      description: "Basic back chair, minimum wear and tear, good additions.",
      price: "$40",
      verified: true,
      img: smallChair,
    },
    {
      title: "Gaming Keyboard",
      description: "Coming with opposing and gaming keyboard.",
      price: "$55",
      verified: true,
      img: keyboard,
    },
    {
      title: "Bicycle",
      description: "Bicycle is a great fit for dorm lifestyles and easy rides.",
      price: "$120",
      verified: true,
      img: bicycle,
    },
  ];

  return (
    <div className="home-container">

      {/* ── Navbar ── */}
      <nav className="home-navbar">
        <div className="navbar-logo">
          <img src={sfsuLogo} alt="SFSU Marketplace Logo" className="navbar-logo-img" />
        </div>
        <div className="navbar-links">
          <button className="nav-link active" onClick={() => navigate("/")}>Home</button>
          <div className="nav-dropdown">
            <button className="nav-link" onClick={() => navigate("/listings")}>Categories ▾</button>
          </div>
          <button className="nav-link disabled" disabled>My Listings</button>
          <button className="nav-link">Post a Listing</button>
          <button className="nav-link login" onClick={() => navigate("/login")}>Log In</button>
        </div>
      </nav>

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
          />
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="home-main">

        {/* Featured Categories */}
        <div className="categories-section">
          <h2 className="section-title">FEATURED CATEGORIES</h2>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <div className="category-card" key={i} onClick={() => navigate("/listings")}>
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
          {listings.map((item, i) => (
            <div className="listing-card" key={i}>
              <img src={item.img} alt={item.title} className="listing-image" />
              <h3 className="listing-title">{item.title}</h3>
              <p className="listing-desc">{item.description}</p>
              <p className="listing-price">{item.price}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="home-footer">
        <div className="footer-col">
          <p className="footer-heading">ABOUT US</p>
          <button className="footer-link" onClick={() => navigate("/about")}>About</button>
        </div>
        <div className="footer-col">
          <p className="footer-heading">HOW IT WORKS</p>
          <span className="footer-link">Contents</span>
        </div>
        <div className="footer-col">
          <p className="footer-heading">SUPPORT</p>
          <span className="footer-link">Page</span>
        </div>
        <div className="footer-col">
          <p className="footer-heading">SFSU COMMUNITY LINKS</p>
          <span className="footer-link">Contact</span>
        </div>
      </footer>

    </div>
  );
}

export default Home;
