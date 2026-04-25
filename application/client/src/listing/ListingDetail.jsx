import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin } from "../utils/auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import imgCalBook from "../myAccount/calBook.jpeg";
import "./ListingDetail.css";

const MOCK_DETAIL = {
  "1": {
    listing: {
      title: "Calculus Textbook",
      description: "Stewart Calculus 8th edition. Used for MATH 226 at SFSU. Good condition — some highlighting in chapters 1–4 but otherwise clean. Comes with student solutions manual.",
      price: "45.00",
      tags: "Textbooks",
      condition: "Used",
      course: "MATH 226",
      edition: "8th Edition",
      publisher: "Cengage Learning",
      isbn: "978-1305270151",
      postedDate: "Apr 18, 2026",
      views: 42,
    },
    photos: [{ photo_id: 1, url: imgCalBook }],
  },
};

const MOCK_SELLER = {
  name: "John Doe",
  username: "@johndoe",
  verified: true,
  responseTime: "Typically responds within a few hours",
  memberSince: "January 2026",
  rating: 5.0,
  reviews: 12,
};

function ConditionBadge({ condition }) {
  const map = {
    "New":      { bg: "#dcfce7", color: "#15803d" },
    "Like New": { bg: "#dbeafe", color: "#1d4ed8" },
    "Good":     { bg: "#fef3c7", color: "#d97706" },
    "Used":     { bg: "#f3f4f6", color: "#6b7280" },
  };
  const style = map[condition] || map["Used"];
  return (
    <span className="ld-cond-badge" style={{ background: style.bg, color: style.color }}>
      {condition}
    </span>
  );
}

