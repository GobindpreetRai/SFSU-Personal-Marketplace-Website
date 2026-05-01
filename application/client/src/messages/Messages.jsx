import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin } from "../utils/auth";
import imgCalBook    from "../myAccount/calBook.jpeg";
import imgDeskLamp   from "../myAccount/deskLamp.jpg";
import imgMiniFridge from "../myAccount/MiniFridge.jpeg";
import imgHeadphones from "../myAccount/Headphones.jpg";
import "./Messages.css";

function LearnMoreModal({ onClose }) {
  return (
    <div className="msg-modal-overlay" onClick={onClose}>
      <div className="msg-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="msg-modal-title">🛡️ Staying Safe on SFSU Marketplace</h2>
        <p className="msg-modal-intro">Your safety is our top priority. Here's how to trade with confidence.</p>
        <ul className="msg-modal-list">
          <li>
            <span className="msg-modal-icon">📍</span>
            <div>
              <strong>Meet on campus</strong>
              <p>Always meet in well-lit, public areas on or near SFSU campus — the library, the Student Union, or the quad are great spots.</p>
            </div>
          </li>
          <li>
            <span className="msg-modal-icon">💬</span>
            <div>
              <strong>Keep communication in-app</strong>
              <p>Never share your personal phone number, email, or social media. Use the in-app messaging system for all conversations.</p>
            </div>
          </li>
          <li>
            <span className="msg-modal-icon">💳</span>
            <div>
              <strong>No advance payments</strong>
              <p>Don't send money before seeing the item in person. Pay only during the in-person exchange.</p>
            </div>
          </li>
          <li>
            <span className="msg-modal-icon">🚨</span>
            <div>
              <strong>Report suspicious behavior</strong>
              <p>If something feels off, report it immediately. We review all reports and take action to protect the community.</p>
            </div>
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
          <li>
            <span className="msg-modal-icon">🌞</span>
            <div>
              <strong>Meet in daylight hours</strong>
              <p>Schedule meetups during the day when campus is busy and well-populated.</p>
            </div>
          </li>
          <li>
            <span className="msg-modal-icon">👀</span>
            <div>
              <strong>Inspect before you pay</strong>
              <p>Always check the item thoroughly before handing over money. Test electronics, flip through textbooks, check for damage.</p>
            </div>
          </li>
          <li>
            <span className="msg-modal-icon">🤝</span>
            <div>
              <strong>Bring a friend</strong>
              <p>For high-value items, bring someone you trust. There's safety in numbers.</p>
            </div>
          </li>
          <li>
            <span className="msg-modal-icon">🧠</span>
            <div>
              <strong>Trust your gut</strong>
              <p>If a deal seems too good to be true or a buyer/seller makes you uncomfortable, walk away. Your instincts are usually right.</p>
            </div>
          </li>
          <li>
            <span className="msg-modal-icon">📋</span>
            <div>
              <strong>Keep a record</strong>
              <p>Screenshot your conversations. Having a record protects you if any dispute arises later.</p>
            </div>
          </li>
        </ul>
        <button className="msg-modal-close" onClick={onClose}>Got it!</button>
      </div>
    </div>
  );
}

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

function OrderBadge({ status }) {
  const cls = status === "Completed" ? "completed" : status === "Pending Pickup" ? "pickup" : "pending";
  return <span className={`msg-order-badge msg-order-badge--${cls}`}>{status}</span>;
}

