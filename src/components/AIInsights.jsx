import { useState, useEffect } from 'react'
import { Brain, TrendingUp, TrendingDown, AlertTriangle, Lightbulb, DollarSign, Calendar, Target, Sparkles } from 'lucide-react'
import api from '../utils/api'

const AIInsights = () => {
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    generateInsights()
  }, [])

  const generateInsights = async () => {
    try {
      setLoading(true)
      const expensesRes = await api.get('/expenses', { params: { limit: 50 } })
      const expenses = expensesRes.data.expenses || expensesRes.data

      // Generate AI-like insights based on expense data
      const newInsights = []

      // Calculate spending by category
      const categoryTotals = {}
      expenses.filter(e => e.type === 'expense').forEach(expense => {
        categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount
      })

      const totalExpenses = Object.values(categoryTotals).reduce((a, b) => a + b, 0)
      const totalIncome = expenses.filter(e => e.type === 'income' || e.category === 'Income').reduce((sum, e) => sum + e.amount, 0)
      const savings = totalIncome - totalExpenses

      // Spending pattern insight
      if (Object.keys(categoryTotals).length > 0) {
        const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]
        newInsights.push({
          id: 1,
          type: 'spending',
          category: 'Pattern Analysis',
          title: `Highest Spending: ${topCategory[0]}`,
          message: `You've spent ₹${topCategory[1].toLocaleString()} on ${topCategory[0]} this month, which is ${((topCategory[1] / totalExpenses) * 100).toFixed(1)}% of your total expenses.`,
          icon: TrendingUp,
          color: '#8b5cf6',
          actionable: true,
          action: 'Review your top spending category'
        })
      }

      // Savings insight
      if (savings > 0) {
        newInsights.push({
          id: 2,
          type: 'savings',
          category: 'Savings Goal',
          title: 'Great Savings Progress!',
          message: `You're saving ₹${savings.toLocaleString()} this month (${((savings / totalIncome) * 100).toFixed(1)}% of income). Keep it up!`,
          icon: Target,
          color: '#10b981',
          actionable: false
        })
      } else if (savings < 0) {
        newInsights.push({
          id: 3,
          type: 'warning',
          category: 'Budget Alert',
          title: 'Spending Exceeds Income',
          message: `You've spent ₹${Math.abs(savings).toLocaleString()} more than earned. Consider reducing non-essential expenses.`,
          icon: AlertTriangle,
          color: '#ef4444',
          actionable: true,
          action: 'Review and cut unnecessary expenses'
        })
      }

      // Category-specific tips
      if (categoryTotals['Food']) {
        const foodSavings = categoryTotals['Food'] * 0.2
        newInsights.push({
          id: 4,
          type: 'tip',
          category: 'Food & Dining',
          title: 'Food Expense Tip',
          message: `Cooking at home just 2 more times per week could save you approximately ₹${Math.round(foodSavings).toLocaleString()}/month.`,
          icon: DollarSign,
          color: '#f59e0b',
          actionable: true,
          action: 'Try meal prepping on weekends'
        })
      }

      if (categoryTotals['Transport']) {
        newInsights.push({
          id: 5,
          type: 'tip',
          category: 'Transportation',
          title: 'Transport Savings',
          message: `Using public transport or carpooling could reduce your ₹${categoryTotals['Transport'].toLocaleString()} transport costs.`,
          icon: Calendar,
          color: '#22d3ee',
          actionable: true,
          action: 'Explore cheaper commute options'
        })
      }

      // Monthly projection
      newInsights.push({
        id: 6,
        type: 'projection',
        category: 'Forecast',
        title: 'Monthly Projection',
        message: totalExpenses > 0 
          ? `At current rate, you'll spend approximately ₹${Math.round(totalExpenses * 1.1).toLocaleString()} this month.`
          : 'Start tracking expenses to see projections.',
        icon: Brain,
        color: '#6366f1',
        actionable: false
      })

      setInsights(newInsights)
    } catch (error) {
      // Default insights when API fails
      setInsights([
        {
          id: 1,
          type: 'spending',
          category: 'Welcome',
          title: 'Start Tracking Expenses',
          message: 'Add your first expense to get personalized AI insights about your spending habits.',
          icon: Sparkles,
          color: '#8b5cf6',
          actionable: true,
          action: 'Go to Expenses tab'
        },
        {
          id: 2,
          type: 'tip',
          category: 'Getting Started',
          title: 'Set Monthly Budgets',
          message: 'Set budget limits for each category to get alerts when you\'re approaching your limits.',
          icon: Target,
          color: '#10b981',
          actionable: true,
          action: 'Set your first budget'
        },
        {
          id: 3,
          type: 'savings',
          category: 'Tip',
          title: 'Save 20% of Income',
          message: 'A good rule of thumb is to save at least 20% of your monthly income for future goals.',
          icon: Lightbulb,
          color: '#f59e0b',
          actionable: false
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const getInsightIcon = (icon, color) => {
    const IconComponent = icon
    return <IconComponent size={24} style={{ color }} />
  }

  return (
    <div className="ai-insights">
      <header className="page-header">
        <div>
          <h1>AI Financial Insights</h1>
          <p>Smart analysis of your spending patterns</p>
        </div>
        <div className="ai-badge">
          <Brain size={20} />
          <span>AI Powered</span>
        </div>
      </header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9da9c6' }}>
          <Brain size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
          <p>Analyzing your finances...</p>
        </div>
      ) : (
        <div className="insights-grid">
          {insights.map((insight) => (
            <div key={insight.id} className="insight-card">
              <div className="insight-header" style={{ borderLeftColor: insight.color }}>
                <div className="insight-icon" style={{ backgroundColor: insight.color + '20' }}>
                  {getInsightIcon(insight.icon, insight.color)}
                </div>
                <div className="insight-title-section">
                  <span className="insight-type" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {insight.category}
                  </span>
                  <h3 style={{ marginTop: '4px' }}>{insight.title}</h3>
                </div>
              </div>
              <div className="insight-content">
                <p className="insight-message" style={{ lineHeight: '1.6', color: '#eaf0ff' }}>
                  {insight.message}
                </p>
                {insight.actionable && (
                  <div 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '12px',
                      padding: '10px',
                      background: 'rgba(139, 92, 246, 0.1)',
                      borderRadius: '8px',
                      border: '1px solid rgba(139, 92, 246, 0.2)'
                    }}
                  >
                    <Lightbulb size={16} style={{ color: insight.color, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.9rem', color: '#eaf0ff' }}>{insight.action}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Stats Section */}
      <div style={{ marginTop: '32px' }}>
        <h3 style={{ marginBottom: '16px', color: '#eaf0ff' }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <button 
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', justifyContent: 'flex-start' }}
            onClick={() => window.location.href = '/#/budgets'}
          >
            <Target size={20} style={{ color: '#8b5cf6' }} />
            <span>Set Budget</span>
          </button>
          <button 
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', justifyContent: 'flex-start' }}
            onClick={() => window.location.href = '/#/expenses'}
          >
            <DollarSign size={20} style={{ color: '#22d3ee' }} />
            <span>Add Expense</span>
          </button>
          <button 
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', justifyContent: 'flex-start' }}
            onClick={generateInsights}
          >
            <Brain size={20} style={{ color: '#f59e0b' }} />
            <span>Refresh Insights</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default AIInsights

