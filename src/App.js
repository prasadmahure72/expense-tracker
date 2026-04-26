import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts";
import "./App.css";

const CATEGORIES = ["Food", "Entertainment", "Travel", "Shopping", "Health", "Other"];

const COLORS = ["#FF6B6B", "#FFD93D", "#6BCB77", "#4D96FF", "#C77DFF", "#FF9A3C"];

function Modal({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        {children}
      </div>
    </div>
  );
}

function App() {
  const [wallet, setWallet] = useState(() => {
    const saved = localStorage.getItem("walletBalance");
    return saved ? parseFloat(saved) : 5000;
  });

  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem("expenses");
    return saved ? JSON.parse(saved) : [];
  });

  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [incomeAmount, setIncomeAmount] = useState("");
  const [editingExpense, setEditingExpense] = useState(null);

  const [form, setForm] = useState({ title: "", price: "", category: "", date: "" });

  useEffect(() => {
    localStorage.setItem("walletBalance", wallet);
  }, [wallet]);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const handleAddIncome = (e) => {
    e.preventDefault();
    const amount = parseFloat(incomeAmount);
    if (!amount || amount <= 0) return;
    setWallet((prev) => prev + amount);
    setIncomeAmount("");
    setShowIncomeModal(false);
  };

  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    const amount = parseFloat(form.price);
    if (!form.title || !form.price || !form.category || !form.date) return;

    if (editingExpense) {
      const oldAmount = parseFloat(editingExpense.price);
      const diff = amount - oldAmount;
      if (diff > 0 && diff > wallet) {
        alert("Insufficient wallet balance!");
        return;
      }
      setWallet((prev) => prev - diff);
      setExpenses((prev) =>
        prev.map((ex) => (ex.id === editingExpense.id ? { ...form, id: ex.id } : ex))
      );
    } else {
      if (amount > wallet) {
        alert("Insufficient wallet balance!");
        return;
      }
      setWallet((prev) => prev - amount);
      setExpenses((prev) => [...prev, { ...form, id: Date.now() }]);
    }

    setForm({ title: "", price: "", category: "", date: "" });
    setEditingExpense(null);
    setShowExpenseModal(false);
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setForm({ title: expense.title, price: expense.price, category: expense.category, date: expense.date });
    setShowExpenseModal(true);
  };

  const handleDelete = (expense) => {
    setWallet((prev) => prev + parseFloat(expense.price));
    setExpenses((prev) => prev.filter((ex) => ex.id !== expense.id));
  };

  // Pie chart data
  const categoryTotals = CATEGORIES.map((cat) => ({
    name: cat,
    value: expenses.filter((ex) => ex.category === cat).reduce((sum, ex) => sum + parseFloat(ex.price), 0),
  })).filter((c) => c.value > 0);

  // Bar chart data
  const barData = CATEGORIES.map((cat, i) => ({
    name: cat,
    amount: expenses.filter((ex) => ex.category === cat).reduce((sum, ex) => sum + parseFloat(ex.price), 0),
    fill: COLORS[i],
  })).filter((c) => c.amount > 0);

  const totalExpenses = expenses.reduce((sum, ex) => sum + parseFloat(ex.price), 0);

  return (
    <div className="app">
      <h1 className="app-title">Expense Tracker</h1>

      {/* Top Cards */}
      <div className="top-cards">
        <div className="card wallet-card">
          <h3>Wallet Balance: <span className="green">${wallet.toFixed(2)}</span></h3>
          <button type="button" className="btn btn-green" onClick={() => setShowIncomeModal(true)}>
            + Add Income
          </button>
        </div>

        <div className="card expense-card">
          <h3>Expenses: <span className="red">${totalExpenses.toFixed(2)}</span></h3>
          <button type="button" className="btn btn-red" onClick={() => {
            setEditingExpense(null);
            setForm({ title: "", price: "", category: "", date: "" });
            setShowExpenseModal(true);
          }}>
            + Add Expense
          </button>
        </div>

        <div className="card chart-card">
          {categoryTotals.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={categoryTotals} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {categoryTotals.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[CATEGORIES.indexOf(entry.name) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `$${val.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No expense data yet</p>
          )}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="bottom-section">
        {/* Expense List */}
        <div className="expense-list-section">
          <h2>Recent Transactions</h2>
          {expenses.length === 0 ? (
            <p className="no-data">No expenses yet. Start adding!</p>
          ) : (
            <ul className="expense-list">
              {[...expenses].reverse().map((ex) => (
                <li key={ex.id} className="expense-item">
                  <div className="expense-icon" style={{ background: COLORS[CATEGORIES.indexOf(ex.category) % COLORS.length] }}>
                    {ex.category[0]}
                  </div>
                  <div className="expense-info">
                    <span className="expense-title">{ex.title}</span>
                    <span className="expense-meta">{ex.category} • {ex.date}</span>
                  </div>
                  <div className="expense-right">
                    <span className="expense-amount">-${parseFloat(ex.price).toFixed(2)}</span>
                    <div className="expense-actions">
                      <button className="btn-edit" onClick={() => handleEdit(ex)}>✏️</button>
                      <button className="btn-delete" onClick={() => handleDelete(ex)}>🗑️</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Bar Chart */}
        <div className="bar-chart-section">
          <h2>Top Expenses</h2>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => `$${val.toFixed(2)}`} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No data to display</p>
          )}
        </div>
      </div>

      {/* Add Income Modal */}
      <Modal show={showIncomeModal} onClose={() => setShowIncomeModal(false)}>
        <h2>Add Balance</h2>
        <form onSubmit={handleAddIncome} className="modal-form">
          <input
            type="number"
            placeholder="Income Amount"
            value={incomeAmount}
            onChange={(e) => setIncomeAmount(e.target.value)}
            min="1"
            required
          />
          <button type="submit" className="btn btn-green">Add Balance</button>
        </form>
      </Modal>

      {/* Add/Edit Expense Modal */}
      <Modal show={showExpenseModal} onClose={() => { setShowExpenseModal(false); setEditingExpense(null); setForm({ title: "", price: "", category: "", date: "" }); }}>
        <h2>{editingExpense ? "Edit Expense" : "Add Expense"}</h2>
        <form onSubmit={handleExpenseSubmit} className="modal-form">
          <input
            name="title"
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <input
            name="price"
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            min="1"
            required
          />
          <select
            name="category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          >
            <option value="">Select Category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            name="date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
          <button type="submit" className="btn btn-red">
            {editingExpense ? "Update Expense" : "Add Expense"}
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default App;