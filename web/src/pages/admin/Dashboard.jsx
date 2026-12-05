import { useEffect, useState } from 'react';
import { getSummary } from '../../api/fundraising';
import { getExpensesSummary } from '../../api/missions';
import { formatFcfa } from '../../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getSummary(), getExpensesSummary()])
      .then(([fund, exp]) => setData({ fund, exp, balance: (fund.totalCollected || 0) - (exp.totalSpent || 0) }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="page">
      <h1>Dashboard</h1>
      <p className="muted">Overview of funds and activity.</p>
      <div className="grid stats">
        <div className="card stat">
          <p className="stat-label">Total collected</p>
          <p className="stat-value">{formatFcfa(data.fund.totalCollected)}</p>
          <p className="muted small">{data.fund.entriesCount} entries</p>
        </div>
        <div className="card stat">
          <p className="stat-label">Total spent</p>
          <p className="stat-value">{formatFcfa(data.exp.totalSpent)}</p>
          <p className="muted small">{data.exp.expensesCount} expenses</p>
        </div>
        <div className="card stat">
          <p className="stat-label">Balance</p>
          <p className="stat-value">{formatFcfa(data.balance)}</p>
          <p className="muted small">Collected minus spent</p>
        </div>
        <div className="card stat">
          <p className="stat-label">Open campaigns</p>
          <p className="stat-value">{data.fund.openCampaigns}</p>
          <p className="muted small">Currently accepting funds</p>
        </div>
      </div>
    </div>
  );
}
