import { useState } from 'react'
import { X, DollarSign } from 'lucide-react'

const ExpenseForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    merchant: '',
    amount: '',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    type: 'expense'
  })

  // Indian expense categories
  const expenseCategories = ['Food', 'Transport', 'Entertainment', 'Rent', 'Groceries', 'Utilities', 'Shopping', 'Other']

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.merchant.trim()) {
      alert('Please enter a merchant or description')
      return
    }
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    const submitData = {
      ...formData,
      amount: parseFloat(formData.amount),
      category: formData.type === 'income' ? 'Income' : formData.category,
      notes: formData.notes || ''
    }
    
    console.log('Submitting expense:', submitData)
    onSubmit(submitData)
  }

  return (
    <div className="expense-form">
      <div className="form-header">
        <h2>Add {formData.type === 'income' ? 'Income' : 'Expense'}</h2>
        <button className="close-btn" onClick={onCancel}>
          <X size={24} />
        </button>
      </div>
      
      <form onSubmit={handleSubmit}>
        {/* Type Selection */}
        <div className="form-group">
          <label>Type</label>
          <div className="radio-group">
            <label className="radio-label" style={{ cursor: 'pointer' }}>
              <input
                type="radio"
                value="expense"
                checked={formData.type === 'expense'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value, category: 'Food' })}
              />
              <span style={{ marginLeft: '8px' }}>Expense</span>
            </label>
            <label className="radio-label" style={{ cursor: 'pointer' }}>
              <input
                type="radio"
                value="income"
                checked={formData.type === 'income'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              />
              <span style={{ marginLeft: '8px' }}>Income</span>
            </label>
          </div>
        </div>

        {/* Merchant/Description */}
        <div className="form-group">
          <label>
            <DollarSign size={16} />
            {formData.type === 'income' ? 'Source' : 'Merchant/Description'}
          </label>
          <input
            type="text"
            required
            value={formData.merchant}
            onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
            placeholder={formData.type === 'income' ? "e.g., Part-time Job, Salary" : "e.g., Swiggy, Zomato, Metro"}
            style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#eaf0ff' }}
          />
        </div>

        {/* Amount */}
        <div className="form-group">
          <label>Amount (₹)</label>
          <input
            type="number"
            required
            min="0"
            step="1"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="0.00"
            style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#eaf0ff' }}
          />
        </div>

        {/* Category - Only for expenses */}
        {formData.type === 'expense' && (
          <div className="form-group">
            <label>Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#eaf0ff' }}
            >
              {expenseCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        )}

        {/* Date */}
        <div className="form-group">
          <label>Date</label>
          <input
            type="date"
            required
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#eaf0ff' }}
          />
        </div>

        {/* Notes */}
        <div className="form-group">
          <label>Notes (Optional)</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Add any additional notes..."
            rows="3"
            style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#eaf0ff', resize: 'vertical' }}
          />
        </div>

        {/* Action Buttons */}
        <div className="form-actions">
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={onCancel}
            style={{ flex: 1, padding: '12px' }}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn-primary"
            style={{ flex: 1, padding: '12px' }}
          >
            Add {formData.type === 'income' ? 'Income' : 'Expense'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ExpenseForm

