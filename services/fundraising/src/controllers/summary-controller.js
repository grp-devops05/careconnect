const Campaign = require('../models/Campaign');
const Entry = require('../models/Entry');
const { handleError } = require('../utils/errors');

const getSummary = async (req, res) => {
  try {
    const [agg] = await Entry.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);
    const openCampaigns = await Campaign.countDocuments({ status: 'open' });
    res.status(200).json({
      totalCollected: agg ? agg.total : 0,
      entriesCount: agg ? agg.count : 0,
      openCampaigns,
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { getSummary };
