import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Listings.css";
import sfsuLogo from "../home/sfsu-logo.jpg";
import introBook from "../home/IntroBook.jpg";
import keyboard from "../home/Keyboard.jpg";
import bicycle from "../home/bicycle.jpg";
import smallChair from "../home/smallChair.jpg";

const allListings = [
  { id: 1, title: "Intro to Econ Textbook", description: "Great condition, includes all notes and highlights.", price: 25, verified: false, condition: "Used", category: "Textbooks", img: introBook },
  { id: 2, title: "Small Desk Chair", description: "Basic back chair, minimum wear and tear, good additions.", price: 40, verified: false, condition: "Used", category: "Dorm Furniture", img: smallChair },
  { id: 3, title: "Gaming Keyboard", description: "Comes with all accessories and in great working condition.", price: 55, verified: true, condition: "New", category: "Electronics", img: keyboard },
  { id: 4, title: "Bicycle", description: "Great fit for dorm lifestyles and easy campus rides.", price: 120, verified: true, condition: "Used", category: "Daily Needs", img: bicycle },
  { id: 5, title: "Calculus Textbook", description: "Covering all standard topics, lightly used.", price: 35, verified: true, condition: "Used", category: "Textbooks", img: introBook },
  { id: 6, title: "DSLR Lens", description: "Free from scratches, great for photography class.", price: 35, verified: false, condition: "New", category: "Electronics", img: keyboard },
  { id: 7, title: "More Tools", description: "Various basic tools for dorm repairs.", price: 33, verified: true, condition: "New", category: "Daily Needs", img: bicycle },
  { id: 8, title: "Additional Furniture", description: "Good condition, easy to move around dorm.", price: 10, verified: true, condition: "Used", category: "Dorm Furniture", img: smallChair },
];

function Listings() {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState(1000);
  const [listingType, setListingType] = useState("all");
  const [conditionNew, setConditionNew] = useState(false);
  const [conditionUsed, setConditionUsed] = useState(false);
  const [inStock, setInStock] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleApplyFilters = () => {
    // filters are already reactive; this button is a visual cue
  };

  let filtered = allListings.filter((item) => {
    if (item.price > priceRange) return false;
    if (conditionNew && !conditionUsed && item.condition !== "New") return false;
    if (conditionUsed && !conditionNew && item.condition !== "Used") return false;
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  if (sortBy === "high-low") filtered = [...filtered].sort((a, b) => b.price - a.price);
  if (sortBy === "low-high") filtered = [...filtered].sort((a, b) => a.price - b.price);

  return (
    <div className="listings-page">

      {/* ── Navbar ── */}
      <nav className="listings-navbar">
        <div className="navbar-logo" onClick={() => navigate("/")}>
          <img src={sfsuLogo} alt="SFSU Logo" className="navbar-logo-img" />
        </div>
        <div className="navbar-links">
          <button className="nav-link" onClick={() => navigate("/")}>Home</button>
          <div className="nav-dropdown">
            <button className="nav-link active">Categories ▾</button>
          </div>
          <button className="nav-link disabled" disabled>My Listings</button>
          <button className="nav-link">Post a Listing</button>
          <button className="nav-link login" onClick={() => navigate("/login")}>Log In</button>
        </div>
      </nav>

      {/* ── Search Bar ── */}
      <div className="listings-search-section">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search for textbooks, furniture, and more..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ── Body ── */}
      <div className="listings-body">

        {/* ── Sidebar Filters ── */}
        <aside className="filters-sidebar">
          <h2 className="filters-title">FILTER PRODUCTS</h2>

          <div className="filter-group">
            <label className="filter-label">SORT BY:</label>
            <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">Default</option>
              <option value="high-low">Price (High to Low)</option>
              <option value="low-high">Price (Low to High)</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Filter by Price (Slider)</label>
            <input
              type="range"
              min={0}
              max={1000}
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="price-slider"
            />
            <div className="price-range-labels">
              <span>0</span>
              <span>1000</span>
            </div>
            <p className="price-display">Price: $0 – ${priceRange}</p>
          </div>

          <div className="filter-group">
            <label className="filter-label">Listing Type</label>
            <select className="filter-select" value={listingType} onChange={(e) => setListingType(e.target.value)}>
              <option value="all">All</option>
              <option value="sale">For Sale</option>
              <option value="free">Free</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Condition</label>
            <label className="checkbox-label">
              <input type="checkbox" checked={conditionNew} onChange={(e) => setConditionNew(e.target.checked)} />
              New
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={conditionUsed} onChange={(e) => setConditionUsed(e.target.checked)} />
              Used
            </label>
          </div>

          <div className="filter-group">
            <label className="filter-label">Availability</label>
            <label className="checkbox-label">
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
              In Stock
            </label>
          </div>

          <button className="apply-btn" onClick={handleApplyFilters}>APPLY FILTERS</button>
        </aside>

        {/* ── Products Grid ── */}
        <main className="products-main">
          <h2 className="products-title">ALL PRODUCTS</h2>
          <div className="products-grid">
            {filtered.length === 0 ? (
              <p className="no-results">No listings match your filters.</p>
            ) : (
              filtered.map((item) => (
                <div className="product-card" key={item.id}>
                  <img src={item.img} alt={item.title} className="product-img" />
                  <h3 className="product-title">{item.title}</h3>
                  <p className="product-desc">{item.description}</p>
                  <div className="product-footer">
                    <span className="product-price">${item.price.toFixed(2)}</span>
                    <button className="details-btn">See Details &gt;</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>

      </div>

      {/* ── Footer ── */}
      <footer className="listings-footer">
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

export default Listings;
