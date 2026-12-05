import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RequireRole from './components/RequireRole';
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import CampaignDetail from './pages/public/CampaignDetail';
import Dashboard from './pages/admin/Dashboard';
import Campaigns from './pages/admin/Campaigns';
import Missions from './pages/admin/Missions';
import Users from './pages/admin/Users';
import Announcements from './pages/admin/Announcements';
import Settings from './pages/admin/Settings';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/campaigns/:id" element={<CampaignDetail />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={<RequireRole roles={['treasurer', 'secretary', 'admin']}><Dashboard /></RequireRole>}
        />
        <Route
          path="/campaigns"
          element={<RequireRole roles={['treasurer', 'secretary', 'admin']}><Campaigns /></RequireRole>}
        />
        <Route
          path="/missions"
          element={<RequireRole roles={['treasurer', 'secretary', 'admin']}><Missions /></RequireRole>}
        />
        <Route
          path="/users"
          element={<RequireRole roles={['admin']}><Users /></RequireRole>}
        />
        <Route
          path="/announcements"
          element={<RequireRole roles={['admin']}><Announcements /></RequireRole>}
        />
        <Route
          path="/settings"
          element={<RequireRole roles={['admin']}><Settings /></RequireRole>}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
