import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "./Listings.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const CATEGORIES = [
  "All",
  "Textbooks",
  "Dorm Furniture",
  "Electronics",
  "Daily Needs",
  "Bicycles",
  "Clothing",
  "Sports & Outdoors",
  "Musical Instruments",
  "Study & Office",
  "Appliances",
];

function Listings() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [allListings, setAllListings] = useState([]);
  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState(1000);
  const [listingType, setListingType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [conditionNew, setConditionNew] = useState(false);
  const [conditionUsed, setConditionUsed] = useState(false);
  const [inStock, setInStock] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Sync URL params → filter state whenever URL changes
  useEffect(() => {
    const cat = searchParams.get("category");
    const search = searchParams.get("search");
    setSelectedCategory(cat && CATEGORIES.includes(cat) ? cat : "All");
    setSearchQuery(search || "");
  }, [searchParams]);

  useEffect(() => {
    const loadListings = async () => {
      try {
        const response = await fetch("/api/listings");
        const data = await response.json();

        const listings = (data.listings || []).map((item) => ({
          id: item.listing_id,
          title: item.title,
          description: item.description,
          price: Number(item.price),
          condition: "Used",
          category: item.tags || "",
          photo: null,
        }));

        // Fetch first photo for each listing in parallel
        const withPhotos = await Promise.all(
          listings.map(async (item) => {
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

        setAllListings(withPhotos);
      } catch (error) {
        console.error("Failed to fetch listings", error);
      }
    };

    loadListings();
  }, []);

  const handleReset = () => {
    setSortBy("default");
    setPriceRange(1000);
    setListingType("all");
    setSelectedCategory("All");
    setConditionNew(false);
    setConditionUsed(false);
    setInStock(false);
    setSearchQuery("");
  };

  let filtered = allListings.filter((item) => {
    if (item.price > priceRange) return false;
    if (conditionNew && !conditionUsed && item.condition !== "New") return false;
    if (conditionUsed && !conditionNew && item.condition !== "Used") return false;
    if (
      selectedCategory !== "All" &&
      !item.category.toLowerCase().includes(selectedCategory.toLowerCase())
    )
      return false;
    if (
      searchQuery &&
      !item.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !item.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  if (sortBy === "high-low") filtered = [...filtered].sort((a, b) => b.price - a.price);
  if (sortBy === "low-high") filtered = [...filtered].sort((a, b) => a.price - b.price);

  return (
    <div className="listings-page">

      <Navbar />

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
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery("")}>✕</button>
          )}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="listings-body">

        {/* ── Sidebar Filters ── */}
        <aside className="filters-sidebar">
          <div className="filters-header">
            <h2 className="filters-title">FILTER PRODUCTS</h2>
            <button className="reset-btn" onClick={handleReset}>Reset</button>
          </div>

          <div className="filter-group">
            <label className="filter-label">Category</label>
            <select
              className="filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Sort By</label>
            <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">Default</option>
              <option value="high-low">Price: High to Low</option>
              <option value="low-high">Price: Low to High</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Max Price</label>
            <input
              type="range"
              min={0}
              max={1000}
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="price-slider"
            />
            <div className="price-range-labels">
              <span>$0</span>
              <span>${priceRange}</span>
            </div>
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

        </aside>

        {/* ── Products Grid ── */}
        <main className="products-main">
          <div className="products-header">
            <span className="products-count">{filtered.length} result{filtered.length !== 1 ? "s" : ""} {searchQuery ? `for "${searchQuery}"` : selectedCategory !== "All" ? `in "${selectedCategory}"` : ""}</span>
            <h2 className="products-title">
              {selectedCategory === "All" ? "ALL PRODUCTS" : selectedCategory.toUpperCase()}
            </h2>
          </div>
          <div className="products-grid">
            {filtered.length === 0 ? (
              <p className="no-results">No listings match your filters.</p>
            ) : (
              filtered.map((item) => (
                <div className="product-card" key={item.id}>
                  {item.photo ? (
                    <img src={item.photo} alt={item.title} className="product-img" />
                  ) : (
                    <div className="product-img-placeholder">No Image</div>
                  )}
                  <h3 className="product-title">{item.title}</h3>
                  <p className="product-category">{item.category || "Uncategorized"}</p>
                  <div className="product-footer">
                    <span className="product-price">${item.price.toFixed(2)}</span>
                    <button className="details-btn" onClick={() => navigate(`/listings/${item.id}`)}>See Details &gt;</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>

      </div>

      <Footer />

    </div>
  );
}

export default Listings;
