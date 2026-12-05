const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
  associationName: { type: String, trim: true, default: '' },
  about: { type: String, trim: true, default: '' },
  contactEmail: {
    type: String,
    trim: true,
    default: '',
    match: [/^$|^\S+@\S+\.\S+$/, 'contactEmail is invalid'],
  },
  contactPhone: { type: String, trim: true, default: '' },
  tiktokUrl: {
    type: String,
    trim: true,
    default: '',
    match: [/^$|^https?:\/\/\S+$/, 'tiktokUrl must start with http:// or https://'],
  },
  updatedBy: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
