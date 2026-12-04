const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  targetAmount: {
    type: Number,
    required: true,
    min: 1,
    validate: { validator: Number.isInteger, message: 'targetAmount must be an integer' },
  },
  deadline: { type: Date },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  missionId: { type: String, trim: true },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
