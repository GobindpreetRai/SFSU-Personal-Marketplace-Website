import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./SimplePage.css";

function Support() {
  const navigate = useNavigate();

  return (
    <div className="simple-page">
      <Navbar />

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>

      <div className="simple-page-body">
        <h1>Support</h1>
        <p className="page-subtitle">
          Need help? Find answers to common questions below.
        </p>

        <div className="simple-page-section">
          <h2>Who can use the marketplace?</h2>
          <p>
            The SFSU Student Marketplace is exclusively for San Francisco State University students.
            You must register with a valid <strong>@sfsu.edu</strong> email address to buy or sell.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>Is it free to use?</h2>
          <p>
            Yes — completely free. There are no listing fees, no commissions, and no hidden charges.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>How do I post a listing?</h2>
          <p>
            Create an account, log in, and click "Post a Listing" from the navigation bar. Add
            photos, a title, description, and price. Your listing goes live immediately.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>How do I contact a seller?</h2>
          <p>
            Open any listing and use the contact form at the bottom of the page to send a message
            directly to the seller.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>How do I report a problem?</h2>
          <p>
            If you encounter a suspicious listing or inappropriate behavior, please contact the
            development team at{" "}
            <a href="mailto:support@sfsu-marketplace.edu">support@sfsu-marketplace.edu</a>.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>Safety Tips</h2>
          <ul>
            <li>Always meet in public, well-lit campus locations.</li>
            <li>Bring a friend when exchanging high-value items.</li>
            <li>Never share personal financial information.</li>
            <li>Inspect items before completing a transaction.</li>
          </ul>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Support;
