import { useNavigate } from "react-router-dom";
import "./About.css";
import sofiene from "./sofiene.jpg";
import Bruce from "./Bruce.jpg";
import Jason from "./Jason.jpg";
import Valentine from "./Valentine.jpg";
import Elton from "./Elton.jpg";
import Gobindpreet from "./Gobindpreet.jpg";
import Tayjon from "./Tayjon.jpg";


function About() {
  const navigate = useNavigate();

  const teamMembers = [
  { name: "Sofiene", img: sofiene, route: "/sofiene" },
  { name: "Bruce", img: Bruce },
  { name: "Jason", img: Jason },
  { name: "Valentine", img: Valentine },
  { name: "Elton", img: Elton },
  { name: "Gobindpreet", img: Gobindpreet },
  { name: "Tayjon", img: Tayjon },
];

  return (
    <div className="about-container">
      <div className="about-header">
        <h1 className="main-title">Software Engineering</h1>
        <p className="subtitle">San Francisco State University</p>
        <p className="meta">Spring 2026 • Section 01 • Team 09</p>
      </div>

      <div className="team-grid">
          {teamMembers.map((member, index) => (
    <div className="team-card" key={index}>
      <img
        src={member.img}
        alt={member.name}
        className="team-photo"
      />

      <button
        className="team-name clickable"
        onClick={() => member.route && navigate(member.route)}
      >
        {member.name}
      </button>
    </div>
            ))}
      </div>
    </div>
  );
}

export default About;