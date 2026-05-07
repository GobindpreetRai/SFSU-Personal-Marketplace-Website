import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin } from "../utils/auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./ListingDetail.css";

/* ─── Report reasons ─── */
const REPORT_REASONS = [
  { value: "prohibited", label: "Prohibited item",                     desc: "The item is not allowed on the marketplace" },
  { value: "spam",       label: "Spam or scam",                        desc: "The listing looks like spam or a scam" },
  { value: "misleading", label: "Misleading listing",                  desc: "The title, description, or photos are misleading" },
  { value: "harassment", label: "Harassment or inappropriate content", desc: "The listing contains harmful or inappropriate content" },
  { value: "other",      label: "Other",                               desc: "Something else not listed above" },
];

/* ─── Safety tips data ─── */
const SAFETY_TIPS = [
  { icon: "📍", title: "Meet in public",         desc: "Always meet on SFSU campus — the library, student union, or other busy areas." },
  { icon: "🔍", title: "Inspect before paying",  desc: "Check the item carefully in person before handing over any money." },
  { icon: "💸", title: "No online payments",     desc: "Never send money before seeing the item. Scammers ask for advance payment." },
  { icon: "💬", title: "Use in-app messaging",   desc: "Keep all communication inside SFSU Marketplace. Never share personal details." },
];

