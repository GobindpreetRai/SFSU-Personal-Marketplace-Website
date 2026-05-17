import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, goToLogin, getUser } from "../utils/auth";

import "./Home.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import sfsuCampus from "./sfsuPic.png";

const homeCategories = [
  { label: "Textbooks",        navLabel: "Textbooks",         icon: "📚", sub: "Study smarter" },
  { label: "Dorm & Furniture", navLabel: "Dorm Furniture",    icon: "🪑", sub: "Make it home" },
  { label: "Electronics",      navLabel: "Electronics",       icon: "💻", sub: "Tech for less" },
  { label: "Daily Needs",      navLabel: "Daily Needs",       icon: "🛒", sub: "Everyday essentials" },
  { label: "Hobbies & Sports", navLabel: "Sports & Outdoors", icon: "🏀", sub: "Gear up & go" },
  { label: "View All",         navLabel: "",                  icon: null,  sub: "Explore everything" },
];

function Home() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const rowRef      = useRef(null);
  const isDragging  = useRef(false);
  const dragStartX  = useRef(0);
  const dragScrollL = useRef(0);
  const hasDragged  = useRef(false);

  const [listings, setListings]       = useState([]);
  const [atStart,  setAtStart]        = useState(true);
  const [atEnd,    setAtEnd]          = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const user = getUser();
    if (!isLoggedIn() || !user?.user_id) return;

    // Initial fetch
    fetch(`/api/messages/conversations?user_id=${user.user_id}`)
      .then((r) => r.ok ? r.json() : { conversations: [] })
      .then((data) => {
        const total = (data.conversations || []).reduce(
          (sum, c) => sum + (Number(c.unread_count) || 0), 0
        );
        setUnreadCount(total);
      })
      .catch(() => {});

    // Real-time updates via WebSocket
    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${window.location.host}/ws`);
    ws.onopen = () => ws.send(JSON.stringify({ type: "auth", user_id: user.user_id }));
    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data.type === "new_message") setUnreadCount((c) => c + 1);
      } catch { /* ignore */ }
    };
    return () => ws.close();
  }, []);

  useEffect(() => {
    const loadListings = async () => {
      try {
        const response = await fetch("/api/listings");
        const data     = await response.json();
        const items    = (data.listings || []).slice(0, 8).map((item) => ({
          id:        item.listing_id,
          title:     item.title,
          category:  item.tags || item.category || "",
          price:     Number(item.price),
          condition: item.condition || null,
          photo:     null,
        }));

        const withPhotos = await Promise.all(
          items.map(async (item) => {
            try {
              const res = await fetch(`/api/photos/${item.id}`);
              if (res.ok) {
                const photoData = await res.json();
                const first = photoData.photos?.[0];
                return { ...item, photo: first ? `/${first.image_file_path}` : null };
              }
            } catch { /* no photo */ }
            return item;
          })
        );
        setListings(withPhotos);
      } catch {
        setListings([]);
      }
    };

    loadListings();
  }, []);

  const checkArrows = () => {
    const el = rowRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
  };

  /* re-check arrow state after listings load */
  useEffect(() => {
    checkArrows();
  }, [listings]);

  /* wheel → horizontal scroll (must be non-passive to allow preventDefault) */
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      el.scrollLeft += e.deltaY + e.deltaX;
      setTimeout(checkArrows, 50);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  /* drag-to-scroll handlers */
  const onDragStart = (e) => {
    isDragging.current  = true;
    hasDragged.current  = false;
    dragStartX.current  = e.pageX - rowRef.current.offsetLeft;
    dragScrollL.current = rowRef.current.scrollLeft;
    rowRef.current.classList.add("is-dragging");
  };

  const onDragMove = (e) => {
    if (!isDragging.current) return;
    const x    = e.pageX - rowRef.current.offsetLeft;
    const walk = x - dragStartX.current;
    if (Math.abs(walk) > 4) hasDragged.current = true;
    rowRef.current.scrollLeft = dragScrollL.current - walk;
    checkArrows();
  };

  const onDragEnd = () => {
    isDragging.current = false;
    rowRef.current?.classList.remove("is-dragging");
  };

  /* block card click if the mouse was dragged */
  const onRowClickCapture = (e) => {
    if (hasDragged.current) {
      e.stopPropagation();
      hasDragged.current = false;
    }
  };

  const slide = (dir) => {
    const el = rowRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const step = card ? card.offsetWidth + 8 : 130;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
    /* update arrows after animation */
    setTimeout(checkArrows, 380);
  };

  const cards = [...listings, ...Array(Math.max(0, 8 - listings.length)).fill(null)];

  return (
    <div className="home-container">
      <Navbar />

      <div className="home-main">

        {/* ── Hero ── */}
        <section className="hero-section">
          <div className="hero-bg" style={{ backgroundImage: `url(${sfsuCampus})` }} />

          {/* LEFT */}
          <div className="hero-left">
            <div className="hero-pill">
              <span className="hero-pill-dot" />
              SFSU Verified Marketplace
            </div>

            <h1 className="hero-title">
              <span className="hero-title-gold">CSC 648</span>{" "}
              <span className="hero-title-light">Spring 2026</span>
              <br />
              <span className="hero-title-white">Group&nbsp;09 Marketplace</span>
            </h1>

            <p className="hero-subtitle">
              Buy and sell textbooks, furniture, electronics and more — exclusively
              for SF State students.
            </p>

            <div className="hero-actions">
              <button className="hero-btn hero-btn--primary" onClick={() => navigate("/listings")}>
                ⊞ Browse Listings
              </button>
              <button
                className="hero-btn hero-btn--secondary"
                onClick={() =>
                  isLoggedIn()
                    ? navigate("/post-listing", { replace: location.pathname === "/post-listing" })
                    : goToLogin(navigate, "/post-listing")
                }
              >
                + Post an Item
              </button>
              <button
                className="hero-btn hero-btn--ghost"
                onClick={() =>
                  isLoggedIn() ? navigate("/messages") : goToLogin(navigate, "/messages")
                }
                style={{ position: "relative" }}
              >
                💬 Messages
                {unreadCount > 0 && (
                  <span className="hero-msg-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
                )}
              </button>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat-num">2,400+</span>
                <span className="hero-stat-label">SFSU Students</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-num">✓</span>
                <span className="hero-stat-label">Verified Only</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-num">$0</span>
                <span className="hero-stat-label">No Fees Ever</span>
              </div>
            </div>
          </div>

          {/* RIGHT — slider panel */}
          <div className="hero-right">
            <div className="listings-panel">

              <div className="panel-header">
                <div className="panel-header-left">
                  <span className="panel-live-dot" />
                  <span className="panel-title">Latest Listings</span>
                </div>
                <button className="panel-viewall" onClick={() => navigate("/listings")}>
                  View all →
                </button>
              </div>

              <div className="panel-slider-outer">
                {/* Left arrow */}
                <button
                  className={`slider-arrow slider-arrow--left${atStart ? " slider-arrow--hidden" : ""}`}
                  onClick={() => slide(-1)}
                  aria-label="Previous"
                >
                  ‹
                </button>

                {/* Scrollable row (scrollbar hidden, 5 visible) */}
                <div
                  className="panel-scroll-row"
                  ref={rowRef}
                  onScroll={checkArrows}
                  onMouseDown={onDragStart}
                  onMouseMove={onDragMove}
                  onMouseUp={onDragEnd}
                  onMouseLeave={onDragEnd}
                  onClickCapture={onRowClickCapture}
                >
                  {cards.map((item, i) =>
                    item ? (
                      <div
                        key={item.id ?? i}
                        className="panel-card"
                        style={{ animationDelay: `${i * 55}ms` }}
                        onClick={() => navigate(`/listings/${item.id}`)}
                      >
                        <div className="panel-img-wrap">
                          {item.photo
                            ? <img src={item.photo} alt={item.title} className="panel-img" />
                            : <div className="panel-img-empty"><span>🛍️</span></div>}
                        </div>
                        <div className="panel-card-body">
                          <span className="panel-tag">{item.category || "Item"}</span>
                          <p className="panel-name">{item.title}</p>
                          {item.condition && (
                            <span className={`panel-cond panel-cond--${item.condition.toLowerCase().replace(" ", "-")}`}>
                              {item.condition}
                            </span>
                          )}
                          <span className="panel-price">${Number(item.price).toFixed(0)}</span>
                        </div>
                      </div>
                    ) : (
                      <div key={`sk-${i}`} className="panel-card panel-card--skeleton" style={{ animationDelay: `${i * 55}ms` }}>
                        <div className="skel-img" />
                        <div className="panel-card-body">
                          <div className="skel-line skel-line--short" />
                          <div className="skel-line" />
                          <div className="skel-line skel-line--short" />
                        </div>
                      </div>
                    )
                  )}
                </div>

                {/* Right arrow */}
                <button
                  className={`slider-arrow slider-arrow--right${atEnd ? " slider-arrow--hidden" : ""}`}
                  onClick={() => slide(1)}
                  aria-label="Next"
                >
                  ›
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* ── Categories ── */}
        <section className="categories-section">
          <div className="categories-inner">
            <h2 className="section-title">Shop by Category</h2>
            <div className="categories-grid">
              {homeCategories.map((cat, i) => (
                <div
                  key={i}
                  className={`category-card${cat.label === "View All" ? " category-card--viewall" : ""}`}
                  onClick={() =>
                    cat.label === "View All"
                      ? navigate("/listings")
                      : navigate(`/listings?category=${encodeURIComponent(cat.navLabel)}`)
                  }
                >
                  <div className="category-icon-wrap">
                    {cat.icon ? (
                      <span className="category-icon">{cat.icon}</span>
                    ) : (
                      <span className="category-icon category-icon--viewall">
                        <svg width="44" height="44" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="4"  y="4"  width="17" height="17" rx="4" fill="rgba(255,255,255,0.35)"/>
                          <rect x="27" y="4"  width="17" height="17" rx="4" fill="rgba(255,255,255,0.35)"/>
                          <rect x="4"  y="27" width="17" height="17" rx="4" fill="rgba(255,255,255,0.35)"/>
                          <rect x="27" y="27" width="17" height="17" rx="4" fill="rgba(240,180,41,0.9)"/>
                        </svg>
                      </span>
                    )}
                  </div>
                  <span className="category-label">{cat.label}</span>
                  <span className="category-sub">{cat.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>

      <Footer />
    </div>
  );
}

export default Home;
