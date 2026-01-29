# SmartMunim - Expense Tracker Application

A modern, full-stack expense tracking application built with React, Node.js, Express, and MongoDB.

## Features

- 📊 **Dashboard** - Overview of income, expenses, budget, and savings
- 💰 **Expense Tracking** - Add, view, and manage expenses
- 📈 **Budget Management** - Set and track monthly budgets
- 🤖 **AI Insights** - Get intelligent financial advice
- 🗺️ **City Comparison** - Compare expenses across different cities
- 🔐 **Secure Authentication** - JWT-based authentication system

## Tech Stack

### Frontend
- React 18 with Vite
- React Router v6
- Axios for API calls
- Recharts for data visualization
- Framer Motion for animations
- Lucide React for icons
- SCSS for styling
- React Toastify for notifications

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Helmet for security
- Express Rate Limit for rate limiting

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Installation

### 1. Clone the repository
```bash
cd /Users/swapneelkishore/SmartMunim
```

### 2. Install dependencies for both frontend and backend
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 3. Configure environment variables

Create `.env` file in the server directory:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/smartmunim
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
```

Create `.env` file in the root directory:
```env
VITE_API_URL=http://localhost:5001/api
VITE_APP_NAME=SmartMunim
```

## Running the Application

### Start MongoDB (if running locally)
```bash
mongod
```

### Start the Backend Server
```bash
cd server
npm run dev
```
The server will run on http://localhost:5001

### Start the Frontend Development Server
```bash
cd /Users/swapneelkishore/SmartMunim
npm run dev
```
The frontend will run on http://localhost:5173

### Using the Startup Script (Recommended)
```bash
chmod +x start.sh
./start.sh
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses/stats` - Get expense statistics
- `DELETE /api/expenses/:id` - Delete expense

### Budgets
- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

## Project Structure

```
SmartMunim/
├── src/
│   ├── components/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ExpenseTracker.jsx
│   │   ├── ExpenseForm.jsx
│   │   ├── ExpenseList.jsx
│   │   ├── Sidebar.jsx
│   │   ├── AIInsights.jsx
│   │   ├── BudgetAlerts.jsx
│   │   └── CityComparison.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── utils/
│   │   └── api.js
│   ├── styles/
│   │   ├── App.scss
│   │   ├── main.scss
│   │   └── Variables.scss
│   ├── App.jsx
│   └── main.jsx
├── server/
│   ├── models/
│   │   ├── User.js
│   │   ├── Expense.js
│   │   └── Budget.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   ├── budgets.js
│   │   └── user.js
│   ├── middleware/
│   │   └── auth.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env
│   └── server.js
├── .env
├── package.json
├── vite.config.js
└── start.sh
```

## Troubleshooting

### Port already in use
If you get "EADDRINUSE" error:
```bash
# Find the process using the port
lsof -i :5000
lsof -i :5001
lsof -i :5173

# Kill the process
kill -9 <PID>
```

### MongoDB connection failed
- Make sure MongoDB is running
- Check the MongoDB URI in `.env`
- For local MongoDB: `mongod`

### Login not working
1. Check browser console for errors
2. Verify API is running: `curl http://localhost:5001/api/health`
3. Check JWT_SECRET is set in server/.env
4. Clear local storage and try again

## Development

### Running in development mode
```bash
# Backend (with hot reload)
cd server && npm run dev

# Frontend (with hot reload)
cd /Users/swapneelkishore/SmartMunim && npm run dev
```

### Building for production
```bash
cd /Users/swapneelkishore/SmartMunim
npm run build
```

## License

MIT License

