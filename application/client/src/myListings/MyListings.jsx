import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin, getUser } from "../utils/auth";
import { useEffect, useState, useRef } from "react";
import "./MyListings.css";

const STATUSES    = ["Active", "Sold", "Pending"];
const CATEGORIES  = ["Textbooks","Dorm Furniture","Electronics","Daily Needs","Bicycles","Clothing","Sports & Outdoors","Musical Instruments","Study & Office","Appliances"];


function StatusBadge({ status }) {
  const cls = status === "Active" ? "active" : status === "Sold" ? "sold" : "pending";
  return <span className={`myl-badge myl-badge--${cls}`}>{status}</span>;
}

const ISSUE_TYPES = ["Suspicious listing","Scam or fraud","Inappropriate content","Item not as described","Payment issue","Safety concern","Other"];

/* ── Report Issue Modal ── */
function ReportIssueModal({ item, onClose }) {
  const [issueType, setIssueType]     = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading]         = useState(false);
  const [submitted, setSubmitted]     = useState(false);
  const [error, setError]             = useState("");

  const currentUser = getUser();

  const handleSubmit = async () => {
    setError("");
    if (!issueType) { setError("Please select an issue type."); return; }
    if (!description.trim()) { setError("Please describe the issue."); return; }
    setLoading(true);
    try {
      await fetch("/api/report-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporter_user_id:    currentUser?.user_id,
          reported_listing_id: item?.id,
          report_type:         "LISTING",
          reason_category:     issueType,
          description:         description.trim(),
        }),
      });
      setSubmitted(true);
    } catch {
      setError("Could not submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="myl-modal-overlay" onClick={onClose}>
      <div className="myl-modal myl-report-modal" onClick={(e) => e.stopPropagation()}>
        <div className="myl-modal-header">
          <h3 className="myl-modal-title">🚩 Report an Issue</h3>
          <button className="myl-modal-close" onClick={onClose}>✕</button>
        </div>

        {submitted ? (
          <div className="myl-report-success">
            <div className="myl-report-success-icon">✅</div>
            <p className="myl-report-success-title">Report Submitted</p>
            <p className="myl-report-success-sub">Our admin team will review your report within 1–2 business days.</p>
            <button className="myl-modal-save-btn" onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            {error && <p className="myl-edit-error">{error}</p>}
            <div className="myl-edit-fields">
              <label className="myl-edit-label">Issue Type</label>
              <select className="myl-edit-input" value={issueType} onChange={(e) => setIssueType(e.target.value)}>
                <option value="">Select an issue type…</option>
                {ISSUE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <label className="myl-edit-label">Description</label>
              <textarea
                className="myl-edit-input myl-report-textarea"
                rows={4}
                placeholder="Describe the issue in detail…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
              />
              <span className="myl-report-char">{description.length}/2000</span>
            </div>
            <div className="myl-modal-actions">
              <button className="myl-modal-save-btn myl-modal-save-btn--danger" onClick={handleSubmit} disabled={loading}>{loading ? "Submitting…" : "Submit Report"}</button>
              <button className="myl-modal-cancel-btn" onClick={onClose}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Edit Listing Modal ── */
function EditListingModal({ item, onClose, onSaved }) {
  const [form, setForm]             = useState({ title: item.title, description: "", price: item.price, condition: item.condition, tags: item.category });
  const [photos, setPhotos]         = useState([]);
  const [pendingDeletes, setPendingDeletes] = useState(new Set());
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState("");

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

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      // Delete photos marked for removal
      await Promise.all(
        [...pendingDeletes].map((photoId) =>
          fetch(`/api/photos/${photoId}`, { method: "DELETE" })
        )
      );
      // Save listing fields (once backend is ready)
      const res = await fetch(`/api/listings/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      onSaved(item.id, form);
      onClose();
    } catch {
      setError("Could not save changes — backend update endpoint not ready yet.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="myl-modal-overlay" onClick={onClose}>
      <div className="myl-modal myl-edit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="myl-modal-header">
          <h3 className="myl-modal-title">Edit Listing</h3>
          <button className="myl-modal-close" onClick={onClose}>✕</button>
        </div>

        {error && <p className="myl-edit-error">{error}</p>}

        <div className="myl-edit-fields">
          <label className="myl-edit-label">Title</label>
          <input className="myl-edit-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />

          <label className="myl-edit-label">Description</label>
          <textarea className="myl-edit-textarea myl-edit-textarea--noresize" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />

          <div className="myl-edit-row">
            <div>
              <label className="myl-edit-label">Price ($)</label>
              <input className="myl-edit-input myl-edit-input--nospinner" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
            </div>
            <div>
              <label className="myl-edit-label">Condition</label>
              <select className="myl-edit-input" value={form.condition} onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value }))}>
                {["New", "Like New", "Good", "Used"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <label className="myl-edit-label">Category</label>
          <select className="myl-edit-input" value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}>
            <option value="">Select a category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="myl-edit-photos-section">
          <p className="myl-edit-label">Photos</p>
          {loading ? (
            <p className="myl-soldto-hint">Loading photos…</p>
          ) : photos.length === 0 ? (
            <p className="myl-soldto-hint">No photos uploaded.</p>
          ) : (
            <div className="myl-edit-photos-grid">
              {photos.map((p) => (
                <div key={p.photo_id} className={`myl-edit-photo-wrap ${pendingDeletes.has(p.photo_id) ? "myl-edit-photo-wrap--deleted" : ""}`}>
                  <img src={`/${p.image_file_path}`} alt="" className="myl-edit-photo-thumb" />
                  {pendingDeletes.has(p.photo_id)
                    ? <button className="myl-edit-photo-undo" onClick={() => setPendingDeletes((prev) => { const s = new Set(prev); s.delete(p.photo_id); return s; })} title="Undo">↩</button>
                    : <button className="myl-edit-photo-delete" onClick={() => markDelete(p)} title="Remove photo">✕</button>
                  }
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="myl-modal-actions">
          <button className="myl-modal-save-btn" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save Changes"}</button>
          <button className="myl-modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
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
      <div className="myl-modal myl-soldto-modal" onClick={(e) => e.stopPropagation()}>
        <div className="myl-modal-header">
          <h3 className="myl-modal-title">Who bought this?</h3>
          <button className="myl-modal-close" onClick={onClose}>✕</button>
        </div>
        <p className="myl-modal-desc">
          Select the buyer for <strong>{item.title}</strong> from people who messaged you about it.
        </p>

        <div className="myl-soldto-search-wrap">
          {!loading && buyers.length > 0 && (
            <input
              className="myl-soldto-input"
              type="text"
              placeholder="Filter by username…"
              value={filter}
              onChange={(e) => { setFilter(e.target.value); setSelected(null); }}
              autoFocus
            />
          )}
          {loading ? (
            <p className="myl-soldto-hint">Loading…</p>
          ) : buyers.length === 0 ? (
            <p className="myl-soldto-hint">No one has messaged you about this listing yet.</p>
          ) : (
            <ul className="myl-soldto-results">
              {buyers.filter((u) => u.username.toLowerCase().includes(filter.toLowerCase())).map((u) => (
                <li
                  key={u.user_id}
                  className={`myl-soldto-result ${selected?.user_id === u.user_id ? "myl-soldto-result--selected" : ""}`}
                  onClick={() => setSelected(u)}
                >
                  <div className="myl-soldto-avatar">{u.username?.[0]?.toUpperCase() ?? "?"}</div>
                  <div>
                    <p className="myl-soldto-name">{u.username}</p>
                  </div>
                  {selected?.user_id === u.user_id && <span className="myl-soldto-check">✓</span>}
                </li>
              ))}
            </ul>
          )}
        </div>

        {selected && (
          <div className="myl-soldto-selected-banner">
            Selling to <strong>{selected.username}</strong>
          </div>
        )}

        <div className="myl-modal-actions">
          <button
            className="myl-modal-save-btn"
            onClick={handleConfirm}
            disabled={!selected || saving}
          >
            {saving ? "Saving…" : "Confirm Sale"}
          </button>
          <button className="myl-modal-cancel-btn" onClick={onClose}>Cancel</button>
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

function ItemMenu({ item, openId, setOpenId, onChangeStatus, onEdit, onReport, navigate }) {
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
            onClick={() => { setOpenId(null); onReport(item); }}
          >
            🚩 Report Issue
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
  const [reportTarget, setReportTarget] = useState(null);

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

  /* Buyer confirmed → mark sold */
  const handleConfirmSale = async (item, buyer) => {
    try {
      await fetch(`/api/listings/${item.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Sold" }),
      });
    } catch { /* optimistic */ }
    setListings((prev) => prev.map((l) => l.id === item.id ? { ...l, status: "Sold" } : l));
    setSoldTarget(null);
  };

  const active = listings.filter((l) => l.status === "Active").length;

  return (
    <div className="myl-page">
      <Navbar />

      {reportTarget && (
        <ReportIssueModal
          item={reportTarget}
          onClose={() => setReportTarget(null)}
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
                      onReport={setReportTarget}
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