function Messages() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeId, setActiveId]         = useState(MOCK_CONVERSATIONS[0].id);
  const [reply, setReply]               = useState("");
  const [search, setSearch]             = useState("");
  const [filter, setFilter]             = useState("All");
  const [showLearnMore, setShowLearnMore]   = useState(false);
  const [showSafetyTips, setShowSafetyTips] = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) goToLogin(navigate, "/messages");
  }, [navigate]);

  const active   = MOCK_CONVERSATIONS.find((c) => c.id === activeId);
  const filtered = MOCK_CONVERSATIONS.filter((c) => {
    if (filter === "Unread"  && c.unread === 0)                     return false;
    if (filter === "Buying"  && c.orderType !== "Buying")           return false;
    if (filter === "Selling" && c.orderType !== "Selling")          return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) &&
                  !c.item.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleSend = () => { if (reply.trim()) setReply(""); };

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
            <button className="msg-add-btn" onClick={() => navigate("/post-listing", { replace: location.pathname === "/post-listing" })}>+ Add a Listing</button>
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
              {filtered.map((c) => (
                <div
                  key={c.id}
                  className={`msg-convo-item ${c.id === activeId ? "msg-convo-item--active" : ""}`}
                  onClick={() => setActiveId(c.id)}
                >
                  <div className="msg-convo-avatar" style={{ background: c.avatarBg }}>
                    {c.initial}
                  </div>
                  <div className="msg-convo-info">
                    <span className={`msg-convo-name${c.unread > 0 ? " msg-convo-name--bold" : ""}`}>
                      {c.name}
                    </span>
                    <p className="msg-convo-item-label">{c.item}</p>
                    <p className="msg-convo-last">{c.lastMessage}</p>
                  </div>
                  <div className="msg-convo-meta">
                    <span className="msg-convo-time">{c.time}</span>
                    {c.unread > 0 && <span className="msg-unread-dot">{c.unread}</span>}
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="msg-no-results">No conversations found.</p>
              )}
            </div>
          </aside>

          {/* ── Middle: Chat Panel ── */}
          <div className="msg-chat">

            {/* Chat header */}
            <div className="msg-chat-header">
              <div className="msg-chat-avatar-lg" style={{ background: active.avatarBg }}>
                {active.initial}
              </div>
              <div className="msg-chat-header-info">
                <p className="msg-chat-name">{active.name}</p>
                <p className="msg-chat-meta">Member since {active.memberSince}</p>
              </div>
            </div>

            {/* Item summary bar */}
            <div className="msg-item-bar">
              {active.photo
                ? <img src={active.photo} alt={active.item} className="msg-item-bar-img msg-item-bar-img--real" />
                : <div className="msg-item-bar-img" />}
              <div className="msg-item-bar-info">
                <p className="msg-item-bar-title">{active.item}</p>
                <p className="msg-item-bar-price">{active.price}</p>
              </div>
              <span className="msg-item-bar-badge">{active.condition}</span>
            </div>

            {/* Messages */}
            <div className="msg-chat-messages">
              {active.messages.map((m, i) => (
                <div key={i} className={`msg-bubble-row msg-bubble-row--${m.from}`}>
                  {m.from === "them" && (
                    <div className="msg-bubble-avatar" style={{ background: active.avatarBg }}>
                      {active.initial}
                    </div>
                  )}
                  <div className={`msg-bubble msg-bubble--${m.from}`}>
                    <p className="msg-bubble-text">{m.text}</p>
                    <span className="msg-bubble-time">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input bar */}
            <div className="msg-chat-input-row">
              <button className="msg-attach-btn" title="Attach file">📎</button>
              <input
                className="msg-chat-input"
                placeholder="Type a message…"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
              />
              <button className="msg-send-btn" onClick={handleSend}>Send →</button>
            </div>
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
            <div className="msg-detail-card">
              <h4 className="msg-detail-heading">About this item</h4>
              {active.photo
                ? <img src={active.photo} alt={active.item} className="msg-detail-img" />
                : <div className="msg-detail-img-placeholder" />}
              <p className="msg-detail-item-name">{active.item}</p>
              <p className="msg-detail-price">{active.price}</p>
              <span className="msg-detail-condition-badge">{active.condition}</span>
            </div>

            {/* Order details */}
            <div className="msg-detail-card">
              <h4 className="msg-detail-heading">Order details</h4>
              <div className="msg-order-row">
                <span className="msg-order-label">Type</span>
                <span className="msg-order-value">{active.orderType}</span>
              </div>
              <div className="msg-order-row">
                <span className="msg-order-label">Sold by</span>
                <span className="msg-order-value">{active.soldBy}</span>
              </div>
              <div className="msg-order-row">
                <span className="msg-order-label">Sold to</span>
                <span className="msg-order-value">{active.soldTo}</span>
              </div>
              <div className="msg-order-row">
                <span className="msg-order-label">Date</span>
                <span className="msg-order-value">{active.orderDate}</span>
              </div>
              <div className="msg-order-row">
                <span className="msg-order-label">Status</span>
                <OrderBadge status={active.orderStatus} />
              </div>
            </div>

            {/* Safety tips */}
            <div className="msg-detail-card">
              <h4 className="msg-detail-heading">🛡 Safety tips</h4>
              <ul className="msg-safety-tips-list">
                <li>Meet in public places on campus</li>
                <li>Inspect the item before paying</li>
                <li>Use in-app messaging only</li>
                <li>Trust your instincts</li>
              </ul>
              <button className="msg-safety-tips-link" onClick={() => setShowSafetyTips(true)}>View all safety tips →</button>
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
