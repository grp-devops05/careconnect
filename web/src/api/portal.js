import { request } from './http';

const BASE = import.meta.env.VITE_PORTAL_URL;

export const getSite = () => request(BASE, '/api/site', { auth: false });
export const updateSite = (data) => request(BASE, '/api/site', { method: 'PATCH', body: data });

export const getAnnouncements = () => request(BASE, '/api/announcements', { auth: false });
export const getAllAnnouncements = () => request(BASE, '/api/announcements/all');
export const createAnnouncement = (data) =>
  request(BASE, '/api/announcements', { method: 'POST', body: data });
export const updateAnnouncement = (id, data) =>
  request(BASE, `/api/announcements/${id}`, { method: 'PATCH', body: data });
export const deleteAnnouncement = (id) =>
  request(BASE, `/api/announcements/${id}`, { method: 'DELETE' });
