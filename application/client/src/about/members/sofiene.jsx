import { useNavigate } from "react-router-dom";
import "./sofiene.css";
import sofienePic from "../sofiene-photo.jpg";

function Sofiene() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/about")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={sofienePic} alt="Sofiene" className="profile-image" />

        <div className="profile-content">
          <h1>Sofiene</h1>

          <p>
            Computer Science student at San Francisco State University.
            Focused on software engineering and frontend development.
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

export default Sofiene;