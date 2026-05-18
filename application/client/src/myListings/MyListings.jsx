import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin, getUser } from "../utils/auth";
import { useEffect, useState, useRef } from "react";
import "./MyListings.css";

<<<<<<< HEAD
const STATUSES    = ["Active", "Draft", "Pending", "Sold"];
=======
const STATUSES    = ["Pending", "Sold"];
>>>>>>> 7faab96914987ba50def780bab6202db94825896
const CATEGORIES  = ["Textbooks","Dorm Furniture","Electronics","Daily Needs","Bicycles","Clothing","Sports & Outdoors","Musical Instruments","Study & Office","Appliances"];
const MEETUP_LOCATIONS = [
  "J. Paul Leonard Library — Main Entrance",
  "Cesar Chavez Student Center — 1st Floor Lobby",
  "Malcolm X Plaza — Center of Campus",
  "Student Services Building — Front Entrance",
  "Mashouf Wellness Center — Front Lobby",
];


function StatusBadge({ status }) {
  const cls = status === "Active" ? "active" : status === "Sold" ? "sold" : status === "Draft" ? "draft" : "pending";
  return <span className={`myl-badge myl-badge--${cls}`}>{status}</span>;
}

/* ── Delete Confirm Modal ── */
function DeleteModal({ item, onClose, onConfirm }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError]       = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/listings/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to delete listing.");
        return;
      }
      onConfirm(item.id);
      onClose();
    } catch {
      setError("Could not connect to server.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="myl-modal-overlay" onClick={onClose}>
      <div className="myl-del-modal" onClick={(e) => e.stopPropagation()}>

        {/* Close */}
        <button className="myl-del-close" onClick={onClose}>✕</button>

        {/* Icon + Title */}
        <div className="myl-del-header">
          <div className="myl-del-icon-wrap">
            <span className="myl-del-icon">🗑</span>
          </div>
          <h2 className="myl-del-title">Delete Listing</h2>
        </div>

        <div className="myl-del-divider" />

        {/* Body */}
        <div className="myl-del-body">
          <p className="myl-del-text">
            Are you sure you want to delete <strong className="myl-del-name">{item.title}</strong>?
          </p>
          <p className="myl-del-sub">
            This will also delete all photos and messages related to it. This cannot be undone.
          </p>
          {error && <p className="myl-del-error">{error}</p>}
        </div>

        {/* Buttons */}
        <div className="myl-del-actions">
          <button className="myl-del-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="myl-del-btn-confirm" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Deleting…" : "🗑 Yes, Delete"}
          </button>
        </div>

      </div>
    </div>
  );
}

