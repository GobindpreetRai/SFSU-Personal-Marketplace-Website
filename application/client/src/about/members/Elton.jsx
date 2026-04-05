import { useNavigate } from "react-router-dom";
import "./member.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import EltonPic from "../Elton-photo.jpg";

function Elton() {
  const navigate = useNavigate();

  return (
    <div className="member-page">
      <Navbar />
      <div className="member-body">
        <button className="member-back-btn" onClick={() => navigate("/about")}>
          ← Back to About
        </button>
        <div className="member-card">
          <img src={EltonPic} alt="Elton" className="member-photo" />
          <div className="member-info">
            <h1>Elton</h1>
            <p>
              Hello friends, I'm Elton!
            </p>
            <a
              href="https://github.com/Elton0000"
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

export default Elton;
