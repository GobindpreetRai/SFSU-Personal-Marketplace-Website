import { useNavigate } from "react-router-dom";
import "./jason.css";
import JasonPic from "../Jason-photo.jpeg";

function Jason() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/about")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={JasonPic} alt="Jason" className="profile-image" />

        <div className="profile-content">
          <h1>Jason</h1>

          <p>
            Hello my name is Jason I am Computer Science major 
            at SFSU, graduating next semester here to work as 
            a team with my peers.
          </p>

          <a
            href="https://github.com/Arbeedjason"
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