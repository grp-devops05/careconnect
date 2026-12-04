const mongoose = require('mongoose');
const Campaign = require('../models/Campaign');
const Entry = require('../models/Entry');
const { handleError } = require('../utils/errors');
const pick = require('../utils/pick');

const createEntry = async (req, res) => {
  try {
    const { campaignId } = req.body;
    if (!campaignId || !mongoose.isValidObjectId(campaignId)) {
      return res.status(400).json({ message: 'A valid campaignId is required' });
    }
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if (campaign.status === 'closed') {
      return res.status(400).json({ message: 'Campaign is closed' });
    }

    const data = pick(req.body, ['date', 'amount', 'channel', 'note']);
    const entry = await Entry.create({
      ...data,
      campaignId,
      createdBy: req.user.id,
      createdByRole: req.user.role,
    });
    res.status(201).json(entry);
  } catch (error) {
    handleError(res, error);
  }
};

const getEntries = async (req, res) => {
  try {
    const filter = {};
    if (req.query.campaignId) {
      if (!mongoose.isValidObjectId(req.query.campaignId)) {
        return res.status(400).json({ message: 'Invalid campaignId' });
      }
      filter.campaignId = req.query.campaignId;
    }
    const entries = await Entry.find(filter).sort({ date: -1 });
    res.status(200).json(entries);
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createEntry, getEntries };
