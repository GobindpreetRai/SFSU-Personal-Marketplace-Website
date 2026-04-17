import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin } from "../utils/auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./ListingDetail.css";

function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [listing, setListing] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Contact form state
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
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

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!senderName || !senderEmail || !message) return;
    // Future: hook up to a messaging API
    setSent(true);
  };

  if (loading) return (
    <div className="detail-page">
      <Navbar />
      <div className="detail-loading">Loading...</div>
      <Footer />
    </div>
  );

  if (notFound) return (
    <div className="detail-page">
      <Navbar />
      <div className="detail-loading">Listing not found.</div>
      <Footer />
    </div>
  );

  const resolvePhoto = (p) => p.url || (p.image_file_path ? `/${p.image_file_path}` : null);
  const activePhotoUrl = photos[activePhoto] ? resolvePhoto(photos[activePhoto]) : null;

  return (
    <div className="detail-page">
      <Navbar />

      {/* ── Back button ── */}
      <div className="detail-breadcrumb">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>

      {/* ── Main ── */}
      <div className="detail-body">

        {/* ── Left: Images ── */}
        <div className="detail-images">
          <div className="detail-main-img">
            {activePhotoUrl ? (
              <img src={activePhotoUrl} alt={listing.title} />
            ) : (
              <div className="detail-img-placeholder">No Image</div>
            )}
          </div>
          {photos.length > 1 && (
            <div className="detail-thumbnails">
              {photos.map((p, i) => (
                <img
                  key={p.photo_id}
                  src={resolvePhoto(p)}
                  alt={`Photo ${i + 1}`}
                  className={`detail-thumb ${i === activePhoto ? "active" : ""}`}
                  onClick={() => setActivePhoto(i)}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Info ── */}
        <div className="detail-info">

          <div className="detail-title-section">
            <h1 className="detail-title">{listing.title}</h1>
            <p className="detail-description">{listing.description}</p>
          </div>

          <div className="detail-meta">
            <div className="detail-meta-row">
              <span className="detail-meta-label">Listing type</span>
              <span className="detail-meta-value">For Sale</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Condition</span>
              <span className="detail-meta-value">Used</span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Price</span>
              <span className="detail-meta-value detail-price">
                ${Number(listing.price).toFixed(2)}
              </span>
            </div>
            <div className="detail-meta-row">
              <span className="detail-meta-label">Category</span>
              <span className="detail-meta-value">{listing.tags || "—"}</span>
            </div>
          </div>

          <button
            className="message-seller-btn"
            onClick={() => !isLoggedIn() && goToLogin(navigate, location.pathname)}
          >
            💬 Message Seller
          </button>

          {/* ── Contact Form ── */}
          <div className="detail-contact">
            <h3 className="contact-title">CONTACT SELLER</h3>

            {!isLoggedIn() ? (
              <div className="contact-auth-prompt">
                <p>You need to be signed in to contact the seller.</p>
                <button
                  className="contact-signin-btn"
                  onClick={() => goToLogin(navigate, location.pathname)}
                >
                  Sign In to Send a Message
                </button>
              </div>
            ) : sent ? (
              <p className="contact-sent">✅ Message sent successfully!</p>
            ) : (
              <>
                <p className="contact-subtitle">
                  Send a message to the seller. Ask questions or express your interest.
                </p>
                <form className="contact-form" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    className="contact-input"
                    placeholder="Your Name"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                  <input
                    type="email"
                    className="contact-input"
                    placeholder="Your Email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                  />
                  <textarea
                    className="contact-input contact-textarea"
                    placeholder="Message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <button type="submit" className="contact-send-btn">
                    Send Message
                  </button>
                </form>
              </>
            )}
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}

export default ListingDetail;
