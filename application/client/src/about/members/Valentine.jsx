import { useNavigate } from "react-router-dom";
import "./member.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ValentinePic from "../Valentine-photo.jpg";

function Valentine() {
  const navigate = useNavigate();

  return (
    <div className="member-page">
      <Navbar />
      <div className="member-body">
        <button className="member-back-btn" onClick={() => navigate("/about")}>
          ← Back to About
        </button>
        <div className="member-card">
          <img src={ValentinePic} alt="Valentine" className="member-photo" />
          <div className="member-info">
            <h1>Valentine</h1>
            <p>
              Hello! I am a third year CS major and the team lead for Group 09.
              I'm currently working in business informatics at Circe Healthcare Solutions.
            </p>
            <a
              href="https://github.com/RussianGravy"
              target="_blank"
              rel="noopener noreferrer"
              className="member-github-link"
            >
              GitHub Profile
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Valentine;
