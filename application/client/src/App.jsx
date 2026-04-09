import { Routes, Route } from "react-router-dom";
import Home from "./home/Home";
import About from "./about/About";
import Listings from "./listings/Listings";
import Login from "./login/Login";
import Register from "./register/Register";
import ListingDetail from "./listing/ListingDetail";

import Sofiene from "./about/members/sofiene.jsx";
import Bruce from "./about/members/Bruce.jsx";
import Jason from "./about/members/Jason.jsx";
import Valentine from "./about/members/Valentine.jsx";
import Elton from "./about/members/Elton.jsx";
import Gobindpreet from "./about/members/Gobindpreet.jsx";
import Tayjon from "./about/members/Tayjon.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/listings" element={<Listings />} />
      <Route path="/listings/:id" element={<ListingDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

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