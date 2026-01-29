import { useState } from 'react'
import { MapPin, TrendingUp, TrendingDown, Users } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const CityComparison = () => {
  const [selectedCity, setSelectedCity] = useState('Your City')
  
  // Indian cities
  const cities = ['Your City', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad']

  // Indian city data (monthly expenses in ₹)
  const cityData = {
    'Your City': { rent: 15000, food: 6000, transport: 2000, entertainment: 1500, total: 24500 },
    'Mumbai': { rent: 35000, food: 8000, transport: 2500, entertainment: 3000, total: 48500 },
    'Delhi': { rent: 25000, food: 6500, transport: 2000, entertainment: 2500, total: 36000 },
    'Bangalore': { rent: 28000, food: 7000, transport: 2200, entertainment: 2800, total: 40000 },
    'Hyderabad': { rent: 22000, food: 6000, transport: 1800, entertainment: 2000, total: 31800 },
    'Chennai': { rent: 20000, food: 6500, transport: 1800, entertainment: 2000, total: 30300 },
    'Kolkata': { rent: 15000, food: 5500, transport: 1500, entertainment: 1800, total: 23800 },
    'Pune': { rent: 20000, food: 6000, transport: 1800, entertainment: 2200, total: 30000 },
    'Ahmedabad': { rent: 18000, food: 5500, transport: 1500, entertainment: 1800, total: 26800 },
  }

  const comparisonData = Object.entries(cityData).map(([city, data]) => ({
    city: city === 'Your City' ? 'You' : city,
    rent: data.rent,
    food: data.food,
    transport: data.transport,
    entertainment: data.entertainment,
  }))

  const yourData = cityData['Your City']
  const selectedCityData = cityData[selectedCity]
  const difference = selectedCityData.total - yourData.total
  const percentageDiff = ((difference / yourData.total) * 100).toFixed(1)

  return (
    <div className="city-comparison">
      <header className="page-header">
        <div>
          <h1>City-Based Expense Comparison</h1>
          <p>Compare your expenses with students in other Indian cities</p>
        </div>
        <div className="city-selector">
          <MapPin size={20} />
          <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
      </header>

      <div className="comparison-summary">
        <div className="summary-card">
          <h3>Your Monthly Total</h3>
          <p className="amount">₹{yourData.total.toLocaleString()}</p>
        </div>
        <div className="summary-card">
          <h3>{selectedCity} Average</h3>
          <p className="amount">₹{selectedCityData.total.toLocaleString()}</p>
        </div>
        <div className={`summary-card ${difference > 0 ? 'positive' : 'negative'}`}>
          <h3>Difference</h3>
          <p className="amount">
            {difference > 0 ? '+' : ''}₹{Math.abs(difference).toLocaleString()} ({percentageDiff > 0 ? '+' : ''}{percentageDiff}%)
          </p>
          {difference > 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
        </div>
      </div>

      <div className="card chart-card">
        <h3>Expense Comparison by Category (₹)</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="city" stroke="#9da9c6" />
            <YAxis stroke="#9da9c6" tickFormatter={(value) => `₹${value / 1000}k`} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#eaf0ff' }}
              formatter={(value) => [`₹${value.toLocaleString()}`, '']}
              labelStyle={{ color: '#eaf0ff' }}
            />
            <Legend />
            <Bar dataKey="rent" fill="#8b5cf6" name="Rent" />
            <Bar dataKey="food" fill="#22d3ee" name="Food" />
            <Bar dataKey="transport" fill="#4f46e5" name="Transport" />
            <Bar dataKey="entertainment" fill="#f59e0b" name="Entertainment" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="detailed-comparison">
        <h3>Detailed Breakdown</h3>
        <div className="comparison-table">
          <div className="table-header">
            <span>Category</span>
            <span>Your City</span>
            <span>{selectedCity}</span>
            <span>Difference</span>
          </div>
          {['rent', 'food', 'transport', 'entertainment'].map(category => {
            const yourValue = yourData[category]
            const otherValue = selectedCityData[category]
            const diff = otherValue - yourValue
            return (
              <div key={category} className="table-row">
                <span className="category-name">{category.charAt(0).toUpperCase() + category.slice(1)}</span>
                <span>₹{yourValue.toLocaleString()}</span>
                <span>₹{otherValue.toLocaleString()}</span>
                <span className={diff > 0 ? 'positive' : 'negative'}>
                  {diff > 0 ? '+' : ''}₹{Math.abs(diff).toLocaleString()}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="insights-card">
        <Users size={24} />
        <div>
          <h4>Community Insights</h4>
          <p>
            {difference > 0 
              ? `Students in ${selectedCity} spend ${percentageDiff}% more than you on average. You're doing great at managing expenses!`
              : `You're spending ${Math.abs(percentageDiff)}% more than the average student in ${selectedCity}. Consider reviewing your budget.`
            }
          </p>
        </div>
      </div>
    </div>
  )
}

export default CityComparison

