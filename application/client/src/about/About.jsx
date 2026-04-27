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
    { name: "Sofiene",     role: "Front End Lead",  img: sofiene,     route: "/sofiene"     },
    { name: "Bruce",       role: "Documentation",   img: Bruce,       route: "/bruce"       },
    { name: "Jason",       role: "Github Lead",     img: Jason,       route: "/jason"       },
    { name: "Valentine",   role: "Team Lead",       img: Valentine,   route: "/valentine"   },
    { name: "Elton",       role: "Backend Lead",    img: Elton,       route: "/elton"       },
    { name: "Gobindpreet", role: "Front End",       img: Gobindpreet, route: "/gobindpreet" },
    { name: "Tayjon",      role: "Backend",         img: Tayjon,      route: "/tayjon"      },
  ];

  return (
    <div className="about-container">
      <Navbar />

      <div className="page-back-row">
        <button className="go-back-btn" onClick={() => navigate("/")}>← Back</button>
      </div>
      <div className="about-body">
        <div className="about-header">
          <h1 className="about-main-title">Software Engineering</h1>
          <p className="about-subtitle">San Francisco State University</p>
          <p className="about-meta">Spring 2026 • Section 01 • Team 09</p>
        </div>

        <div className="about-accent-line" />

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
              <div className="team-name-row">
                <span className="team-name">{member.name}</span>
              </div>
              <span className="team-role">{member.role}</span>
            </div>
          ))}
        </div>

        {/* Bottom team banner */}
        <div className="about-team-banner">
          <span className="about-banner-icon">👥</span>
          <div>
            <p className="about-banner-title">Team 09</p>
            <p className="about-banner-sub">Building great things together.</p>
          </div>
        </div>

      </div>

      <Footer />
    </div>
  );
}

export default About;
