const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
  date: { type: Date, default: Date.now },
  amount: {
    type: Number,
    required: true,
    min: 1,
    validate: { validator: Number.isInteger, message: 'amount must be an integer' },
  },
  channel: { type: String, enum: ['orange_money', 'mtn_momo', 'cash', 'other'], required: true },
  note: { type: String, trim: true, default: '' },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Entry', entrySchema);
