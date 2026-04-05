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
        <span className="shared-footer-link">Contents</span>
      </div>
      <div className="shared-footer-col">
        <p className="shared-footer-heading">SUPPORT</p>
        <span className="shared-footer-link">Page</span>
      </div>
      <div className="shared-footer-col">
        <p className="shared-footer-heading">SFSU COMMUNITY LINKS</p>
        <span className="shared-footer-link">Contact</span>
      </div>
    </footer>
  );
}

export default Footer;
