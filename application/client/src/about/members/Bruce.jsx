import { useNavigate } from "react-router-dom";
import "./bruce.css";
import brucenePic from "../Bruce-Photo.jpg";

function Bruce() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/about")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={brucenePic} alt="Bruce" className="profile-image" />

        <div className="profile-content">
          <h1>Bruce</h1>

          <p>
            I am a Computer Science student at San Francisco State University.
            I am here to help out in any way I can, taking up any task!
          </p>

          <a
            href="https://github.com/bam248"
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