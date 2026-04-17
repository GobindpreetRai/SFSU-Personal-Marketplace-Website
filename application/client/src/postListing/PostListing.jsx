import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin } from "../utils/auth";
import "./PostListing.css";

const CATEGORIES = [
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

function PostListing() {
  const navigate = useNavigate();

  const [title, setTitle]           = useState("");
  const [category, setCategory]     = useState("");
  const [price, setPrice]           = useState("");
  const [condition, setCondition]   = useState("Used");
  const [description, setDescription] = useState("");
  const [photos, setPhotos]         = useState([]);
  const [previews, setPreviews]     = useState([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");

  // Guard: redirect to login if not signed in
  useEffect(() => {
    if (!isLoggedIn()) {
      goToLogin(navigate, "/post-listing");
    }
  }, [navigate]);

  const handlePhotos = (e) => {
    const files = Array.from(e.target.files);
    setPhotos(files);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !category || !price || !description.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (Number(price) < 0) {
      setError("Price cannot be negative.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:       title.trim(),
          description: description.trim(),
          price:       Number(price),
          tags:        category,
          condition,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create listing. Please try again.");
        return;
      }

      const listingId = data.listing_id || data.id;

      // Upload photos if any
      if (photos.length > 0 && listingId) {
        const formData = new FormData();
        photos.forEach((f) => formData.append("photos", f));
        await fetch(`/api/photos/${listingId}`, { method: "POST", body: formData });
      }

      navigate(`/listings/${listingId}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-page">
      <Navbar />

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>

      <div className="post-body">
        <div className="post-card">
          <h1 className="post-title">Post a Listing</h1>
          <p className="post-subtitle">Fill in the details below to list your item for sale.</p>

          {error && <div className="post-error">{error}</div>}

          <form className="post-form" onSubmit={handleSubmit}>

            {/* Title */}
            <div className="post-field">
              <label className="post-label">Title <span className="required">*</span></label>
              <input
                type="text"
                className="post-input"
                placeholder="e.g. Biology Textbook, MacBook Pro 2021"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
              />
            </div>

            {/* Category + Condition row */}
            <div className="post-row">
              <div className="post-field">
                <label className="post-label">Category <span className="required">*</span></label>
                <select
                  className="post-input post-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="post-field">
                <label className="post-label">Condition <span className="required">*</span></label>
                <div className="post-condition-btns">
                  {["New", "Like New", "Good", "Used"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`condition-btn ${condition === c ? "active" : ""}`}
                      onClick={() => setCondition(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="post-field post-field-half">
              <label className="post-label">Price ($) <span className="required">*</span></label>
              <div className="post-price-wrap">
                <span className="price-symbol">$</span>
                <input
                  type="number"
                  className="post-input post-price-input"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            </div>

            {/* Description */}
            <div className="post-field">
              <label className="post-label">Description <span className="required">*</span></label>
              <textarea
                className="post-input post-textarea"
                placeholder="Describe the item — include details like brand, model, age, and why you're selling it."
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={1000}
              />
              <span className="post-char-count">{description.length}/1000</span>
            </div>

            {/* Photos */}
            <div className="post-field">
              <label className="post-label">Photos</label>
              <label className="post-photo-drop">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="post-photo-input"
                  onChange={handlePhotos}
                />
                <span className="post-photo-icon">📷</span>
                <span className="post-photo-text">
                  {photos.length > 0
                    ? `${photos.length} photo${photos.length > 1 ? "s" : ""} selected`
                    : "Click to upload photos"}
                </span>
              </label>

              {previews.length > 0 && (
                <div className="post-photo-previews">
                  {previews.map((src, i) => (
                    <img key={i} src={src} alt={`Preview ${i + 1}`} className="post-photo-thumb" />
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="post-submit-btn" disabled={loading}>
              {loading ? "Posting..." : "Post Listing"}
            </button>

          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default PostListing;
