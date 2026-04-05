import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Listings.css";
import sfsuLogo from "../home/sfsu-logo.jpg";
import introBook from "../home/IntroBook.jpg";
import keyboard from "../home/Keyboard.jpg";
import bicycle from "../home/bicycle.jpg";
import smallChair from "../home/smallChair.jpg";

const listingImages = [introBook, smallChair, keyboard, bicycle];

function Listings() {
  const navigate = useNavigate();
  const [allListings, setAllListings] = useState([]);
  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState(1000);
  const [listingType, setListingType] = useState("all");
  const [conditionNew, setConditionNew] = useState(false);
  const [conditionUsed, setConditionUsed] = useState(false);
  const [inStock, setInStock] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadListings = async () => {
      try {
        const response = await fetch("/api/listings");
        const data = await response.json();
        console.log(data);

        setAllListings(
          (data.listings || []).map((item, index) => ({
            id: item.listing_id,
            title: item.title,
            description: item.description,
            price: Number(item.price),
            verified: false,
            condition: "Used",
            category: item.tags || "",
            img: listingImages[index % listingImages.length],
          }))
        );
      } catch (error) {
        console.error("Failed to fetch listings", error);
      }
    };

    loadListings();
  }, []);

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
