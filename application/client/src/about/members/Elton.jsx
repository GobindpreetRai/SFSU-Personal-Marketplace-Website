import { useNavigate } from "react-router-dom";
import "./elton.css";
import EltonPic from "../Elton-photo.jpg";

function Elton() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/about")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={EltonPic} alt="Elton" className="profile-image" />

        <div className="profile-content">
          <h1>Elton</h1>

          <p>
Hello friends, I'm Elton!
          </p>

          <a
            href="https://github.com/Elton0000"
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

export default Elton;