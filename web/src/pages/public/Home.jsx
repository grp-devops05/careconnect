import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPublicCampaigns } from '../../api/fundraising';
import { getPublicMissions } from '../../api/missions';
import { getAnnouncements, getSite } from '../../api/portal';
import ProgressBar from '../../components/ProgressBar';
import { formatDate, formatFcfa } from '../../utils/format';

export default function Home() {
  const [site, setSite] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [missions, setMissions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getSite().catch(() => ({})),
      getPublicCampaigns().catch(() => []),
      getPublicMissions().catch(() => []),
      getAnnouncements().catch(() => []),
    ])
      .then(([s, c, m, a]) => {
        setSite(s);
        setCampaigns(Array.isArray(c) ? c : []);
        setMissions(Array.isArray(m) ? m : []);
        setAnnouncements(Array.isArray(a) ? a : []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div className="page">
      <section className="hero card">
        <p className="eyebrow">CareConnect</p>
        <h1>{site?.associationName || 'Together we care'}</h1>
        <p className="lead">{site?.about || 'CareConnect supports vulnerable people through transparent fundraising and field missions.'}</p>
        <div className="hero-actions">
          {site?.tiktokUrl && <a className="btn btn-ghost" href={site.tiktokUrl} target="_blank" rel="noreferrer">Follow on TikTok</a>}
          {site?.contactEmail && <a className="btn btn-ghost" href={`mailto:${site.contactEmail}`}>Contact us</a>}
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      <section>
        <div className="section-head">
          <h2>Open campaigns</h2>
        </div>
        {campaigns.length === 0 ? (
          <p className="muted">No open campaigns right now.</p>
        ) : (
          <div className="grid">
            {campaigns.map((c) => (
              <article key={c._id} className="card">
                <h3>{c.title}</h3>
                {c.description && <p className="muted">{c.description}</p>}
                <p className="stat-line"><strong>{formatFcfa(c.collected)}</strong> / {formatFcfa(c.targetAmount)}</p>
                <ProgressBar percent={c.percent} />
                <p className="muted">Deadline: {formatDate(c.deadline)}</p>
                <Link className="btn btn-secondary" to={`/campaigns/${c._id}`}>View campaign</Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>Announcements</h2>
        </div>
        {announcements.length === 0 ? (
          <p className="muted">No announcements yet.</p>
        ) : (
          <div className="stack">
            {announcements.map((a) => (
              <article key={a._id} className="card">
                <h3>{a.title}</h3>
                {a.content && <p>{a.content}</p>}
                <p className="muted small">{formatDate(a.publishedAt)}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>Recent missions</h2>
        </div>
        {missions.length === 0 ? (
          <p className="muted">No completed missions to show yet.</p>
        ) : (
          <div className="grid">
            {missions.map((m) => (
              <article key={m._id} className="card">
                <h3>{m.title}</h3>
                {m.cause && <p className="muted">{m.cause}</p>}
                <p className="muted small">{formatDate(m.date)}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
