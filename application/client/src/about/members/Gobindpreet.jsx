import { useNavigate } from "react-router-dom";
import "./member.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import gobindpreetPhoto from "../gobindpreet-photo.png";

function Gobindpreet() {
  const navigate = useNavigate();

  return (
    <div className="member-page">
      <Navbar />
      <div className="member-body">
        <button className="member-back-btn" onClick={() => navigate("/about")}>
          ← Back to About
        </button>
        <div className="member-card">
          <img src={gobindpreetPhoto} alt="Gobindpreet" className="member-photo" />
          <div className="member-info">
            <h1>Gobindpreet</h1>
            <p>
              Computer Science student at San Francisco State University.
              I wish to be a part of cyber security or game development.
            </p>
            <a
              href="https://github.com/GobindpreetRai"
              target="_blank"
              rel="noopener noreferrer"
              className="member-github-link"
            >
              GitHub Profile
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Gobindpreet;
