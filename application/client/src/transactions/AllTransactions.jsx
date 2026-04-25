import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin } from "../utils/auth";
import "./AllTransactions.css";
import imgCalBook    from "../myAccount/calBook.jpeg";
import imgDeskLamp   from "../myAccount/deskLamp.jpg";
import imgMiniFridge from "../myAccount/MiniFridge.jpeg";
import imgHeadphones from "../myAccount/Headphones.jpg";

const ALL_TRANSACTIONS = [
  { id: 1, title: "Calculus Textbook",   subtitle: "with John Doe",      type: "Bought", price: 35.00, date: "Apr 18, 2026", status: "Completed",      photo: imgCalBook    },
  { id: 2, title: "Desk Lamp",           subtitle: "with Jane Smith",     type: "Sold",   price: 12.00, date: "Apr 15, 2026", status: "Completed",      photo: imgDeskLamp   },
  { id: 3, title: "Mini Fridge",         subtitle: "with Mike Johnson",   type: "Bought", price: 80.00, date: "Apr 10, 2026", status: "Pending Pickup", photo: imgMiniFridge },
  { id: 4, title: "Wireless Headphones", subtitle: "with Sarah Lee",      type: "Sold",   price: 45.00, date: "Apr 8, 2026",  status: "Completed",      photo: imgHeadphones },
  { id: 5, title: "TI-84 Calculator",    subtitle: "with Carlos Rivera",  type: "Sold",   price: 55.00, date: "Mar 30, 2026", status: "Completed",      photo: null },
  { id: 6, title: "SFSU Hoodie (M)",     subtitle: "with Emma Torres",    type: "Sold",   price: 18.00, date: "Mar 22, 2026", status: "Completed",      photo: null },
  { id: 7, title: "Biology Textbook",    subtitle: "with David Kim",      type: "Bought", price: 28.00, date: "Mar 15, 2026", status: "Completed",      photo: null },
  { id: 8, title: "Standing Desk Fan",   subtitle: "with Lisa Park",      type: "Bought", price: 22.00, date: "Mar 5, 2026",  status: "Completed",      photo: null },
];

function TypeBadge({ type }) {
  return <span className={`atx-badge atx-badge--${type === "Bought" ? "bought" : "sold"}`}>{type}</span>;
}

function StatusBadge({ status }) {
  const cls = status === "Completed" ? "completed" : "pending";
  return <span className={`atx-badge atx-badge--${cls}`}>{status}</span>;
}

function AllTransactions() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (!isLoggedIn()) goToLogin(navigate, "/transactions");
  }, [navigate]);

  const filtered = filter === "All"
    ? ALL_TRANSACTIONS
    : ALL_TRANSACTIONS.filter((t) => t.type === filter);

  const totalSpent = ALL_TRANSACTIONS.filter((t) => t.type === "Bought").reduce((s, t) => s + t.price, 0);
  const totalEarned = ALL_TRANSACTIONS.filter((t) => t.type === "Sold").reduce((s, t) => s + t.price, 0);

  return (
    <div className="atx-page">
      <Navbar />
      <div className="atx-body">

        <div className="atx-topbar">
          <button className="atx-back-btn" onClick={() => navigate("/my-account")}>← Back</button>
        </div>

        <div className="atx-header">
          <div>
            <h1 className="atx-title">All Transactions</h1>
            <p className="atx-subtitle">{ALL_TRANSACTIONS.length} transactions total</p>
          </div>
        </div>

        {/* Summary cards */}
        <div className="atx-summary-row">
          <div className="atx-summary-card atx-summary-card--purple">
            <p className="atx-summary-label">Total Spent</p>
            <p className="atx-summary-num">${totalSpent.toFixed(2)}</p>
          </div>
          <div className="atx-summary-card atx-summary-card--green">
            <p className="atx-summary-label">Total Earned</p>
            <p className="atx-summary-num">${totalEarned.toFixed(2)}</p>
          </div>
          <div className="atx-summary-card atx-summary-card--gray">
            <p className="atx-summary-label">Transactions</p>
            <p className="atx-summary-num">{ALL_TRANSACTIONS.length}</p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="atx-tabs">
          {["All", "Bought", "Sold"].map((t) => (
            <button
              key={t}
              className={`atx-tab ${filter === t ? "atx-tab--active" : ""}`}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="atx-card">
          <table className="atx-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Type</th>
                <th>Price</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr key={tx.id}>
                  <td>
                    <div className="atx-item-cell">
                      {tx.photo
                        ? <img src={tx.photo} alt={tx.title} className="atx-img" />
                        : <div className="atx-img-placeholder" />}
                      <div>
                        <p className="atx-item-title">{tx.title}</p>
                        <p className="atx-item-sub">{tx.subtitle}</p>
                      </div>
                    </div>
                  </td>
                  <td><TypeBadge type={tx.type} /></td>
                  <td className="atx-price">${tx.price.toFixed(2)}</td>
                  <td className="atx-date">{tx.date}</td>
                  <td><StatusBadge status={tx.status} /></td>
                  <td><button className="atx-menu">⋮</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="atx-empty">No {filter.toLowerCase()} transactions found.</p>
          )}
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default AllTransactions;
