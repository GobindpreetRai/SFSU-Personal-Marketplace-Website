import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin } from "../utils/auth";
import "./Reviews.css";

const MOCK_REVIEWS = [
  {
    id: 1,
    reviewer: "John Doe",
    initial: "J",
    rating: 5,
    item: "Calculus Textbook",
    date: "Apr 19, 2026",
    comment: "Great seller! Item was exactly as described and pickup was super easy. Textbook was in perfect condition.",
  },
  {
    id: 2,
    reviewer: "Jane Smith",
    initial: "J",
    rating: 4,
    item: "Desk Lamp",
    date: "Apr 16, 2026",
    comment: "Smooth transaction. Lamp works perfectly. Would definitely buy from this seller again!",
  },
  {
    id: 3,
    reviewer: "Sarah Lee",
    initial: "S",
    rating: 5,
    item: "Wireless Headphones",
    date: "Apr 9, 2026",
    comment: "Headphones are in excellent shape. Fast response and very friendly. Highly recommend!",
  },
  {
    id: 4,
    reviewer: "Carlos Rivera",
    initial: "C",
    rating: 3,
    item: "TI-84 Calculator",
    date: "Mar 30, 2026",
    comment: "Item was as described but meetup coordination took a bit. Overall fine experience.",
  },
];

function Stars({ rating }) {
  return (
    <div className="rev-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rating ? "rev-star rev-star--filled" : "rev-star"}>★</span>
      ))}
    </div>
  );
}

function Reviews() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn()) goToLogin(navigate, "/reviews");
  }, [navigate]);

  const avg = (MOCK_REVIEWS.reduce((s, r) => s + r.rating, 0) / MOCK_REVIEWS.length).toFixed(1);

  return (
    <div className="rev-page">
      <Navbar />
      <div className="rev-body">

        <div className="rev-topbar">
          <button className="rev-back-btn" onClick={() => navigate("/my-account")}>← Back</button>
        </div>

        <div className="rev-header">
          <div>
            <h1 className="rev-title">My Reviews</h1>
            <p className="rev-subtitle">{MOCK_REVIEWS.length} reviews received</p>
          </div>
          <div className="rev-avg-badge">
            <span className="rev-avg-star">★</span>
            <span className="rev-avg-num">{avg}</span>
            <span className="rev-avg-label">avg rating</span>
          </div>
        </div>

        <div className="rev-list">
          {MOCK_REVIEWS.map((r) => (
            <div className="rev-card" key={r.id}>
              <div className="rev-card-top">
                <div className="rev-avatar">{r.initial}</div>
                <div className="rev-card-info">
                  <p className="rev-reviewer">{r.reviewer}</p>
                  <p className="rev-item">for <strong>{r.item}</strong></p>
                </div>
                <div className="rev-card-right">
                  <Stars rating={r.rating} />
                  <p className="rev-date">{r.date}</p>
                </div>
              </div>
              <p className="rev-comment">"{r.comment}"</p>
            </div>
          ))}
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default Reviews;
