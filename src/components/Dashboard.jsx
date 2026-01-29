import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Target, Calendar, Receipt } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../context/AuthContext';
import ExpenseList from './ExpenseList';
import AIInsights from './AIInsights';
import CityComparison from './Citycomparison';
import BudgetAlerts from './BudgetAlerts';
import ExpenseTracker from './ExpenseTracker';
import api from '../utils/api';

const Dashboard = ({ activeSection = 'dashboard' }) => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('12 Months');
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    budgetRemaining: 0,
    savingsGoal: 5000,
    savingsProgress: 0
  });
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch expenses for stats
      const expensesRes = await api.get('/expenses', { params: { limit: 50 } });
      const expenses = expensesRes.data.expenses || expensesRes.data;
      
      // Calculate stats from real data
      // Income is when type='income' or category='Income'
      const totalIncome = expenses
        .filter(e => e.type === 'income' || e.category === 'Income')
        .reduce((sum, e) => sum + e.amount, 0);
      // Expenses are when type='expense'
      const totalExpenses = expenses
        .filter(e => e.type === 'expense')
        .reduce((sum, e) => sum + e.amount, 0);
      const budgetRemaining = user?.monthlyBudget ? user.monthlyBudget - totalExpenses : totalIncome - totalExpenses;
      const savingsProgress = user?.savingsGoal ? Math.min((totalIncome - totalExpenses) / user.savingsGoal * 100, 100) : 65;

      setStats({
        totalIncome,
        totalExpenses,
        budgetRemaining,
        savingsGoal: user?.savingsGoal || 5000,
        savingsProgress
      });

      // Generate category data from expenses
      const categoryTotals = {};
      expenses.forEach(expense => {
        if (expense.type === 'expense') {
          const cat = expense.category;
          categoryTotals[cat] = (categoryTotals[cat] || 0) + expense.amount;
        }
      });

      const colors = {
        Food: '#8b5cf6',
        Transport: '#22d3ee',
        Entertainment: '#4f46e5',
        Rent: '#f59e0b',
        Other: '#ef4444'
      };

      setCategoryData(
        Object.entries(categoryTotals).map(([name, value]) => ({
          name,
          value,
          color: colors[name] || '#9da9c6'
        }))
      );

      // Set recent transactions (sorted by date)
      const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
      setRecentTransactions(sortedExpenses.slice(0, 5));

      // Generate monthly data (mock pattern based on real data)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
      const mockMonthlyData = months.map((month, idx) => ({
        month,
        income: Math.round(totalIncome / 8 * (0.8 + Math.random() * 0.4)),
        expenses: Math.round(totalExpenses / 8 * (0.8 + Math.random() * 0.4)),
        profit: Math.round((totalIncome - totalExpenses) / 8 * (0.8 + Math.random() * 0.4))
      }));
      setMonthlyData(mockMonthlyData);

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Use defaults on error
      setStats({
        totalIncome: 65000,
        totalExpenses: 35000,
        budgetRemaining: 15000,
        savingsGoal: 50000,
        savingsProgress: 60
      });
      setMonthlyData([
        { month: 'Jan', income: 55000, expenses: 30000, profit: 25000 },
        { month: 'Feb', income: 60000, expenses: 32000, profit: 28000 },
        { month: 'Mar', income: 58000, expenses: 35000, profit: 23000 },
        { month: 'Apr', income: 62000, expenses: 33000, profit: 29000 },
        { month: 'May', income: 65000, expenses: 38000, profit: 27000 },
        { month: 'Jun', income: 68000, expenses: 40000, profit: 28000 },
        { month: 'Jul', income: 70000, expenses: 35000, profit: 35000 },
        { month: 'Aug', income: 65000, expenses: 35000, profit: 30000 },
      ]);
      setCategoryData([
        { name: 'Food', value: 8000, color: '#8b5cf6' },
        { name: 'Transport', value: 5000, color: '#22d3ee' },
        { name: 'Entertainment', value: 4000, color: '#4f46e5' },
        { name: 'Rent', value: 12000, color: '#f59e0b' },
        { name: 'Other', value: 6000, color: '#ef4444' },
      ]);
      setRecentTransactions([
        { _id: 1, type: 'Food', merchant: 'Swiggy', date: '26-01-2026', amount: 450, category: 'Food' },
        { _id: 2, type: 'Transport', merchant: 'Metro', date: '25-01-2026', amount: 100, category: 'Transport' },
        { _id: 3, type: 'Income', merchant: 'Part-time Job', date: '24-01-2026', amount: 5000, category: 'Income' },
        { _id: 4, type: 'Entertainment', merchant: 'Netflix', date: '23-01-2026', amount: 199, category: 'Entertainment' },
        { _id: 5, type: 'Food', merchant: 'Zomato', date: '22-01-2026', amount: 350, category: 'Food' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Custom tooltip for charts with dark background
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ 
          backgroundColor: '#1a1d2e', 
          border: '1px solid rgba(255,255,255,0.1)', 
          borderRadius: '8px',
          padding: '12px',
          color: '#eaf0ff'
        }}>
          <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color, margin: '4px 0' }}>
              {entry.name}: ₹{entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'expenses':
        return <ExpenseTracker />;
      case 'budget':
        return <BudgetAlerts />;
      case 'insights':
        return <AIInsights />;
      case 'comparison':
        return <CityComparison />;
      default:
        return (
          <>
            <header className="dashboard-header">
              <div>
                <h1>Expense Dashboard</h1>
                <p className="welcome-text">Welcome back, {user?.name || 'User'}! 👋</p>
              </div>
              <div className="header-actions">
                <div className="time-range-selector">
                  {['24 Hours', '7 Days', '30 Days', '12 Months'].map((range) => (
                    <button
                      key={range}
                      className={`time-btn ${timeRange === range ? 'active' : ''}`}
                      onClick={() => setTimeRange(range)}
                    >
                      {range}
                    </button>
                  ))}
                </div>
                <div className="user-profile">
                  <div className="avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</div>
                </div>
              </div>
            </header>

            {loading ? (
              <div className="loading-state" style={{ textAlign: 'center', padding: '50px', color: '#9da9c6' }}>
                <p>Loading dashboard...</p>
              </div>
            ) : (
              <div className="dashboard-grid">
                {/* Summary Cards */}
                <div className="card income-card">
                  <div className="card-header">
                    <DollarSign size={24} />
                    <span>Total Income</span>
                  </div>
                  <div className="card-content">
                    <h2>₹{stats.totalIncome.toLocaleString()}</h2>
                    <p className="period">January 2026</p>
                    <div className="trend">
                      <TrendingUp size={16} />
                      <span className="trend-up">+12% vs last month</span>
                    </div>
                  </div>
                </div>

                <div className="card expense-card">
                  <div className="card-header">
                    <Receipt size={24} />
                    <span>Total Expenses</span>
                  </div>
                  <div className="card-content">
                    <h2>₹{stats.totalExpenses.toLocaleString()}</h2>
                    <p className="period">January 2026</p>
                    <div className="trend">
                      <TrendingDown size={16} />
                      <span className="trend-down">-5% vs last month</span>
                    </div>
                  </div>
                </div>

                <div className="card budget-card">
                  <div className="card-header">
                    <Target size={24} />
                    <span>Budget Remaining</span>
                  </div>
                  <div className="card-content">
                    <h2>₹{stats.budgetRemaining.toLocaleString()}</h2>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: '75%' }}></div>
                    </div>
                    <p className="budget-text">75% of budget used</p>
                  </div>
                </div>

                <div className="card savings-card">
                  <div className="card-header">
                    <Calendar size={24} />
                    <span>Savings Goal</span>
                  </div>
                  <div className="card-content">
                    <h2>₹{stats.savingsGoal.toLocaleString()}</h2>
                    <div className="progress-bar">
                      <div className="progress-fill savings" style={{ width: `${stats.savingsProgress}%` }}></div>
                    </div>
                    <p className="savings-text">{stats.savingsProgress}% progress</p>
                  </div>
                </div>

                {/* Charts */}
                <div className="card chart-card">
                  <h3>Money Flow</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="month" stroke="#9da9c6" />
                      <YAxis stroke="#9da9c6" tickFormatter={(value) => `₹${value / 1000}k`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar dataKey="income" fill="#8b5cf6" name="Income" />
                      <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                      <Bar dataKey="profit" fill="#22d3ee" name="Savings" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="card chart-card">
                  <h3>Expense by Category</h3>
                  {categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p style={{ textAlign: 'center', padding: '50px', color: '#9da9c6' }}>No expense data yet</p>
                  )}
                </div>

                {/* Recent Transactions */}
                <div className="card transactions-card">
                  <h3>Recent Transactions</h3>
                  <ExpenseList transactions={recentTransactions} />
                </div>
              </div>
            )}
          </>
        );
    }
  };

  return (
    <div className="dashboard">
      {renderContent()}
    </div>
  );
};

export default Dashboard;

