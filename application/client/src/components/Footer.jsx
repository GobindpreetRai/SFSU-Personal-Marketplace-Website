import { useNavigate } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="shared-footer">

      <div className="shared-footer-col">
        <button className="shared-footer-link" onClick={() => navigate("/about")}>
          About Us
        </button>
      </div>

      <div className="shared-footer-col">
        <button className="shared-footer-link" onClick={() => navigate("/how-it-works")}>
          How It Works
        </button>
      </div>

      <div className="shared-footer-col">
        <button className="shared-footer-link" onClick={() => navigate("/support")}>
          Support
        </button>
      </div>

      <div className="shared-footer-col">
        <button className="shared-footer-link" onClick={() => navigate("/contact")}>
          SFSU Community
        </button>
      </div>

    </footer>
  );
}

export default Footer;
