import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin } from "../utils/auth";
import { useEffect, useState, useRef } from "react";
import imgCalBook    from "../myAccount/calBook.jpeg";
import imgDeskLamp   from "../myAccount/deskLamp.jpg";
import imgMiniFridge from "../myAccount/MiniFridge.jpeg";
import imgHeadphones from "../myAccount/Headphones.jpg";
import "./MyListings.css";

const MOCK_LISTINGS = [
  { id: 1, title: "Calculus Textbook", category: "Textbooks",     price: 45.00, status: "Active",  condition: "Used", date: "Apr 10, 2026", views: 24, photo: imgCalBook    },
  { id: 2, title: "TI-84 Calculator",  category: "Electronics",   price: 60.00, status: "Active",  condition: "Used", date: "Apr 8, 2026",  views: 17, photo: imgHeadphones },
  { id: 3, title: "CS Lecture Notes",  category: "Study & Office", price: 10.00, status: "Sold",   condition: "Used", date: "Apr 3, 2026",  views: 42, photo: null          },
  { id: 4, title: "Desk Lamp",         category: "Dorm Furniture", price: 15.00, status: "Active",  condition: "Used", date: "Mar 28, 2026", views: 9,  photo: imgDeskLamp   },
  { id: 5, title: "SFSU Hoodie (M)",   category: "Clothing",       price: 20.00, status: "Pending", condition: "Good", date: "Mar 20, 2026", views: 31, photo: imgMiniFridge },
];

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
  const [listings, setListings] = useState(MOCK_LISTINGS);
  const [openMenu, setOpenMenu] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  useEffect(() => {
    if (!isLoggedIn()) goToLogin(navigate, "/my-listings");
  }, [navigate]);

  const handleSaveStatus = (id, newStatus) => {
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
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default MyListings;
