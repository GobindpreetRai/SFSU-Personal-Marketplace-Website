import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin } from "../utils/auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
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

function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [listing, setListing]           = useState(null);
  const [photos, setPhotos]             = useState([]);
  const [activePhoto, setActivePhoto]   = useState(0);
  const [loading, setLoading]           = useState(true);
  const [notFound, setNotFound]         = useState(false);
  const [showSafety, setShowSafety]     = useState(false);
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [messageText, setMessageText]   = useState("");
  const [messageSent, setMessageSent]   = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [showDesc, setShowDesc]         = useState(true);
  const [showLoc, setShowLoc]           = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [listingRes, photosRes] = await Promise.all([
          fetch(`/api/listings/${id}`),
          fetch(`/api/photos/${id}`),
        ]);

        if (!listingRes.ok) {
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

  const handleSendMessage = async () => {
    if (!messageText.trim() || sendingMessage) return;
    setSendingMessage(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seller_id:       listing.seller_id,
          listing_id:      listing.listing_id,
          message_content: messageText.trim(),
        }),
      });
      if (res.ok) {
        setMessageSent(true);
        setMessageText("");
        setShowMessageForm(false);
      } else {
        alert("Failed to send message. Please try again.");
      }
    } catch {
      alert("Could not reach the server. Please try again.");
    } finally {
      setSendingMessage(false);
    }
  };

  return (
    <div className="ld-page">
      <Navbar />
      {showSafety && <SafetyModal onClose={() => setShowSafety(false)} />}

      <div className="ld-wrapper">
        <button className="ld-back-link" onClick={() => navigate(-1)}>← Back to listings</button>

        <div className="ld-grid">

          {/* ── LEFT: Gallery + Accordions ── */}
          <div className="ld-left-col">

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

            {/* Description accordion */}
            <div className="ld-accordion">
              <button className="ld-accordion-hdr" onClick={() => setShowDesc((v) => !v)}>
                <span>Description</span>
                <span className="ld-accordion-arrow">{showDesc ? "▲" : "▼"}</span>
              </button>
              {showDesc && (
                <div className="ld-accordion-body">
                  <p className="ld-desc-full">{listing.description || "No description provided."}</p>
                </div>
              )}
            </div>

            {/* Location accordion */}
            <div className="ld-accordion">
              <button className="ld-accordion-hdr" onClick={() => setShowLoc((v) => !v)}>
                <span>Location</span>
                <span className="ld-accordion-arrow">{showLoc ? "▲" : "▼"}</span>
              </button>
              {showLoc && (
                <div className="ld-accordion-body">
                  <p className="ld-location-city">San Francisco, CA</p>
                  <p className="ld-location-sub">SFSU Campus — 1600 Holloway Ave</p>
                  <div className="ld-map-embed">
                    <iframe
                      title="SFSU Campus Map"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3155.0!2d-122.4784!3d37.7225!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808f7e07b4a0a0a9%3A0xd7e8e2b1c8e3a0c5!2sSan%20Francisco%20State%20University!5e0!3m2!1sen!2sus!4v1"
                      width="100%"
                      height="200"
                      style={{ border: 0, borderRadius: "10px", display: "block" }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* ── RIGHT: Info + Map + Safety ── */}
          <div className="ld-right-col">

            {/* Breadcrumb */}
            <nav className="ld-breadcrumb">
              <span className="ld-bc-link" onClick={() => navigate("/")}>Home</span>
              <span className="ld-bc-sep">›</span>
              <span className="ld-bc-link" onClick={() => navigate(`/listings?category=${encodeURIComponent(listing.tags || "")}`)}>
                {listing.tags || "Listings"}
              </span>
              <span className="ld-bc-sep">›</span>
              <span className="ld-bc-current">{listing.title}</span>
            </nav>

            {/* Main info card */}
            <div className="ld-info-card">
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

              {/* Message button */}
              {!isLoggedIn() ? (
                <button className="ld-message-btn" onClick={() => goToLogin(navigate, location.pathname)}>
                  💬 Message Seller
                </button>
              ) : messageSent ? (
                <div className="ld-message-sent">
                  <span>✅</span> Message sent! The seller will reply shortly.
                  <button className="ld-message-again" onClick={() => setMessageSent(false)}>Send another</button>
                </div>
              ) : showMessageForm ? (
                <div className="ld-quick-message">
                  <textarea
                    className="ld-message-input"
                    rows={3}
                    placeholder="Hi, is this still available?"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  />
                  <div className="ld-message-actions">
                    <button className="ld-message-cancel" onClick={() => { setShowMessageForm(false); setMessageText(""); }}>Cancel</button>
                    <button className="ld-message-send" onClick={handleSendMessage} disabled={!messageText.trim() || sendingMessage}>
                      {sendingMessage ? "Sending…" : "Send"}
                    </button>
                  </div>
                </div>
              ) : (
                <button className="ld-message-btn" onClick={() => setShowMessageForm(true)}>
                  💬 Message Seller
                </button>
              )}

              <div className="ld-divider" />

              {/* Seller */}
              <div className="ld-seller-row">
                <div className="ld-seller-avatar">S</div>
                <div className="ld-seller-info">
                  <div className="ld-seller-name-line">
                    <span className="ld-seller-name">SFSU Student</span>
                    <span className="ld-verified-badge">✔ Verified</span>
                  </div>
                  <div className="ld-seller-stars">
                    ★★★★<span className="ld-star-half">½</span>
                    <span className="ld-seller-review-count">(4.5/5 from 12 reviews)</span>
                  </div>
                  <p className="ld-seller-checks">✔ Email, Phone, SFSU Student ID Verified</p>
                </div>
              </div>
            </div>

            {/* Map card */}
            <div className="ld-side-card">
              <iframe
                title="SFSU Campus Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3155.0!2d-122.4784!3d37.7225!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808f7e07b4a0a0a9%3A0xd7e8e2b1c8e3a0c5!2sSan%20Francisco%20State%20University!5e0!3m2!1sen!2sus!4v1"
                width="100%"
                height="180"
                style={{ border: 0, borderRadius: "10px", display: "block" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Safety Tips card */}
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

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default ListingDetail;
