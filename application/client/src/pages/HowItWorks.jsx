import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./SimplePage.css";

function HowItWorks() {
  const navigate = useNavigate();

  return (
    <div className="simple-page">
      <Navbar />

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>

      <div className="simple-page-body">
        <h1>How It Works</h1>
        <p className="page-subtitle">
          SFSU Student Marketplace — buy and sell within the campus community.
        </p>

        <div className="simple-page-section">
          <h2>1. Browse Listings</h2>
          <p>
            Explore hundreds of listings posted by verified SFSU students. Use filters to search
            by category, price range, and condition to find exactly what you need.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>2. Create an Account</h2>
          <p>
            Sign up with your <strong>@sfsu.edu</strong> email address. Only current SFSU students
            can buy and sell on the marketplace, keeping the community safe and trusted.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>3. Post an Item</h2>
          <p>
            Have something to sell? Create a listing with photos, a description, and your asking
            price. Your item will be visible to the entire SFSU student community instantly.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>4. Connect &amp; Meet Safely</h2>
          <p>
            Use the built-in messaging system to connect with buyers or sellers. Always meet on
            campus in well-lit, public locations like the Student Union or the Library.
          </p>
        </div>

        <div className="simple-page-section">
          <h2>Categories</h2>
          <ul>
            <li>Textbooks &amp; Study Materials</li>
            <li>Dorm Furniture</li>
            <li>Electronics</li>
            <li>Daily Needs</li>
            <li>Bicycles</li>
            <li>Clothing</li>
            <li>Sports &amp; Outdoors</li>
            <li>Musical Instruments</li>
            <li>Study &amp; Office Supplies</li>
            <li>Appliances</li>
          </ul>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default HowItWorks;
