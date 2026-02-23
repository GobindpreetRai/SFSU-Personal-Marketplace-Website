import { useNavigate } from "react-router-dom";
import "./jason.css";
import JasonPic from "../Jason.jpg";

function Jason() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={JasonPic} alt="Jason" className="profile-image" />

        <div className="profile-content">
          <h1>Jason</h1>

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

export default Jason;