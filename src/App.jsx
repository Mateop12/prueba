import { useState, useEffect, useCallback } from "react";
import { PlusCircle, TrendingUp, TrendingDown, Wallet, Target, Trash2, X } from "lucide-react";

const CATEGORIES = {
  income: ["Salario", "Freelance", "Inversiones", "Otro ingreso"],
  expense: ["Alimentación", "Transporte", "Vivienda", "Salud", "Entretenimiento", "Ropa", "Educación", "Otro gasto"],
};

const CAT_COLORS = {
  "Salario": "#4ade80", "Freelance": "#34d399", "Inversiones": "#22d3ee", "Otro ingreso": "#a3e635",
  "Alimentación": "#fb923c", "Transporte": "#f87171", "Vivienda": "#c084fc", "Salud": "#60a5fa",
  "Entretenimiento": "#f472b6", "Ropa": "#fbbf24", "Educación": "#38bdf8", "Otro gasto": "#94a3b8",
};

const fmt = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

const defaultData = {
  transactions: [],
  budget: 2000000,
  savingsGoal: 500000,
};

export default function App() {
  const [data, setData] = useState(defaultData);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "expense", amount: "", category: "Alimentación", note: "" });
  const [activeTab, setActiveTab] = useState("overview");
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");
  const [savingsInput, setSavingsInput] = useState("");
  const [editingSavings, setEditingSavings] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("finanzas_data");
        if (res) setData(JSON.parse(res.value));
      } catch {}
      setLoading(false);
    })();
  }, []);

  const save = useCallback(async (newData) => {
    setData(newData);
    try { await window.storage.set("finanzas_data", JSON.stringify(newData)); } catch {}
  }, []);

  const addTransaction = () => {
    if (!form.amount || isNaN(form.amount)) return;
    const tx = { id: Date.now(), ...form, amount: parseFloat(form.amount), date: new Date().toISOString() };
    save({ ...data, transactions: [tx, ...data.transactions] });
    setForm({ type: "expense", amount: "", category: "Alimentación", note: "" });
    setShowForm(false);
  };

  const deleteTransaction = (id) => save({ ...data, transactions: data.transactions.filter(t => t.id !== id) });

  const totalIncome = data.transactions.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const totalExpense = data.transactions.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const budgetUsed = Math.min((totalExpense / data.budget) * 100, 100);
  const savedPct = Math.min((balance / data.savingsGoal) * 100, 100);

  const expByCategory = data.transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + t.amount; return acc; }, {});

  if (loading) return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#c084fc", fontFamily: "'Courier New', monospace", fontSize: 18 }}>cargando...</div>
    </div>
  );

  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Georgia', serif", padding: "0 0 60px" }}>
      {/* Header */}
      <div style={{ padding: "32px 24px 0", maxWidth: 720, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 4 }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, letterSpacing: 4, color: "#64748b", textTransform: "uppercase", fontFamily: "'Courier New', monospace" }}>dashboard</p>
            <h1 style={{ margin: "4px 0 0", fontSize: 28, fontWeight: 400, color: "#f1f5f9", letterSpacing: -0.5 }}>Mis Finanzas</h1>
          </div>
          <button onClick={() => setShowForm(true)}
            style={{ background: "linear-gradient(135deg, #c084fc, #818cf8)", border: "none", borderRadius: 12, padding: "10px 18px", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontFamily: "'Courier New', monospace", letterSpacing: 1 }}>
            <PlusCircle size={15} /> nuevo
          </button>
        </div>
        <div style={{ height: 1, background: "linear-gradient(90deg, #c084fc33, transparent)", marginTop: 20 }} />
      </div>

      {/* Tabs */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px" }}>
        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #1e293b", marginTop: 24 }}>
          {["overview", "movimientos", "categorías"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ background: "none", border: "none", padding: "10px 20px", cursor: "pointer", color: activeTab === tab ? "#c084fc" : "#64748b", borderBottom: activeTab === tab ? "2px solid #c084fc" : "2px solid transparent", marginBottom: -1, fontFamily: "'Courier New', monospace", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", transition: "color 0.2s" }}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "24px auto 0", padding: "0 24px" }}>

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div>
            {/* Balance */}
            <div style={{ background: "linear-gradient(135deg, #13111c, #1a1230)", border: "1px solid #2d1f4e", borderRadius: 20, padding: "28px 28px 24px", marginBottom: 16, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, background: "radial-gradient(circle, #c084fc22, transparent 70%)", borderRadius: "50%" }} />
              <p style={{ margin: "0 0 6px", fontSize: 11, letterSpacing: 3, color: "#7c3aed", textTransform: "uppercase", fontFamily: "'Courier New', monospace" }}>balance total</p>
              <h2 style={{ margin: 0, fontSize: 38, fontWeight: 300, color: balance >= 0 ? "#86efac" : "#fca5a5", letterSpacing: -1 }}>{fmt(balance)}</h2>
              <div style={{ display: "flex", gap: 24, marginTop: 20 }}>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 10, color: "#64748b", fontFamily: "'Courier New', monospace", letterSpacing: 2 }}>INGRESOS</p>
                  <p style={{ margin: 0, color: "#4ade80", fontSize: 18, fontWeight: 300 }}>{fmt(totalIncome)}</p>
                </div>
                <div style={{ width: 1, background: "#1e293b" }} />
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 10, color: "#64748b", fontFamily: "'Courier New', monospace", letterSpacing: 2 }}>GASTOS</p>
                  <p style={{ margin: 0, color: "#f87171", fontSize: 18, fontWeight: 300 }}>{fmt(totalExpense)}</p>
                </div>
              </div>
            </div>

            {/* Budget & Savings */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              {/* Budget */}
              <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 16, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <p style={{ margin: 0, fontSize: 10, letterSpacing: 2, color: "#64748b", fontFamily: "'Courier New', monospace", textTransform: "uppercase" }}>presupuesto</p>
                  <Wallet size={14} color="#c084fc" />
                </div>
                {editingBudget ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <input type="number" value={budgetInput} onChange={e => setBudgetInput(e.target.value)}
                      style={{ flex: 1, background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "4px 8px", color: "#f1f5f9", fontSize: 12, fontFamily: "'Courier New', monospace" }} />
                    <button onClick={() => { save({ ...data, budget: parseFloat(budgetInput) || data.budget }); setEditingBudget(false); }}
                      style={{ background: "#c084fc", border: "none", borderRadius: 8, padding: "4px 10px", color: "#fff", cursor: "pointer", fontSize: 11 }}>ok</button>
                  </div>
                ) : (
                  <p onClick={() => { setEditingBudget(true); setBudgetInput(data.budget); }}
                    style={{ margin: "0 0 12px", fontSize: 16, color: "#f1f5f9", cursor: "pointer", fontWeight: 300 }}>{fmt(data.budget)}</p>
                )}
                <div style={{ background: "#1e293b", borderRadius: 4, height: 6, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${budgetUsed}%`, background: budgetUsed > 80 ? "#f87171" : "#c084fc", borderRadius: 4, transition: "width 0.5s" }} />
                </div>
                <p style={{ margin: "6px 0 0", fontSize: 10, color: budgetUsed > 80 ? "#fca5a5" : "#64748b", fontFamily: "'Courier New', monospace" }}>{budgetUsed.toFixed(0)}% usado</p>
              </div>

              {/* Savings */}
              <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 16, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <p style={{ margin: 0, fontSize: 10, letterSpacing: 2, color: "#64748b", fontFamily: "'Courier New', monospace", textTransform: "uppercase" }}>meta ahorro</p>
                  <Target size={14} color="#4ade80" />
                </div>
                {editingSavings ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <input type="number" value={savingsInput} onChange={e => setSavingsInput(e.target.value)}
                      style={{ flex: 1, background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "4px 8px", color: "#f1f5f9", fontSize: 12, fontFamily: "'Courier New', monospace" }} />
                    <button onClick={() => { save({ ...data, savingsGoal: parseFloat(savingsInput) || data.savingsGoal }); setEditingSavings(false); }}
                      style={{ background: "#4ade80", border: "none", borderRadius: 8, padding: "4px 10px", color: "#000", cursor: "pointer", fontSize: 11 }}>ok</button>
                  </div>
                ) : (
                  <p onClick={() => { setEditingSavings(true); setSavingsInput(data.savingsGoal); }}
                    style={{ margin: "0 0 12px", fontSize: 16, color: "#f1f5f9", cursor: "pointer", fontWeight: 300 }}>{fmt(data.savingsGoal)}</p>
                )}
                <div style={{ background: "#1e293b", borderRadius: 4, height: 6, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.max(0, savedPct)}%`, background: "#4ade80", borderRadius: 4, transition: "width 0.5s" }} />
                </div>
                <p style={{ margin: "6px 0 0", fontSize: 10, color: savedPct >= 100 ? "#4ade80" : "#64748b", fontFamily: "'Courier New', monospace" }}>{Math.max(0, savedPct).toFixed(0)}% alcanzado</p>
              </div>
            </div>

            {/* Recent */}
            <p style={{ margin: "20px 0 10px", fontSize: 11, letterSpacing: 3, color: "#64748b", fontFamily: "'Courier New', monospace", textTransform: "uppercase" }}>recientes</p>
            {data.transactions.slice(0, 4).map(tx => (
              <TxRow key={tx.id} tx={tx} onDelete={deleteTransaction} />
            ))}
            {data.transactions.length === 0 && (
              <p style={{ color: "#334155", textAlign: "center", padding: "32px 0", fontFamily: "'Courier New', monospace", fontSize: 12 }}>agrega tu primera transacción ↑</p>
            )}
          </div>
        )}

        {/* MOVIMIENTOS */}
        {activeTab === "movimientos" && (
          <div>
            {data.transactions.length === 0 && (
              <p style={{ color: "#334155", textAlign: "center", padding: "40px 0", fontFamily: "'Courier New', monospace", fontSize: 12 }}>sin movimientos aún</p>
            )}
            {data.transactions.map(tx => <TxRow key={tx.id} tx={tx} onDelete={deleteTransaction} />)}
          </div>
        )}

        {/* CATEGORÍAS */}
        {activeTab === "categorías" && (
          <div>
            <p style={{ margin: "0 0 16px", fontSize: 11, letterSpacing: 3, color: "#64748b", fontFamily: "'Courier New', monospace", textTransform: "uppercase" }}>gastos por categoría</p>
            {Object.entries(expByCategory).length === 0 && (
              <p style={{ color: "#334155", textAlign: "center", padding: "40px 0", fontFamily: "'Courier New', monospace", fontSize: 12 }}>sin gastos registrados</p>
            )}
            {Object.entries(expByCategory).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
              const pct = totalExpense > 0 ? (amt / totalExpense) * 100 : 0;
              return (
                <div key={cat} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "#cbd5e1" }}>{cat}</span>
                    <span style={{ fontSize: 13, color: "#94a3b8", fontFamily: "'Courier New', monospace" }}>{fmt(amt)} <span style={{ color: "#475569", fontSize: 11 }}>({pct.toFixed(0)}%)</span></span>
                  </div>
                  <div style={{ background: "#1e293b", borderRadius: 4, height: 8, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: CAT_COLORS[cat] || "#c084fc", borderRadius: 4, transition: "width 0.5s" }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "#000000bb", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 100 }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div style={{ background: "#13111c", border: "1px solid #2d1f4e", borderRadius: "20px 20px 0 0", padding: 28, width: "100%", maxWidth: 720, animation: "slideUp 0.25s ease" }}>
            <style>{`@keyframes slideUp { from { transform: translateY(40px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }`}</style>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 400, color: "#e2e8f0" }}>Nueva transacción</h3>
              <button onClick={() => setShowForm(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><X size={18} /></button>
            </div>

            {/* Type toggle */}
            <div style={{ display: "flex", background: "#1e293b", borderRadius: 10, padding: 3, marginBottom: 16 }}>
              {["expense", "income"].map(t => (
                <button key={t} onClick={() => setForm({ ...form, type: t, category: t === "income" ? "Salario" : "Alimentación" })}
                  style={{ flex: 1, background: form.type === t ? (t === "expense" ? "#f87171" : "#4ade80") : "transparent", border: "none", borderRadius: 8, padding: "8px 0", cursor: "pointer", color: form.type === t ? "#000" : "#64748b", fontFamily: "'Courier New', monospace", fontSize: 12, transition: "all 0.2s" }}>
                  {t === "expense" ? "gasto" : "ingreso"}
                </button>
              ))}
            </div>

            <input type="number" placeholder="Monto (COP)" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
              style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "12px 14px", color: "#f1f5f9", fontSize: 20, fontFamily: "Georgia, serif", marginBottom: 12, boxSizing: "border-box", outline: "none" }} />

            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "11px 14px", color: "#f1f5f9", fontSize: 14, marginBottom: 12, boxSizing: "border-box", outline: "none" }}>
              {CATEGORIES[form.type].map(c => <option key={c}>{c}</option>)}
            </select>

            <input type="text" placeholder="Nota (opcional)" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}
              style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "11px 14px", color: "#f1f5f9", fontSize: 14, marginBottom: 20, boxSizing: "border-box", outline: "none", fontFamily: "Georgia, serif" }} />

            <button onClick={addTransaction}
              style={{ width: "100%", background: "linear-gradient(135deg, #c084fc, #818cf8)", border: "none", borderRadius: 12, padding: "14px 0", color: "#fff", fontSize: 15, cursor: "pointer", fontFamily: "Georgia, serif", letterSpacing: 0.5 }}>
              Agregar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TxRow({ tx, onDelete }) {
  const isIncome = tx.type === "income";
  const date = new Date(tx.date);
  const fmt = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", background: "#111827", borderRadius: 12, marginBottom: 8, gap: 12, border: "1px solid #1e293b" }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: isIncome ? "#052e16" : "#1c0a0a", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {isIncome ? <TrendingUp size={16} color="#4ade80" /> : <TrendingDown size={16} color="#f87171" />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tx.category} {tx.note && <span style={{ color: "#475569" }}>· {tx.note}</span>}</p>
        <p style={{ margin: "2px 0 0", fontSize: 10, color: "#334155", fontFamily: "'Courier New', monospace" }}>{date.toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}</p>
      </div>
      <p style={{ margin: 0, fontSize: 15, color: isIncome ? "#4ade80" : "#f87171", fontWeight: 300, flexShrink: 0 }}>{isIncome ? "+" : "-"}{fmt(tx.amount)}</p>
      <button onClick={() => onDelete(tx.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", padding: 4, display: "flex" }}>
        <Trash2 size={13} />
      </button>
    </div>
  );
}
