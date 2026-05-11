import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin, getUser } from "../utils/auth";
import "./PostListing.css";

const CATEGORIES = [
  "Textbooks","Dorm Furniture","Electronics","Daily Needs",
  "Bicycles","Clothing","Sports & Outdoors","Musical Instruments",
  "Study & Office","Appliances",
];

const MEETUP_LOCATIONS = [
  "J. Paul Leonard Library — Main Entrance",
  "Cesar Chavez Student Center — 1st Floor Lobby",
  "Malcolm X Plaza — Center of Campus",
  "Student Services Building — Front Entrance",
  "Mashouf Wellness Center — Front Lobby",
];

const CONDITIONS  = ["New", "Like New", "Good", "Used"];
const STEP_LABELS = [
  { label: "Item Details",     desc: "Add the basics about your item." },
  { label: "Photos",           desc: "Add photos of your item." },
  { label: "Review & Publish", desc: "Review and publish your listing." },
];

/* ── Selling Guidelines Modal ── */
function GuidelinesModal({ onClose }) {
  return (
    <div className="gl-overlay" onClick={onClose}>
      <div className="gl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gl-header">
          <h3 className="gl-title">📘 Selling Guidelines</h3>
          <button className="gl-close" onClick={onClose}>✕</button>
        </div>
        <div className="gl-body">

          <div className="gl-section">
            <p className="gl-section-title">✅ What you can sell</p>
            <ul className="gl-list">
              <li>Textbooks and course materials</li>
              <li>Electronics in working condition</li>
              <li>Dorm furniture and household items</li>
              <li>Clothing, bikes, musical instruments</li>
              <li>Study supplies and stationery</li>
            </ul>
          </div>

          <div className="gl-section">
            <p className="gl-section-title">🚫 What's not allowed</p>
            <ul className="gl-list">
              <li>Illegal items or controlled substances</li>
              <li>Counterfeit or stolen goods</li>
              <li>Weapons or dangerous materials</li>
              <li>Digital goods, accounts, or licenses</li>
            </ul>
          </div>

          <div className="gl-section">
            <p className="gl-section-title">💡 Tips for a great listing</p>
            <ul className="gl-list">
              <li>Use clear, well-lit photos from multiple angles</li>
              <li>Write an honest and detailed description</li>
              <li>Price fairly — check similar listings first</li>
              <li>Respond to buyers promptly</li>
              <li>Meet in a public place on campus for pickup</li>
            </ul>
          </div>

          <div className="gl-section">
            <p className="gl-section-title">🤝 Community standards</p>
            <ul className="gl-list">
              <li>Be honest about item condition</li>
              <li>Honor agreed prices and meetup times</li>
              <li>Treat all buyers and sellers respectfully</li>
            </ul>
          </div>

        </div>
        <div className="gl-footer">
          <button className="gl-got-it" onClick={onClose}>Got it!</button>
        </div>
      </div>
    </div>
  );
}

