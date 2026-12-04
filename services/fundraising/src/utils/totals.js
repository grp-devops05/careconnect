const Entry = require('../models/Entry');

// ids = tableau d'ObjectId de campagnes ; renvoie une Map id -> total collecté
async function totalsByCampaign(ids) {
  const rows = await Entry.aggregate([
    { $match: { campaignId: { $in: ids } } },
    { $group: { _id: '$campaignId', total: { $sum: '$amount' } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.total]));
}

function withProgress(campaign, collected = 0) {
  const obj = campaign.toObject();
  obj.collected = collected;
  obj.percent = Math.round((collected / obj.targetAmount) * 100);
  return obj;
}

module.exports = { totalsByCampaign, withProgress };
