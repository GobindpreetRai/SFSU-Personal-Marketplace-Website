import { useNavigate } from "react-router-dom";
import "./member.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import brucePic from "../Bruce-Photo.jpg";

function Bruce() {
  const navigate = useNavigate();

  return (
    <div className="member-page">
      <Navbar />
      <div className="member-body">
        <button className="member-back-btn" onClick={() => navigate("/about")}>
          ← Back to About
        </button>
        <div className="member-card">
          <img src={brucePic} alt="Bruce" className="member-photo" />
          <div className="member-info">
            <h1>Bruce</h1>
            <p>
              I am a Computer Science student at San Francisco State University.
              I am here to help out in any way I can, taking up any task!
            </p>
            <a
              href="https://github.com/bam248"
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

export default Bruce;
