import { useNavigate } from "react-router-dom";
import "./tayjon.css";
import TayjonPic from "../Tayjon-photo.PNG";

function Tayjon() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/about")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={TayjonPic} alt="Tayjon" className="profile-image" />

        <div className="profile-content">
          <h1>Tayjon</h1>

          <p>
            Hello! My name is Tayjon, but I go by TJ I am graduating
            this semester :). 
          </p>

          <a
            href="https://github.com/tjhax/tjhax"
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

export default Tayjon;
