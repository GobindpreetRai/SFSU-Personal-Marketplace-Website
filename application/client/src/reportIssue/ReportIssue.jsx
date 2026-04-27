import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./ReportIssue.css";

const ISSUE_TYPES = [
  "Suspicious listing",
  "Scam or fraud",
  "Inappropriate content",
  "Item not as described",
  "Payment issue",
  "Safety concern",
  "Other",
];

function ReportIssue() {
  const navigate = useNavigate();
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!issueType) { setError("Please select an issue type."); return; }
    if (!description.trim()) { setError("Please describe the issue."); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/report-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueType, description: description.trim(), email: email.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ri-page">
      <Navbar />

      <div className="ri-body">
        <div className="ri-topbar">
          <button className="ri-back-btn" onClick={() => navigate(-1)}>← Back</button>
        </div>

        <div className="ri-card">
          {submitted ? (
            <div className="ri-success">
              <div className="ri-success-icon">✅</div>
              <h2 className="ri-success-title">Report Submitted</h2>
              <p className="ri-success-sub">
                Thank you for letting us know. Our admin team will review your report and respond within 1–2 business days.
              </p>
              <button className="ri-done-btn" onClick={() => navigate(-1)}>Back to previous page</button>
            </div>
          ) : (
            <>
              <div className="ri-header">
                <span className="ri-header-icon">🚩</span>
                <div>
                  <h1 className="ri-title">Report an Issue</h1>
                  <p className="ri-subtitle">Help us keep SFSU Marketplace safe for everyone.</p>
                </div>
              </div>

              <form className="ri-form" onSubmit={handleSubmit}>
                {error && <div className="ri-error">{error}</div>}

                <div className="ri-field">
                  <label className="ri-label">Issue Type <span className="ri-required">*</span></label>
                  <select
                    className="ri-select"
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                  >
                    <option value="">Select an issue type…</option>
                    {ISSUE_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="ri-field">
                  <label className="ri-label">Description <span className="ri-required">*</span></label>
                  <textarea
                    className="ri-textarea"
                    rows={5}
                    placeholder="Describe the issue in detail. Include any relevant listing IDs, usernames, or dates."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={2000}
                  />
                  <span className="ri-char-count">{description.length}/2000</span>
                </div>

                <div className="ri-field">
                  <label className="ri-label">Your Email <span className="ri-optional">(optional)</span></label>
                  <input
                    type="email"
                    className="ri-input"
                    placeholder="yourname@sfsu.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <span className="ri-hint">We'll use this to follow up if needed.</span>
                </div>

                <button type="submit" className="ri-submit-btn" disabled={loading}>
                  {loading ? "Submitting…" : "Submit Report"}
                </button>
              </form>

              <div className="ri-note">
                <span className="ri-note-icon">🔒</span>
                <p>All reports are confidential and sent directly to our admin team.</p>
              </div>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default ReportIssue;
