import { useNavigate } from "react-router-dom";
import "./About.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import sofiene from "./sofiene-photo.jpg";
import Bruce from "./Bruce-Photo.jpg";
import Jason from "./Jason-photo.jpeg";
import Valentine from "./Valentine-photo.jpg";
import Elton from "./Elton-photo.jpg";
import Gobindpreet from "./gobindpreet-photo.png";
import Tayjon from "./Tayjon-photo.PNG";

function About() {
  const navigate = useNavigate();

  const teamMembers = [
    { name: "Sofiene", img: sofiene, route: "/sofiene" },
    { name: "Bruce", img: Bruce, route: "/bruce" },
    { name: "Jason", img: Jason, route: "/jason" },
    { name: "Valentine", img: Valentine, route: "/valentine" },
    { name: "Elton", img: Elton, route: "/elton" },
    { name: "Gobindpreet", img: Gobindpreet, route: "/gobindpreet" },
    { name: "Tayjon", img: Tayjon, route: "/tayjon" },
  ];

  return (
    <div className="about-container">
      <Navbar />

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate(-1)}>← Back</button>
      </div>
      <div className="about-body">
        <div className="about-header">
          <h1 className="about-main-title">Software Engineering</h1>
          <p className="about-subtitle">San Francisco State University</p>
          <p className="about-meta">Spring 2026 • Section 01 • Team 09</p>
        </div>

        <div className="team-grid">
          {teamMembers.map((member, index) => (
            <div
              className="team-card"
              key={index}
              onClick={() => member.route && navigate(member.route)}
            >
              <img
                src={member.img}
                alt={member.name}
                className="team-photo"
              />
              <span className="team-name">{member.name}</span>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default About;
