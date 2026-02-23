import { useNavigate } from "react-router-dom";
import "./bruce.css";
import brucenePic from "../bruce.jpg";

function Bruce() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={brucenePic} alt="bruce" className="profile-image" />

        <div className="profile-content">
          <h1>Bruce</h1>

          <p>
            ......................................
            .....................................
          </p>

          <a
            href="https://github.com/sofienebaba"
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

export default Bruce;