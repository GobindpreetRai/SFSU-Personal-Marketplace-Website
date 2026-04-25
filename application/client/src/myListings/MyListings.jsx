import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin } from "../utils/auth";
import { useEffect } from "react";
import "./MyListings.css";

const MOCK_LISTINGS = [
  { id: 1, title: "Calculus Textbook", category: "Textbooks", price: 45.00, status: "Active",  condition: "Used",  date: "Apr 10, 2026", views: 24 },
  { id: 2, title: "TI-84 Calculator",  category: "Electronics", price: 60.00, status: "Active",  condition: "Used",  date: "Apr 8, 2026",  views: 17 },
  { id: 3, title: "CS Lecture Notes",  category: "Study & Office", price: 10.00, status: "Sold",   condition: "Used",  date: "Apr 3, 2026",  views: 42 },
  { id: 4, title: "Desk Lamp",         category: "Dorm Furniture", price: 15.00, status: "Active",  condition: "Used",  date: "Mar 28, 2026", views: 9  },
  { id: 5, title: "SFSU Hoodie (M)",   category: "Clothing",       price: 20.00, status: "Pending", condition: "Good",  date: "Mar 20, 2026", views: 31 },
];

function StatusBadge({ status }) {
  const cls = status === "Active" ? "active" : status === "Sold" ? "sold" : "pending";
  return <span className={`myl-badge myl-badge--${cls}`}>{status}</span>;
}

function MyListings() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoggedIn()) goToLogin(navigate, "/my-listings");
  }, [navigate]);

  const active = MOCK_LISTINGS.filter((l) => l.status === "Active").length;

  return (
    <div className="myl-page">
      <Navbar />
      <div className="myl-body">

        <div className="myl-topbar">
          <button className="myl-back-btn" onClick={() => navigate(-1)}>‹ Back</button>
        </div>

        <div className="myl-header">
          <div>
            <h1 className="myl-title">My Listings</h1>
            <p className="myl-subtitle">{active} active listing{active !== 1 ? "s" : ""}</p>
          </div>
          <button className="myl-post-btn" onClick={() => navigate("/post-listing", { replace: location.pathname === "/post-listing" })}>+ Add a Listing</button>
        </div>

        <div className="myl-card">
          <table className="myl-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Condition</th>
                <th>Views</th>
                <th>Date Posted</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {MOCK_LISTINGS.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="myl-item-cell">
                      <div className="myl-img-placeholder" />
                      <span className="myl-item-title">{item.title}</span>
                    </div>
                  </td>
                  <td className="myl-category">{item.category}</td>
                  <td className="myl-price">${item.price.toFixed(2)}</td>
                  <td className="myl-condition">{item.condition}</td>
                  <td className="myl-views">{item.views}</td>
                  <td className="myl-date">{item.date}</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td><button className="myl-menu-btn">⋮</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default MyListings;
