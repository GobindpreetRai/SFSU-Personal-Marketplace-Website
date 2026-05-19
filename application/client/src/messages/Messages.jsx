import { useEffect, useLayoutEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { isLoggedIn, goToLogin, getUser, authFetch } from "../utils/auth";
import { getPerConvo } from "../utils/unreadStore";
import "./Messages.css";

/* ─────────────────────────────────────────
   WebSocket URL — same host, swap protocol
───────────────────────────────────────── */
function getWsUrl() {
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  const host  = window.location.host;          // e.g. localhost:5173 or prod domain
  return `${proto}://${host}/ws`;
}

/* ─────────────────────────────────────────
   useWebSocket hook
   - Auto-connects on mount
   - Sends { type:"auth", user_id } on open
   - Joins/leaves a conversation room
   - Reconnects with exponential back-off
   - Returns: { send, status }
   - Calls onMessage(event) for every inbound frame
───────────────────────────────────────── */
function useWebSocket({ userId, onMessage }) {
  const wsRef       = useRef(null);
  const retryRef    = useRef(0);
  const retryTimer  = useRef(null);
  const unmounted   = useRef(false);
  const connectRef  = useRef(null);
  const [status, setStatus] = useState("connecting"); // connecting | open | closed

  const connect = useCallback(() => {
    if (unmounted.current) return;
    setStatus("connecting");

    const ws = new WebSocket(getWsUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      retryRef.current = 0;
      setStatus("open");
      ws.send(JSON.stringify({ type: "auth", user_id: userId }));
    };

    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        onMessage(data);
      } catch { /* ignore malformed frames */ }
    };

    ws.onclose = () => {
      if (unmounted.current) return;
      setStatus("closed");
      const delay = Math.min(1000 * 2 ** retryRef.current, 30000);
      retryRef.current += 1;
      retryTimer.current = setTimeout(() => connectRef.current?.(), delay);
    };

    ws.onerror = () => ws.close();
  }, [userId, onMessage]);

  useEffect(() => {
    if (!userId) return;
    connectRef.current = connect;
    unmounted.current = false;
    const initTimer = setTimeout(connect, 0);
    return () => {
      unmounted.current = true;
      clearTimeout(initTimer);
      clearTimeout(retryTimer.current);
      wsRef.current?.close();
    };
  }, [userId, connect]);

  const send = useCallback((payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  return { send, status };
}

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

function ReportUserModal({ reportedUserId, reportedUsername, listingId, onClose }) {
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
          reported_listing_id: listingId || null,
          report_type:         "USER",
          reason_category:     issueType,
          description:         description.trim(),
          status:              "pending",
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

function Messages() {
  const navigate  = useNavigate();
  const user      = getUser();
  const messagesEndRef    = useRef(null);
  const chatContainerRef  = useRef(null);

  const fetchConversationsRef = useRef(null);
  const listingPhotoFetchIdRef = useRef(null);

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
  const [showReport, setShowReport]       = useState(false);

  // Lock page scroll while Messages is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!isLoggedIn()) { goToLogin(navigate, "/messages"); return; }
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    if (!user) return;
    setLoadingConvos(true);
    try {
      const res = await authFetch(`/api/messages/conversations?user_id=${user.user_id}`);
      if (res.ok) {
        const data = await res.json();
        const perConvo = getPerConvo();
        const convos = (data.conversations || []).map((c) => ({
          ...c,
          unread_count: perConvo[c.convo_id] || 0,
        }));
        setConversations(convos);
        if (convos.length > 0 && !activeIdRef.current) setActiveId(convos[0].convo_id);
      }
    } catch (err) { console.error("[fetchConversations]", err); }
    finally { setLoadingConvos(false); }
  };
  fetchConversationsRef.current = fetchConversations;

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
        setLoadingMsgs(false);
        // Fetch listing photo concurrently — don't await so messages show immediately
        const activeConv = conversations.find((c) => c.convo_id === convId);
        const listingId = activeConv?.listing_id;
        if (listingId) {
          listingPhotoFetchIdRef.current = listingId;
          fetch(`/api/photos/${listingId}`).then(async (photoRes) => {
            if (!photoRes.ok) return;
            const photoData = await photoRes.json();
            const first = photoData.photos?.[0];
            if (first && listingPhotoFetchIdRef.current === listingId) {
              setListingPhoto(`/${first.image_file_path}`);
            }
          }).catch(() => {});
        }
        return; // skip finally setLoadingMsgs — already done above
      }
    } catch (err) { console.error("[fetchMessages]", err); }
    finally { setLoadingMsgs(false); }
  };

  const prevMessageCount  = useRef(0);
  const jumpToBottomRef   = useRef(false);

  // Mark that the next messages update should jump to the bottom instantly.
  useEffect(() => {
    prevMessageCount.current = 0;
    jumpToBottomRef.current  = true;
  }, [activeId]);

  useLayoutEffect(() => {
    if (messages.length === 0) return;
    if (jumpToBottomRef.current) {
      jumpToBottomRef.current = false;
      prevMessageCount.current = messages.length;
      const container = chatContainerRef.current;
      if (container) container.scrollTop = container.scrollHeight;
      return;
    }
    const isNewMessage = messages.length === prevMessageCount.current + 1;
    prevMessageCount.current = messages.length;
    if (isNewMessage) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  /* ── WebSocket message handler ── */
  const activeIdRef = useRef(activeId);
  useEffect(() => { activeIdRef.current = activeId; }, [activeId]);

  const handleWsMessage = useCallback((data) => {
    switch (data.type) {

      // A new chat message arrived in any conversation
      case "new_message": {
        const { convo_id, message } = data;
        // If this conversation is currently open → append the message
        if (convo_id === activeIdRef.current) {
          setMessages((prev) => {
            // Deduplicate by message_id
            if (prev.some((m) => m.message_id === message.message_id)) return prev;
            return [...prev, message];
          });
        }
        // Always refresh the sidebar conversation list (unread counts, last message)
        setConversations((prev) =>
          prev.map((c) =>
            c.convo_id === convo_id
              ? {
                  ...c,
                  unread_count: convo_id === activeIdRef.current ? 0 : (c.unread_count || 0) + 1,
                  last_message: message.message_content,
                  updated_at:   message.created_at,
                }
              : c
          )
        );
        break;
      }

      // Server confirms a conversation list refresh is needed
      case "convo_updated": {
        fetchConversationsRef.current?.();
        break;
      }

      default:
        break;
    }
  }, []);

  const { send: wsSend, status: wsStatus } = useWebSocket({
    userId:    user?.user_id,
    onMessage: handleWsMessage,
  });

  // Tell the server which conversation room we're in
  useEffect(() => {
    if (!activeId) return;
    wsSend({ type: "join_convo", convo_id: activeId });
    return () => wsSend({ type: "leave_convo", convo_id: activeId });
  }, [activeId, wsSend]);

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
      }
    } catch (err) { console.error("[handleSend]", err); }
    finally { setSending(false); }
  };


  const activeConv  = conversations.find((c) => c.convo_id === activeId) || null;
  const otherUserId = (c) => c.buyer_id === user?.user_id ? c.seller_id : c.buyer_id;
  const otherName   = (c) => c.buyer_id === user?.user_id
    ? (c.seller_username || `Seller #${c.seller_id}`)
    : (c.buyer_username  || `Buyer #${c.buyer_id}`);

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

  return (
    <div className="msg-page">

      {showReport && activeConv && (
        <ReportUserModal
          reportedUserId={otherUserId(activeConv)}
          reportedUsername={otherName(activeConv)}
          listingId={activeConv.listing_id}
          onClose={() => setShowReport(false)}
        />
      )}

      <div className="msg-body">

        {/* ── Two-column layout ── */}
        <div className="msg-layout">

          {/* ── Left: Conversation List ── */}
          <aside className="msg-sidebar">
            <div className="msg-sidebar-top">
              <button className="msg-back-btn" onClick={() => navigate(-1)}>‹ Back</button>
              <input
                className="msg-search"
                placeholder="Search messages…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select className="msg-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="All">All</option>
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
                    className={`msg-convo-item${c.convo_id === activeId ? " msg-convo-item--active" : ""}`}
                    onClick={() => {
                      const unread = Number(c.unread_count) || 0;
                      setActiveId(c.convo_id);
                      setConversations((prev) =>
                        prev.map((x) => x.convo_id === c.convo_id ? { ...x, unread_count: 0 } : x)
                      );
                      if (unread > 0) {
                        window.dispatchEvent(new CustomEvent("conversationRead", { detail: { convoId: c.convo_id, count: unread } }));
                      }
                    }}
                  >
                    <div className="msg-convo-avatar" style={{ background: avatarColor(otherUserId(c)) }}>
                      {c.buyer_id === user?.user_id ? "S" : "B"}
                    </div>
                    <div className="msg-convo-info">
                      <span className={`msg-convo-name${c.unread_count > 0 ? " msg-convo-name--bold" : ""}`}>
                        {otherName(c)}
                      </span>
                      <p className="msg-convo-item-label">{c.listing_title}</p>
                      <p className="msg-convo-last">Tap to view messages</p>
                    </div>
                    <div className="msg-convo-meta">
                      <span className="msg-convo-time">{formatTime(c.created_at)}</span>
                      {c.unread_count > 0 && (
                        <span className="msg-unread-dot">
                          {c.unread_count > 99 ? "99+" : c.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>

          {/* ── Center: Chat Panel ── */}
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
                  <div className="msg-chat-avatar-lg" style={{ background: avatarColor(otherUserId(activeConv)) }}>
                    {activeConv.buyer_id === user?.user_id ? "S" : "B"}
                  </div>
                  <div className="msg-chat-header-info">
                    <p className="msg-chat-name">{otherName(activeConv)}</p>
                    <p className="msg-chat-meta">
                      SFSU Student&nbsp;
                      <span className={`msg-ws-dot msg-ws-dot--${wsStatus}`} title={wsStatus === "open" ? "Live" : wsStatus === "connecting" ? "Connecting…" : "Reconnecting…"} />
                      <span className="msg-ws-label">{wsStatus === "open" ? "Live" : wsStatus === "connecting" ? "Connecting…" : "Reconnecting…"}</span>
                    </p>
                  </div>

                  {/* View Listing button */}
                  <button
                    className="msg-view-listing-btn"
                    onClick={() => navigate(`/listings/${activeConv.listing_id}`)}
                  >
                    View Listing
                  </button>

                  {/* Report button */}
                  <button
                    className="msg-report-header-btn"
                    onClick={() => setShowReport(true)}
                  >
                    🚩 Report
                  </button>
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
                <div className="msg-chat-messages" ref={chatContainerRef}>
                  {loadingMsgs ? (
                    <p className="msg-chat-hint">Loading messages…</p>
                  ) : messages.length === 0 ? (
                    <p className="msg-chat-hint">No messages yet. Say hello!</p>
                  ) : (
                    messages.map((m) => {
                      const isMe = m.author_id === user?.user_id;
                      return (
                        <div key={m.message_id} className={`msg-bubble-row msg-bubble-row--${isMe ? "me" : "them"}`}>
                          {!isMe && (
                            <div className="msg-bubble-avatar" style={{ background: avatarColor(otherUserId(activeConv)) }}>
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
                  <textarea
                    className="msg-chat-input"
                    placeholder="Type a message…"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                  />
                  <button className="msg-send-btn" onClick={handleSend} disabled={sending}>
                    {sending ? "…" : "Send →"}
                  </button>
                </div>
              </>
            )}
          </div>

        </div>

        {/* ── Footer Safety Bar ── */}
        <div className="msg-footer-bar">
          <span className="msg-footer-item">🔒 Safe transactions</span>
          <span className="msg-footer-sep">·</span>
          <span className="msg-footer-item">📍 Campus meetups only</span>
          <span className="msg-footer-sep">·</span>
          <span className="msg-footer-item">✅ Verified SFSU students</span>
          <span className="msg-footer-sep">·</span>
          <span className="msg-footer-item">🚫 Zero fees</span>
        </div>

      </div>
    </div>
  );
}

export default Messages;
