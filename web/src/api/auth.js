import { request } from './http';

const BASE = import.meta.env.VITE_AUTH_URL;

export const login = (data) =>
  request(BASE, '/api/auth/login', { method: 'POST', body: data, auth: false });

export const me = () => request(BASE, '/api/auth/');
export const getUsers = () => request(BASE, '/api/users');
export const getUserById = (id) => request(BASE, `/api/users/${id}`);
export const createUser = (data) =>
  request(BASE, '/api/auth/register', { method: 'POST', body: data });
export const updateUser = (id, data) =>
  request(BASE, `/api/users/update/${id}`, { method: 'PATCH', body: data });
export const deleteUser = (id) =>
  request(BASE, `/api/users/delete/${id}`, { method: 'DELETE' });
