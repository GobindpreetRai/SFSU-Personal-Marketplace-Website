import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getUser, setUser, isLoggedIn, goToLogin } from "../utils/auth";
import "./MyAccount.css";

/* ── Expected API shapes (ready for backend)
  GET  /api/users/me?user_id=X
    → { user: { user_id, username, sfsu_email, bio, photo_url, member_since } }

  GET  /api/my-listings?user_id=X
    → { listings: [{ listing_id, title, tags, price, status, condition, created_at, views }] }

  GET  /api/transactions?user_id=X
    → { transactions: [{ id, title, type, price, date, status, other_user, photo }] }

  GET  /api/messages/conversations?user_id=X
    → { conversations: [...] }
── */

function TypeBadge({ type }) {
  return <span className={`mya-badge mya-badge--${type === "Bought" ? "bought" : "sold"}`}>{type}</span>;
}
function StatusBadge({ status }) {
  const cls = status === "Completed" ? "completed" : "pending";
  return <span className={`mya-badge mya-badge--${cls}`}>{status}</span>;
}

function TxMenu({ txId, openId, setOpenId, navigate }) {
  const btnRef = useRef(null);
  const [dropPos, setDropPos] = useState({ top: 0, right: 0 });

  useEffect(() => {
    const close = (e) => {
      if (!btnRef.current?.contains(e.target) && !e.target.closest("[data-mya-dropdown]")) setOpenId(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [setOpenId]);

  const handleOpen = () => {
    if (openId === txId) { setOpenId(null); return; }
    const rect = btnRef.current.getBoundingClientRect();
    setDropPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    setOpenId(txId);
  };

  return (
    <div className="mya-tx-menu-wrap">
      <button ref={btnRef} className="mya-tx-menu" onClick={handleOpen}>⋮</button>
      {openId === txId && createPortal(
        <div data-mya-dropdown className="mya-tx-dropdown" style={{ position: "fixed", top: dropPos.top, right: dropPos.right }}>
          <button className="mya-tx-drop-item" onClick={() => { setOpenId(null); navigate(`/listings/${txId}`); }}>👁 Item Detail</button>
          <button className="mya-tx-drop-item mya-tx-drop-item--danger" onClick={() => { setOpenId(null); navigate("/report-issue"); }}>🚩 Report Issue</button>
        </div>,
        document.body
      )}
    </div>
  );
}

function SellingTipsModal({ onClose }) {
  return (
    <div className="mya-modal-overlay" onClick={onClose}>
      <div className="mya-modal mya-tips-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="mya-modal-title">💡 Selling Tips</h2>
        <p className="mya-tips-modal-intro">Use these tips to sell your items faster on SFSU Marketplace.</p>
        <ul className="mya-tips-modal-list">
          <li><span className="mya-tips-modal-icon">📸</span><div><strong>Use high-quality photos</strong><p>Take clear pictures from multiple angles in good lighting.</p></div></li>
          <li><span className="mya-tips-modal-icon">✍️</span><div><strong>Write a detailed description</strong><p>Mention the condition, age, brand, and any defects.</p></div></li>
          <li><span className="mya-tips-modal-icon">💬</span><div><strong>Respond quickly to buyers</strong><p>Replying within a few hours shows you're serious.</p></div></li>
          <li><span className="mya-tips-modal-icon">🏷️</span><div><strong>Price competitively</strong><p>Check similar listings before pricing.</p></div></li>
        </ul>
        <button className="mya-tips-modal-close" onClick={onClose}>Got it!</button>
      </div>
    </div>
  );
}

/* ── SELLER VIEW ── */
function SellerView({ navigate, listings, transactions, messageCount }) {
  const [openMenu, setOpenMenu]           = useState(null);
  const [showTipsModal, setShowTipsModal] = useState(false);

  const activeCount = listings.filter((l) => l.status === "Active").length;
  const soldCount   = listings.filter((l) => l.status === "Sold").length;
  const recentTx    = transactions.slice(0, 4);

  return (
    <>
      {showTipsModal && <SellingTipsModal onClose={() => setShowTipsModal(false)} />}

      {/* Stats */}
      <div className="mya-stats-grid">
        <div className="mya-stat-card" onClick={() => navigate("/my-listings")}>
          <div className="mya-stat-icon-wrap mya-stat-icon-wrap--purple">🏷️</div>
          <p className="mya-stat-num">{activeCount}</p>
          <p className="mya-stat-label">Active Listings</p>
          <p className="mya-stat-link">View my listings →</p>
        </div>
        <div className="mya-stat-card" onClick={() => navigate("/reviews")}>
          <div className="mya-stat-icon-wrap mya-stat-icon-wrap--yellow">⭐</div>
          <p className="mya-stat-num">—</p>
          <p className="mya-stat-label">Reviews Received</p>
          <p className="mya-stat-link">View reviews →</p>
        </div>
        <div className="mya-stat-card" onClick={() => navigate("/messages")}>
          <div className="mya-stat-icon-wrap mya-stat-icon-wrap--teal">💬</div>
          <p className="mya-stat-num">{messageCount}</p>
          <p className="mya-stat-label">Messages</p>
          <p className="mya-stat-link">View messages →</p>
        </div>
      </div>

      {/* Two-column main */}
      <div className="mya-main">
        <aside className="mya-sidebar">
          <div className="mya-seller-card">
            <h3 className="mya-section-title"><span className="mya-section-icon">📈</span> Seller Performance</h3>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>✅</span><span className="mya-insight-key">Verified SFSU Email</span></div>
              <span className="mya-verified-chip">Verified</span>
            </div>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>⏱</span><span className="mya-insight-key">Response Time</span></div>
              <span className="mya-insight-val">Within an hour</span>
            </div>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>📦</span><span className="mya-insight-key">Items Sold</span></div>
              <span className="mya-insight-val">{soldCount}</span>
            </div>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>⭐</span><span className="mya-insight-key">Positive Ratings</span></div>
              <span className="mya-insight-val">—</span>
            </div>
          </div>

          <div className="mya-tips-card">
            <div className="mya-tips-card-content">
              <div className="mya-tips-text">
                <h3 className="mya-tips-heading">Want to sell faster?</h3>
                <p className="mya-tips-desc">Add clear photos, detailed descriptions, and respond quickly to buyers.</p>
                <button className="mya-tips-btn" onClick={() => setShowTipsModal(true)}>⚙ View Selling Tips</button>
              </div>
              <div className="mya-tips-illustration" aria-hidden="true">
                <div className="mya-tips-bars">
                  <div className="mya-tips-bar" style={{ height: "35%" }} />
                  <div className="mya-tips-bar" style={{ height: "58%" }} />
                  <div className="mya-tips-bar" style={{ height: "78%" }} />
                  <div className="mya-tips-bar" style={{ height: "100%" }} />
                </div>
                <span className="mya-tips-plant">🌱</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="mya-content">
          <div className="mya-tx-card">
            <div className="mya-tx-header">
              <h3 className="mya-section-title">Recent Transactions</h3>
              <button className="mya-tx-view-all" onClick={() => navigate("/transactions")}>View all →</button>
            </div>
            {recentTx.length === 0 ? (
              <p style={{ color: "#888", fontSize: "0.9rem", padding: "1rem 0" }}>No transactions yet.</p>
            ) : (
              <table className="mya-tx-table">
                <thead><tr><th>Item</th><th>Type</th><th>Price</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {recentTx.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <div className="mya-tx-item-cell">
                          {tx.photo
                            ? <img src={tx.photo} alt={tx.title} className="mya-tx-img" />
                            : <div className="mya-tx-img-placeholder" />}
                          <div>
                            <p className="mya-tx-item-title">{tx.title}</p>
                            {tx.other_user && <p className="mya-tx-item-sub">with {tx.other_user}</p>}
                          </div>
                        </div>
                      </td>
                      <td><TypeBadge type={tx.type} /></td>
                      <td className="mya-tx-price">${Number(tx.price).toFixed(2)}</td>
                      <td className="mya-tx-date">{tx.date}</td>
                      <td><StatusBadge status={tx.status} /></td>
                      <td><TxMenu txId={tx.id} openId={openMenu} setOpenId={setOpenMenu} navigate={navigate} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="mya-tx-footer">🕐 Showing your {recentTx.length} most recent transactions</div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── BUYER VIEW ── */
function BuyerView({ navigate, transactions, messageCount }) {
  const [openMenu, setOpenMenu] = useState(null);
  const bought = transactions.filter((t) => t.type === "Bought");

  return (
    <>
      {/* Stats */}
      <div className="mya-stats-grid">
        <div className="mya-stat-card" onClick={() => navigate("/transactions")}>
          <div className="mya-stat-icon-wrap mya-stat-icon-wrap--purple">🛒</div>
          <p className="mya-stat-num">{bought.length}</p>
          <p className="mya-stat-label">Items Purchased</p>
          <p className="mya-stat-link">View purchase history →</p>
        </div>
        <div className="mya-stat-card">
          <div className="mya-stat-icon-wrap mya-stat-icon-wrap--yellow">❤️</div>
          <p className="mya-stat-num">0</p>
          <p className="mya-stat-label">Saved Items</p>
          <p className="mya-stat-link">View wishlist →</p>
        </div>
        <div className="mya-stat-card" onClick={() => navigate("/messages")}>
          <div className="mya-stat-icon-wrap mya-stat-icon-wrap--teal">💬</div>
          <p className="mya-stat-num">{messageCount}</p>
          <p className="mya-stat-label">Messages</p>
          <p className="mya-stat-link">View messages →</p>
        </div>
      </div>

      {/* Two-column main */}
      <div className="mya-main">
        <aside className="mya-sidebar">

          {/* Buying tips */}
          <div className="mya-seller-card">
            <h3 className="mya-section-title"><span className="mya-section-icon">🛡️</span> Buyer Safety</h3>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>📍</span><span className="mya-insight-key">Meet on campus</span></div>
              <span className="mya-verified-chip mya-verified-chip--blue">Tip</span>
            </div>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>🔍</span><span className="mya-insight-key">Inspect before paying</span></div>
              <span className="mya-verified-chip mya-verified-chip--blue">Tip</span>
            </div>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>💬</span><span className="mya-insight-key">Use in-app messaging</span></div>
              <span className="mya-verified-chip mya-verified-chip--blue">Tip</span>
            </div>
            <div className="mya-insight-row">
              <div className="mya-insight-icon-label"><span>💵</span><span className="mya-insight-key">Cash at pickup only</span></div>
              <span className="mya-verified-chip mya-verified-chip--blue">Tip</span>
            </div>
          </div>

          {/* Saved Items — empty state until wishlist API exists */}
          <div className="mya-wishlist-card">
            <h3 className="mya-section-title"><span className="mya-section-icon">❤️</span> Saved Items</h3>
            <p style={{ fontSize: "0.82rem", color: "#888", padding: "0.5rem 0" }}>No saved items yet.</p>
            <button className="mya-wishlist-browse" onClick={() => navigate("/listings")}>Browse listings →</button>
          </div>

        </aside>

        {/* Purchase history */}
        <div className="mya-content">
          <div className="mya-tx-card">
            <div className="mya-tx-header">
              <h3 className="mya-section-title">Purchase History</h3>
              <button className="mya-tx-view-all" onClick={() => navigate("/transactions")}>View all →</button>
            </div>
            {bought.length === 0 ? (
              <div className="mya-buyer-empty">
                <span>🛒</span>
                <p>No purchases yet. Start browsing!</p>
                <button className="mya-tips-btn" onClick={() => navigate("/listings")}>Browse Listings</button>
              </div>
            ) : (
              <table className="mya-tx-table">
                <thead><tr><th>Item</th><th>Seller</th><th>Price</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {bought.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <div className="mya-tx-item-cell">
                          {tx.photo
                            ? <img src={tx.photo} alt={tx.title} className="mya-tx-img" />
                            : <div className="mya-tx-img-placeholder" />}
                          <div><p className="mya-tx-item-title">{tx.title}</p></div>
                        </div>
                      </td>
                      <td className="mya-tx-date">{tx.other_user || "—"}</td>
                      <td className="mya-tx-price">${Number(tx.price).toFixed(2)}</td>
                      <td className="mya-tx-date">{tx.date}</td>
                      <td><StatusBadge status={tx.status} /></td>
                      <td><TxMenu txId={tx.id} openId={openMenu} setOpenId={setOpenMenu} navigate={navigate} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="mya-tx-footer">🛒 Showing your {bought.length} most recent purchase{bought.length !== 1 ? "s" : ""}</div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── MAIN COMPONENT ── */
function MyAccount() {
  const navigate = useNavigate();
  const fileRef  = useRef(null);

  const [user, setLocalUser]      = useState(getUser());
  const [showModal, setShowModal] = useState(false);
  const [editName, setEditName]   = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [saved, setSaved]         = useState(false);
  const [roleTab, setRoleTab]     = useState("buyer");

  // API-driven data
  const [listings, setListings]         = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [messageCount, setMessageCount] = useState(0);

  useEffect(() => {
    if (!isLoggedIn()) { goToLogin(navigate, "/my-account"); return; }
    const u = getUser();
    if (!u) return;

    // Fetch profile from API (falls back to localStorage if backend not ready)
    fetch(`/api/users/me?user_id=${u.user_id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.user) {
          const merged = { ...u, ...data.user };
          setUser(merged);
          setLocalUser(merged);
        }
      })
      .catch(() => {});

    // Fetch listings
    fetch(`/api/my-listings?user_id=${u.user_id}`)
      .then((r) => r.ok ? r.json() : { listings: [] })
      .then((data) => setListings(data.listings || []))
      .catch(() => {});

    // Fetch transactions
    fetch(`/api/transactions?user_id=${u.user_id}`)
      .then((r) => r.ok ? r.json() : { transactions: [] })
      .then((data) => setTransactions(data.transactions || []))
      .catch(() => {});

    // Fetch message count
    fetch(`/api/messages/conversations?user_id=${u.user_id}`)
      .then((r) => r.ok ? r.json() : { conversations: [] })
      .then((data) => setMessageCount((data.conversations || []).length))
      .catch(() => {});
  }, [navigate]);

  const openModal = () => {
    setEditName(user?.username || "");
    setEditEmail(user?.sfsu_email || user?.email || "");
    setShowModal(true);
  };

  const handleSave = async () => {
    const updated = {
      ...user,
      username:   editName.trim()  || user?.username,
      sfsu_email: editEmail.trim() || user?.sfsu_email,
    };
    // PUT /api/users/me — ready for backend
    try {
      await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id, username: updated.username }),
      });
    } catch { /* backend not ready */ }
    setUser(updated);
    setLocalUser(updated);
    setShowModal(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const updated = { ...user, photoUrl: ev.target.result };
      setUser(updated);
      setLocalUser(updated);
    };
    reader.readAsDataURL(file);
  };

  if (!user) return null;

  const displayName = user.username || "Student";
  const email       = user.sfsu_email || user.email || "";
  const memberSince = user.member_since || user.memberSince || "January 2026";
  const initial     = displayName[0].toUpperCase();
  const photo       = user.photoUrl || user.photo_url || null;

  return (
    <div className="mya-page">
      <Navbar />

      {/* Edit Profile Modal */}
      {showModal && (
        <div className="mya-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="mya-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="mya-modal-title">Edit Profile</h2>
            <label className="mya-modal-label">Full Name</label>
            <input className="mya-modal-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
            <label className="mya-modal-label">Email</label>
            <input className="mya-modal-input" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
            <div className="mya-modal-actions">
              <button className="mya-modal-save" onClick={handleSave}>Save Changes</button>
              <button className="mya-modal-cancel" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="mya-body">

        <div className="mya-topbar">
          <button className="mya-back-btn" onClick={() => navigate(-1)}>‹ Back</button>
        </div>

        {/* Hero Profile Card */}
        <div className="mya-hero-card">
          <div className="mya-hero-band" />
          <div className="mya-hero-body">

            <div className="mya-hero-avatar-wrap" onClick={() => fileRef.current.click()}>
              {photo
                ? <img src={photo} alt="profile" className="mya-avatar-img" />
                : <div className="mya-avatar-placeholder">{initial}</div>}
              <div className="mya-avatar-overlay">📷</div>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhotoChange} />
            </div>

            <div className="mya-hero-center">
              <h1 className="mya-display-name">{displayName}</h1>
              <span className="mya-student-badge">SFSU Student</span>
              <div className="mya-online-row">
                <span className="mya-online-dot" />
                <span className="mya-online-label">Online</span>
              </div>
              {saved && <span className="mya-saved-badge">✅ Saved!</span>}
              <button className="mya-edit-profile-btn" onClick={openModal}>✏ Edit Profile</button>
            </div>

            <div className="mya-hero-info">
              <div className="mya-info-row">
                <span className="mya-info-icon">✉️</span>
                <div><p className="mya-info-label">Email</p><p className="mya-info-value">{email}</p></div>
              </div>
              <div className="mya-info-row">
                <span className="mya-info-icon">📍</span>
                <div><p className="mya-info-label">Location</p><p className="mya-info-value">San Francisco, CA</p></div>
              </div>
              <div className="mya-info-row">
                <span className="mya-info-icon">📅</span>
                <div><p className="mya-info-label">Member Since</p><p className="mya-info-value">{memberSince}</p></div>
              </div>
            </div>

          </div>
        </div>

        {/* ── Role Toggle ── */}
        <div className="mya-role-toggle-wrap">
          <div className="mya-role-toggle">
            <button
              className={`mya-role-btn ${roleTab === "buyer" ? "mya-role-btn--active" : ""}`}
              onClick={() => setRoleTab("buyer")}
            >
              <span className="mya-role-icon">🛒</span>
              <span>Buyer</span>
              <span className="mya-role-desc">View your purchases &amp; saved items</span>
            </button>
            <button
              className={`mya-role-btn ${roleTab === "seller" ? "mya-role-btn--active" : ""}`}
              onClick={() => setRoleTab("seller")}
            >
              <span className="mya-role-icon">🏷️</span>
              <span>Seller</span>
              <span className="mya-role-desc">Manage your listings &amp; sales</span>
            </button>
          </div>
        </div>

        {/* ── Role content ── */}
        {roleTab === "buyer"
          ? <BuyerView navigate={navigate} transactions={transactions} messageCount={messageCount} />
          : <SellerView navigate={navigate} listings={listings} transactions={transactions} messageCount={messageCount} />
        }

        {/* Trust Banner */}
        <div className="mya-trust-banner">
          <div className="mya-trust-left">
            <div className="mya-trust-icon-wrap"><span>🔒</span></div>
            <div>
              <p className="mya-trust-title">Safe. Local. For SFSU Students.</p>
              <p className="mya-trust-sub">Buy and sell with confidence in our campus community.</p>
            </div>
          </div>
          <div className="mya-trust-shield">🛡️</div>
        </div>

      </div>

      <Footer />
    </div>
  );
}

export default MyAccount;
