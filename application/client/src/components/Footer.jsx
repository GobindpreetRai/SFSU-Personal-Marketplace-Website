import { useNavigate } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="shared-footer">

      <div className="shared-footer-col">
        <p className="shared-footer-heading">ABOUT US</p>
        <button className="shared-footer-link" onClick={() => navigate("/about")}>
          About
        </button>
      </div>

      <div className="shared-footer-col">
        <p className="shared-footer-heading">HOW IT WORKS</p>
        <button className="shared-footer-link" onClick={() => navigate("/how-it-works")}>
          Contents
        </button>
      </div>

      <div className="shared-footer-col">
        <p className="shared-footer-heading">SUPPORT</p>
        <button className="shared-footer-link" onClick={() => navigate("/support")}>
          Page
        </button>
      </div>

      <div className="shared-footer-col">
        <p className="shared-footer-heading">SFSU COMMUNITY LINKS</p>
        <button className="shared-footer-link" onClick={() => navigate("/contact")}>
          Contact
        </button>
      </div>

    </footer>
  );
}

export default Footer;
