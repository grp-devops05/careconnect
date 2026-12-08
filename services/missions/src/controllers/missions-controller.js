const Mission = require('../models/Mission');
const { handleError } = require('../utils/errors');
const pick = require('../utils/pick');
const { spentByMission, withSpending } = require('../utils/totals');

const FIELDS = ['title', 'cause', 'description', 'location', 'date', 'budget', 'campaignId'];

const createMission = async (req, res) => {
  try {
    const mission = await Mission.create({
      ...pick(req.body, FIELDS),
      createdBy: req.user.id,
      createdByRole: req.user.role,
    });
    res.status(201).json(withSpending(mission, 0));
  } catch (error) {
    handleError(res, error);
  }
};

const getMissions = async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};

    if (req.query.search) {
      const text = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { title: { $regex: text, $options: 'i' } },
        { location: { $regex: text, $options: 'i' } },
      ];
    }

    const missions = await Mission.find(filter).sort({ date: -1, createdAt: -1 });
    const spent = await spentByMission(missions.map((m) => m._id));

    res.status(200).json(
      missions.map((m) => withSpending(m, spent.get(String(m._id)) || 0))
    );
  } catch (error) {
    handleError(res, error);
  }
};

const getMissionById = async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) return res.status(404).json({ message: 'Mission not found' });
    const spent = await spentByMission([mission._id]);
    res.status(200).json(withSpending(mission, spent.get(String(mission._id)) || 0));
  } catch (error) {
    handleError(res, error);
  }
};

const updateMission = async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) return res.status(404).json({ message: 'Mission not found' });

    mission.set(pick(req.body, [...FIELDS, 'status']));
    await mission.save();

    const spent = await spentByMission([mission._id]);
    res.status(200).json(withSpending(mission, spent.get(String(mission._id)) || 0));
  } catch (error) {
    handleError(res, error);
  }
};

// Public : missions terminées, champs sans risque uniquement
const getPublicMissions = async (req, res) => {
  try {
    const missions = await Mission.find({ status: 'done' })
      .sort({ date: -1 })
      .limit(20)
      .select('title cause date');
    res.status(200).json(missions);
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createMission, getMissions, getMissionById, updateMission, getPublicMissions };
