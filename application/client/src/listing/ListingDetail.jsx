import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin, authFetch, getUser } from "../utils/auth";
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


/* ─────────────────────────────────────────────
   Report Modal
───────────────────────────────────────────── */
function ReportModal({ listingId, sellerId, onClose }) {
  const [reason, setReason]         = useState("");
  const [details, setDetails]       = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [error, setError]           = useState("");
  const currentUser = getUser();

  const handleSubmit = async () => {
    if (!reason) { setError("Please select a reason."); return; }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/report-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporter_user_id:    currentUser?.user_id,
          reported_user_id:    sellerId || null,
          reported_listing_id: listingId,
          report_type:         "LISTING",
          reason_category:     reason,
          description:         details.trim(),
          status:              "pending",
        }),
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
const MOCK_LISTING = {
  listing_id: "test",
  title: "Calculus: Early Transcendentals — 9th Edition",
  price: 45,
  description: "Used for one semester in MATH 226. All pages intact, minimal highlighting in chapters 1–3 only. No water damage. Great condition for the price — same book goes for $180+ new at the SFSU bookstore.\n\nComes with the access code card (unused, still sealed).",
  tags: "Textbooks",
  condition: "Good",
  status: "Active",
  created_at: "2026-04-18T10:00:00Z",
  seller_id: 99,
  seller_username: "testuser",
  location: "SFSU Library, 1st Floor — J. Paul Leonard Library",
};

const MOCK_PHOTOS = [
  { photo_id: 1, url: "https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&q=80" },
  { photo_id: 2, url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80" },
  { photo_id: 3, url: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80" },
];

function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const isMock = id === "test";

  const [listing, setListing]                 = useState(isMock ? MOCK_LISTING : null);
  const [photos, setPhotos]                   = useState(isMock ? MOCK_PHOTOS : []);
  const [activePhoto, setActivePhoto]         = useState(0);
  const [loading, setLoading]                 = useState(!isMock);
  const [showReport, setShowReport]           = useState(false);
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [messageText, setMessageText]         = useState("");
  const [messageSent, setMessageSent]         = useState(false);
  const [sendingMessage, setSendingMessage]   = useState(false);

  useEffect(() => {
    if (isMock) return;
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
      const res = await authFetch("/api/messages", {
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
      } else if (res.status === 401) {
        // authFetch already redirected
      } else {
        const data = await res.json().catch(() => ({}));
        if (data.error === "You cannot message yourself.") {
          alert("You cannot message your own listing.");
        } else {
          alert("Failed to send message. Please try again.");
        }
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
      {showReport && <ReportModal listingId={id} sellerId={listing?.seller_id} onClose={() => setShowReport(false)} />}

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

          {/* ── LEFT: Gallery ── */}
          <div className="ld-left-col">
            <div className="ld-main-img-wrap">
              {activePhotoUrl
                ? <img src={activePhotoUrl} alt={listing.title} className="ld-main-img-el" />
                : <div className="ld-img-placeholder">📦<br />No Image</div>
              }
              {photos.length > 1 && (
                <>
                  <button className="ld-overlay-arrow ld-overlay-arrow--left" onClick={() => setActivePhoto((p) => Math.max(0, p - 1))} disabled={activePhoto === 0}>‹</button>
                  <button className="ld-overlay-arrow ld-overlay-arrow--right" onClick={() => setActivePhoto((p) => Math.min(photos.length - 1, p + 1))} disabled={activePhoto === photos.length - 1}>›</button>
                </>
              )}
            </div>

            {photos.length > 0 && (
              <div className="ld-thumbs-row">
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

          {/* ── RIGHT (sticky): All product info ── */}
          <div className="ld-right-col">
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

            {/* CTA */}
            {!isLoggedIn() ? (
              <button className="ld-message-btn" onClick={() => goToLogin(navigate, location.pathname)}>
                💬 Message Seller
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
                💬 Message Seller
              </button>
            )}

            <button className="ld-report-btn" onClick={() => setShowReport(true)}>
              🚩 Report this listing
            </button>

          </div>
        </div>

        {/* ── Below grid: Description + Seller + Location ── */}
        <div className="ld-bottom">
          <div className="ld-card">
            <h4 className="ld-card-heading">📋 Description</h4>
            <p className="ld-desc-text">{listing.description || "No description provided."}</p>
          </div>

          <div className="ld-bottom-cards">
            <div className="ld-card">
              <h4 className="ld-card-heading">About the Seller</h4>
              <div className="ld-seller-row">
                <div className="ld-seller-avatar">
                  {(listing.seller_username || "S")[0].toUpperCase()}
                </div>
                <div className="ld-seller-info">
                  <div className="ld-seller-name-line">
                    <span className="ld-seller-name">{listing.seller_username || "SFSU Student"}</span>
                    <span className="ld-verified-badge">✔ Verified</span>
                  </div>
                  <p className="ld-seller-checks">SFSU Student · Verified Member</p>
                </div>
              </div>
              <div className="ld-confidence-banner">
                <span className="ld-confidence-icon">✔</span>
                <div>
                  <p className="ld-confidence-title">Buy with confidence</p>
                  <p className="ld-confidence-sub">All SFSU student sellers are verified.</p>
                </div>
              </div>
            </div>

            <div className="ld-card">
              <h4 className="ld-card-heading">📍 Pickup Location</h4>
              {listing.location ? (
                <>
                  <a
                    className="ld-location-address ld-location-link"
                    href={`https://www.google.com/maps/search/${encodeURIComponent(listing.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {listing.location} ↗
                  </a>
                  <iframe
                    title="Pickup location map"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(listing.location)}&output=embed`}
                    width="100%"
                    height="160"
                    style={{ border: 0, borderRadius: "10px", display: "block", marginTop: "0.6rem" }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </>
              ) : (
                <p className="ld-location-note">Exact meetup location will be shared in chat.</p>
              )}
            </div>
          </div>
        </div>

      </div>

      <Footer />
    </div>
  );
}

export default ListingDetail;
