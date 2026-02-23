import { Routes, Route } from "react-router-dom";
import About from "./about/About";

import Sofiene from "./about/members/Sofiene";
import Bruce from "./about/members/Bruce";
import Jason from "./about/members/Jason";
import Valentine from "./about/members/Valentine";
import Elton from "./about/members/Elton";
import Gobindpreet from "./about/members/Gobindpreet";
import Tayjon from "./about/members/Tayjon";

function App() {
  return (
    <Routes>
      <Route path="/" element={<About />} />

      <Route path="/sofiene" element={<Sofiene />} />
      <Route path="/bruce" element={<Bruce />} />
      <Route path="/jason" element={<Jason />} />
      <Route path="/valentine" element={<Valentine />} />
      <Route path="/elton" element={<Elton />} />
      <Route path="/gobindpreet" element={<Gobindpreet />} />
      <Route path="/tayjon" element={<Tayjon />} />
    </Routes>
  );
}

export default App;