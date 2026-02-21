import { Routes, Route } from "react-router-dom";
import About from "./about/About";
import Sofiene from "./about/members/sofiene";

function App() {
  return (
    <Routes>
      <Route path="/" element={<About />} />
      <Route path="/sofiene" element={<Sofiene />} />
    </Routes>
  );
}

export default App;