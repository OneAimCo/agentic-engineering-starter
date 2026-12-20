import { useEffect, useState } from 'react'
import './App.css'

type Expense = {
  id: number
  description: string
  amount: number
  category: string
  date: string
}

const CATEGORIES: Record<string, string> = {
  Food: '#f97316',
  Transport: '#3b82f6',
  Bills: '#ef4444',
  Shopping: '#a855f7',
  Entertainment: '#10b981',
  Other: '#6b7280',
}

function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const saved = localStorage.getItem('expenses')
      if (!saved) return []
      const parsed = JSON.parse(saved)
      return parsed.filter((e: Expense) => e.category in CATEGORIES && e.amount > 0)
    } catch {
      return []
    }
  })
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault()
    const value = Math.round(parseFloat(amount) * 100) / 100
    if (!description.trim()) {
      setError('Please enter a description')
      return
    }
    if (isNaN(value) || value <= 0) {
      setError('Amount must be greater than zero')
      return
    }
    setExpenses([
      {
        id: Date.now(),
        description: description.trim(),
        amount: value,
        category,
        date: new Date().toISOString(),
      },
      ...expenses,
    ])
    setDescription('')
    setAmount('')
    setError('')
  }

  const deleteExpense = (id: number) => {
    setExpenses(expenses.filter((e) => e.id !== id))
  }

  const visible = filter === 'All' ? expenses : expenses.filter((e) => e.category === filter)
  const total = visible.reduce((sum, e) => sum + e.amount, 0)

  return (
    <div className="app">
      <header>
        <h1>💸 Expense Tracker</h1>
        <p className="subtitle">Know where your money goes</p>
      </header>

      <form className="card form" onSubmit={addExpense}>
        <input
          placeholder="What did you spend on?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          placeholder="Amount"
          type="number"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {Object.keys(CATEGORIES).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button type="submit">Add expense</button>
        {error && <p className="error">{error}</p>}
      </form>

      <div className="card summary">
        <div>
          <span className="label">Total{filter !== 'All' && ` (${filter})`}</span>
          <span className="total">${total.toFixed(2)}</span>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          {Object.keys(CATEGORIES).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <ul className="list">
        {visible.length === 0 && <li className="empty">No expenses yet. Add your first one above.</li>}
        {visible.map((e) => (
          <li key={e.id} className="card item">
            <span className="dot" style={{ background: CATEGORIES[e.category] }} />
            <div className="meta">
              <strong>{e.description}</strong>
              <small>
                {e.category} · {new Date(e.date).toISOString().slice(0, 10)}
              </small>
            </div>
            <span className="amount">${e.amount.toFixed(2)}</span>
            <button className="delete" onClick={() => deleteExpense(e.id)} aria-label={`Delete ${e.description}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