/* ── Sidebar ── */
function Sidebar({ step, onOpenGuidelines }) {
  return (
    <aside className="pl-sidebar">
      <h2 className="pl-sidebar-title">Post a Listing</h2>
      <p className="pl-sidebar-sub">Create a clear listing to sell faster to SFSU students.</p>

      <div className="pl-steps">
        {STEP_LABELS.map((s, i) => {
          const n      = i + 1;
          const done   = n < step;
          const active = n === step;
          return (
            <div key={n} className={`pl-step ${active ? "pl-step--active" : done ? "pl-step--done" : ""}`}>
              <div className="pl-step-circle">{done ? "✓" : n}</div>
              <div>
                <p className="pl-step-label">{s.label}</p>
                <p className="pl-step-desc">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Step 1 — help card */}
      {step === 1 && (
        <div className="pl-help-card">
          <span className="pl-help-icon">📘</span>
          <div>
            <p className="pl-help-title">Need help?</p>
            <p className="pl-help-link" onClick={onOpenGuidelines}>View our selling guidelines</p>
          </div>
        </div>
      )}

      {/* Step 2 — photo tips */}
      {step === 2 && (
        <div className="pl-sidebar-extra">
          <div className="pl-sidebar-tips-card">
            <p className="pl-tips-title">📷 Photo Tips</p>
            {["Use good lighting", "Show all angles", "Focus on details", "Avoid blurry photos"].map((t) => (
              <p key={t} className="pl-tip-item">✔ {t}</p>
            ))}
            <p className="pl-tips-link">View photo guidelines</p>
          </div>
        </div>
      )}

      {/* Step 3 — almost there + checklist */}
      {step === 3 && (
        <div className="pl-sidebar-extra">
          <div className="pl-sidebar-almost-card">
            <span className="pl-almost-icon">📣</span>
            <p className="pl-almost-title">Almost there!</p>
            <p className="pl-almost-sub">Review your listing before publishing. You can edit anything before it goes live.</p>
          </div>
          <div className="pl-sidebar-checklist">
            <p className="pl-checklist-title">Before you publish</p>
            {["Double-check your price", "Make sure your photos are clear", "Be honest about condition"].map((t) => (
              <p key={t} className="pl-checklist-item">✔ {t}</p>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

/* ── Step 1: Item Details ── */
function StepItemDetails({ form, setForm, onNext, onSaveDraft, draftSaving, draftMsg }) {
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleNext = () => {
    if (!form.title.trim() || !form.category || !form.price || !form.description.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (Number(form.price) < 0) { setError("Price cannot be negative."); return; }
    setError("");
    onNext();
  };

  return (
    <div className="pl-content">
      <div className="pl-section-header">
        <span className="pl-section-icon">📋</span>
        <div>
          <h3 className="pl-section-title">Item Details</h3>
        </div>
      </div>

      <p className="pl-required-note"><span className="pl-req">*</span> Required fields</p>

      {error && <div className="pl-error">{error}</div>}

      {/* Title */}
      <div className="pl-field">
        <label className="pl-label">Title <span className="pl-req">*</span></label>
        <div className="pl-input-wrap">
          <input
            className="pl-input"
            placeholder="e.g. Calculus Textbook, Desk Lamp, MacBook Pro 2021"
            value={form.title}
            onChange={set("title")}
            maxLength={100}
          />
          <span className="pl-char-count">{form.title.length}/100</span>
        </div>
      </div>

      {/* Category + Condition */}
      <div className="pl-row">
        <div className="pl-field">
          <label className="pl-label">Category <span className="pl-req">*</span></label>
          <select className="pl-select" value={form.category} onChange={set("category")}>
            <option value="">Select a category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="pl-field">
          <label className="pl-label">Condition <span className="pl-req">*</span></label>
          <div className="pl-condition-row">
            {CONDITIONS.map((c) => (
              <button
                key={c}
                type="button"
                className={`pl-condition-btn ${form.condition === c ? "pl-condition-btn--active" : ""}`}
                onClick={() => setForm((f) => ({ ...f, condition: c }))}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="pl-row pl-row--half">
        <div className="pl-field">
          <label className="pl-label">Price <span className="pl-req">*</span></label>
          <div className="pl-price-wrap">
            <span className="pl-price-symbol">$</span>
            <input
              type="number"
              className="pl-input pl-price-input"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={form.price}
              onChange={set("price")}
            />
          </div>
        </div>
        <div className="pl-fair-price-tip">
          <span className="pl-tip-icon">📍</span>
          <div>
            <p className="pl-tip-title">Set a fair price</p>
            <p className="pl-tip-sub">Check similar listings to help price your item competitively.</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="pl-field">
        <label className="pl-label">Description <span className="pl-req">*</span></label>
        <div className="pl-input-wrap">
          <textarea
            className="pl-input pl-textarea"
            placeholder="Describe the item — include details like brand, model, age, condition, and why you're selling it."
            rows={5}
            value={form.description}
            onChange={set("description")}
            maxLength={1000}
          />
          <span className="pl-char-count">{form.description.length}/1000</span>
        </div>
      </div>

      {/* Meetup Location */}
      <div className="pl-field">
        <label className="pl-label">Meetup Location <span className="pl-req">*</span></label>
        <div className="pl-location-wrap">
          <span className="pl-location-icon">📍</span>
          <select className="pl-select pl-location-select" value={form.location} onChange={set("location")}>
            {MEETUP_LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <p className="pl-hint">🛡 All meetup spots are safe, public locations on the SFSU campus.</p>
      </div>

      {/* Actions */}
      {draftMsg && (
        <div className={`pl-draft-banner${draftMsg.startsWith("✅") ? " pl-draft-banner--saved" : " pl-draft-banner--error"}`}>
          {draftMsg}
        </div>
      )}
      <div className="pl-actions">
        <button type="button" className="pl-draft-btn" onClick={onSaveDraft} disabled={draftSaving}>
          {draftSaving ? "Saving…" : "Save Draft"}
        </button>
        <button type="button" className="pl-next-btn" onClick={handleNext}>
          Next: Add Photos →
        </button>
      </div>
    </div>
  );
}

/* ── Step 2: Photos ── */
function StepPhotos({ photos, setPhotos, previews, setPreviews, onNext, onBack }) {
  const [dropZoneDragging, setDropZoneDragging] = useState(false);
  const [dragIdx, setDragIdx]   = useState(null);
  const [overIdx, setOverIdx]   = useState(null);
  const inputRef = useRef(null);

  const addFiles = useCallback((files) => {
    const arr = Array.from(files).slice(0, 10 - photos.length);
    if (!arr.length) return;
    setPhotos((p) => [...p, ...arr]);
    setPreviews((p) => [...p, ...arr.map((f) => URL.createObjectURL(f))]);
  }, [photos.length, setPhotos, setPreviews]);

  const removePhoto = (i) => {
    setPhotos((p) => p.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const movePhoto = (from, to) => {
    if (to < 0 || to >= photos.length) return;
    const reorder = (arr) => {
      const next = [...arr];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    };
    setPhotos(reorder);
    setPreviews(reorder);
  };

  /* drag-to-reorder handlers */
  const onThumbDragStart = (e, i) => {
    setDragIdx(i);
    e.dataTransfer.effectAllowed = "move";
  };
  const onThumbDragOver = (e, i) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (i !== overIdx) setOverIdx(i);
  };
  const onThumbDrop = (e, i) => {
    e.preventDefault();
    if (dragIdx !== null && dragIdx !== i) movePhoto(dragIdx, i);
    setDragIdx(null);
    setOverIdx(null);
  };
  const onThumbDragEnd = () => { setDragIdx(null); setOverIdx(null); };

  /* drop-zone file handler (must not trigger on thumb drags) */
  const onZoneDrop = (e) => {
    e.preventDefault();
    setDropZoneDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  return (
    <div className="pl-content">
      <div className="pl-section-header">
        <span className="pl-section-icon">🖼️</span>
        <div>
          <h3 className="pl-section-title">Photos</h3>
          <p className="pl-section-sub">Add clear photos to attract more buyers.</p>
        </div>
      </div>

      <div
        className={`pl-drop-zone ${dropZoneDragging ? "pl-drop-zone--over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDropZoneDragging(true); }}
        onDragLeave={() => setDropZoneDragging(false)}
        onDrop={onZoneDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
        <span className="pl-drop-icon">🖼️</span>
        <p className="pl-drop-title">Upload Photos</p>
        <p className="pl-drop-sub">Drag and drop or click to browse<br />PNG, JPG up to 10MB each</p>
      </div>

      {previews.length > 0 && (
        <>
          <p className="pl-reorder-hint">Drag photos to reorder · First photo is the cover</p>
          <div className="pl-photo-grid">
            {previews.map((src, i) => (
              <div
                key={i}
                className={`pl-photo-thumb-wrap
                  ${dragIdx === i       ? "pl-photo-thumb-wrap--dragging" : ""}
                  ${overIdx === i && dragIdx !== i ? "pl-photo-thumb-wrap--over" : ""}
                `}
                draggable
                onDragStart={(e) => onThumbDragStart(e, i)}
                onDragOver={(e)  => onThumbDragOver(e, i)}
                onDrop={(e)      => onThumbDrop(e, i)}
                onDragEnd={onThumbDragEnd}
              >
                <img src={src} alt={`Photo ${i + 1}`} className="pl-photo-thumb" />
                {i === 0 && <span className="pl-photo-cover-badge">Cover</span>}
                <button className="pl-photo-remove" onClick={() => removePhoto(i)}>✕</button>
                <div className="pl-photo-arrows">
                  <button
                    className="pl-photo-arrow"
                    onClick={() => movePhoto(i, i - 1)}
                    disabled={i === 0}
                    title="Move left"
                  >‹</button>
                  <button
                    className="pl-photo-arrow"
                    onClick={() => movePhoto(i, i + 1)}
                    disabled={i === previews.length - 1}
                    title="Move right"
                  >›</button>
                </div>
              </div>
            ))}
          </div>
          <p className="pl-photo-count">{previews.length} of 10 photos added</p>
        </>
      )}

      <div className="pl-actions">
        <button type="button" className="pl-back-btn" onClick={onBack}>← Back</button>
        <button type="button" className="pl-next-btn" onClick={onNext}>
          Next: Review &amp; Publish →
        </button>
      </div>
    </div>
  );
}

/* ── Step 3: Review & Publish ── */
function StepReview({ form, previews, onBack, onPublish, loading, error }) {
  return (
    <div className="pl-content">
      <div className="pl-section-header">
        <span className="pl-section-icon">🚀</span>
        <div>
          <h3 className="pl-section-title">Review &amp; Publish</h3>
          <p className="pl-section-sub">Make sure everything looks good before publishing.</p>
        </div>
      </div>

      {error && <div className="pl-error">{error}</div>}

      <div className="pl-preview-card">
        <div className="pl-preview-header">
          <span className="pl-preview-label">Listing Preview</span>
          <button className="pl-preview-edit" onClick={onBack}>Edit</button>
        </div>
        <div className="pl-preview-body">
          <div className="pl-preview-img">
            {previews[0]
              ? <img src={previews[0]} alt="preview" className="pl-preview-photo" />
              : <div className="pl-preview-no-photo">No Photo</div>}
          </div>
          <div className="pl-preview-info">
            <p className="pl-preview-title">{form.title || "Untitled"}</p>
            <p className="pl-preview-price">${Number(form.price || 0).toFixed(2)}</p>
            <p className="pl-preview-condition">{form.condition}</p>
            <p className="pl-preview-location">📍 Meetup: {form.location}</p>
            <p className="pl-preview-desc">{form.description}</p>
          </div>
          <div className="pl-preview-meta">
            {[
              ["Category",  form.category || "—"],
              ["Condition", form.condition],
              ["Location",  form.location  || "—"],
            ].map(([k, v]) => (
              <div className="pl-meta-row" key={k}>
                <span className="pl-meta-key">{k}</span>
                <span className="pl-meta-val">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pl-actions">
        <button type="button" className="pl-back-btn" onClick={onBack}>← Back</button>
        <button type="button" className="pl-publish-btn" onClick={onPublish} disabled={loading}>
          {loading ? "Publishing..." : "🌐 Publish Listing"}
        </button>
      </div>

      <p className="pl-publish-note">Your listing will be visible to SFSU students after publishing.</p>
    </div>
  );
}

/* ── Main component ── */
function PostListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showGuidelines, setShowGuidelines] = useState(false);

  const [form, setForm] = useState({
    title: "", category: "", condition: "Used", price: "",
    description: "", location: MEETUP_LOCATIONS[0],
  });

  const [photos,      setPhotos]      = useState([]);
  const [previews,    setPreviews]    = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");
  const [draftId,     setDraftId]     = useState(null);
  const [draftSaving, setDraftSaving] = useState(false);
  const [draftMsg,    setDraftMsg]    = useState("");

  useEffect(() => {
    if (!isLoggedIn()) goToLogin(navigate, "/post-listing");
  }, [navigate]);

  const handleSaveDraft = async () => {
    setDraftSaving(true);
    setDraftMsg("");
    const user = getUser();
    try {
      const body = {
        seller_id:   user.user_id,
        title:       form.title.trim()       || "Untitled Draft",
        description: form.description.trim() || "(Draft)",
        price:       Number(form.price)      || 0,
        tags:        form.category           || "",
        condition:   form.condition,
        location:    form.location,
        status:      "Draft",
      };
      const url    = draftId ? `/api/listings/${draftId}` : "/api/listings";
      const method = draftId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftId ? { ...body, listing_id: draftId } : body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setDraftMsg(data.error || "Failed to save draft."); return; }
      if (!draftId) setDraftId(data.listing_id);
      setDraftMsg("✅ Draft saved! Find it in My Listings.");
      setTimeout(() => setDraftMsg(""), 3500);
    } catch {
      setDraftMsg("Could not connect to server.");
    } finally {
      setDraftSaving(false);
    }
  };

  const handlePublish = async () => {
    setError("");
    setLoading(true);
    const user = getUser();
    try {
      let listingId = draftId;

      if (draftId) {
        // Promote existing draft to Pending with final field values
        const res = await fetch(`/api/listings/${draftId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            listing_id:  draftId,
            seller_id:   user.user_id,
            title:       form.title.trim(),
            description: form.description.trim(),
            price:       Number(form.price),
            tags:        form.category,
            condition:   form.condition,
            location:    form.location,
            status:      "Pending",
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Failed to publish listing.");
          return;
        }
      } else {
        // No draft — create the listing fresh
        const res = await fetch("/api/listings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            seller_id:   user.user_id,
            title:       form.title.trim(),
            description: form.description.trim(),
            price:       Number(form.price),
            tags:        form.category,
            condition:   form.condition,
            location:    form.location,
          }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error || "Failed to create listing."); return; }
        listingId = data.listing_id || data.id;
      }

      // Upload photos
      if (photos.length > 0 && listingId) {
        for (const photoFile of photos) {
          const fd = new FormData();
          fd.append("photo", photoFile);
          fd.append("seller_id", user.user_id);
          fd.append("listing_id", listingId);
          await fetch("/api/photos", { method: "POST", body: fd });
        }
      }

      navigate(`/listings/${listingId}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pl-page">
      <Navbar />
      {showGuidelines && <GuidelinesModal onClose={() => setShowGuidelines(false)} />}
      <div className="pl-topbar">
        <button className="pl-nav-back" onClick={() => navigate(-1)}>
          <span className="pl-nav-back-arrow">‹</span> Back
        </button>
        <div className="pl-breadcrumb">
          <span className="pl-breadcrumb-root" onClick={() => navigate("/my-account")}>My Account</span>
          <span className="pl-breadcrumb-sep">›</span>
          <span className="pl-breadcrumb-current">Post a Listing</span>
        </div>
      </div>
      <div className="pl-body">
        <Sidebar step={step} onOpenGuidelines={() => setShowGuidelines(true)} />

        {step === 1 && (
          <StepItemDetails
            form={form} setForm={setForm}
            onNext={() => setStep(2)}
            onSaveDraft={handleSaveDraft}
            draftSaving={draftSaving}
            draftMsg={draftMsg}
          />
        )}
        {step === 2 && (
          <StepPhotos
            photos={photos} setPhotos={setPhotos}
            previews={previews} setPreviews={setPreviews}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <StepReview
            form={form} previews={previews}
            onBack={() => setStep(2)}
            onPublish={handlePublish}
            loading={loading}
            error={error}
          />
        )}
      </div>
      <Footer />
    </div>
  );
}

export default PostListing;
