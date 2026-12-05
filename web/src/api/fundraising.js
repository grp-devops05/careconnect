import { request } from './http';

const BASE = import.meta.env.VITE_FUNDRAISING_URL;

export const getPublicCampaigns = () => request(BASE, '/api/public/campaigns', { auth: false });
export const getCampaigns = () => request(BASE, '/api/campaigns');
export const getCampaignById = (id) => request(BASE, `/api/campaigns/${id}`);
export const createCampaign = (data) =>
  request(BASE, '/api/campaigns', { method: 'POST', body: data });
export const updateCampaign = (id, data) =>
  request(BASE, `/api/campaigns/${id}`, { method: 'PATCH', body: data });

export const getEntries = (campaignId) => {
  const q = campaignId ? `?campaignId=${encodeURIComponent(campaignId)}` : '';
  return request(BASE, `/api/entries${q}`);
};
export const createEntry = (data) =>
  request(BASE, '/api/entries', { method: 'POST', body: data });
export const getSummary = () => request(BASE, '/api/summary');
