const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, trim: true, default: '' },
  isPublished: { type: Boolean, default: false },
  publishedAt: { type: Date },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Announcement', announcementSchema);