/* ─────────────────────────────────────────────
   Report Modal
───────────────────────────────────────────── */
function ReportModal({ listingId, onClose }) {
  const [reason, setReason]         = useState("");
  const [details, setDetails]       = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [error, setError]           = useState("");

  const handleSubmit = async () => {
    if (!reason) { setError("Please select a reason."); return; }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/listings/${listingId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, details: details.trim() }),
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        setError("Failed to submit report. Please try again.");
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ld-modal-overlay" onClick={onClose}>
      <div className="ld-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ld-modal-header">
          <h3 className="ld-modal-title">Report this listing</h3>
          <button className="ld-modal-close" onClick={onClose}>✕</button>
        </div>

        {submitted ? (
          <div className="ld-modal-body">
            <div className="ld-report-success">
              <span className="ld-report-success-icon">✅</span>
              <p>Thank you for your report. Our moderators will review it shortly.</p>
              <button className="ld-modal-got-it" onClick={onClose}>Close</button>
            </div>
          </div>
        ) : (
          <>
            <div className="ld-modal-body">
              <p className="ld-modal-intro">
                Tell us why you are reporting this listing. Our moderators will review your report.
              </p>

              <div className="ld-report-section">
                <p className="ld-report-label">
                  Reason for reporting <span className="ld-report-required">*</span>
                </p>
                <div className="ld-report-options">
                  {REPORT_REASONS.map((r) => (
                    <label
                      key={r.value}
                      className={`ld-report-option ${reason === r.value ? "ld-report-option--selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="report-reason"
                        value={r.value}
                        checked={reason === r.value}
                        onChange={() => { setReason(r.value); setError(""); }}
                        className="ld-report-radio"
                      />
                      <div>
                        <span className="ld-report-option-label">{r.label}</span>
                        <span className="ld-report-option-desc">{r.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
                {error && <p className="ld-report-error">{error}</p>}
              </div>

              <div className="ld-report-section">
                <p className="ld-report-label">Additional details (optional)</p>
                <textarea
                  className="ld-report-textarea"
                  rows={4}
                  maxLength={500}
                  placeholder="Provide any additional information that can help us understand the issue..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
                <span className="ld-report-counter">{details.length} / 500</span>
              </div>
            </div>

            <div className="ld-modal-footer ld-report-footer">
              <button className="ld-report-cancel" onClick={onClose}>Cancel</button>
              <button
                className="ld-report-submit"
                onClick={handleSubmit}
                disabled={submitting || !reason}
              >
                {submitting ? "Submitting…" : "Submit Report"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Safety Modal (learn more)
───────────────────────────────────────────── */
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
            Your safety is our top priority. Follow these guidelines for a secure experience on campus.
          </p>
          <ul className="ld-modal-list">
            {SAFETY_TIPS.map((t) => (
              <li key={t.title}>
                <span className="ld-modal-icon">{t.icon}</span>
                <div>
                  <strong>{t.title}</strong>
                  <p>{t.desc}</p>
                </div>
              </li>
            ))}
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

/* ─────────────────────────────────────────────
   Condition Badge
───────────────────────────────────────────── */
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
  const s = map[key];
  return (
    <span className="ld-cond-badge" style={{ background: s.bg, color: s.color }}>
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
  } catch { return dateStr; }
}

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [listing, setListing]                 = useState(null);
  const [photos, setPhotos]                   = useState([]);
  const [activePhoto, setActivePhoto]         = useState(0);
  const [loading, setLoading]                 = useState(true);
  const [showSafety, setShowSafety]           = useState(false);
  const [showReport, setShowReport]           = useState(false);
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [messageText, setMessageText]         = useState("");
  const [messageSent, setMessageSent]         = useState(false);
  const [sendingMessage, setSendingMessage]   = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [listingRes, photosRes] = await Promise.all([
          fetch(`/api/listings/${id}`),
          fetch(`/api/photos/${id}`),
        ]);

        if (!listingRes.ok) {
          setLoading(false);
          return;
        }

        const listingData = await listingRes.json();
        setListing(listingData.listing);

        if (photosRes.ok) {
          const photoData = await photosRes.json();
          setPhotos(photoData.photos || []);
        }
      } catch (err) {
        console.error("[ListingDetail]", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return (
    <div className="ld-page"><Navbar /><div className="ld-loading">Loading…</div><Footer /></div>
  );
  if (!listing) return (
    <div className="ld-page"><Navbar /><div className="ld-loading">Listing not found.</div><Footer /></div>
  );

  const resolvePhoto = (p) => p.url || (p.image_file_path ? `/${p.image_file_path}` : null);
  const activePhotoUrl = photos[activePhoto] ? resolvePhoto(photos[activePhoto]) : null;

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

  const metaRows = [
    { icon: "🏷",  label: "Condition", value: <ConditionBadge condition={listing.condition} /> },
    { icon: "🛍",  label: "Category",  value: listing.tags || "—" },
    { icon: "✅",  label: "Status",    value: listing.status || "—" },
    { icon: "📅",  label: "Listed",    value: formatDate(listing.created_at) },
  ];

  return (
    <div className="ld-page">
      <Navbar />
      {showSafety && <SafetyModal onClose={() => setShowSafety(false)} />}
      {showReport && <ReportModal listingId={id} onClose={() => setShowReport(false)} />}

      <div className="ld-wrapper">

        {/* Top bar: back + breadcrumb */}
        <div className="ld-topbar">
          <button className="ld-back-link" onClick={() => navigate(-1)}>← Back to listings</button>
          <nav className="ld-breadcrumb">
            <span className="ld-bc-link" onClick={() => navigate("/")}>Home</span>
            <span className="ld-bc-sep">›</span>
            <span
              className="ld-bc-link"
              onClick={() => navigate(`/listings?category=${encodeURIComponent(listing.tags || "")}`)}
            >
              {listing.tags || "Listings"}
            </span>
            <span className="ld-bc-sep">›</span>
            <span className="ld-bc-current">{listing.title}</span>
          </nav>
        </div>

        {/* ── 2-column grid ── */}
        <div className="ld-grid">

          {/* ── LEFT 65%: Gallery + Safety Tips ── */}
          <div className="ld-left-col">
            <div className="ld-gallery">

              {/* Main image with overlay arrows */}
              <div className="ld-main-img-wrap">
                {activePhotoUrl
                  ? <img src={activePhotoUrl} alt={listing.title} className="ld-main-img-el" />
                  : <div className="ld-img-placeholder">📦<br />No Image</div>
                }
                {photos.length > 1 && (
                  <>
                    <button
                      className="ld-overlay-arrow ld-overlay-arrow--left"
                      onClick={() => setActivePhoto((p) => Math.max(0, p - 1))}
                      disabled={activePhoto === 0}
                    >‹</button>
                    <button
                      className="ld-overlay-arrow ld-overlay-arrow--right"
                      onClick={() => setActivePhoto((p) => Math.min(photos.length - 1, p + 1))}
                      disabled={activePhoto === photos.length - 1}
                    >›</button>
                  </>
                )}
              </div>

              {/* Thumbnail strip */}
              {photos.length > 0 && (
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
              )}
            </div>

            {/* Description */}
            <div className="ld-card">
              <h4 className="ld-card-heading">📋 Description</h4>
              <p className="ld-desc-text">{listing.description || "No description provided."}</p>
            </div>

            {/* Safety Tips — flex:1 so bottom aligns with location card */}
            <div className="ld-card ld-safety-card">
              <div className="ld-safety-header">
                <h4 className="ld-card-heading">🛡 Safety Tips</h4>
                <button className="ld-safety-more" onClick={() => setShowSafety(true)}>
                  Learn more →
                </button>
              </div>
              <div className="ld-safety-grid">
                {SAFETY_TIPS.map((t) => (
                  <div className="ld-safety-item" key={t.title}>
                    <span className="ld-safety-icon">{t.icon}</span>
                    <div>
                      <p className="ld-safety-title">{t.title}</p>
                      <p className="ld-safety-desc">{t.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT 35%: Info + Seller + Location ── */}
          <div className="ld-right-col">

            {/* Info card */}
            <div className="ld-info-card">
              <span className="ld-category-pill">{listing.tags || "Item"}</span>
              <h1 className="ld-title">{listing.title}</h1>
              <p className="ld-price">${Number(listing.price).toFixed(2)}</p>

              <div className="ld-divider" />

              <div className="ld-meta-table">
                {metaRows.map(({ icon, label, value }) => (
                  <div className="ld-meta-row" key={label}>
                    <span className="ld-meta-icon">{icon}</span>
                    <span className="ld-meta-label">{label}</span>
                    <span className="ld-meta-value">{value}</span>
                  </div>
                ))}
              </div>

              <div className="ld-divider" />

              {/* Primary CTA */}
              {!isLoggedIn() ? (
                <button className="ld-message-btn" onClick={() => goToLogin(navigate, location.pathname)}>
                  Message Seller
                </button>
              ) : messageSent ? (
                <div className="ld-message-sent">
                  ✅ Message sent! The seller will reply shortly.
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
                    <button className="ld-msg-cancel" onClick={() => { setShowMessageForm(false); setMessageText(""); }}>Cancel</button>
                    <button className="ld-msg-send" onClick={handleSendMessage} disabled={!messageText.trim() || sendingMessage}>
                      {sendingMessage ? "Sending…" : "Send"}
                    </button>
                  </div>
                </div>
              ) : (
                <button className="ld-message-btn" onClick={() => setShowMessageForm(true)}>
                  Message Seller
                </button>
              )}

              {/* Secondary CTA — Report */}
              <button className="ld-report-btn" onClick={() => setShowReport(true)}>
                🚩 Report this listing
              </button>
            </div>

            {/* Seller card */}
            <div className="ld-card">
              <div className="ld-seller-row">
                <div className="ld-seller-avatar">S</div>
                <div className="ld-seller-info">
                  <div className="ld-seller-name-line">
                    <span className="ld-seller-name">SFSU Student</span>
                    <span className="ld-verified-badge">✔ Verified</span>
                  </div>
                  <div className="ld-seller-stars">
                    ★★★★<span style={{ fontSize: "0.75rem" }}>½</span>
                    <span className="ld-seller-review-count">4.5 · 5 reviews</span>
                  </div>
                  <p className="ld-seller-checks">
                    Email Verified · Phone Verified · SFSU Student ID Verified
                  </p>
                </div>
              </div>
            </div>

            {/* Location card */}
            <div className="ld-card">
              <h4 className="ld-card-heading">📍 Location</h4>
              <iframe
                title="SFSU Campus Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3155.0!2d-122.4784!3d37.7225!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808f7e07b4a0a0a9%3A0xd7e8e2b1c8e3a0c5!2sSan%20Francisco%20State%20University!5e0!3m2!1sen!2sus!4v1"
                width="100%"
                height="175"
                style={{ border: 0, borderRadius: "10px", display: "block" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <p className="ld-location-note">Exact meetup location will be shared in chat.</p>
              <p className="ld-location-address">San Francisco State University, San Francisco, CA 94132</p>
            </div>

          </div>
        </div>


      </div>

      <Footer />
    </div>
  );
}

export default ListingDetail;