/* ── Edit Listing Modal ── */
function EditListingModal({ item, onClose, onSaved }) {
  const [form, setForm]             = useState({ title: item.title, description: "", price: item.price, condition: item.condition, tags: item.category, location: item.location || MEETUP_LOCATIONS[0] });
  const [photos, setPhotos]         = useState([]);
  const [pendingDeletes, setPendingDeletes] = useState(new Set());
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [uploading, setUploading]   = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [error, setError]           = useState("");
  const fileInputRef                = useRef(null);
  const currentUser                 = getUser();

  useEffect(() => {
    fetch(`/api/listings/${item.id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.listing) {
          setForm({
            title:       data.listing.title       || item.title,
            description: data.listing.description || "",
            price:       data.listing.price       || item.price,
            condition:   data.listing.condition   || item.condition,
            tags:        data.listing.tags        || item.category,
            location:    data.listing.location    || item.location || MEETUP_LOCATIONS[0],
          });
        }
      })
      .catch(() => {});

    fetch(`/api/photos/${item.id}`)
      .then((r) => r.ok ? r.json() : { photos: [] })
      .then((data) => setPhotos(data.photos || []))
      .catch(() => setPhotos([]))
      .finally(() => setLoading(false));
  }, [item.id]);

  const markDelete = (photo) => {
    setPendingDeletes((prev) => new Set([...prev, photo.photo_id]));
  };

  const handleAddPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploading(true);
    setUploadError("");
    const formData = new FormData();
    formData.append("photo", file);
    formData.append("seller_id", currentUser?.user_id);
    formData.append("listing_id", item.id);
    try {
      const res = await fetch("/api/photos", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setUploadError(data.error || "Failed to upload photo.");
        return;
      }
      // Refetch photos to get updated list with correct photo_ids
      const photoRes = await fetch(`/api/photos/${item.id}`);
      if (photoRes.ok) {
        const photoData = await photoRes.json();
        setPhotos(photoData.photos || []);
      }
    } catch {
      setUploadError("Could not connect to server.");
    } finally {
      setUploading(false);
    }
  };

<<<<<<< HEAD
  const handleSave = async () => {
=======
  const isDraft = item.status === "Pending";

  const handleSave = async (submitForReview = false) => {
>>>>>>> 7faab96914987ba50def780bab6202db94825896
    setSaving(true);
    setError("");
    try {
      await Promise.all(
        [...pendingDeletes].map((photoId) =>
          fetch(`/api/photos/${photoId}`, { method: "DELETE" })
        )
      );
      const res = await fetch(`/api/listings/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
<<<<<<< HEAD
        body: JSON.stringify({ ...form, listing_id: item.id }),
=======
        body: JSON.stringify({ ...form, listing_id: item.id, status: "Pending" }),
>>>>>>> 7faab96914987ba50def780bab6202db94825896
      });
      if (!res.ok) throw new Error();
      onSaved(item.id, form, submitForReview);
      onClose();
    } catch {
      setError("Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="myl-modal-overlay" onClick={onClose}>
      <div className="myl-ed-modal" onClick={(e) => e.stopPropagation()}>

        {/* Close */}
        <button className="myl-ed-close" onClick={onClose}>✕</button>

        {/* Header */}
        <div className="myl-ed-header">
          <div className="myl-ed-icon-wrap">
            <span className="myl-ed-icon">✏️</span>
          </div>
          <h2 className="myl-ed-title">Edit Listing</h2>
        </div>

        <div className="myl-ed-divider" />

        {/* Body */}
        <div className="myl-ed-body">
<<<<<<< HEAD
          {error && <p className="myl-ed-error">{error}</p>}

          <div className="myl-ed-field">
            <label className="myl-ed-label">Title</label>
            <input className="myl-ed-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>

          <div className="myl-ed-field">
            <label className="myl-ed-label">Description</label>
            <textarea className="myl-ed-textarea" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={4} />
          </div>

          <div className="myl-ed-row">
            <div className="myl-ed-field">
              <label className="myl-ed-label">Price <span className="myl-ed-label-hint">US$</span></label>
              <input className="myl-ed-input myl-ed-input--nospinner" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
            </div>
=======
          {isDraft && (
            <div className="myl-ed-draft-notice">
              📝 This listing is a draft. Complete all fields and click <strong>Submit for Review</strong> when ready.
            </div>
          )}
          {error && <p className="myl-ed-error">{error}</p>}

          <div className="myl-ed-field">
            <label className="myl-ed-label">Title</label>
            <input className="myl-ed-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>

          <div className="myl-ed-field">
            <label className="myl-ed-label">Description</label>
            <textarea className="myl-ed-textarea" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={4} />
          </div>

          <div className="myl-ed-row">
            <div className="myl-ed-field">
              <label className="myl-ed-label">Price <span className="myl-ed-label-hint">US$</span></label>
              <input className="myl-ed-input myl-ed-input--nospinner" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
            </div>
>>>>>>> 7faab96914987ba50def780bab6202db94825896
            <div className="myl-ed-field">
              <label className="myl-ed-label">Condition</label>
              <select className="myl-ed-select" value={form.condition} onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value }))}>
                {["New", "Like New", "Good", "Used"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="myl-ed-field">
            <label className="myl-ed-label">Category</label>
            <select className="myl-ed-select" value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}>
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
<<<<<<< HEAD

          <div className="myl-ed-field">
            <label className="myl-ed-label">Meetup Location</label>
            <select className="myl-ed-select" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}>
              {MEETUP_LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <span className="myl-ed-field-hint">🛡 All meetup spots are safe, public locations on campus.</span>
          </div>

          {/* Photos */}
          <div className="myl-ed-field">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              style={{ display: "none" }}
              onChange={handleAddPhoto}
            />
            <div className="myl-ed-photos-header">
              <label className="myl-ed-label">Photos</label>
              <button
                className="myl-ed-add-photo-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "Uploading…" : "+ Add Photos"}
              </button>
            </div>
            {uploadError && <p className="myl-ed-error">{uploadError}</p>}
            {loading ? (
              <p className="myl-ed-hint">Loading photos…</p>
            ) : photos.length === 0 ? (
              <div className="myl-ed-upload-zone" onClick={() => fileInputRef.current?.click()} style={{ cursor: "pointer" }}>
                <span className="myl-ed-upload-icon">🖼️</span>
                <p className="myl-ed-upload-text">No photos yet. Click to add one.</p>
              </div>
            ) : (
              <div className="myl-ed-photos-grid">
                {photos.map((p) => (
                  <div key={p.photo_id} className={`myl-ed-photo-wrap${pendingDeletes.has(p.photo_id) ? " myl-ed-photo-wrap--deleted" : ""}`}>
                    <img src={`/${p.image_file_path}`} alt="" className="myl-ed-photo-thumb" />
                    {pendingDeletes.has(p.photo_id)
                      ? <button className="myl-ed-photo-undo" onClick={() => setPendingDeletes((prev) => { const s = new Set(prev); s.delete(p.photo_id); return s; })} title="Undo">↩</button>
                      : <button className="myl-ed-photo-delete" onClick={() => markDelete(p)} title="Remove photo">✕</button>
                    }
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="myl-ed-actions">
          <button className="myl-ed-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="myl-ed-btn-save" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>

=======

          <div className="myl-ed-field">
            <label className="myl-ed-label">Meetup Location</label>
            <select className="myl-ed-select" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}>
              {MEETUP_LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <span className="myl-ed-field-hint">🛡 All meetup spots are safe, public locations on campus.</span>
          </div>

          {/* Photos */}
          <div className="myl-ed-field">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              style={{ display: "none" }}
              onChange={handleAddPhoto}
            />
            <div className="myl-ed-photos-header">
              <label className="myl-ed-label">Photos</label>
              <button
                className="myl-ed-add-photo-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "Uploading…" : "+ Add Photos"}
              </button>
            </div>
            {uploadError && <p className="myl-ed-error">{uploadError}</p>}
            {loading ? (
              <p className="myl-ed-hint">Loading photos…</p>
            ) : photos.length === 0 ? (
              <div className="myl-ed-upload-zone" onClick={() => fileInputRef.current?.click()} style={{ cursor: "pointer" }}>
                <span className="myl-ed-upload-icon">🖼️</span>
                <p className="myl-ed-upload-text">No photos yet. Click to add one.</p>
              </div>
            ) : (
              <div className="myl-ed-photos-grid">
                {photos.map((p) => (
                  <div key={p.photo_id} className={`myl-ed-photo-wrap${pendingDeletes.has(p.photo_id) ? " myl-ed-photo-wrap--deleted" : ""}`}>
                    <img src={`/${p.image_file_path}`} alt="" className="myl-ed-photo-thumb" />
                    {pendingDeletes.has(p.photo_id)
                      ? <button className="myl-ed-photo-undo" onClick={() => setPendingDeletes((prev) => { const s = new Set(prev); s.delete(p.photo_id); return s; })} title="Undo">↩</button>
                      : <button className="myl-ed-photo-delete" onClick={() => markDelete(p)} title="Remove photo">✕</button>
                    }
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="myl-ed-actions">
          <button className="myl-ed-btn-cancel" onClick={onClose}>Cancel</button>
          {isDraft ? (
            <>
              <button className="myl-ed-btn-save myl-ed-btn-save--secondary" onClick={() => handleSave(false)} disabled={saving}>
                {saving ? "Saving…" : "Save Draft"}
              </button>
              <button className="myl-ed-btn-submit" onClick={() => handleSave(true)} disabled={saving}>
                {saving ? "Submitting…" : "Submit for Review →"}
              </button>
            </>
          ) : (
            <button className="myl-ed-btn-save" onClick={() => handleSave(false)} disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          )}
        </div>

>>>>>>> 7faab96914987ba50def780bab6202db94825896
      </div>
    </div>
  );
}

/* ── Buyer Search Modal ── */
function SoldToModal({ item, currentUserId, onClose, onConfirm }) {
  const [buyers, setBuyers]     = useState([]);
  const [filter, setFilter]     = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    fetch(`/api/messages/conversations?user_id=${currentUserId}`)
      .then((r) => r.ok ? r.json() : { conversations: [] })
      .then((data) => {
        try {
          const convos = (data.conversations || []).filter(
            (c) => Number(c.listing_id) === Number(item.id)
          );
          const seen = new Set();
          const uniqueBuyers = [];
          convos.forEach((c) => {
            const buyerId   = c.buyer_id;
            const buyerName = c.buyer_username || `User #${c.buyer_id}`;
            if (!seen.has(buyerId)) {
              seen.add(buyerId);
              uniqueBuyers.push({ user_id: buyerId, username: buyerName });
            }
          });
          setBuyers(uniqueBuyers);
        } catch { setBuyers([]); }
      })
      .catch(() => setBuyers([]))
      .finally(() => setLoading(false));
  }, [item.id]);

  const handleConfirm = async () => {
    if (!selected || saving) return;
    setSaving(true);
    await onConfirm(item, selected);
    setSaving(false);
  };

  return (
    <div className="myl-modal-overlay" onClick={onClose}>
      <div className="myl-st-modal" onClick={(e) => e.stopPropagation()}>

        {/* Close */}
        <button className="myl-st-close" onClick={onClose}>✕</button>

        {/* Header */}
        <div className="myl-st-header">
          <div className="myl-st-icon-wrap">
            <span className="myl-st-icon">👥</span>
          </div>
          <h2 className="myl-st-title">Who bought this?</h2>
        </div>

        <div className="myl-st-divider" />

        {/* Body */}
        <div className="myl-st-body">
          <p className="myl-st-desc">
            Select the buyer for <strong className="myl-st-listing-name">{item.title}</strong> from people who messaged you about it.
          </p>

          <div className="myl-st-search-wrap">
            {!loading && buyers.length > 0 && (
              <input
                className="myl-st-input"
                type="text"
                placeholder="Filter by username…"
                value={filter}
                onChange={(e) => { setFilter(e.target.value); setSelected(null); }}
                autoFocus
              />
            )}
            {loading ? (
              <p className="myl-st-hint">Loading…</p>
            ) : buyers.length === 0 ? (
              <div className="myl-st-empty">
                <span className="myl-st-empty-icon">💬</span>
                <p className="myl-st-empty-text">No one has messaged you about this listing yet.</p>
              </div>
            ) : (
              <ul className="myl-st-results">
                {buyers.filter((u) => u.username.toLowerCase().includes(filter.toLowerCase())).map((u) => (
                  <li
                    key={u.user_id}
                    className={`myl-st-result${selected?.user_id === u.user_id ? " myl-st-result--selected" : ""}`}
                    onClick={() => setSelected(u)}
                  >
                    <div className="myl-st-avatar">{u.username?.[0]?.toUpperCase() ?? "?"}</div>
                    <div>
                      <p className="myl-st-name">{u.username}</p>
                    </div>
                    {selected?.user_id === u.user_id && <span className="myl-st-check">✓</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {selected && (
            <div className="myl-st-selected-banner">
              Selling to <strong>{selected.username}</strong>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="myl-st-actions">
          <button className="myl-st-btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="myl-st-btn-confirm"
            onClick={handleConfirm}
            disabled={!selected || saving}
          >
            {saving ? "Saving…" : "Confirm Sale"}
          </button>
        </div>

      </div>
    </div>
  );
}

/* ── Change Status Modal ── */
function ChangeStatusModal({ item, onClose, onSave, onSoldSelected }) {
  const [selected, setSelected] = useState(item.status);
  const handleSave = () => {
    if (selected === "Sold") {
      onSoldSelected(item);
    } else {
      onSave(item.id, selected);
    }
  };
  return (
    <div className="myl-modal-overlay" onClick={onClose}>
      <div className="myl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="myl-modal-header">
          <h3 className="myl-modal-title">Change Status</h3>
          <button className="myl-modal-close" onClick={onClose}>✕</button>
        </div>
        <p className="myl-modal-desc">Update the status for <strong>{item.title}</strong>:</p>
        <div className="myl-status-options">
          {STATUSES.map((s) => (
            <label key={s} className={`myl-status-option ${selected === s ? "myl-status-option--active" : ""}`}>
              <input
                type="radio"
                name="status"
                value={s}
                checked={selected === s}
                onChange={() => setSelected(s)}
              />
              <StatusBadge status={s} />
            </label>
          ))}
        </div>
        <div className="myl-modal-actions">
          <button className="myl-modal-save-btn" onClick={handleSave}>Save</button>
          <button className="myl-modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function ItemMenu({ item, openId, setOpenId, onChangeStatus, onEdit, onDelete, navigate }) {
  const btnRef = useRef(null);
  const [dropPos, setDropPos] = useState({ top: 0, right: 0 });

  useEffect(() => {
    const close = (e) => {
      const inBtn      = btnRef.current?.contains(e.target);
      const inDropdown = !!e.target.closest("[data-myl-dropdown]");
      if (!inBtn && !inDropdown) setOpenId(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [setOpenId]);

  const handleOpen = () => {
    if (openId === item.id) {
      setOpenId(null);
    } else {
      const rect = btnRef.current.getBoundingClientRect();
      setDropPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
      setOpenId(item.id);
    }
  };

  return (
    <div className="myl-menu-wrap">
      <button ref={btnRef} className="myl-menu-btn" onClick={handleOpen}>⋮</button>
      {openId === item.id && createPortal(
        <div data-myl-dropdown className="myl-dropdown" style={{ top: dropPos.top, right: dropPos.right }}>
          <button
            className="myl-drop-item"
            onClick={() => { setOpenId(null); navigate(`/listings/${item.id}`); }}
          >
            👁 See Listing
          </button>
          <button
            className="myl-drop-item"
            onClick={() => { setOpenId(null); onEdit(item); }}
          >
            ✏️ Edit Listing
          </button>
          <button
            className="myl-drop-item"
            onClick={() => { setOpenId(null); onChangeStatus(item); }}
          >
            🔄 Change Status
          </button>
          <button
            className="myl-drop-item myl-drop-item--danger"
            onClick={() => { setOpenId(null); onDelete(item); }}
          >
            🗑 Delete Listing
          </button>
        </div>,
        document.body
      )}
    </div>
  );
}

function MyListings() {
  const navigate = useNavigate();
  const [listings, setListings]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [openMenu, setOpenMenu]         = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [soldTarget, setSoldTarget]     = useState(null);
  const [editTarget, setEditTarget]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currentUser = getUser();

  useEffect(() => {
    if (!isLoggedIn()) { goToLogin(navigate, "/my-listings"); return; }
    const user = getUser();
    const fetchMyListings = async () => {
      try {
        const res = await fetch(`/api/my-listings?user_id=${user.user_id}`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        const photoResults = await Promise.all(
          (data.listings || []).map((l) =>
            fetch(`/api/photos/${l.listing_id}`)
              .then((r) => r.ok ? r.json() : { photos: [] })
              .catch(() => ({ photos: [] }))
          )
        );
        const mapped = (data.listings || []).map((l, i) => {
          const first = photoResults[i]?.photos?.[0];
          return {
            id:        l.listing_id,
            title:     l.title,
            category:  l.tags || "Uncategorized",
            price:     Number(l.price),
            status:    l.status || "Active",
            condition: l.condition || "—",
            date:      l.created_at ? new Date(l.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—",
            photo:     first?.image_file_path ? `/${first.image_file_path}` : null,
          };
        });
        setListings(mapped);
      } catch {
        setListings([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMyListings();
  }, [navigate]);

  /* Delete listing confirmed */
  const handleDeleteConfirm = (id) => {
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  /* Edit listing saved */
  const handleEditSaved = (id, updatedFields) => {
    setListings((prev) => prev.map((l) => l.id === id ? {
      ...l,
      title:     updatedFields.title     || l.title,
      category:  updatedFields.tags      || l.category,
      price:     Number(updatedFields.price) || l.price,
      condition: updatedFields.condition || l.condition,
    } : l));
    setEditTarget(null);
  };

  /* Plain status change (non-Sold) */
  const handleSaveStatus = async (id, newStatus) => {
    try {
      await fetch(`/api/listings/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch { /* optimistic */ }
    setListings((prev) => prev.map((l) => l.id === id ? { ...l, status: newStatus } : l));
    setStatusTarget(null);
  };

  /* Seller picked "Sold" → open buyer search */
  const handleSoldSelected = (item) => {
    setStatusTarget(null);
    setSoldTarget(item);
  };

  /* Buyer confirmed → mark sold + create transaction */
  const handleConfirmSale = async (item, buyer) => {
    // Mark listing as Sold
    try {
      await fetch(`/api/listings/${item.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Sold" }),
      });
    } catch { /* optimistic */ }

    // Create transaction record for both seller and buyer
    try {
      await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_id: item.id,
          seller_id:  currentUser?.user_id,
          buyer_id:   buyer.user_id,
          price:      item.price,
          status:     "Completed",
        }),
      });
    } catch { /* optimistic — transaction will be created when backend is ready */ }

    setListings((prev) => prev.map((l) => l.id === item.id ? { ...l, status: "Sold" } : l));
    setSoldTarget(null);
  };

  const active = listings.filter((l) => l.status === "Active").length;

  return (
    <div className="myl-page">
      <Navbar />

      {deleteTarget && (
        <DeleteModal
          item={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {editTarget && (
        <EditListingModal
          item={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={handleEditSaved}
        />
      )}

      {statusTarget && (
        <ChangeStatusModal
          item={statusTarget}
          onClose={() => setStatusTarget(null)}
          onSave={handleSaveStatus}
          onSoldSelected={handleSoldSelected}
        />
      )}

      {soldTarget && (
        <SoldToModal
          item={soldTarget}
          currentUserId={currentUser?.user_id}
          onClose={() => setSoldTarget(null)}
          onConfirm={handleConfirmSale}
        />
      )}

      <div className="myl-body">

        <div className="myl-topbar">
          <button className="myl-back-btn" onClick={() => navigate(-1)}>‹ Back</button>
        </div>

        <div className="myl-header">
          <div>
            <h1 className="myl-title">My Listings</h1>
            <p className="myl-subtitle">{active} active listing{active !== 1 ? "s" : ""}</p>
          </div>
          <button className="myl-post-btn" onClick={() => navigate("/post-listing")}>+ Add a Listing</button>
        </div>

        <div className="myl-card">
          {loading ? (
            <p className="myl-empty-state">Loading your listings…</p>
          ) : listings.length === 0 ? (
            <p className="myl-empty-state">You haven't posted any listings yet.</p>
          ) : (
          <table className="myl-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Condition</th>
                <th>Date Posted</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {listings.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="myl-item-cell">
                      {item.photo
                        ? <img src={item.photo} alt={item.title} className="myl-img-thumb" />
                        : <div className="myl-img-placeholder" />}
                      <span className="myl-item-title">{item.title}</span>
                    </div>
                  </td>
                  <td className="myl-category">{item.category}</td>
                  <td className="myl-price">${item.price.toFixed(2)}</td>
                  <td className="myl-condition">{item.condition}</td>
                  <td className="myl-date">{item.date}</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>
                    <ItemMenu
                      item={item}
                      openId={openMenu}
                      setOpenId={setOpenMenu}
                      onChangeStatus={setStatusTarget}
                      onEdit={setEditTarget}
                      onDelete={setDeleteTarget}
                      navigate={navigate}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default MyListings;
