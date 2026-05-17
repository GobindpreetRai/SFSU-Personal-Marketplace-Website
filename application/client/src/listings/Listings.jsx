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

const CONDITIONS = ["New", "Like New", "Good", "Used"];

function Listings() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [allListings, setAllListings]               = useState([]);
  const [loading, setLoading]                       = useState(true);
  const [fetchError, setFetchError]                 = useState(false);
  const [sortBy, setSortBy]                         = useState("default");
  const [priceRange, setPriceRange]                 = useState("all");
  const [selectedCategory, setSelectedCategory]     = useState("All");
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [searchQuery, setSearchQuery]               = useState("");

  useEffect(() => {
    const cat    = searchParams.get("category");
    const search = searchParams.get("search");
    setSelectedCategory(cat && CATEGORIES.includes(cat) ? cat : "All");
    setSearchQuery(search || "");
  }, [searchParams]);

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      setFetchError(false);
      try {
        const res = await fetch("/api/listings/");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        const listings = data.listings || [];

        const photoResults = await Promise.all(
          listings.map((l) =>
            fetch(`/api/photos/${l.listing_id}`)
              .then((r) => r.ok ? r.json() : { photos: [] })
              .catch(() => ({ photos: [] }))
          )
        );

        const mapped = listings.map((l, i) => {
          const firstPhoto = photoResults[i]?.photos?.[0];
          const photoUrl = firstPhoto?.image_file_path ? `/${firstPhoto.image_file_path}` : null;
          return {
            id:          l.listing_id,
            title:       l.title,
            description: l.description,
            price:       Number(l.price),
            condition:   l.condition || null,
            category:    l.tags || "Uncategorized",
            photo:       photoUrl,
          };
        });
        setAllListings(mapped);
      } catch (err) {
        console.error(err);
        setFetchError(true);
        setAllListings([]);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const handleReset = () => {
    setSortBy("default");
    setPriceRange("all");
    setSelectedCategory("All");
    setSelectedConditions([]);
    setSearchQuery("");
  };

  const toggleCondition = (cond) =>
    setSelectedConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );

  const PRICE_RANGES = {
    "all":      [0, Infinity],
    "0-10":     [0, 10],
    "10-100":   [10, 100],
    "100-500":  [100, 500],
    "500-1000": [500, 1000],
    "1000+":    [1000, Infinity],
  };

  let filtered = allListings.filter((item) => {
    const [min, max] = PRICE_RANGES[priceRange] || [0, Infinity];
    if (item.price < min || item.price > max) return false;
    if (selectedConditions.length > 0 && !selectedConditions.some((c) => c.toLowerCase() === (item.condition || "").toLowerCase())) return false;
    if (selectedCategory !== "All" && !item.category.toLowerCase().includes(selectedCategory.toLowerCase())) return false;
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) && !(item.description || "").toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  if (sortBy === "high-low") filtered = [...filtered].sort((a, b) => b.price - a.price);
  if (sortBy === "low-high") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (sortBy === "newest") filtered = [...filtered].sort((a, b) => b.id - a.id);
  if (sortBy === "oldest") filtered = [...filtered].sort((a, b) => a.id - b.id);
  if (sortBy === "a-z") filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  if (sortBy === "z-a") filtered = [...filtered].sort((a, b) => b.title.localeCompare(a.title));

  const headingText = selectedCategory === "All" ? "All Listings" : selectedCategory;

  return (
    <div className="gl-page">
      <Navbar />

      <div className="gl-wrapper">
        <div className="gl-topbar">
          <button className="gl-back-btn" onClick={() => navigate(-1)}>‹ Back</button>
        </div>

        <div className="gl-layout">

          {/* ── LEFT: Filter Sidebar ── */}
          <aside className="gl-sidebar">
            <div className="gl-filter-hdr">
              <span className="gl-filter-hdr-title">Filter Products</span>
              <button className="gl-reset-btn" onClick={handleReset}>Reset</button>
            </div>

            <div className="gl-filter-group">
              <p className="gl-filter-label">🗂 Category</p>
              <select
                className="gl-filter-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat === "All" ? "All Categories" : cat}</option>
                ))}
              </select>
            </div>

            <div className="gl-filter-divider" />

            <div className="gl-filter-group">
              <p className="gl-filter-label">💰 Price Range</p>
              <select
                className="gl-filter-select"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
              >
                <option value="all">All Prices</option>
                <option value="0-10">Under $10</option>
                <option value="10-100">$10 – $100</option>
                <option value="100-500">$100 – $500</option>
                <option value="500-1000">$500 – $1,000</option>
                <option value="1000+">$1,000+</option>
              </select>
            </div>

            <div className="gl-filter-divider" />

            <div className="gl-filter-group">
              <p className="gl-filter-label">✨ Condition</p>
              {CONDITIONS.map((cond) => (
                <label key={cond} className="gl-checkbox-label">
                  <input
                    type="checkbox"
                    className="gl-checkbox"
                    checked={selectedConditions.includes(cond)}
                    onChange={() => toggleCondition(cond)}
                  />
                  {cond}
                </label>
              ))}
            </div>

            <div className="gl-filter-divider" />

            <div className="gl-confidence-card">
              <span className="gl-confidence-icon">🛡️</span>
              <div>
                <p className="gl-confidence-title">Buy with confidence</p>
                <p className="gl-confidence-text">All listings are from verified SFSU students.</p>
              </div>
            </div>
          </aside>

          {/* ── RIGHT: Listings Content ── */}
          <main className="gl-main">

            {/* Header */}
            <div className="gl-main-hdr">
              <div className="gl-main-hdr-left">
                <h2 className="gl-main-title">{headingText}</h2>
                <p className="gl-main-subtitle">Find great items from fellow SFSU students.</p>
                {!loading && !fetchError && (
                  <span className="gl-result-count">
                    {filtered.length} result{filtered.length !== 1 ? "s" : ""}
                    {searchQuery ? ` for "${searchQuery}"` : ""}
                  </span>
                )}
              </div>
              <select
                className="gl-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
