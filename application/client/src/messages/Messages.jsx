import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin, getUser } from "../utils/auth";
import "./Messages.css";

/* ── Expected API shapes (ready for backend)
  GET /api/messages/conversations?user_id=X
    → { conversations: [{ conversation_id, listing_id, buyer_id, seller_id,
          listing_title, listing_price, listing_condition,
          other_user_id, other_user_name,
          last_message, last_message_time, unread_count }] }

  GET /api/messages/:conversation_id?user_id=X
    → { messages: [{ message_id, sender_id, sender_name, text, created_at }] }

  POST /api/messages
    body: { sender_id, receiver_id, listing_id, text }
    → { message_id, conversation_id }
── */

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

<<<<<<< Updated upstream
const MOCK_CONVERSATIONS = [
  {
    id: 1,
    name: "John Doe", initial: "J", avatarBg: "#ddd8f8",
    item: "Calculus Textbook", price: "$45.00", condition: "Used", photo: imgCalBook,
    lastMessage: "Hey, is the textbook still available?",
    time: "10:32 AM", unread: 2, memberSince: "Jan 2026",
    orderType: "Buying", soldBy: "Test User", soldTo: "John Doe",
    orderDate: "Apr 18, 2026", orderStatus: "Pending",
    messages: [
      { from: "them", text: "Hey, is the textbook still available?", time: "10:30 AM" },
      { from: "them", text: "I can pick it up today if so!", time: "10:32 AM" },
    ],
  },
  {
    id: 2,
    name: "Jane Smith", initial: "J", avatarBg: "#d1fae5",
    item: "Desk Lamp", price: "$12.00", condition: "Good", photo: imgDeskLamp,
    lastMessage: "Thanks for the lamp, works great!",
    time: "Yesterday", unread: 0, memberSince: "Mar 2026",
    orderType: "Selling", soldBy: "Test User", soldTo: "Jane Smith",
    orderDate: "Apr 15, 2026", orderStatus: "Completed",
    messages: [
      { from: "me",   text: "Hi! The lamp is still available.", time: "Apr 14, 11:00 AM" },
      { from: "them", text: "Great, can we meet at the library?", time: "Apr 14, 11:15 AM" },
      { from: "me",   text: "Sure, 3pm works for me.", time: "Apr 14, 11:20 AM" },
      { from: "them", text: "Thanks for the lamp, works great!", time: "Apr 15, 4:00 PM" },
    ],
  },
  {
    id: 3,
    name: "Mike Johnson", initial: "M", avatarBg: "#fef3c7",
    item: "Mini Fridge", price: "$80.00", condition: "Used", photo: imgMiniFridge,
    lastMessage: "When can you do pickup?",
    time: "Apr 10", unread: 1, memberSince: "Feb 2026",
    orderType: "Selling", soldBy: "Test User", soldTo: "Mike Johnson",
    orderDate: "Apr 10, 2026", orderStatus: "Pending Pickup",
    messages: [
      { from: "them", text: "I'd like to buy the mini fridge.", time: "Apr 10, 9:00 AM" },
      { from: "me",   text: "Sounds good! It's $80.", time: "Apr 10, 9:10 AM" },
      { from: "them", text: "When can you do pickup?", time: "Apr 10, 9:15 AM" },
    ],
  },
  {
    id: 4,
    name: "Sarah Lee", initial: "S", avatarBg: "#fce7f3",
    item: "Wireless Headphones", price: "$45.00", condition: "Like New", photo: imgHeadphones,
    lastMessage: "Perfect, I'll take them!",
    time: "Apr 8", unread: 0, memberSince: "Jan 2026",
    orderType: "Selling", soldBy: "Test User", soldTo: "Sarah Lee",
    orderDate: "Apr 8, 2026", orderStatus: "Completed",
    messages: [
      { from: "them", text: "Are the headphones still available?", time: "Apr 8, 2:00 PM" },
      { from: "me",   text: "Yes! They're in great condition.", time: "Apr 8, 2:05 PM" },
      { from: "them", text: "What's the lowest you'd go?", time: "Apr 8, 2:10 PM" },
      { from: "me",   text: "I can do $45, that's my final.", time: "Apr 8, 2:12 PM" },
      { from: "them", text: "Perfect, I'll take them!", time: "Apr 8, 2:15 PM" },
    ],
  },
  {
    id: 5,
    name: "David Kim", initial: "D", avatarBg: "#e0f2fe",
    item: "Biology Textbook", price: "$30.00", condition: "Good",
    lastMessage: "Can you hold it for me until Friday?",
    time: "Apr 6", unread: 3, memberSince: "Apr 2026",
    orderType: "Buying", soldBy: "David Kim", soldTo: "Test User",
    orderDate: "Apr 6, 2026", orderStatus: "Pending",
    messages: [
      { from: "them", text: "Hi! I saw your biology textbook listing.", time: "Apr 6, 10:00 AM" },
      { from: "them", text: "Is it the Campbell Biology 12th edition?", time: "Apr 6, 10:01 AM" },
      { from: "me",   text: "Yes, exactly! Good condition, no missing pages.", time: "Apr 6, 10:15 AM" },
      { from: "them", text: "Can you hold it for me until Friday?", time: "Apr 6, 10:20 AM" },
    ],
  },
  {
    id: 6,
    name: "John Doe", initial: "J", avatarBg: "#ddd8f8",
    item: "Physics Textbook", price: "$35.00", condition: "Good",
    lastMessage: "Is this still available?",
    time: "Apr 5", unread: 1, memberSince: "Jan 2026",
    orderType: "Buying", soldBy: "Test User", soldTo: "John Doe",
    orderDate: "Apr 5, 2026", orderStatus: "Pending",
    messages: [
    { from: "them", text: "Is this still available?", time: "Apr 5, 3:00 PM" },
    { from: "them", text: "I can sell this for a discount if you purchase it within the next week", time: "Apr 5, 3:05 PM" },
    { from: "them", text: "Let me know if you're interested!", time: "Apr 5, 3:10 PM" },
  ],
},
];

