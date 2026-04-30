import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin, getUser } from "../utils/auth";
import { useEffect, useState, useRef } from "react";
import "./MyListings.css";

const STATUSES = ["Active", "Sold", "Pending"];

function StatusBadge({ status }) {
  const cls = status === "Active" ? "active" : status === "Sold" ? "sold" : "pending";
  return <span className={`myl-badge myl-badge--${cls}`}>{status}</span>;
}

function ChangeStatusModal({ item, onClose, onSave }) {
  const [selected, setSelected] = useState(item.status);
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
          <button className="myl-modal-save-btn" onClick={() => onSave(item.id, selected)}>Save</button>
          <button className="myl-modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function ItemMenu({ item, openId, setOpenId, onChangeStatus, navigate }) {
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
            onClick={() => { setOpenId(null); onChangeStatus(item); }}
          >
            🔄 Change Status
          </button>
          <button
            className="myl-drop-item myl-drop-item--danger"
            onClick={() => { setOpenId(null); navigate("/report-issue"); }}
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
  const [listings, setListings]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [openMenu, setOpenMenu]     = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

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
            views:     l.views || 0,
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

  const handleSaveStatus = async (id, newStatus) => {
    try {
      await fetch(`/api/listings/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch { /* optimistic update still applies */ }
    setListings((prev) => prev.map((l) => l.id === id ? { ...l, status: newStatus } : l));
    setStatusTarget(null);
  };

  const active = listings.filter((l) => l.status === "Active").length;

  return (
    <div className="myl-page">
      <Navbar />

      {statusTarget && (
        <ChangeStatusModal
          item={statusTarget}
          onClose={() => setStatusTarget(null)}
          onSave={handleSaveStatus}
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
                <th>Views</th>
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
                  <td className="myl-views">{item.views}</td>
                  <td className="myl-date">{item.date}</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>
                    <ItemMenu
                      item={item}
                      openId={openMenu}
                      setOpenId={setOpenMenu}
                      onChangeStatus={setStatusTarget}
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
