import { useNavigate } from "react-router-dom";
import "./member.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import sofienePic from "../sofiene-photo.jpg";

function Sofiene() {
  const navigate = useNavigate();

  return (
    <div className="member-page">
      <Navbar />
      <div className="member-body">
        <button className="member-back-btn" onClick={() => navigate("/about")}>
          ← Back to About
        </button>
        <div className="member-card">
          <img src={sofienePic} alt="Sofiene" className="member-photo" />
          <div className="member-info">
            <h1>Sofiene</h1>
            <p>
              Computer Science student at San Francisco State University.
              Focused on software engineering and frontend development.
            </p>
            <a
              href="https://github.com/sofienebaba"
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

export default Sofiene;
