import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const API_URL = import.meta.env.VITE_API_URL || "https://tangi-fuel-backend.vercel.app"|| "http://localhost:5000";
function cleanUid(uid) {
  return String(uid || "")
    .replace(/[^0-9a-fA-F]/g, "")
    .toUpperCase();
}
async function api(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }
  if (!res.ok) throw new Error(data?.error || data || "Request failed");
  return data;
}
function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <p>{label}</p>
      <h3>{value}</h3>
    </div>
  );
}
function AdminPanel() {
  const [users, setUsers] = useState([]),
    [txs, setTxs] = useState([]),
    [rechargeUid, setRechargeUid] = useState("59C6D311"),
    [amount, setAmount] = useState(500),
    [message, setMessage] = useState("");
  async function load() {
    const [u, t] = await Promise.all([
      api("/api/users"),
      api("/api/transactions"),
    ]);
    setUsers(u);
    setTxs(t);
  }
  async function seed() {
    await api("/api/seed", { method: "POST" });
    setMessage("Default user created: 59C6D311");
    await load();
  }
  async function recharge(e) {
    e.preventDefault();
    const uid = cleanUid(rechargeUid);
    await api(`/api/users/${uid}/recharge`, {
      method: "PATCH",
      body: JSON.stringify({ amount: Number(amount) }),
    });
    setMessage(`Recharged ${uid} by Tk ${amount}`);
    await load();
  }
  useEffect(() => {
    load().catch((err) => setMessage(err.message));
    const timer = setInterval(() => load().catch(() => {}), 5000);
    return () => clearInterval(timer);
  }, []);
  const totals = useMemo(() => {
    const fuelTx = txs.filter((t) => t.type === "fuel");
    return {
      users: users.filter((u) => u.role === "user").length,
      txCount: txs.length,
      fuel: fuelTx.reduce((s, t) => s + Number(t.fuelDispensed || 0), 0),
      revenue: fuelTx.reduce((s, t) => s + Number(t.cost || 0), 0),
    };
  }, [users, txs]);
  return (
    <section>
      <div className="panel-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p>Monitor RFID users, balances, recharges, and fuel transactions.</p>
        </div>
        <button onClick={seed}>Seed Default User</button>
      </div>
      {message && <div className="message">{message}</div>}
      <div className="stats">
        <StatCard label="Total Users" value={totals.users} />
        <StatCard label="Transactions" value={totals.txCount} />
        <StatCard label="Fuel Used" value={`${totals.fuel.toFixed(1)} L`} />
        <StatCard
          label="Fuel Revenue"
          value={`Tk ${totals.revenue.toFixed(0)}`}
        />
      </div>
      <form className="card form-grid" onSubmit={recharge}>
        <h3>Recharge RFID User</h3>
        <label>
          RFID UID
          <input
            value={rechargeUid}
            onChange={(e) => setRechargeUid(e.target.value)}
          />
        </label>
        <label>
          Recharge Amount
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <button type="submit">Add Balance</button>
      </form>
      <div className="grid-2">
        <div className="card">
          <h3>Users</h3>
          <table>
            <thead>
              <tr>
                <th>UID</th>
                <th>Name</th>
                <th>Balance</th>
                <th>Max L</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.uid}>
                  <td>{u.uid}</td>
                  <td>{u.name}</td>
                  <td>Tk {Number(u.balance).toFixed(0)}</td>
                  <td>{u.maxAllowedLiters}</td>
                  <td>{u.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3>Recent Transactions</h3>
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>UID</th>
                <th>Fuel</th>
                <th>Cost/Recharge</th>
                <th>Balance After</th>
              </tr>
            </thead>
            <tbody>
              {txs.slice(0, 12).map((t) => (
                <tr key={t._id}>
                  <td>{t.type}</td>
                  <td>{t.uid}</td>
                  <td>{Number(t.fuelDispensed || 0).toFixed(1)}L</td>
                  <td>
                    {t.type === "recharge"
                      ? `+Tk ${Number(t.rechargeAmount).toFixed(0)}`
                      : `Tk ${Number(t.cost || 0).toFixed(0)}`}
                  </td>
                  <td>Tk {Number(t.balanceAfter || 0).toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
function UserPanel() {
  const [uidInput, setUidInput] = useState("59C6D311"),
    [user, setUser] = useState(null),
    [txs, setTxs] = useState([]),
    [message, setMessage] = useState("");
  async function loadUser(e) {
    if (e) e.preventDefault();
    try {
      const uid = cleanUid(uidInput);
      const [u, t] = await Promise.all([
        api(`/api/users/by-uid/${uid}`),
        api(`/api/transactions?uid=${uid}`),
      ]);
      setUser(u);
      setTxs(t);
      setMessage("");
    } catch (err) {
      setUser(null);
      setTxs([]);
      setMessage(err.message);
    }
  }
  useEffect(() => {
    loadUser();
    const timer = setInterval(() => {
      if (uidInput) loadUser().catch(() => {});
    }, 5000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section>
      <h2>User Panel</h2>
      <p>Enter your RFID UID to see balance and transaction history.</p>
      <form className="card form-row" onSubmit={loadUser}>
        <input value={uidInput} onChange={(e) => setUidInput(e.target.value)} />
        <button type="submit">Check Account</button>
      </form>
      {message && <div className="message error">{message}</div>}
      {user && (
        <>
          <div className="stats">
            <StatCard label="Name" value={user.name} />
            <StatCard
              label="Balance"
              value={`Tk ${Number(user.balance).toFixed(0)}`}
            />
            <StatCard label="Max Fuel" value={`${user.maxAllowedLiters} L`} />
            <StatCard label="Price" value={`Tk ${user.pricePerLiter}/L`} />
          </div>
          <div className="card">
            <h3>My Transactions</h3>
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Fuel</th>
                  <th>Cost/Recharge</th>
                  <th>Balance After</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((t) => (
                  <tr key={t._id}>
                    <td>{t.type}</td>
                    <td>{Number(t.fuelDispensed || 0).toFixed(1)}L</td>
                    <td>
                      {t.type === "recharge"
                        ? `+Tk ${Number(t.rechargeAmount).toFixed(0)}`
                        : `Tk ${Number(t.cost || 0).toFixed(0)}`}
                    </td>
                    <td>Tk {Number(t.balanceAfter || 0).toFixed(0)}</td>
                    <td>{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
function App() {
  const [tab, setTab] = useState("admin");
  return (
    <main>
      <header className="topbar">
        <div>
          <h1>TangiFuel</h1>
          <p>RFID fuel transaction dashboard</p>
        </div>
        <nav>
          <button
            className={tab === "admin" ? "active" : ""}
            onClick={() => setTab("admin")}
          >
            Admin Panel
          </button>
          <button
            className={tab === "user" ? "active" : ""}
            onClick={() => setTab("user")}
          >
            User Panel
          </button>
        </nav>
      </header>
      {tab === "admin" ? <AdminPanel /> : <UserPanel />}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
