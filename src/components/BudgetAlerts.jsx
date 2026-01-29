import { useState, useEffect } from 'react'
import { Plus, X, Target, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react'
import api from '../utils/api'
import { toast } from 'react-toastify'

const BudgetAlerts = () => {
  const [showSetBudget, setShowSetBudget] = useState(false)
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [newBudget, setNewBudget] = useState({
    category: 'Food',
    amount: ''
  })

  const categories = ['Food', 'Transport', 'Entertainment', 'Rent', 'Groceries', 'Utilities', 'Shopping', 'Other']

  useEffect(() => {
    fetchBudgets()
  }, [])

  const fetchBudgets = async () => {
    try {
      setLoading(true)
      const res = await api.get('/budgets')
      setBudgets(res.data)
    } catch (error) {
      console.error('Failed to fetch budgets:', error)
      // Set default budgets if none exist
      setBudgets([
        { _id: '1', category: 'Food', amount: 5000, spent: 0, remaining: 5000, percentage: 0, status: 'good' },
        { _id: '2', category: 'Transport', amount: 2000, spent: 0, remaining: 2000, percentage: 0, status: 'good' },
        { _id: '3', category: 'Entertainment', amount: 2000, spent: 0, remaining: 2000, percentage: 0, status: 'good' },
        { _id: '4', category: 'Rent', amount: 15000, spent: 0, remaining: 15000, percentage: 0, status: 'good' },
        { _id: '5', category: 'Groceries', amount: 5000, spent: 0, remaining: 5000, percentage: 0, status: 'good' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSetBudget = async (e) => {
    e.preventDefault()
    try {
      await api.post('/budgets', {
        category: newBudget.category,
        amount: parseFloat(newBudget.amount)
      })
      toast.success('Budget set successfully!')
      setShowSetBudget(false)
      setNewBudget({ category: 'Food', amount: '' })
      fetchBudgets()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to set budget')
    }
  }

  const handleDeleteBudget = async (id) => {
    try {
      await api.delete(`/budgets/${id}`)
      toast.success('Budget deleted')
      fetchBudgets()
    } catch (error) {
      toast.error('Failed to delete budget')
    }
  }

  const getStatusColor = (status, percentage) => {
    if (percentage > 100) return '#ef4444' // Red - over budget
    if (percentage > 80) return '#f59e0b' // Yellow - warning
    return '#10b981' // Green - good
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'over':
        return <AlertTriangle size={20} />
      case 'warning':
        return <TrendingUp size={20} />
      case 'good':
        return <CheckCircle size={20} />
      default:
        return <Target size={20} />
    }
  }

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0)
  const totalSpent = budgets.reduce((sum, b) => sum + (b.spent || 0), 0)
  const totalRemaining = totalBudget - totalSpent

  return (
    <div className="budget-alerts">
      <header className="page-header">
        <div>
          <h1>Monthly Budget</h1>
          <p>Track and manage your monthly spending limits</p>
        </div>
        <button className="btn-primary" onClick={() => setShowSetBudget(true)}>
          <Plus size={20} />
          Set Budget
        </button>
      </header>

      {/* Budget Summary Cards */}
      <div className="expenses-summary" style={{ marginBottom: '24px' }}>
        <div className="summary-card">
          <h3>Total Budget</h3>
          <p className="amount">₹{totalBudget.toLocaleString()}</p>
        </div>
        <div className="summary-card">
          <h3>Total Spent</h3>
          <p className="amount" style={{ color: totalSpent > totalBudget ? '#ef4444' : '#10b981' }}>
            ₹{totalSpent.toLocaleString()}
          </p>
        </div>
        <div className="summary-card">
          <h3>Remaining</h3>
          <p className="amount" style={{ color: totalRemaining >= 0 ? '#10b981' : '#ef4444' }}>
            ₹{totalRemaining.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Set Budget Modal */}
      {showSetBudget && (
        <div className="modal-overlay" onClick={() => setShowSetBudget(false)}>
          <div className="modal-content" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div className="expense-form">
              <div className="form-header">
                <h2>Set Monthly Budget</h2>
                <button className="close-btn" onClick={() => setShowSetBudget(false)}>
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSetBudget}>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newBudget.category}
                    onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Monthly Budget Amount (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="100"
                    value={newBudget.amount}
                    onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
                    placeholder="e.g., 5000"
                  />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowSetBudget(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Save Budget
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Budget Cards Grid */}
      <div className="budgets-grid">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9da9c6' }}>
            Loading budgets...
          </div>
        ) : budgets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9da9c6' }}>
            <Target size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No budgets set yet</p>
            <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => setShowSetBudget(true)}>
              Set Your First Budget
            </button>
          </div>
        ) : (
          budgets.map((budget) => (
            <div key={budget._id} className="budget-card" style={{ position: 'relative' }}>
              <button
                onClick={() => handleDeleteBudget(budget._id)}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: '#9da9c6',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                ×
              </button>
              
              <div className="budget-header">
                <h3>{budget.category}</h3>
                <div
                  className="status-badge"
                  style={{
                    backgroundColor: getStatusColor(budget.status, budget.percentage) + '20',
                    color: getStatusColor(budget.status, budget.percentage)
                  }}
                >
                  {getStatusIcon(budget.status)}
                </div>
              </div>
              
              <div className="budget-amounts">
                <div className="amount-row">
                  <span>Budget</span>
                  <span className="amount">₹{budget.amount.toLocaleString()}</span>
                </div>
                <div className="amount-row">
                  <span>Spent</span>
                  <span className="amount">₹{(budget.spent || 0).toLocaleString()}</span>
                </div>
                <div className="amount-row">
                  <span>Remaining</span>
                  <span className={`amount ${budget.remaining >= 0 ? 'positive' : 'negative'}`}>
                    ₹{budget.remaining.toLocaleString()}
                  </span>
                </div>
              </div>
              
              <div className="progress-container">
                <div className="progress-bar" style={{ height: '10px' }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(budget.percentage, 100)}%`,
                      backgroundColor: getStatusColor(budget.status, budget.percentage)
                    }}
                  ></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span className="progress-text">{budget.percentage.toFixed(1)}% used</span>
                  <span style={{ fontSize: '0.85rem', color: '#9da9c6' }}>
                    {budget.percentage > 100 ? 'Over budget!' : budget.percentage > 80 ? 'Near limit' : 'On track'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default BudgetAlerts

