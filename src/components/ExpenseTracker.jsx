import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import ExpenseList from './ExpenseList';
import ExpenseForm from './ExpenseForm';
import api from '../utils/api';
import { toast } from 'react-toastify';

const ExpenseTracker = () => {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalExpenses: 0, totalIncome: 0, netBalance: 0 });

  const categories = ['all', 'Food', 'Transport', 'Entertainment', 'Rent', 'Groceries', 'Utilities', 'Shopping', 'Income', 'Other'];

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterCategory !== 'all') params.category = filterCategory;
      
      const res = await api.get('/expenses', { params });
      const expensesData = res.data.expenses || res.data;
      setExpenses(expensesData);
      
      // Calculate stats - use type field instead of amount sign
      const totalExpenses = expensesData
        .filter(e => e.type === 'expense')
        .reduce((sum, e) => sum + e.amount, 0);
      const totalIncome = expensesData
        .filter(e => e.type === 'income' || e.category === 'Income')
        .reduce((sum, e) => sum + e.amount, 0);
      
      setStats({
        totalExpenses,
        totalIncome,
        netBalance: totalIncome - totalExpenses
      });
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, [filterCategory]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleAddExpense = async (expenseData) => {
    try {
      console.log('Adding expense:', expenseData);
      await api.post('/expenses', expenseData);
      toast.success('Expense added successfully!');
      setShowForm(false);
      fetchExpenses();
    } catch (error) {
      console.error('Add expense error:', error);
      toast.error(error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Failed to add expense');
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      toast.success('Expense deleted successfully');
      fetchExpenses();
    } catch (error) {
      toast.error('Failed to delete expense');
    }
  };

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.merchant?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="expense-tracker">
      <header className="page-header">
        <div>
          <h1>Track Expenses</h1>
          <p>Monitor and manage your spending</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            className="btn-secondary" 
            onClick={fetchExpenses}
            style={{ padding: '10px 16px' }}
          >
            <RefreshCw size={18} />
          </button>
          <button 
            className="btn-primary" 
            onClick={() => setShowForm(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={20} />
            Add Expense
          </button>
        </div>
      </header>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <ExpenseForm onSubmit={handleAddExpense} onCancel={() => setShowForm(false)} />
          </div>
        </div>
      )}

      <div className="filters-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by merchant or note..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: '#eaf0ff', outline: 'none', flex: 1 }}
          />
        </div>
        <div className="category-filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${filterCategory === cat ? 'active' : ''}`}
              onClick={() => setFilterCategory(cat)}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="expenses-summary">
        <div className="summary-card">
          <h3>Total Income</h3>
          <p className="amount income">₹{stats.totalIncome.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Total Expenses</h3>
          <p className="amount">₹{stats.totalExpenses.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Net Balance</h3>
          <p className={`amount ${stats.netBalance >= 0 ? 'income' : ''}`}>
            {stats.netBalance >= 0 ? '+' : ''}₹{stats.netBalance.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>
          {filterCategory === 'all' ? 'All Transactions' : `${filterCategory} Transactions`}
          <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: '#9da9c6', marginLeft: '8px' }}>
            ({filteredExpenses.length})
          </span>
        </h3>
        
        {loading ? (
          <div className="loading-state" style={{ textAlign: 'center', padding: '40px', color: '#9da9c6' }}>
            Loading expenses...
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9da9c6' }}>
            <p style={{ marginBottom: '16px' }}>
              {searchTerm ? 'No expenses found matching your search' : 'No expenses recorded yet'}
            </p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={18} style={{ marginRight: '8px' }} />
              Add Your First Expense
            </button>
          </div>
        ) : (
          <ExpenseList transactions={filteredExpenses} onDelete={handleDeleteExpense} />
        )}
      </div>
    </div>
  );
};

export default ExpenseTracker;

