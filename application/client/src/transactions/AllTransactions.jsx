import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { isLoggedIn, goToLogin, getUser } from "../utils/auth";
import "./AllTransactions.css";

function TypeBadge({ type }) {
  return <span className={`atx-badge atx-badge--${type === "Bought" ? "bought" : "sold"}`}>{type}</span>;
}

function StatusBadge({ status }) {
  const cls = status === "Completed" ? "completed" : "pending";
  return <span className={`atx-badge atx-badge--${cls}`}>{status}</span>;
}

function AllTransactions() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filter, setFilter]             = useState("All");

  useEffect(() => {
    if (!isLoggedIn()) { goToLogin(navigate, "/transactions"); return; }
    const user = getUser();
    const load = async () => {
      try {
        const res = await fetch(`/api/transactions?user_id=${user.user_id}`);
        if (res.ok) {
          const data = await res.json();
          setTransactions(data.transactions || []);
        }
      } catch { /* backend not ready yet */ }
      finally { setLoading(false); }
    };
    load();
  }, [navigate]);

  const filtered = filter === "All"
    ? transactions
    : transactions.filter((t) => t.type === filter);

  const totalSpent  = transactions.filter((t) => t.type === "Bought").reduce((s, t) => s + Number(t.price), 0);
  const totalEarned = transactions.filter((t) => t.type === "Sold").reduce((s, t) => s + Number(t.price), 0);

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
            <p className="atx-subtitle">{transactions.length} transaction{transactions.length !== 1 ? "s" : ""} total</p>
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
            <p className="atx-summary-num">{transactions.length}</p>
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
          {loading ? (
            <p className="atx-empty">Loading transactions…</p>
          ) : filtered.length === 0 ? (
            <p className="atx-empty">No {filter === "All" ? "" : filter.toLowerCase() + " "}transactions found.</p>
          ) : (
            <table className="atx-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Date</th>
                  <th>Status</th>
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
                          {tx.other_user && <p className="atx-item-sub">with {tx.other_user}</p>}
                        </div>
                      </div>
                    </td>
                    <td><TypeBadge type={tx.type} /></td>
                    <td className="atx-price">${Number(tx.price).toFixed(2)}</td>
                    <td className="atx-date">{tx.date}</td>
                    <td><StatusBadge status={tx.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default AllTransactions;
