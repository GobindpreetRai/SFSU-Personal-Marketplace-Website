import { useNavigate } from "react-router-dom";
import "./valentine.css";
import ValentinePic from "../Valentine-photo.jpg";

function Valentine() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/about")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={ValentinePic} alt="Valentine" className="profile-image" />

        <div className="profile-content">
          <h1>Valentine</h1>

          <p>
            Hello! I am a third year CS major and the team lead for Group 09.<br/>
            I'm currently working in business informatics at Circe Healtchare Solutions. <br/>
          </p>

          <a
            href="https://github.com/RussianGravy"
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

export default Valentine;