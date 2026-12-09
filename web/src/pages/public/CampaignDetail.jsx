import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublicCampaigns } from '../../api/fundraising';
import ProgressBar from '../../components/ProgressBar';
import { formatDate, formatFcfa } from '../../utils/format';

export default function CampaignDetail() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getPublicCampaigns()
      .then((list) => {
        const found = list.find((c) => c._id === id);
        if (!found) setError('Campaign not found');
        else setCampaign(found);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <div className="page"><p className="error">{error}</p><Link to="/">Back home</Link></div>;
  if (!campaign) return null;

  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${campaign.title} ${window.location.href}`)}`;

  return (
    <div className="page narrow">
      <Link className="muted" to="/">← Back to home</Link>
      <h1>{campaign.title}</h1>
      {campaign.description && <p>{campaign.description}</p>}
      <div className="card">
        <p><strong>Goal:</strong> {formatFcfa(campaign.targetAmount)}</p>
        <p><strong>Collected:</strong> {formatFcfa(campaign.collected)}</p>
        <p><strong>Deadline:</strong> {formatDate(campaign.deadline)}</p>
        <ProgressBar percent={campaign.percent} />
        <a className="btn btn-primary" href={shareUrl} target="_blank" rel="noreferrer">Share on WhatsApp</a>
      </div>
    </div>
  );
}
