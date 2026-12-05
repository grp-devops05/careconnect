const mongoose = require('mongoose');
const Mission = require('../models/Mission');
const Expense = require('../models/Expense');
const { handleError } = require('../utils/errors');
const pick = require('../utils/pick');

const createExpense = async (req, res) => {
  try {
    const { missionId } = req.body;
    if (!missionId || !mongoose.isValidObjectId(missionId)) {
      return res.status(400).json({ message: 'A valid missionId is required' });
    }
    const mission = await Mission.findById(missionId);
    if (!mission) return res.status(404).json({ message: 'Mission not found' });
    if (mission.status === 'cancelled') {
      return res.status(400).json({ message: 'Mission is cancelled' });
    }

    const expense = await Expense.create({
      ...pick(req.body, ['label', 'amount', 'date']),
      missionId,
      createdBy: req.user.id,
      createdByRole: req.user.role,
    });
    res.status(201).json(expense);
  } catch (error) {
    handleError(res, error);
  }
};

const getExpenses = async (req, res) => {
  try {
    const filter = {};
    if (req.query.missionId) {
      if (!mongoose.isValidObjectId(req.query.missionId)) {
        return res.status(400).json({ message: 'Invalid missionId' });
      }
      filter.missionId = req.query.missionId;
    }
    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    handleError(res, error);
  }
};

const getExpensesSummary = async (req, res) => {
  try {
    const [agg] = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);
    res.status(200).json({
      totalSpent: agg ? agg.total : 0,
      expensesCount: agg ? agg.count : 0,
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createExpense, getExpenses, getExpensesSummary };
