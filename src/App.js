import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer
} from "recharts";
import "./App.css";

const CATEGORIES = ["Food", "Entertainment", "Travel", "Shopping", "Health", "Other"];
const COLORS = ["#a855f7", "#f97316", "#eab308", "#4D96FF", "#6BCB77", "#FF6B6B"];

const CATEGORY_ICONS = {
  Food: "🍕", Entertainment: "🎬", Travel: "✈️",
  Shopping: "🛍️", Health: "💊", Other: "📦",
};

function Modal({ show, children }) {
  if (!show) return null;
  return (
    <div className="modal-overlay">
      <div className="modal-box">{children}</div>
    </div>
  );
}

export default function App() {
  const [wallet, setWallet] = useState(() => {
    const s = localStorage.getItem("walletBalance");
    return s ? parseFloat(s) : 5000;
  });
  const [expenses, setExpenses] = useState(() => {
    const s = localStorage.getItem("expenses");
    return s ? JSON.parse(s) : [];
  });
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [incomeAmount, setIncomeAmount] = useState("");
  const [editingExpense, setEditingExpense] = useState(null);
  const [form, setForm] = useState({ title: "", price: "", category: "", date: "" });

  useEffect(() => { localStorage.setItem("walletBalance", wallet); }, [wallet]);
  useEffect(() => { localStorage.setItem("expenses", JSON.stringify(expenses)); }, [expenses]);

  const totalExpenses = expenses.reduce((s, e) => s + parseFloat(e.price), 0);

  const handleAddIncome = (e) => {
    e.preventDefault();
    const amt = parseFloat(incomeAmount);
    if (!amt || amt <= 0) return;
    setWallet(p => p + amt);
    setIncomeAmount("");
    setShowIncomeModal(false);
  };

  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(form.price);
    if (!form.title || !form.price || !form.category || !form.date) return;
    if (editingExpense) {
      const diff = amt - parseFloat(editingExpense.price);
      if (diff > 0 && diff > wallet) { alert("Insufficient wallet balance!"); return; }
      setWallet(p => p - diff);
      setExpenses(p => p.map(ex => ex.id === editingExpense.id ? { ...form, id: ex.id } : ex));
    } else {
      if (amt > wallet) { alert("Insufficient wallet balance!"); return; }
      setWallet(p => p - amt);
      setExpenses(p => [...p, { ...form, id: Date.now() }]);
    }
    setForm({ title: "", price: "", category: "", date: "" });
    setEditingExpense(null);
    setShowExpenseModal(false);
  };

  const handleEdit = (ex) => {
    setEditingExpense(ex);
    setForm({ title: ex.title, price: ex.price, category: ex.category, date: ex.date });
    setShowExpenseModal(true);
  };

  const handleDelete = (ex) => {
    setWallet(p => p + parseFloat(ex.price));
    setExpenses(p => p.filter(e => e.id !== ex.id));
  };

  const pieData = CATEGORIES.map((cat, i) => ({
    name: cat,
    value: expenses.filter(e => e.category === cat).reduce((s, e) => s + parseFloat(e.price), 0),
    color: COLORS[i],
  })).filter(c => c.value > 0);

  const barData = CATEGORIES.map((cat, i) => ({
    name: cat,
    amount: expenses.filter(e => e.category === cat).reduce((s, e) => s + parseFloat(e.price), 0),
    fill: COLORS[i],
  }));

  return (
    <div className="app">
      <h1 className="app-title">Expense Tracker</h1>

      {/* Top Row */}
      <div className="top-row">
        <div className="balance-card">
          <p className="balance-label">Wallet Balance: <span className="clr-green">₹{wallet.toFixed(0)}</span></p>
          <button type="button" className="btn btn-green" onClick={() => setShowIncomeModal(true)}>+ Add Income</button>
        </div>
        <div className="balance-card">
          <p className="balance-label">Expenses: <span className="clr-orange">₹{totalExpenses.toFixed(0)}</span></p>
          <button type="button" className="btn btn-red" onClick={() => {
            setEditingExpense(null);
            setForm({ title: "", price: "", category: "", date: "" });
            setShowExpenseModal(true);
          }}>+ Add Expense</button>
        </div>
        <div className="pie-card">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={65} dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => `₹${v}`} />
                <Legend formatter={(value, entry) => <span style={{ color: entry.color }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-pie">
              <div className="legend-row">
                {["Food", "Entertainment", "Travel"].map((cat, i) => (
                  <span key={cat} className="legend-item">
                    <span className="legend-dot" style={{ background: COLORS[i] }}></span>
                    <span style={{ color: COLORS[i] }}>{cat}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="bottom-row">
        <div className="transactions-section">
          <h2 className="section-title">Recent Transactions</h2>
          <div className="transactions-box">
            {expenses.length === 0 ? (
              <p className="no-tx">No transactions!</p>
            ) : (
              <ul className="tx-list">
                {[...expenses].reverse().map((ex) => (
                  <li key={ex.id} className="tx-item">
                    <div className="tx-icon">{CATEGORY_ICONS[ex.category] || "📦"}</div>
                    <div className="tx-info">
                      <span className="tx-title">{ex.title}</span>
                      <span className="tx-date">{ex.date}</span>
                      <span className="tx-amt clr-orange">₹{parseFloat(ex.price).toFixed(0)}</span>
                    </div>
                    <div className="tx-actions">
                      <button className="icon-btn del-btn" onClick={() => handleDelete(ex)}>🗑</button>
                      <button className="icon-btn edit-btn" onClick={() => handleEdit(ex)}>✏️</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bar-section">
          <h2 className="section-title">Top Expenses</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" tick={{ fill: "#ccc", fontSize: 13 }} width={100} />
              <Tooltip formatter={(v) => `₹${v}`} />
              <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Income Modal */}
      <Modal show={showIncomeModal}>
        <h2 className="modal-title">Add Balance</h2>
        <form onSubmit={handleAddIncome} className="modal-form">
          <div className="modal-row">
            <input type="number" placeholder="Income Amount" value={incomeAmount}
              onChange={(e) => setIncomeAmount(e.target.value)} min="1" required />
            <button type="submit" className="btn btn-orange">Add Balance</button>
            <button type="button" className="btn btn-cancel" onClick={() => setShowIncomeModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Expense Modal */}
      <Modal show={showExpenseModal}>
        <h2 className="modal-title">{editingExpense ? "Edit Expense" : "Add Expenses"}</h2>
        <form onSubmit={handleExpenseSubmit} className="modal-form">
          <div className="modal-grid">
            <input name="title" type="text" placeholder="Title" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <input name="price" type="number" placeholder="Price" value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })} min="1" required />
            <select name="category" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })} required>
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input name="date" type="date" value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn btn-orange">{editingExpense ? "Update Expense" : "Add Expense"}</button>
            <button type="button" className="btn btn-cancel"
              onClick={() => { setShowExpenseModal(false); setEditingExpense(null); }}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}