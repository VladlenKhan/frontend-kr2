const BASE_URL = 'http://localhost:3002';

export const fetchSneakers = async () => {
  const res = await fetch(`${BASE_URL}/api/sneakers`);
  return res.json();
};

export const createSneaker = async (data) => {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(`${BASE_URL}/api/sneakers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const updateSneaker = async (id, data) => {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(`${BASE_URL}/api/sneakers/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const deleteSneaker = async (id) => {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(`${BASE_URL}/api/sneakers/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.json();
};

export const loginUser = async (data) => {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const registerUser = async (data) => {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const getProfile = async () => {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(`${BASE_URL}/api/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.json();
};