import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getUser, setUser, isLoggedIn, goToLogin } from "../utils/auth";
import "./MyAccount.css";

const MEMBER_SINCE = "January 2026";

function MyAccount() {
  const navigate = useNavigate();
  const fileRef  = useRef(null);

  const [user, setLocalUser]    = useState(getUser());
  const [editing, setEditing]   = useState(false);
  const [username, setUsername] = useState(user?.username || "");
  const [saved, setSaved]       = useState(false);

  const photo   = user?.photoUrl || null;
  const initial = (user?.username || user?.email || "U")[0].toUpperCase();

  useEffect(() => {
    if (!isLoggedIn()) goToLogin(navigate, "/my-account");
  }, [navigate]);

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

  const handleSave = () => {
    const updated = { ...user, username: username.trim() || user?.username };
    setUser(updated);
    setLocalUser(updated);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (!user) return null;

  const displayName = user.username || user.email?.split("@")[0] || "Student";
  const email       = user.email || "";

  return (
    <div className="mya-page">
      <Navbar />

      <div className="mya-body">

        {/* ── Profile header ── */}
        <div className="mya-profile-header">
          <div className="mya-avatar-wrap" onClick={() => fileRef.current.click()}>
            {photo
              ? <img src={photo} alt="profile" className="mya-avatar-img" />
              : <div className="mya-avatar-placeholder">{initial}</div>}
            <div className="mya-avatar-overlay">📷</div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhotoChange} />
          </div>

          <div className="mya-profile-info">
            {editing ? (
              <div className="mya-edit-row">
                <input
                  className="mya-edit-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  autoFocus
                />
                <button className="mya-save-btn" onClick={handleSave}>Save</button>
                <button className="mya-cancel-btn" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            ) : (
              <h1 className="mya-name">{displayName}</h1>
            )}
            <p className="mya-email">
              <span className="mya-online-dot" />
              {email}
            </p>
            {saved && <span className="mya-saved-badge">✅ Saved!</span>}
            <button className="mya-edit-btn" onClick={() => setEditing(true)}>
              Edit Profile
            </button>
          </div>
        </div>

        {/* ── Main grid ── */}
        <div className="mya-grid">

          {/* ── Left column ── */}
          <div className="mya-left">
            <div className="mya-info-card">
              <h3 className="mya-card-title">User Information</h3>
              <div className="mya-info-row">
                <span className="mya-info-icon">🌐</span>
                <span>SF State</span>
              </div>
              <div className="mya-info-row">
                <span className="mya-info-icon">📅</span>
                <span>Member since: &nbsp;<strong>{MEMBER_SINCE}</strong></span>
              </div>
              <div className="mya-info-row">
                <span className="mya-info-icon">✉️</span>
                <span>{email}</span>
              </div>
            </div>
          </div>

          {/* ── Right column ── */}
          <div className="mya-right">

            {/* Stats row */}
            <div className="mya-stats-row">
              <div className="mya-stat-card" onClick={() => navigate("/my-listings")}>
                <span className="mya-stat-icon">📢</span>
                <div>
                  <p className="mya-stat-value">0 Active Listings</p>
                  <p className="mya-stat-link">View my listings ›</p>
                </div>
              </div>
              <div className="mya-stat-card">
                <span className="mya-stat-icon">✉️</span>
                <div>
                  <p className="mya-stat-value">0 Unread Messages</p>
                  <p className="mya-stat-link">View my inbox ›</p>
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="mya-transactions">
              <h3 className="mya-card-title">Recent Transactions</h3>
              <div className="mya-no-transactions">
                <span className="mya-no-tx-icon">🧾</span>
                <p>No transactions yet.</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default MyAccount;
