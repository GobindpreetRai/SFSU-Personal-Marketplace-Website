import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./SimplePage.css";

function Contact() {
  const navigate = useNavigate();

  return (
    <div className="simple-page">
      <Navbar />

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>

      <div className="simple-page-body">
        <h1>SFSU Community Links</h1>
        <p className="page-subtitle">
          Helpful resources for San Francisco State University students.
        </p>

        <div className="simple-page-section">
          <h2>Official SFSU Resources</h2>
          <ul>
            <li>
              <a href="https://www.sfsu.edu" target="_blank" rel="noopener noreferrer">
                SFSU Main Website
              </a>
            </li>
            <li>
              <a href="https://studentaffairs.sfsu.edu" target="_blank" rel="noopener noreferrer">
                Student Affairs
              </a>
            </li>
            <li>
              <a href="https://library.sfsu.edu" target="_blank" rel="noopener noreferrer">
                J. Paul Leonard Library
              </a>
            </li>
            <li>
              <a href="https://housing.sfsu.edu" target="_blank" rel="noopener noreferrer">
                Campus Housing
              </a>
            </li>
          </ul>
        </div>

        <div className="simple-page-section">
          <h2>Academic &amp; Student Services</h2>
          <ul>
            <li>
              <a href="https://registrar.sfsu.edu" target="_blank" rel="noopener noreferrer">
                Office of the Registrar
              </a>
            </li>
            <li>
              <a href="https://financialaid.sfsu.edu" target="_blank" rel="noopener noreferrer">
                Financial Aid
              </a>
            </li>
            <li>
              <a href="https://cce.sfsu.edu" target="_blank" rel="noopener noreferrer">
                Campus Recreation
              </a>
            </li>
            <li>
              <a href="https://health.sfsu.edu" target="_blank" rel="noopener noreferrer">
                Student Health Services
              </a>
            </li>
          </ul>
        </div>

        <div className="simple-page-section">
          <h2>Contact the Marketplace Team</h2>
          <p>
            Built by CSC 648 Spring 2026 Team 09. For questions or issues, reach us at{" "}
            <a href="mailto:team09@sfsu.edu">team09@sfsu.edu</a>.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Contact;
