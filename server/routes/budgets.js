import express from 'express';
import { body, validationResult } from 'express-validator';
import { protect } from '../middleware/auth.js';
import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';

const router = express.Router();

router.use(protect);

// @route   GET /api/budgets
// @desc    Get all budgets for user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const currentMonth = month || currentDate.getMonth() + 1;
    const currentYear = year || currentDate.getFullYear();

    const budgets = await Budget.find({
      user: req.user._id,
      month: parseInt(currentMonth),
      year: parseInt(currentYear)
    });

    // Get spending for each budget category
    const budgetsWithSpending = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = new Date(currentYear, currentMonth - 1, 1);
        const endDate = new Date(currentYear, currentMonth, 0, 23, 59, 59);

        const expenses = await Expense.find({
          user: req.user._id,
          category: budget.category,
          date: { $gte: startDate, $lte: endDate }
        });

        const spent = expenses
          .filter(e => e.amount < 0)
          .reduce((sum, e) => sum + Math.abs(e.amount), 0);

        return {
          ...budget.toObject(),
          spent,
          remaining: budget.amount - spent,
          percentage: (spent / budget.amount) * 100
        };
      })
    );

    res.json(budgetsWithSpending);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/budgets
// @desc    Create or update a budget
// @access  Private
router.post('/', [
  body('category').isIn(['Food', 'Transport', 'Entertainment', 'Rent', 'Other']),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('month').optional().isInt({ min: 1, max: 12 }),
  body('year').optional().isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { category, amount, month, year } = req.body;
    const currentDate = new Date();
    const budgetMonth = month || currentDate.getMonth() + 1;
    const budgetYear = year || currentDate.getFullYear();

    const budget = await Budget.findOneAndUpdate(
      {
        user: req.user._id,
        category,
        month: budgetMonth,
        year: budgetYear
      },
      {
        user: req.user._id,
        category,
        amount,
        month: budgetMonth,
        year: budgetYear
      },
      { new: true, upsert: true }
    );

    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/budgets/:id
// @desc    Delete a budget
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    await budget.deleteOne();
    res.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;