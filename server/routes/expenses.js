import express from 'express';
import { body, validationResult, query } from 'express-validator';
import { protect } from '../middleware/auth.js';
import Expense from '../models/Expense.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   GET /api/expenses
// @desc    Get all expenses for user
// @access  Private
router.get('/', [
  query('category').optional().isIn(['Food', 'Transport', 'Entertainment', 'Rent', 'Income', 'Other', 'Groceries', 'Utilities', 'Shopping']),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601()
], async (req, res) => {
  try {
    const { category, startDate, endDate, limit = 50, page = 1 } = req.query;
    
    const query = { user: req.user._id };
    
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Expense.countDocuments(query);

    res.json({
      expenses,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/expenses/stats
// @desc    Get expense statistics
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { user: req.user._id };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query);
    
    // Use type field instead of amount sign for stats
    const stats = {
      totalExpenses: expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0),
      totalIncome: expenses.filter(e => e.type === 'income' || e.category === 'Income').reduce((sum, e) => sum + e.amount, 0),
      byCategory: {},
      monthlyData: []
    };

    // Calculate by category for expenses only
    expenses.filter(e => e.type === 'expense').forEach(expense => {
      const category = expense.category;
      if (!stats.byCategory[category]) {
        stats.byCategory[category] = 0;
      }
      stats.byCategory[category] += expense.amount;
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/expenses
// @desc    Create a new expense
// @access  Private
router.post('/', [
  body('merchant').trim().notEmpty().withMessage('Merchant is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('category').isIn(['Food', 'Transport', 'Entertainment', 'Rent', 'Income', 'Other', 'Groceries', 'Utilities', 'Shopping']),
  body('date').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { merchant, amount, category, date, notes, type } = req.body;
    
    // Store positive amount, use type field to determine expense/income
    const expense = await Expense.create({
      user: req.user._id,
      merchant,
      amount: parseFloat(amount), // Store as positive
      category: type === 'income' ? 'Income' : category,
      date: date || new Date(),
      notes: notes || '',
      type: type || 'expense'
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update an expense
// @access  Private
router.put('/:id', [
  body('merchant').optional().trim().notEmpty(),
  body('amount').optional().isFloat({ min: 0 }),
  body('category').optional().isIn(['Food', 'Transport', 'Entertainment', 'Rent', 'Income', 'Other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const { merchant, amount, category, date, notes, type } = req.body;
    
    if (merchant) expense.merchant = merchant;
    if (amount !== undefined) expense.amount = parseFloat(amount);
    if (category) expense.category = type === 'income' ? 'Income' : category;
    if (date) expense.date = new Date(date);
    if (notes !== undefined) expense.notes = notes;
    if (type) expense.type = type;

    await expense.save();
    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    await expense.deleteOne();
    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;