import { useEffect, useState } from 'react';
import { getSite, updateSite } from '../../api/portal';

const empty = { associationName: '', about: '', contactEmail: '', contactPhone: '', tiktokUrl: '' };

export default function Settings() {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    getSite()
      .then((data) => setForm({ ...empty, ...data }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setSaving(true);
    try {
      const data = await updateSite(form);
      setForm({ ...empty, ...data });
      setMsg('Settings saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div className="page narrow">
      <h1>Site settings</h1>
      <p className="muted">Update the public information shown on the home page.</p>
      {error && <p className="error">{error}</p>}
      {msg && <p className="success">{msg}</p>}
      <form className="card form" onSubmit={onSubmit}>
        <label>Association name<input value={form.associationName} onChange={(e) => setForm({ ...form, associationName: e.target.value })} /></label>
        <label>About<textarea rows={5} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} /></label>
        <label>Contact email<input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></label>
        <label>Contact phone<input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} /></label>
        <label>TikTok URL<input value={form.tiktokUrl} onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })} placeholder="https://www.tiktok.com/@..." /></label>
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save settings'}</button>
      </form>
    </div>
  );
}
