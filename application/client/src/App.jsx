import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { isLoggedIn, verifySession } from "./utils/auth";
import Home from "./home/Home";
import About from "./about/About";
import Listings from "./listings/Listings";
import Login from "./login/Login";
import Register from "./register/Register";
import ListingDetail from "./listing/ListingDetail";
import HowItWorks from "./pages/HowItWorks";
import Support from "./pages/Support";
import Contact from "./pages/Contact";
import PostListing from "./postListing/PostListing";
import MyAccount from "./myAccount/MyAccount";
import MyListings from "./myListings/MyListings";
import Messages from "./messages/Messages";
import AllTransactions from "./transactions/AllTransactions";

import Sofiene from "./about/members/sofiene.jsx";
import Bruce from "./about/members/Bruce.jsx";
import Jason from "./about/members/Jason.jsx";
import Valentine from "./about/members/Valentine.jsx";
import Elton from "./about/members/Elton.jsx";
import Gobindpreet from "./about/members/Gobindpreet.jsx";
import Tayjon from "./about/members/Tayjon.jsx";

function Layout() {
  const location = useLocation();
  const isMessages = location.pathname === "/messages";
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: isMessages ? "100vh" : "auto",
      minHeight: isMessages ? "unset" : "100vh",
      overflow: isMessages ? "hidden" : "visible",
    }}>
      <Navbar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden" }}>
        <Outlet />
      </div>
      {!isMessages && <Footer />}
    </div>
  );
}

function ProtectedRoute({ element }) {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    verifySession(navigate);
  }, [location.pathname]);
  if (!isLoggedIn()) {
    return <Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return element;
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/post-listing" element={<ProtectedRoute element={<PostListing />} />} />
        <Route path="/my-account" element={<ProtectedRoute element={<MyAccount />} />} />
        <Route path="/my-listings" element={<ProtectedRoute element={<MyListings />} />} />
        <Route path="/messages" element={<ProtectedRoute element={<Messages />} />} />
        <Route path="/transactions" element={<ProtectedRoute element={<AllTransactions />} />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/support" element={<Support />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/sofiene" element={<Sofiene />} />
        <Route path="/bruce" element={<Bruce />} />
        <Route path="/jason" element={<Jason />} />
        <Route path="/valentine" element={<Valentine />} />
        <Route path="/elton" element={<Elton />} />
        <Route path="/gobindpreet" element={<Gobindpreet />} />
        <Route path="/tayjon" element={<Tayjon />} />
      </Route>
    </Routes>
  );
}

export default App;