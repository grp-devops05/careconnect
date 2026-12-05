import { useEffect, useState } from 'react';
import { createCampaign, createEntry, getCampaigns, updateCampaign } from '../../api/fundraising';
import { useAuth } from '../../context/AuthContext';
import ProgressBar from '../../components/ProgressBar';
import { formatDate, formatFcfa } from '../../utils/format';

const empty = { title: '', description: '', targetAmount: '', deadline: '', missionId: '' };

export default function Campaigns() {
  const { user } = useAuth();
  const canWrite = user?.role === 'treasurer' || user?.role === 'admin';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [entry, setEntry] = useState({ campaignId: '', amount: '', channel: 'cash', note: '', date: '' });
  const [entryMsg, setEntryMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await getCampaigns();
      setItems(Array.isArray(data) ? data : []);
      if (!entry.campaignId && data[0]?._id) setEntry((e) => ({ ...e, campaignId: data[0]._id }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        targetAmount: Number(form.targetAmount),
        deadline: form.deadline || undefined,
        missionId: form.missionId.trim() || undefined,
      };
      await createCampaign(payload);
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onEntry = async (e) => {
    e.preventDefault();
    setEntryMsg('');
    setError('');
    try {
      await createEntry({
        campaignId: entry.campaignId,
        amount: Number(entry.amount),
        channel: entry.channel,
        note: entry.note.trim() || undefined,
        date: entry.date || undefined,
      });
      setEntry((p) => ({ ...p, amount: '', note: '' }));
      setEntryMsg('Entry recorded.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleStatus = async (c) => {
    try {
      await updateCampaign(c._id, { status: c.status === 'open' ? 'closed' : 'open' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h1>Campaigns</h1>
      <p className="muted">Track fundraising campaigns and incoming amounts.</p>
      {error && <p className="error">{error}</p>}

      {canWrite && (
        <div className="two-col">
          <form className="card form" onSubmit={onCreate}>
            <h2>Create campaign</h2>
            <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></label>
            <label>Target amount (FCFA)<input type="number" min="1" step="1" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} required /></label>
            <label>Deadline<input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></label>
            <label>Mission ID (optional)<input value={form.missionId} onChange={(e) => setForm({ ...form, missionId: e.target.value })} /></label>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create campaign'}</button>
          </form>

          <form className="card form" onSubmit={onEntry}>
            <h2>Record entry</h2>
            <label>Campaign
              <select value={entry.campaignId} onChange={(e) => setEntry({ ...entry, campaignId: e.target.value })} required>
                <option value="">Select a campaign</option>
                {items.filter((c) => c.status === 'open').map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
            </label>
            <label>Amount (FCFA)<input type="number" min="1" step="1" value={entry.amount} onChange={(e) => setEntry({ ...entry, amount: e.target.value })} required /></label>
            <label>Channel
              <select value={entry.channel} onChange={(e) => setEntry({ ...entry, channel: e.target.value })}>
                <option value="cash">Cash</option>
                <option value="orange_money">Orange Money</option>
                <option value="mtn_momo">MTN MoMo</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label>Date<input type="date" value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} /></label>
            <label>Note<input value={entry.note} onChange={(e) => setEntry({ ...entry, note: e.target.value })} /></label>
            {entryMsg && <p className="success">{entryMsg}</p>}
            <button className="btn btn-primary" type="submit">Record entry</button>
          </form>
        </div>
      )}

      <section>
        <div className="section-head"><h2>All campaigns</h2></div>
        {loading ? <p className="muted">Loading...</p> : items.length === 0 ? <p className="muted">No campaigns yet.</p> : (
          <div className="stack">
            {items.map((c) => (
              <article key={c._id} className="card">
                <div className="row-between">
                  <div>
                    <h3>{c.title}</h3>
                    <p className="muted small">Status: {c.status} · Deadline: {formatDate(c.deadline)}</p>
                  </div>
                  {canWrite && <button className="btn btn-ghost" onClick={() => toggleStatus(c)}>{c.status === 'open' ? 'Close' : 'Reopen'}</button>}
                </div>
                {c.description && <p>{c.description}</p>}
                <p className="stat-line"><strong>{formatFcfa(c.collected)}</strong> / {formatFcfa(c.targetAmount)}</p>
                <ProgressBar percent={c.percent} />
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