>
                <option value="default">Sort: Default</option>
                <option value="high-low">Price: High → Low</option>
                <option value="low-high">Price: Low → High</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="a-z">A → Z</option>
                <option value="z-a">Z → A</option>
              </select>
            </div>

            {/* Product grid */}
            <div className="gl-grid">
              {loading ? (
                <div className="gl-empty">
                  <span className="gl-empty-icon">⏳</span>
                  <p className="gl-empty-title">Loading listings…</p>
                </div>
              ) : fetchError ? (
                <div className="gl-empty">
                  <span className="gl-empty-icon">⚠️</span>
                  <p className="gl-empty-title">Could not load listings.</p>
                  <p className="gl-empty-sub">Make sure the server is running and try again.</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="gl-empty">
                  <span className="gl-empty-icon">🔍</span>
                  <p className="gl-empty-title">No listings match your filters.</p>
                  <p className="gl-empty-sub">Try adjusting your filters or search terms.</p>
                  <button className="gl-empty-reset" onClick={handleReset}>Clear all filters</button>
                </div>
              ) : (
                filtered.map((item) => (
                  <div className="gl-card" key={item.id}>
                    <div className="gl-card-img-wrap">
                      {item.photo
                        ? <img src={item.photo} alt={item.title} className="gl-card-img" />
                        : <div className="gl-card-img-placeholder"><span>📦</span><span>No Image</span></div>}
                    </div>
                    <div className="gl-card-body">
                      <h3 className="gl-card-title">{item.title}</h3>
                      <p className="gl-card-category">{item.category || "Uncategorized"}</p>
                      {item.condition && (
                        <span className={`gl-cond-badge gl-cond-badge--${item.condition.toLowerCase().replace(" ", "-")}`}>
                          {item.condition}
                        </span>
                      )}
                      <div className="gl-card-footer">
                        <span className="gl-card-price">${item.price.toFixed(2)}</span>
                        <div className="gl-card-actions">
                          <button className="gl-details-btn" onClick={() => navigate(`/listings/${item.id}`)}>View Details</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* CTA */}
            <div className="gl-cta">
              <div className="gl-cta-text">
                <h3 className="gl-cta-title">Don't see what you're looking for?</h3>
                <p className="gl-cta-sub">Be the first to list it and help fellow students.</p>
              </div>
              <button className="gl-cta-btn" onClick={() => navigate("/post-listing")}>+ Add a Listing</button>
            </div>

          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Listings;
