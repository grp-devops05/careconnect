const Campaign = require('../models/Campaign');
const { handleError } = require('../utils/errors');
const pick = require('../utils/pick');
const { totalsByCampaign, withProgress } = require('../utils/totals');

const createCampaign = async (req, res) => {
  try {
    const data = pick(req.body, ['title', 'description', 'targetAmount', 'deadline', 'missionId']);
    const campaign = await Campaign.create({
      ...data,
      createdBy: req.user.id,
      createdByRole: req.user.role,
    });
    res.status(201).json(withProgress(campaign, 0));
  } catch (error) {
    handleError(res, error);
  }
};

const getCampaigns = async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const campaigns = await Campaign.find(filter).sort({ createdAt: -1 });
    const totals = await totalsByCampaign(campaigns.map((c) => c._id));
    res.status(200).json(campaigns.map((c) => withProgress(c, totals.get(String(c._id)) || 0)));
  } catch (error) {
    handleError(res, error);
  }
};

const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    const totals = await totalsByCampaign([campaign._id]);
    res.status(200).json(withProgress(campaign, totals.get(String(campaign._id)) || 0));
  } catch (error) {
    handleError(res, error);
  }
};

const updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });

    const updates = pick(req.body, ['title', 'description', 'targetAmount', 'deadline', 'status', 'missionId']);
    campaign.set(updates);
    await campaign.save();

    const totals = await totalsByCampaign([campaign._id]);
    res.status(200).json(withProgress(campaign, totals.get(String(campaign._id)) || 0));
  } catch (error) {
    handleError(res, error);
  }
};

// Public : campagnes ouvertes, champs sans risque uniquement (pas de createdBy)
const getPublicCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: 'open' }).sort({ createdAt: -1 });
    const totals = await totalsByCampaign(campaigns.map((c) => c._id));
    res.status(200).json(campaigns.map((c) => {
      const { _id, title, description, targetAmount, deadline, collected, percent } =
        withProgress(c, totals.get(String(c._id)) || 0);
      return { _id, title, description, targetAmount, deadline, collected, percent };
    }));
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { createCampaign, getCampaigns, getCampaignById, updateCampaign, getPublicCampaigns };
