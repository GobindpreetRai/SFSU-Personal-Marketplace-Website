import { useNavigate } from "react-router-dom";
import "./gobindpreet.css";
import gobindpreetPhoto from "../gobindpreet-photo.png";

function Gobindpreet() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/about")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={gobindpreetPhoto} alt="Gobindpreet" className="profile-image" />

        <div className="profile-content">
          <h1>Gobindpreet</h1>

          <p>
            ......................................
            Computer Science student at San Francisco State University.
            I wish to be a part of cyber security or game development. 
            .....................................
          </p>

          <a
            href="https://github.com/GobindpreetRai"
            target="_blank"
            rel="noopener noreferrer"
            className="profile-link"
          >
            GitHub Profile
          </a>
        </div>
      </div>
    </div>
  );
}

export default Gobindpreet;