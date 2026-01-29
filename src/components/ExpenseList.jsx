import { Calendar, Tag } from 'lucide-react'

const ExpenseList = ({ transactions, onDelete }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  const getCategoryColor = (category) => {
    const colors = {
      Food: '#8b5cf6',
      Transport: '#22d3ee',
      Entertainment: '#4f46e5',
      Rent: '#f59e0b',
      Income: '#10b981',
      Other: '#ef4444'
    }
    return colors[category] || '#9da9c6'
  }

  // Get unique key for each transaction (handle both id and _id)
  const getTransactionKey = (transaction) => {
    return transaction._id || transaction.id || transaction._id?.toString() || transaction.id?.toString();
  }

  // Check if transaction is income (positive) based on type field
  const isIncome = (transaction) => {
    return transaction.type === 'income' || transaction.category === 'Income';
  }

  return (
    <div className="expense-list">
      {transactions.length === 0 ? (
        <div className="empty-state">
          <p>No expenses found</p>
        </div>
      ) : (
        transactions.map((transaction) => (
          <div key={getTransactionKey(transaction)} className="expense-item">
            <div className="expense-icon" style={{ backgroundColor: getCategoryColor(transaction.category) + '20' }}>
              <Tag size={20} style={{ color: getCategoryColor(transaction.category) }} />
            </div>
            <div className="expense-details">
              <div className="expense-main">
                <h4>{transaction.merchant}</h4>
                <span className={`amount ${isIncome(transaction) ? 'positive' : 'negative'}`}>
                  {isIncome(transaction) ? '+' : ''}₹{transaction.amount.toFixed(2)}
                </span>
              </div>
              <div className="expense-meta">
                <span className="category" style={{ color: getCategoryColor(transaction.category) }}>
                  {transaction.category}
                </span>
                <span className="date">
                  <Calendar size={14} />
                  {formatDate(transaction.date)}
                </span>
              </div>
              {transaction.notes && (
                <p className="expense-notes">{transaction.notes}</p>
              )}
            </div>
            {onDelete && (
              <button 
                className="delete-btn"
                onClick={() => onDelete(getTransactionKey(transaction))}
                title="Delete"
              >
                ×
              </button>
            )}
          </div>
        ))
      )}
    </div>
  )
}

export default ExpenseList
