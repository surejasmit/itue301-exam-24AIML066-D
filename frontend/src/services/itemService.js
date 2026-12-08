import api from './api';

export async function getHealth() {
  const response = await api.get('/health');
  return response.data;
}

export async function getItems(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await api.get('/items', { params: cleanParams });
  return response.data.data || [];
}

export async function getItemById(id) {
  const response = await api.get(`/items/${id}`);
  return response.data.data;
}

export async function createItem(payload) {
  const response = await api.post('/items', payload);
  return response.data.data;
}

export async function updateItem(id, payload) {
  const response = await api.put(`/items/${id}`, payload);
  return response.data.data;
}

export async function deleteItem(id) {
  const response = await api.delete(`/items/${id}`);
  return response.data.data;
}
