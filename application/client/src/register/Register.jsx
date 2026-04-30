import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Register.css";

function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/listings";
  const [username, setUsername] = useState("");
  const [sfsuEmail, setSfsuEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !sfsuEmail || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (!sfsuEmail.endsWith("@sfsu.edu")) {
      setError("Please use your @sfsu.edu email address.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, sfsu_email: sfsuEmail, password }),
      });

      const data = await response.json();

      if (response.ok) {
        navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`, { replace: true });
      } else {
        setError(data.error || "Registration failed. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <Navbar />

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>
      <div className="register-body">
        <div className="register-card">
          <h1 className="register-title">Sign Up</h1>
          <p className="register-subtitle">Create a new SFSU Marketplace account.</p>

          {error && <div className="register-error">{error}</div>}

          <p className="required-note"><span className="required-star">*</span> Required fields</p>

          <form className="register-form" onSubmit={handleSubmit}>

            <div className="register-field">
              <label className="register-label">Username <span className="required-star">*</span></label>
              <input
                type="text"
                className="register-input"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="register-field">
              <label className="register-label">SFSU Email <span className="required-star">*</span></label>
              <input
                type="email"
                className="register-input"
                placeholder="yourname@sfsu.edu"
                value={sfsuEmail}
                onChange={(e) => setSfsuEmail(e.target.value)}
              />
              <span className="register-hint">Use your @sfsu.edu email address</span>
            </div>

            <div className="register-field">
              <label className="register-label">Password <span className="required-star">*</span></label>
              <input
                type={showPassword ? "text" : "password"}
                className="register-input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="register-field">
              <label className="register-label">Confirm Password <span className="required-star">*</span></label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="register-input"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="show-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="register-submit-btn" disabled={loading}>
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          <p className="register-login">
            Already have an account?{" "}
            <button className="login-link" onClick={() => navigate("/login")}>
              Log In
            </button>
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Register;
