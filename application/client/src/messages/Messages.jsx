import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin, getUser, authFetch } from "../utils/auth";
import "./Messages.css";


function avatarColor(id) {
  const colors = ["#ddd8f8","#d1fae5","#fef3c7","#fce7f3","#e0f2fe","#ffe4e6"];
  return colors[(id || 0) % colors.length];
}

function formatTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const now = new Date();
  const diffDays = Math.floor((now - d) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7)  return d.toLocaleDateString("en-US", { weekday: "short" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const REPORT_TYPES = ["Suspicious behavior","Scam or fraud","Inappropriate messages","Harassment","Fake profile","Other"];

function ReportUserModal({ reportedUserId, reportedUsername, onClose }) {
  const [issueType, setIssueType]     = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading]         = useState(false);
  const [submitted, setSubmitted]     = useState(false);
  const [error, setError]             = useState("");
  const currentUser = getUser();

  const handleSubmit = async () => {
    setError("");
    if (!issueType) { setError("Please select a reason."); return; }
    if (!description.trim()) { setError("Please describe the issue."); return; }
    setLoading(true);
    try {
      await fetch("/api/report-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporter_user_id:    currentUser?.user_id,
          reported_user_id:    reportedUserId,
          reported_listing_id: null,
          report_type:         "USER",
          reason_category:     issueType,
          description:         description.trim(),
          status:              "PENDING",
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
    <div className="msg-modal-overlay" onClick={onClose}>
      <div className="msg-modal msg-report-modal" onClick={(e) => e.stopPropagation()}>
        {submitted ? (
          <div className="msg-report-success">
            <div style={{ fontSize: "2.5rem" }}>✅</div>
            <p className="msg-report-success-title">Report Submitted</p>
            <p className="msg-report-success-sub">Our admin team will review your report within 1–2 business days.</p>
            <button className="msg-report-submit-btn" onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <h2 className="msg-modal-title">🚩 Report User</h2>
            <p className="msg-modal-intro">Reporting <strong>{reportedUsername}</strong> — this will be reviewed by our admin team.</p>
            {error && <p className="msg-report-error">{error}</p>}
            <div className="msg-report-fields">
              <label className="msg-report-label">Reason</label>
              <select className="msg-report-input" value={issueType} onChange={(e) => setIssueType(e.target.value)}>
                <option value="">Select a reason…</option>
                {REPORT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <label className="msg-report-label">Description</label>
              <textarea
                className="msg-report-input msg-report-textarea"
                rows={4}
                placeholder="Describe the issue in detail…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
              />
              <span className="msg-report-char">{description.length}/2000</span>
            </div>
            <div className="msg-report-actions">
              <button className="msg-report-submit-btn" onClick={handleSubmit} disabled={loading}>{loading ? "Submitting…" : "Submit Report"}</button>
              <button className="msg-report-cancel-btn" onClick={onClose}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function LearnMoreModal({ onClose }) {
  return (
    <div className="msg-modal-overlay" onClick={onClose}>
      <div className="msg-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="msg-modal-title">🛡️ Staying Safe on SFSU Marketplace</h2>
        <p className="msg-modal-intro">Your safety is our top priority. Here's how to trade with confidence.</p>
        <ul className="msg-modal-list">
          <li>
            <span className="msg-modal-icon">📍</span>
            <div><strong>Meet on campus</strong><p>Always meet in well-lit, public areas on or near SFSU campus.</p></div>
          </li>
          <li>
            <span className="msg-modal-icon">💬</span>
            <div><strong>Keep communication in-app</strong><p>Never share your personal phone number or email. Use in-app messaging for all conversations.</p></div>
          </li>
          <li>
            <span className="msg-modal-icon">💳</span>
            <div><strong>No advance payments</strong><p>Don't send money before seeing the item in person. Pay only during the in-person exchange.</p></div>
          </li>
          <li>
            <span className="msg-modal-icon">🚨</span>
            <div><strong>Report suspicious behavior</strong><p>If something feels off, report it immediately.</p></div>
          </li>
        </ul>
        <button className="msg-modal-close" onClick={onClose}>Got it!</button>
      </div>
    </div>
  );
}

function SafetyTipsModal({ onClose }) {
  return (
    <div className="msg-modal-overlay" onClick={onClose}>
      <div className="msg-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="msg-modal-title">✅ Safety Tips for Every Trade</h2>
        <p className="msg-modal-intro">Follow these guidelines to keep every transaction safe and smooth.</p>
        <ul className="msg-modal-list">
          <li><span className="msg-modal-icon">🌞</span><div><strong>Meet in daylight hours</strong><p>Schedule meetups during the day when campus is busy.</p></div></li>
          <li><span className="msg-modal-icon">👀</span><div><strong>Inspect before you pay</strong><p>Always check the item thoroughly before handing over money.</p></div></li>
          <li><span className="msg-modal-icon">🤝</span><div><strong>Bring a friend</strong><p>For high-value items, bring someone you trust.</p></div></li>
          <li><span className="msg-modal-icon">🧠</span><div><strong>Trust your gut</strong><p>If something feels off, walk away.</p></div></li>
          <li><span className="msg-modal-icon">📋</span><div><strong>Keep a record</strong><p>Screenshot your conversations to protect yourself if any dispute arises.</p></div></li>
        </ul>
        <button className="msg-modal-close" onClick={onClose}>Got it!</button>
      </div>
    </div>
  );
}

function OrderBadge({ status }) {
  const cls = status === "Completed" ? "completed" : status === "Pending Pickup" ? "pickup" : "pending";
  return <span className={`msg-order-badge msg-order-badge--${cls}`}>{status}</span>;
}

function Messages() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const user      = getUser();
  const messagesEndRef = useRef(null);

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId]           = useState(null);
  const [messages, setMessages]           = useState([]);
  const [listingPhoto, setListingPhoto]   = useState(null);
  const [reply, setReply]                 = useState("");
  const [search, setSearch]               = useState("");
  const [filter, setFilter]               = useState("All");
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMsgs, setLoadingMsgs]     = useState(false);
  const [sending, setSending]             = useState(false);
  const [showLearnMore, setShowLearnMore]   = useState(false);
  const [showSafetyTips, setShowSafetyTips] = useState(false);
  const [showReport, setShowReport]         = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) { goToLogin(navigate, "/messages"); return; }
    fetchConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchConversations = async () => {
    if (!user) return;
    setLoadingConvos(true);
    try {
      const res = await authFetch(`/api/messages/conversations?user_id=${user.user_id}`);
      if (res.ok) {
        const data = await res.json();
        const convos = data.conversations || [];
        setConversations(convos);
        if (convos.length > 0 && !activeId) {
          setActiveId(convos[0].convo_id);
        }
      }
    } catch (err) { console.error("[fetchConversations]", err); }
    finally { setLoadingConvos(false); }
  };

  useEffect(() => {
    if (!activeId) return;
    fetchMessages(activeId);
  }, [activeId]);

  const fetchMessages = async (convId) => {
    setLoadingMsgs(true);
    setListingPhoto(null);
    try {
      const res = await authFetch(`/api/messages/${convId}?user_id=${user.user_id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
      // Fetch listing photo for the right panel
      const activeConv = conversations.find((c) => c.convo_id === convId);
      if (activeConv?.listing_id) {
        const photoRes = await fetch(`/api/photos/${activeConv.listing_id}`);
        if (photoRes.ok) {
          const photoData = await photoRes.json();
          const first = photoData.photos?.[0];
          if (first) setListingPhoto(`/${first.image_file_path}`);
        }
      }
    } catch (err) { console.error("[fetchMessages]", err); }
    finally { setLoadingMsgs(false); }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!reply.trim() || !activeConv || sending) return;
    setSending(true);
    try {
      const res = await authFetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seller_id:       otherUserId(activeConv),
          listing_id:      activeConv.listing_id,
          message_content: reply.trim(),
        }),
      });
      if (res.ok) {
        setReply("");
        await fetchMessages(activeId);
        await fetchConversations();
      }
    } catch (err) { console.error("[handleSend]", err); }
    finally { setSending(false); }
  };

  const activeConv = conversations.find((c) => c.convo_id === activeId) || null;

  // Derive the other party's ID since backend doesn't return other_user_id
  const otherUserId = (c) => c.buyer_id === user?.user_id ? c.seller_id : c.buyer_id;

  const filtered = conversations.filter((c) => {
    const isBuying  = c.buyer_id  === user?.user_id;
    const isSelling = c.seller_id === user?.user_id;
    if (filter === "Buying"  && !isBuying)  return false;
    if (filter === "Selling" && !isSelling) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!c.listing_title?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const orderType = activeConv
    ? (activeConv.buyer_id === user?.user_id ? "Buying" : "Selling")
    : null;

  return (
    <div className="msg-page">
      <Navbar />
      {showLearnMore  && <LearnMoreModal  onClose={() => setShowLearnMore(false)} />}
      {showSafetyTips && <SafetyTipsModal onClose={() => setShowSafetyTips(false)} />}
      {showReport && activeConv && (
        <ReportUserModal
          reportedUserId={otherUserId(activeConv)}
          reportedUsername={activeConv.buyer_id === user?.user_id ? (activeConv.seller_username || `Seller #${activeConv.seller_id}`) : (activeConv.buyer_username || `Buyer #${activeConv.buyer_id}`)}
          onClose={() => setShowReport(false)}
        />
      )}

      <div className="msg-body">

        {/* ── Page Header ── */}
        <div className="msg-page-header">
          <button className="msg-back-btn" onClick={() => navigate(-1)}>‹ Back</button>
          <div className="msg-header-row">
            <div>
              <h1 className="msg-title">Messages</h1>
              <p className="msg-subtitle">Connect with buyers and sellers.</p>
            </div>
            <button
              className="msg-add-btn"
              onClick={() => navigate("/post-listing", { replace: location.pathname === "/post-listing" })}
            >
              + Add a Listing
            </button>
          </div>
        </div>

        {/* ── Three-column layout ── */}
        <div className="msg-layout">

          {/* ── Left: Conversation List ── */}
          <aside className="msg-sidebar">
            <div className="msg-sidebar-top">
              <input
                className="msg-search"
                placeholder="Search messages…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select className="msg-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="All">All</option>
                <option value="Unread">Unread</option>
                <option value="Buying">Buying</option>
                <option value="Selling">Selling</option>
              </select>
            </div>

            <div className="msg-convo-list">
              {loadingConvos ? (
                <p className="msg-no-results">Loading conversations…</p>
              ) : filtered.length === 0 ? (
                <p className="msg-no-results">No conversations yet.</p>
              ) : (
                filtered.map((c) => (
                  <div
                    key={c.convo_id}
                    className={`msg-convo-item ${c.convo_id === activeId ? "msg-convo-item--active" : ""}`}
                    onClick={() => setActiveId(c.convo_id)}
                  >
                    <div
                      className="msg-convo-avatar"
                      style={{ background: avatarColor(otherUserId(c)) }}
                    >
                      {c.buyer_id === user?.user_id ? "S" : "B"}
                    </div>
                    <div className="msg-convo-info">
                      <span className="msg-convo-name">
                        {c.buyer_id === user?.user_id ? (c.seller_username || `Seller #${c.seller_id}`) : (c.buyer_username || `Buyer #${c.buyer_id}`)}
                      </span>
                      <p className="msg-convo-item-label">{c.listing_title}</p>
                      <p className="msg-convo-last">Tap to view messages</p>
                    </div>
                    <div className="msg-convo-meta">
                      <span className="msg-convo-time">{formatTime(c.created_at)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>

          {/* ── Middle: Chat Panel ── */}
          <div className="msg-chat">
            {!activeConv ? (
              <div className="msg-chat-empty">
                <span style={{ fontSize: "2.5rem" }}>💬</span>
                <p>Select a conversation to start messaging</p>
              </div>
            ) : (
              <>
                {/* Chat header */}
                <div className="msg-chat-header">
                  <div
                    className="msg-chat-avatar-lg"
                    style={{ background: avatarColor(otherUserId(activeConv)) }}
                  >
                    {activeConv.buyer_id === user?.user_id ? "S" : "B"}
                  </div>
                  <div className="msg-chat-header-info">
                    <p className="msg-chat-name">
                      {activeConv.buyer_id === user?.user_id ? (activeConv.seller_username || `Seller #${activeConv.seller_id}`) : (activeConv.buyer_username || `Buyer #${activeConv.buyer_id}`)}
                    </p>
                    <p className="msg-chat-meta">SFSU Student</p>
                  </div>
                </div>

                {/* Item summary bar */}
                <div className="msg-item-bar">
                  {listingPhoto
                    ? <img src={listingPhoto} alt={activeConv.listing_title} className="msg-item-bar-img msg-item-bar-img--real" />
                    : <div className="msg-item-bar-img" />}
                  <div className="msg-item-bar-info">
                    <p className="msg-item-bar-title">{activeConv.listing_title}</p>
                    <p className="msg-item-bar-price">${Number(activeConv.listing_price || 0).toFixed(2)}</p>
                  </div>
                  {activeConv.listing_condition && (
                    <span className="msg-item-bar-badge">{activeConv.listing_condition}</span>
                  )}
                </div>

                {/* Messages */}
                <div className="msg-chat-messages">
                  {loadingMsgs ? (
                    <p style={{ textAlign: "center", color: "#aaa", fontSize: "0.85rem", padding: "1rem" }}>
                      Loading messages…
                    </p>
                  ) : messages.length === 0 ? (
                    <p style={{ textAlign: "center", color: "#aaa", fontSize: "0.85rem", padding: "1rem" }}>
                      No messages yet. Say hello!
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMe = m.author_id === user?.user_id;
                      return (
                        <div key={m.message_id} className={`msg-bubble-row msg-bubble-row--${isMe ? "me" : "them"}`}>
                          {!isMe && (
                            <div
                              className="msg-bubble-avatar"
                              style={{ background: avatarColor(otherUserId(activeConv)) }}
                            >
                              {(m.author_username || "?")[0].toUpperCase()}
                            </div>
                          )}
                          <div className={`msg-bubble msg-bubble--${isMe ? "me" : "them"}`}>
                            <p className="msg-bubble-text">{m.message_content}</p>
                            <span className="msg-bubble-time">{formatTime(m.created_at)}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input bar */}
                <div className="msg-chat-input-row">
                  <button className="msg-attach-btn" title="Attach file">📎</button>
                  <input
                    className="msg-chat-input"
                    placeholder="Type a message…"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  />
                  <button className="msg-send-btn" onClick={handleSend} disabled={sending}>
                    {sending ? "…" : "Send →"}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* ── Right: Details Panel ── */}
          <aside className="msg-details">

            {/* Safety banner */}
            <div className="msg-safety-banner">
              <span className="msg-safety-banner-icon">🛡️</span>
              <div className="msg-safety-banner-body">
                <p className="msg-safety-banner-title">Stay safe</p>
                <p className="msg-safety-banner-text">
                  Meet in public places and never share personal or payment info.
                </p>
              </div>
              <button className="msg-safety-banner-link" onClick={() => setShowLearnMore(true)}>Learn more</button>
            </div>

            {/* About this item */}
            {activeConv && (
              <div className="msg-detail-card">
                <h4 className="msg-detail-heading">About this item</h4>
                {listingPhoto
                  ? <img src={listingPhoto} alt={activeConv.listing_title} className="msg-detail-img" />
                  : <div className="msg-detail-img-placeholder" />}
                <p className="msg-detail-item-name">{activeConv.listing_title}</p>
                <p className="msg-detail-price">${Number(activeConv.listing_price || 0).toFixed(2)}</p>
                {activeConv.listing_condition && (
                  <span className="msg-detail-condition-badge">{activeConv.listing_condition}</span>
                )}
              </div>
            )}

            {/* Order details */}
            {activeConv && orderType && (
              <div className="msg-detail-card">
                <h4 className="msg-detail-heading">Order details</h4>
                <div className="msg-order-row">
                  <span className="msg-order-label">Type</span>
                  <span className="msg-order-value">{orderType}</span>
                </div>
                <div className="msg-order-row">
                  <span className="msg-order-label">{orderType === "Buying" ? "Seller" : "Buyer"}</span>
                  <span className="msg-order-value">
                    {activeConv.buyer_id === user?.user_id
                      ? (activeConv.seller_username || `Seller #${activeConv.seller_id}`)
                      : (activeConv.buyer_username  || `Buyer #${activeConv.buyer_id}`)}
                  </span>
                </div>
                <div className="msg-order-row">
                  <span className="msg-order-label">Listing</span>
                  <span className="msg-order-value">{activeConv.listing_title}</span>
                </div>
              </div>
            )}

            {/* Safety tips */}
            <div className="msg-detail-card">
              <h4 className="msg-detail-heading">🛡 Safety tips</h4>
              <ul className="msg-safety-tips-list">
                <li>Meet in public places on campus</li>
                <li>Inspect the item before paying</li>
                <li>Use in-app messaging only</li>
                <li>Trust your instincts</li>
              </ul>
              <button className="msg-safety-tips-link" onClick={() => setShowSafetyTips(true)}>
                View all safety tips →
              </button>
            </div>

            {/* Report user */}
            {activeConv && (
              <button className="msg-report-user-btn" onClick={() => setShowReport(true)}>
                🚩 Report this user
              </button>
            )}

          </aside>
        </div>

        {/* ── Bottom Trust Banner ── */}
        <div className="msg-trust-banner">
          <div className="msg-trust-left">
            <div className="msg-trust-icon-wrap"><span>🔒</span></div>
            <div>
              <p className="msg-trust-title">Safe. Local. For SFSU Students.</p>
              <p className="msg-trust-sub">Every user is a verified SFSU student. Buy and sell with confidence in your campus community.</p>
            </div>
          </div>
          <div className="msg-trust-badges">
            <span className="msg-trust-badge">✅ Verified Students</span>
            <span className="msg-trust-badge">📍 Campus Meetups</span>
            <span className="msg-trust-badge">🚫 Zero Fees</span>
          </div>
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default Messages;
