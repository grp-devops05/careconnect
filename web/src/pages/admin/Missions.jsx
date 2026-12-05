import { useEffect, useState } from 'react';
import { createExpense, createMission, createReport, getMissions, updateMission } from '../../api/missions';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatFcfa } from '../../utils/format';

const emptyMission = { title: '', cause: '', description: '', location: '', date: '', budget: '', campaignId: '' };

export default function Missions() {
  const { user } = useAuth();
  const canPlan = user?.role === 'secretary' || user?.role === 'admin';
  const canSpend = user?.role === 'treasurer' || user?.role === 'admin';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [missionForm, setMissionForm] = useState(emptyMission);
  const [expense, setExpense] = useState({ missionId: '', label: '', amount: '', date: '' });
  const [report, setReport] = useState({ type: 'mission', title: '', content: '', date: '', missionId: '' });
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await getMissions();
      setItems(Array.isArray(data) ? data : []);
      if (!expense.missionId && data[0]?._id) setExpense((e) => ({ ...e, missionId: data[0]._id }));
      if (!report.missionId && data[0]?._id) setReport((r) => ({ ...r, missionId: data[0]._id }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onCreateMission = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await createMission({
        title: missionForm.title.trim(),
        cause: missionForm.cause.trim() || undefined,
        description: missionForm.description.trim() || undefined,
        location: missionForm.location.trim() || undefined,
        date: missionForm.date || undefined,
        budget: missionForm.budget === '' ? undefined : Number(missionForm.budget),
        campaignId: missionForm.campaignId.trim() || undefined,
      });
      setMissionForm(emptyMission);
      setMsg('Mission created.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onExpense = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await createExpense({
        missionId: expense.missionId,
        label: expense.label.trim(),
        amount: Number(expense.amount),
        date: expense.date || undefined,
      });
      setExpense((p) => ({ ...p, label: '', amount: '' }));
      setMsg('Expense recorded.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onReport = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await createReport({
        type: report.type,
        title: report.title.trim(),
        content: report.content.trim(),
        date: report.date || undefined,
        missionId: report.missionId || undefined,
      });
      setReport((p) => ({ ...p, title: '', content: '' }));
      setMsg('Report created.');
    } catch (err) {
      setError(err.message);
    }
  };

  const markDone = async (m) => {
    try {
      await updateMission(m._id, { status: 'done' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h1>Missions</h1>
      <p className="muted">Plan missions, record expenses, and write reports.</p>
      {error && <p className="error">{error}</p>}
      {msg && <p className="success">{msg}</p>}

      <div className="two-col">
        {canPlan && (
          <form className="card form" onSubmit={onCreateMission}>
            <h2>Create mission</h2>
            <label>Title<input value={missionForm.title} onChange={(e) => setMissionForm({ ...missionForm, title: e.target.value })} required /></label>
            <label>Cause<input value={missionForm.cause} onChange={(e) => setMissionForm({ ...missionForm, cause: e.target.value })} /></label>
            <label>Location<input value={missionForm.location} onChange={(e) => setMissionForm({ ...missionForm, location: e.target.value })} /></label>
            <label>Date<input type="date" value={missionForm.date} onChange={(e) => setMissionForm({ ...missionForm, date: e.target.value })} /></label>
            <label>Budget (FCFA)<input type="number" min="0" step="1" value={missionForm.budget} onChange={(e) => setMissionForm({ ...missionForm, budget: e.target.value })} /></label>
            <label>Description<textarea rows={3} value={missionForm.description} onChange={(e) => setMissionForm({ ...missionForm, description: e.target.value })} /></label>
            <button className="btn btn-primary" type="submit">Create mission</button>
          </form>
        )}

        {canSpend && (
          <form className="card form" onSubmit={onExpense}>
            <h2>Record expense</h2>
            <label>Mission
              <select value={expense.missionId} onChange={(e) => setExpense({ ...expense, missionId: e.target.value })} required>
                <option value="">Select a mission</option>
                {items.filter((m) => m.status !== 'cancelled').map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
              </select>
            </label>
            <label>Label<input value={expense.label} onChange={(e) => setExpense({ ...expense, label: e.target.value })} required /></label>
            <label>Amount (FCFA)<input type="number" min="1" step="1" value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })} required /></label>
            <label>Date<input type="date" value={expense.date} onChange={(e) => setExpense({ ...expense, date: e.target.value })} /></label>
            <button className="btn btn-primary" type="submit">Record expense</button>
          </form>
        )}
      </div>

      {canPlan && (
        <form className="card form" onSubmit={onReport}>
          <h2>Create report</h2>
          <div className="two-col">
            <label>Type
              <select value={report.type} onChange={(e) => setReport({ ...report, type: e.target.value })}>
                <option value="mission">Mission</option>
                <option value="meeting">Meeting</option>
              </select>
            </label>
            <label>Mission (optional)
              <select value={report.missionId} onChange={(e) => setReport({ ...report, missionId: e.target.value })}>
                <option value="">None</option>
                {items.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
              </select>
            </label>
          </div>
          <label>Title<input value={report.title} onChange={(e) => setReport({ ...report, title: e.target.value })} required /></label>
          <label>Content<textarea rows={4} value={report.content} onChange={(e) => setReport({ ...report, content: e.target.value })} required /></label>
          <label>Date<input type="date" value={report.date} onChange={(e) => setReport({ ...report, date: e.target.value })} /></label>
          <button className="btn btn-primary" type="submit">Create report</button>
        </form>
      )}

      <section>
        <div className="section-head"><h2>All missions</h2></div>
        {loading ? <p className="muted">Loading...</p> : items.length === 0 ? <p className="muted">No missions yet.</p> : (
          <div className="stack">
            {items.map((m) => (
              <article key={m._id} className="card">
                <div className="row-between">
                  <div>
                    <h3>{m.title}</h3>
                    <p className="muted small">{m.cause || 'No cause set'} · {formatDate(m.date)} · Status: {m.status}</p>
                  </div>
                  {canPlan && m.status === 'planned' && <button className="btn btn-ghost" onClick={() => markDone(m)}>Mark done</button>}
                </div>
                {m.description && <p>{m.description}</p>}
                <p className="stat-line">Budget: <strong>{formatFcfa(m.budget)}</strong> · Spent: <strong>{formatFcfa(m.spent)}</strong> · Remaining: <strong>{formatFcfa(m.remaining)}</strong></p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
