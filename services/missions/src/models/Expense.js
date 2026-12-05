const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  missionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mission', required: true, index: true },
  label: { type: String, required: true, trim: true },
  amount: {
    type: Number,
    required: true,
    min: 1,
    validate: { validator: Number.isInteger, message: 'amount must be an integer' },
  },
  date: { type: Date, default: Date.now },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