function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [listing, setListing] = useState(null);
  const [photos, setPhotos]   = useState([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const mock = MOCK_DETAIL[id];
    if (mock) {
      setListing(mock.listing);
      setPhotos(mock.photos);
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        const [listingRes, photosRes] = await Promise.all([
          fetch(`/api/listings/${id}`),
          fetch(`/api/photos/${id}`),
        ]);

        if (!listingRes.ok) { setNotFound(true); return; }

        const listingData = await listingRes.json();
        setListing(listingData.listing);

        if (photosRes.ok) {
          const photoData = await photosRes.json();
          setPhotos(photoData.photos || []);
        }
      } catch (err) {
        console.error(err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return (
    <div className="ld-page"><Navbar /><div className="ld-loading">Loading...</div><Footer /></div>
  );
  if (notFound) return (
    <div className="ld-page"><Navbar /><div className="ld-loading">Listing not found.</div><Footer /></div>
  );

  const resolvePhoto = (p) => p.url || (p.image_file_path ? `/${p.image_file_path}` : null);
  const activePhotoUrl = photos[activePhoto] ? resolvePhoto(photos[activePhoto]) : null;

  const metaRows = [
    { label: "Price",     value: <strong className="ld-price">${Number(listing.price).toFixed(2)}</strong> },
    { label: "Condition", value: <ConditionBadge condition={listing.condition || "Used"} /> },
    { label: "Category",  value: listing.tags || "—" },
    ...(listing.course    ? [{ label: "Course",    value: listing.course }]    : []),
    ...(listing.edition   ? [{ label: "Edition",   value: listing.edition }]   : []),
    ...(listing.publisher ? [{ label: "Publisher", value: listing.publisher }] : []),
  ];

  const detailCells = [
    { icon: "☑", label: "Condition", value: listing.condition || "Used" },
    { icon: "📖", label: "Edition",   value: listing.edition || "—" },
    { icon: "🔢", label: "ISBN",      value: listing.isbn || "—" },
    { icon: "📚", label: "Course",    value: listing.course || "—" },
    { icon: "🏢", label: "Publisher", value: listing.publisher || "—" },
  ];

  return (
    <div className="ld-page">
      <Navbar />

      <div className="ld-wrapper">
        {/* Back link */}
        <button className="ld-back-link" onClick={() => navigate(-1)}>
          ← Back to listings
        </button>

        {/* 3-column grid */}
        <div className="ld-grid">

          {/* ── LEFT: Gallery ── */}
          <div className="ld-gallery">
            <div className="ld-main-img">
              {activePhotoUrl
                ? <img src={activePhotoUrl} alt={listing.title} className="ld-main-img-el" />
                : <div className="ld-img-placeholder">📦<br />No Image</div>}
            </div>

            {photos.length > 0 && (
              <div className="ld-thumbs-row">
                <button
                  className="ld-arrow"
                  onClick={() => setActivePhoto((p) => Math.max(0, p - 1))}
                  disabled={activePhoto === 0}
                >‹</button>
                <div className="ld-thumbs">
                  {photos.map((p, i) => (
                    <img
                      key={p.photo_id || i}
                      src={resolvePhoto(p)}
                      alt={`Photo ${i + 1}`}
                      className={`ld-thumb ${i === activePhoto ? "ld-thumb--active" : ""}`}
                      onClick={() => setActivePhoto(i)}
                    />
                  ))}
                </div>
                <button
                  className="ld-arrow"
                  onClick={() => setActivePhoto((p) => Math.min(photos.length - 1, p + 1))}
                  disabled={activePhoto === photos.length - 1}
                >›</button>
              </div>
            )}
          </div>

          {/* ── CENTER: Info ── */}
          <div className="ld-info">
            <span className="ld-category-tag">🔵 {listing.tags || "Item"}</span>
            <h1 className="ld-title">{listing.title}</h1>
            <p className="ld-desc-preview">{listing.description}</p>

            <div className="ld-divider" />

            <div className="ld-meta-table">
              {metaRows.map(({ label, value }) => (
                <div className="ld-meta-row" key={label}>
                  <span className="ld-meta-label">{label}</span>
                  <span className="ld-meta-value">{value}</span>
                </div>
              ))}
            </div>

            <div className="ld-divider" />

            <div className="ld-description-block">
              <h3 className="ld-desc-heading">Description</h3>
              <p className="ld-desc-full">{listing.description}</p>
            </div>

            <div className="ld-divider" />

            <div className="ld-stats-row">
              <span className="ld-stat">
                <span className="ld-stat-icon">🕐</span>
                <span>
                  <span className="ld-stat-label">Posted</span>
                  <span className="ld-stat-val">{listing.postedDate || "Recently"}</span>
                </span>
              </span>
              <span className="ld-stat">
                <span className="ld-stat-icon">👁</span>
                <span>
                  <span className="ld-stat-label">Views</span>
                  <span className="ld-stat-val">{listing.views ?? "—"}</span>
                </span>
              </span>
            </div>
          </div>

          {/* ── RIGHT: Sidebar ── */}
          <aside className="ld-sidebar">

            {/* About the Seller */}
            <div className="ld-side-card">
              <h4 className="ld-side-heading">About the Seller</h4>
              <div className="ld-seller-top">
                <div className="ld-seller-avatar">
                  {MOCK_SELLER.name.charAt(0)}
                </div>
                <div>
                  <p className="ld-seller-name">{MOCK_SELLER.name}</p>
                  <p className="ld-seller-username">{MOCK_SELLER.username}</p>
                  {MOCK_SELLER.verified && (
                    <span className="ld-verified-badge">✔ Verified Email</span>
                  )}
                </div>
              </div>
              <div className="ld-seller-meta">
                <div className="ld-seller-meta-row">
                  <span>🕐</span>
                  <span>{MOCK_SELLER.responseTime}</span>
                </div>
                <div className="ld-seller-meta-row">
                  <span>👤</span>
                  <span>Member since {MOCK_SELLER.memberSince}</span>
                </div>
                <div className="ld-seller-meta-row">
                  <span>⭐</span>
                  <span>{MOCK_SELLER.rating} ({MOCK_SELLER.reviews} reviews)</span>
                </div>
              </div>
              <button
                className="ld-message-btn"
                onClick={() => isLoggedIn() ? navigate("/messages") : goToLogin(navigate, location.pathname)}
              >
                💬 Message Seller
              </button>
              <div className="ld-action-row">
                <button className="ld-action-btn">🤍 Save Item</button>
                <button className="ld-action-btn">↗ Share</button>
              </div>
            </div>

            {/* Safety Tips */}
            <div className="ld-side-card">
              <h4 className="ld-side-heading">🛡 Safety Tips</h4>
              <ul className="ld-safety-list">
                <li>Meet in public places</li>
                <li>Inspect the item before buying</li>
                <li>Never send money online</li>
                <li>Use in-app messaging</li>
              </ul>
              <button
                className="ld-safety-link"
                onClick={() => isLoggedIn() ? navigate("/messages") : goToLogin(navigate, location.pathname)}
              >
                Learn more about staying safe →
              </button>
            </div>

            {/* Location */}
            <div className="ld-side-card">
              <h4 className="ld-side-heading">📍 Location</h4>
              <p className="ld-location-city">San Francisco, CA</p>
              <p className="ld-location-sub">SFSU Campus Area</p>
              <div className="ld-map-placeholder">
                <span>🗺</span>
              </div>
            </div>

          </aside>

          {/* ── BOTTOM: Item Details (spans col 1+2) ── */}
          <div className="ld-item-details">
            <h3 className="ld-details-heading">Item Details</h3>
            <div className="ld-details-grid">
              {detailCells.map(({ icon, label, value }) => (
                <div className="ld-detail-cell" key={label}>
                  <span className="ld-detail-icon">{icon}</span>
                  <span className="ld-detail-label">{label}</span>
                  <span className="ld-detail-value">{value}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}

export default ListingDetail;