=======
>>>>>>> Stashed changes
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

  useEffect(() => {
    if (!isLoggedIn()) { goToLogin(navigate, "/messages"); return; }
    fetchConversations();
  }, [navigate]);

  const fetchConversations = async () => {
    if (!user) return;
    setLoadingConvos(true);
    try {
      const res = await fetch(`/api/messages/conversations?user_id=${user.user_id}`);
      if (res.ok) {
        const data = await res.json();
        const convos = data.conversations || [];
        setConversations(convos);
        if (convos.length > 0 && !activeId) {
          setActiveId(convos[0].conversation_id);
        }
      }
    } catch { /* backend not ready */ }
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
      const res = await fetch(`/api/messages/${convId}?user_id=${user.user_id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
      // Fetch listing photo for the right panel
      const activeConv = conversations.find((c) => c.conversation_id === convId);
      if (activeConv?.listing_id) {
        const photoRes = await fetch(`/api/photos/${activeConv.listing_id}`);
        if (photoRes.ok) {
          const photoData = await photoRes.json();
          const first = photoData.photos?.[0];
          if (first) setListingPhoto(`/${first.image_file_path}`);
        }
      }
    } catch { /* backend not ready */ }
    finally { setLoadingMsgs(false); }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!reply.trim() || !activeConv || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_id:    user.user_id,
          receiver_id:  activeConv.other_user_id,
          listing_id:   activeConv.listing_id,
          text:         reply.trim(),
        }),
      });
      if (res.ok) {
        setReply("");
        await fetchMessages(activeId);
        await fetchConversations();
      }
    } catch { /* backend not ready */ }
    finally { setSending(false); }
  };

  const activeConv = conversations.find((c) => c.conversation_id === activeId) || null;

  const filtered = conversations.filter((c) => {
    const isBuying  = c.buyer_id  === user?.user_id;
    const isSelling = c.seller_id === user?.user_id;
    if (filter === "Buying"  && !isBuying)  return false;
    if (filter === "Selling" && !isSelling) return false;
    if (filter === "Unread"  && !(c.unread_count > 0)) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!c.other_user_name?.toLowerCase().includes(q) && !c.listing_title?.toLowerCase().includes(q)) return false;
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
                    key={c.conversation_id}
                    className={`msg-convo-item ${c.conversation_id === activeId ? "msg-convo-item--active" : ""}`}
                    onClick={() => setActiveId(c.conversation_id)}
                  >
                    <div
                      className="msg-convo-avatar"
                      style={{ background: avatarColor(c.other_user_id) }}
                    >
                      {(c.other_user_name || "?")[0].toUpperCase()}
                    </div>
                    <div className="msg-convo-info">
                      <span className={`msg-convo-name${c.unread_count > 0 ? " msg-convo-name--bold" : ""}`}>
                        {c.other_user_name || "User"}
                      </span>
                      <p className="msg-convo-item-label">{c.listing_title}</p>
                      <p className="msg-convo-last">{c.last_message || "No messages yet"}</p>
                    </div>
                    <div className="msg-convo-meta">
                      <span className="msg-convo-time">{formatTime(c.last_message_time)}</span>
                      {c.unread_count > 0 && <span className="msg-unread-dot">{c.unread_count}</span>}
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
                    style={{ background: avatarColor(activeConv.other_user_id) }}
                  >
                    {(activeConv.other_user_name || "?")[0].toUpperCase()}
                  </div>
                  <div className="msg-chat-header-info">
                    <p className="msg-chat-name">{activeConv.other_user_name || "User"}</p>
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
                      const isMe = m.sender_id === user?.user_id;
                      return (
                        <div key={m.message_id} className={`msg-bubble-row msg-bubble-row--${isMe ? "me" : "them"}`}>
                          {!isMe && (
                            <div
                              className="msg-bubble-avatar"
                              style={{ background: avatarColor(activeConv.other_user_id) }}
                            >
                              {(activeConv.other_user_name || "?")[0].toUpperCase()}
                            </div>
                          )}
                          <div className={`msg-bubble msg-bubble--${isMe ? "me" : "them"}`}>
                            <p className="msg-bubble-text">{m.text}</p>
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
                  <span className="msg-order-value">{activeConv.other_user_name}</span>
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
