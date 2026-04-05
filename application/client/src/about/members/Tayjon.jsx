import { useNavigate } from "react-router-dom";
import "./member.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import TayjonPic from "../Tayjon-photo.PNG";

function Tayjon() {
  const navigate = useNavigate();

  return (
    <div className="member-page">
      <Navbar />
      <div className="member-body">
        <button className="member-back-btn" onClick={() => navigate("/about")}>
          ← Back to About
        </button>
        <div className="member-card">
          <img src={TayjonPic} alt="Tayjon" className="member-photo" />
          <div className="member-info">
            <h1>Tayjon</h1>
            <p>
              Hello! My name is Tayjon, but I go by TJ. I am graduating
              this semester :).
            </p>
            <a
              href="https://github.com/tjhax/tjhax"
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

export default Tayjon;
