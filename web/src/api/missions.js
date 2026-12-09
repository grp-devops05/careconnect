import { request } from './http';

const BASE = import.meta.env.VITE_MISSIONS_URL;

export const getPublicMissions = () => request(BASE, '/api/public/missions', { auth: false });
export const getMissions = (status) => {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return request(BASE, `/api/missions${q}`);
};
export const getMissionById = (id) => request(BASE, `/api/missions/${id}`);
export const createMission = (data) =>
  request(BASE, '/api/missions', { method: 'POST', body: data });
export const updateMission = (id, data) =>
  request(BASE, `/api/missions/${id}`, { method: 'PATCH', body: data });

export const getExpenses = (missionId) => {
  const q = missionId ? `?missionId=${encodeURIComponent(missionId)}` : '';
  return request(BASE, `/api/expenses${q}`);
};
export const createExpense = (data) =>
  request(BASE, '/api/expenses', { method: 'POST', body: data });
export const getExpensesSummary = () => request(BASE, '/api/expenses/summary');

export const getReports = (params = {}) => {
  const q = new URLSearchParams();
  if (params.type) q.set('type', params.type);
  if (params.missionId) q.set('missionId', params.missionId);
  const suffix = q.toString() ? `?${q.toString()}` : '';
  return request(BASE, `/api/reports${suffix}`);
};
export const createReport = (data) =>
  request(BASE, '/api/reports', { method: 'POST', body: data });
