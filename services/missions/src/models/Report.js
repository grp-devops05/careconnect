const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  type: { type: String, enum: ['meeting', 'mission'], required: true },
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
  missionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mission' },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
