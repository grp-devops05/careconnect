const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const {
  createExpense, getExpenses, getExpensesSummary,
} = require('../controllers/expenses-controller');

const router = express.Router();

router.post('/', authMiddleware, authorize('treasurer', 'admin'), createExpense);
router.get('/summary', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getExpensesSummary);
router.get('/', authMiddleware, authorize('treasurer', 'secretary', 'admin'), getExpenses);

module.exports = router;
