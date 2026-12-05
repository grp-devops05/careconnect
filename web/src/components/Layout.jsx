import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Nav() {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <Link className="brand" to="/">CareConnect</Link>
      <nav className="nav">
        <NavLink to="/">Home</NavLink>
        {user && <NavLink to="/dashboard">Dashboard</NavLink>}
        {user && <NavLink to="/campaigns">Campaigns</NavLink>}
        {user && <NavLink to="/missions">Missions</NavLink>}
        {user?.role === 'admin' && <NavLink to="/users">Users</NavLink>}
        {user?.role === 'admin' && <NavLink to="/announcements">Announcements</NavLink>}
        {user?.role === 'admin' && <NavLink to="/settings">Settings</NavLink>}
      </nav>
      <div className="nav-right">
        {user ? (
          <>
            <span className="user-chip">{user.name} ({user.role})</span>
            <button className="btn btn-ghost" onClick={logout}>Logout</button>
          </>
        ) : (
          <NavLink className="btn btn-primary" to="/login">Login</NavLink>
        )}
      </div>
    </header>
  );
}

export default function Layout() {
  return (
    <div className="app">
      <Nav />
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">CareConnect — supporting communities together.</footer>
    </div>
  );
}
