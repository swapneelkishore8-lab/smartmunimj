import express from 'express';
import { body, validationResult } from 'express-validator';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

router.use(protect);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  body('name').optional().trim().notEmpty(),
  body('city').optional().trim().notEmpty(),
  body('monthlyBudget').optional().isFloat({ min: 0 }),
  body('savingsGoal').optional().isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, city, monthlyBudget, savingsGoal } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (city) user.city = city;
    if (monthlyBudget !== undefined) user.monthlyBudget = monthlyBudget;
    if (savingsGoal !== undefined) user.savingsGoal = savingsGoal;

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      city: user.city,
      monthlyBudget: user.monthlyBudget,
      savingsGoal: user.savingsGoal
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;