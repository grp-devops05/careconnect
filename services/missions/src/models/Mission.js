const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  cause: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, default: '' },
  location: { type: String, trim: true, default: '' },
  date: { type: Date },
  status: { type: String, enum: ['planned', 'done', 'cancelled'], default: 'planned' },
  budget: {
    type: Number,
    min: 0,
    default: 0,
    validate: { validator: Number.isInteger, message: 'budget must be an integer' },
  },
  campaignId: { type: String, trim: true },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Mission', missionSchema);
