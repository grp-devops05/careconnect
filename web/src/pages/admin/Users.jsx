import { useEffect, useState } from 'react';
import { createUser, deleteUser, getUsers, updateUser } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

const empty = { name: '', email: '', password: '', role: 'treasurer' };

export default function Users() {
  const { user: me } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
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
      await createUser({ ...form, email: form.email.trim(), name: form.name.trim() });
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onRole = async (id, role) => {
    setError('');
    try {
      await updateUser(id, { role });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    setError('');
    try {
      await deleteUser(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <h1>Users</h1>
      <p className="muted">Manage team accounts and roles.</p>
      {error && <p className="error">{error}</p>}

      <form className="card form" onSubmit={onCreate}>
        <h2>Create user</h2>
        <div className="two-col">
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <label>Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="treasurer">Treasurer</option>
              <option value="secretary">Secretary</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create user'}</button>
      </form>

      <section>
        <div className="section-head"><h2>All users</h2></div>
        {loading ? <p className="muted">Loading...</p> : items.length === 0 ? <p className="muted">No users found.</p> : (
          <div className="card table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <select value={u.role} onChange={(e) => onRole(u._id, e.target.value)} disabled={me?._id === u._id}>
                        <option value="treasurer">Treasurer</option>
                        <option value="secretary">Secretary</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <button className="btn btn-danger" onClick={() => onDelete(u._id)} disabled={me?._id === u._id}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
