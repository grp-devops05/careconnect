const mongoose = require('mongoose');
const Mission = require('../models/Mission');
const Report = require('../models/Report');
const { handleError } = require('../utils/errors');
const pick = require('../utils/pick');

const createReport = async (req, res) => {
  try {
    const { missionId } = req.body;
    if (missionId) {
      if (!mongoose.isValidObjectId(missionId)) {
        return res.status(400).json({ message: 'Invalid missionId' });
      }
      const mission = await Mission.findById(missionId);
      if (!mission) return res.status(404).json({ message: 'Mission not found' });
    }

    const report = await Report.create({
      ...pick(req.body, ['type', 'title', 'content', 'date', 'missionId']),
      createdBy: req.user.id,
      createdByRole: req.user.role,
    });
    res.status(201).json(report);
  } catch (error) {
    handleError(res, error);
  }
};

const getReports = async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.missionId) {
      if (!mongoose.isValidObjectId(req.query.missionId)) {
        return res.status(400).json({ message: 'Invalid missionId' });
      }
      filter.missionId = req.query.missionId;
    }
    const reports = await Report.find(filter).sort({ date: -1 });
    res.status(200).json(reports);
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createReport, getReports };
