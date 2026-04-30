import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { setUser } from "../utils/auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Login.css";

function ForgotPasswordModal({ onClose }) {
  const [email, setEmail]     = useState("");
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    setError("");
    if (!email.trim()) { setError("Please enter your SFSU email."); return; }
    if (!email.toLowerCase().endsWith("@sfsu.edu")) {
      setError("Only @sfsu.edu email addresses are accepted.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sfsu_email: email.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setSent(true);
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fp-overlay" onClick={onClose}>
      <div className="fp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="fp-header">
          <h3 className="fp-title">🔑 Reset your password</h3>
          <button className="fp-close" onClick={onClose}>✕</button>
        </div>

        {sent ? (
          <div className="fp-body">
            <div className="fp-success-icon">📬</div>
            <p className="fp-success-title">Check your inbox</p>
            <p className="fp-success-sub">
              We sent a password reset link to <strong>{email}</strong>. Check your email (and your junk folder) and follow the link to reset your password.
            </p>
            <button className="fp-done-btn" onClick={onClose}>Done</button>
          </div>
        ) : (
          <div className="fp-body">
            <p className="fp-desc">
              Enter your SFSU email address and we'll send you a link to reset your password.
            </p>
            {error && <div className="fp-error">{error}</div>}
            <label className="fp-label">SFSU Email</label>
            <input
              type="email"
              className="fp-input"
              placeholder="yourname@sfsu.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              autoFocus
            />
            <button className="fp-send-btn" onClick={handleSend} disabled={loading}>
              {loading ? "Sending…" : "Send Reset Link"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/listings";
  const [sfsuEmail, setSfsuEmail]   = useState("");
  const [password, setPassword]     = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!sfsuEmail || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sfsu_email: sfsuEmail, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || data.message || "Invalid email or password.");
        return;
      }

      setUser(data.user);
      navigate(returnTo, { replace: true });
    } catch (err) {
      console.error(err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Navbar />

      {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>
      <div className="login-body">
        <div className="login-card">
          <h1 className="login-title">Log In</h1>
          <p className="login-subtitle">Log in to your SFSU Marketplace account.</p>

          {error && <div className="login-error">{error}</div>}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label className="login-label">SFSU Email</label>
              <input
                type="email"
                className="login-input"
                placeholder="yourname@sfsu.edu"
                value={sfsuEmail}
                onChange={(e) => setSfsuEmail(e.target.value)}
              />
            </div>

            <div className="login-field">
              <label className="login-label">Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="login-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="show-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <button
                type="button"
                className="forgot-password-btn"
                onClick={() => setShowForgot(true)}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? "Logging in…" : "Log In"}
            </button>
          </form>

          <p className="login-signup">
            Don't have an account?{" "}
            <button className="signup-link" onClick={() => navigate(`/register?returnTo=${encodeURIComponent(returnTo)}`)}>
              Sign Up
            </button>
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Login;
