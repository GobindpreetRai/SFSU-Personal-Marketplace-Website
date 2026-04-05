import { useNavigate } from "react-router-dom";
import "./member.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import JasonPic from "../Jason-photo.jpeg";

function Jason() {
  const navigate = useNavigate();

  return (
    <div className="member-page">
      <Navbar />
      <div className="member-body">
        <button className="member-back-btn" onClick={() => navigate("/about")}>
          ← Back to About
        </button>
        <div className="member-card">
          <img src={JasonPic} alt="Jason" className="member-photo" />
          <div className="member-info">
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

export default Jason;
