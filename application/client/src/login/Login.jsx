import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { setUser } from "../utils/auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/listings";
  const [sfsuEmail, setSfsuEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!sfsuEmail || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sfsu_email: sfsuEmail, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        navigate(returnTo, { replace: true });
      } else {
        setError(data.error || "Invalid email or password.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Navbar />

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
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>
              <button type="button" className="forgot-password-btn">
                Forgot password?
              </button>
            </div>

            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? "Logging in..." : "Log In"}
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
