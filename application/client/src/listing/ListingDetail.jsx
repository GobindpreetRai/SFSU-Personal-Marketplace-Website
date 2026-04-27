import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin } from "../utils/auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import imgCalBook from "../myAccount/calBook.jpeg";
import "./ListingDetail.css";

function SafetyModal({ onClose }) {
  return (
    <div className="ld-modal-overlay" onClick={onClose}>
      <div className="ld-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ld-modal-header">
          <h3 className="ld-modal-title">🛡 Staying Safe on SFSU Marketplace</h3>
          <button className="ld-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ld-modal-body">
          <p className="ld-modal-intro">
            Your safety is our top priority. Follow these guidelines to have a secure and positive experience buying and selling on campus.
          </p>
          <ul className="ld-modal-list">
            <li>
              <span className="ld-modal-icon">📍</span>
              <div>
                <strong>Meet in public places</strong>
                <p>Always meet on the SFSU campus — the library, student union, or other busy areas. Never meet at a private residence.</p>
              </div>
            </li>
            <li>
              <span className="ld-modal-icon">🔍</span>
              <div>
                <strong>Inspect before you pay</strong>
                <p>Check the item carefully in person before handing over any money. Test electronics, flip through textbooks, and verify condition matches the listing.</p>
              </div>
            </li>
            <li>
              <span className="ld-modal-icon">💬</span>
              <div>
                <strong>Use in-app messaging only</strong>
                <p>Keep all communication inside SFSU Marketplace. Never share your phone number, email, or personal details with strangers.</p>
              </div>
            </li>
            <li>
              <span className="ld-modal-icon">💳</span>
              <div>
                <strong>Cash or in-person payment only</strong>
                <p>Never send money online before seeing the item in person. Scammers often ask for advance payment.</p>
              </div>
            </li>
            <li>
              <span className="ld-modal-icon">🚩</span>
              <div>
                <strong>Trust your instincts</strong>
                <p>If something feels off — price too good to be true, seller is pushy — trust your gut and walk away.</p>
              </div>
            </li>
          </ul>
        </div>
        <div className="ld-modal-footer">
          <button className="ld-modal-got-it" onClick={onClose}>Got it, thanks!</button>
        </div>
      </div>
    </div>
  );
}

function ConditionBadge({ condition }) {
  const map = {
    "New":      { bg: "#dcfce7", color: "#15803d" },
    "Like New": { bg: "#dbeafe", color: "#1d4ed8" },
    "Good":     { bg: "#fef3c7", color: "#d97706" },
    "Used":     { bg: "#f3f4f6", color: "#6b7280" },
  };
  const key = condition
    ? Object.keys(map).find((k) => k.toLowerCase() === condition.toLowerCase()) || "Used"
    : "Used";
  const style = map[key];
  return (
    <span className="ld-cond-badge" style={{ background: style.bg, color: style.color }}>
      {condition || "Used"}
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

const MOCK_LISTING_1 = {
  listing_id: 1,
  title: "Calculus Textbook",
  description: "Calculus: Early Transcendentals, 8th Edition by James Stewart. Used for MATH 226 at SFSU. Good condition with no missing pages. Minor highlighting in a few chapters.",
  price: "45.00",
  condition: "Used",
  tags: "Textbooks",
  status: "Active",
  created_at: "2026-04-10T00:00:00Z",
};

function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [listing, setListing]       = useState(null);
  const [photos, setPhotos]         = useState([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading]       = useState(true);
  const [notFound, setNotFound]     = useState(false);
  const [showSafety, setShowSafety] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [listingRes, photosRes] = await Promise.all([
          fetch(`/api/listings/${id}`),
          fetch(`/api/photos/${id}`),
        ]);

        if (!listingRes.ok) {
          if (id === "1") { setListing(MOCK_LISTING_1); setPhotos([{ url: imgCalBook }]); setLoading(false); return; }
          setNotFound(true); return;
        }

        const listingData = await listingRes.json();
        setListing(listingData.listing);

        if (photosRes.ok) {
          const photoData = await photosRes.json();
          setPhotos(photoData.photos || []);
        }
      } catch (err) {
        console.error(err);
        if (id === "1") { setListing(MOCK_LISTING_1); setPhotos([{ url: imgCalBook }]); setLoading(false); return; }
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
    { label: "Condition", value: <ConditionBadge condition={listing.condition} /> },
    { label: "Category",  value: listing.tags || "—" },
    { label: "Status",    value: listing.status || "—" },
    { label: "Listed",    value: formatDate(listing.created_at) },
  ];

  const detailCells = [
    { icon: "☑",  label: "Condition", value: listing.condition || "—" },
    { icon: "🗂",  label: "Category",  value: listing.tags      || "—" },
    { icon: "💰",  label: "Price",     value: `$${Number(listing.price).toFixed(2)}` },
    { icon: "📅",  label: "Listed",    value: formatDate(listing.created_at) },
  ];

  return (
    <div className="ld-page">
      <Navbar />

      {showSafety && <SafetyModal onClose={() => setShowSafety(false)} />}

      <div className="ld-wrapper">
        <button className="ld-back-link" onClick={() => navigate(-1)}>
          ← Back to listings
        </button>

        <div className="ld-grid">

          {/* ── LEFT: Gallery ── */}
          <div className="ld-gallery">
            <div className="ld-main-img">
              {activePhotoUrl
                ? <img src={activePhotoUrl} alt={listing.title} className="ld-main-img-el" />
                : <div className="ld-img-placeholder">📦<br />No Image</div>}
            </div>

            {photos.length > 1 && (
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
          </div>

          {/* ── RIGHT: Sidebar ── */}
          <aside className="ld-sidebar">

            {/* Seller card */}
            <div className="ld-side-card">
              <h4 className="ld-side-heading">About the Seller</h4>
              <div className="ld-seller-top">
                <div className="ld-seller-avatar">S</div>
                <div>
                  <p className="ld-seller-name">SFSU Student</p>
                  <span className="ld-verified-badge">✔ Verified Email</span>
                </div>
              </div>
              <button
                className="ld-message-btn"
                onClick={() => isLoggedIn() ? navigate("/messages") : goToLogin(navigate, location.pathname)}
              >
                💬 Message Seller
              </button>
            </div>

            {/* Safety Tips */}
            <div className="ld-side-card">
              <h4 className="ld-side-heading">🛡 Safety Tips</h4>
              <ul className="ld-safety-list">
                <li>Meet in public places on campus</li>
                <li>Inspect the item before paying</li>
                <li>Never send money online</li>
                <li>Use in-app messaging only</li>
              </ul>
              <button className="ld-safety-link" onClick={() => setShowSafety(true)}>
                Learn more about staying safe →
              </button>
            </div>

            {/* Location */}
            <div className="ld-side-card">
              <h4 className="ld-side-heading">📍 Location</h4>
              <p className="ld-location-city">San Francisco, CA</p>
              <p className="ld-location-sub">SFSU Campus Area</p>
              <div className="ld-map-placeholder"><span>🗺</span></div>
            </div>

          </aside>

          {/* ── BOTTOM: Item Details ── */}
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
