const Expense = require('../models/Expense');

// ids = tableau d'ObjectId de missions ; renvoie une Map id -> total dépensé
async function spentByMission(ids) {
  const rows = await Expense.aggregate([
    { $match: { missionId: { $in: ids } } },
    { $group: { _id: '$missionId', total: { $sum: '$amount' } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.total]));
}

function withSpending(mission, spent = 0) {
  const obj = mission.toObject();
  obj.spent = spent;
  obj.remaining = obj.budget - spent;
  return obj;
}

module.exports = { spentByMission, withSpending };
