import { useNavigate } from "react-router-dom";
import "./valentine.css";
import ValentinePic from "../Valentine.jpg";

function Valentine() {
  const navigate = useNavigate();

  return (
    <div className="profile-wrapper">

      <button className="back-button" onClick={() => navigate("/")}>
        ← Back to About
      </button>

      <div className="profile-container">
        <img src={ValentinePic} alt="Valentine" className="profile-image" />

        <div className="profile-content">
          <h1>Valentine</h1>

          <p>
            ......................................
            .....................................
          </p>

          <a
            href=""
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