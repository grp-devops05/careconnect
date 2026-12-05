import { useEffect, useState } from 'react';
import { createAnnouncement, deleteAnnouncement, getAllAnnouncements, updateAnnouncement } from '../../api/portal';
import { formatDate } from '../../utils/format';

const empty = { title: '', content: '', isPublished: false };

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllAnnouncements();
      setItems(Array.isArray(data) ? data : []);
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
      await createAnnouncement({ title: form.title.trim(), content: form.content.trim(), isPublished: form.isPublished });
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (a) => {
    try { await updateAnnouncement(a._id, { isPublished: !a.isPublished }); await load(); }
    catch (err) { setError(err.message); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try { await deleteAnnouncement(id); await load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div className="page">
      <h1>Announcements</h1>
      <p className="muted">Publish updates for the public site.</p>
      {error && <p className="error">{error}</p>}

      <form className="card form" onSubmit={onCreate}>
        <h2>New announcement</h2>
        <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
        <label>Content<textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></label>
        <label className="check"><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} /> Publish now</label>
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create announcement'}</button>
      </form>

      <section>
        <div className="section-head"><h2>All announcements</h2></div>
        {loading ? <p className="muted">Loading...</p> : items.length === 0 ? <p className="muted">No announcements yet.</p> : (
          <div className="stack">
            {items.map((a) => (
              <article key={a._id} className="card">
                <div className="row-between">
                  <div>
                    <h3>{a.title}</h3>
                    <p className="muted small">{a.isPublished ? `Published ${formatDate(a.publishedAt)}` : 'Draft'}</p>
                  </div>
                  <div className="row-gap">
                    <button className="btn btn-ghost" onClick={() => toggle(a)}>{a.isPublished ? 'Unpublish' : 'Publish'}</button>
                    <button className="btn btn-danger" onClick={() => remove(a._id)}>Delete</button>
                  </div>
                </div>
                {a.content && <p>{a.content}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
