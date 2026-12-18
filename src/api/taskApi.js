import apiClient from './client';

export async function checkBackendHealth() {
  const { data } = await apiClient.get('/api/health');
  return data;
}

export async function createTask(payload) {
  const { data } = await apiClient.post('/api/tasks', payload);
  return data;
}

export async function fetchCreatedTasks() {
  const { data } = await apiClient.get('/api/tasks');
  return data.data || [];
}

export async function fetchMyTasks() {
  const { data } = await apiClient.get('/api/tasks/my-tasks');
  return data.data || [];
}

export async function fetchExecutors() {
  const { data } = await apiClient.get('/api/tasks/executors');
  return data.data || [];
}

export async function fetchTaskById(taskId) {
  const { data } = await apiClient.get(`/api/tasks/${taskId}`);
  return data.data;
}

export async function fetchDependencyStatus(taskId) {
  const { data } = await apiClient.get(`/api/tasks/${taskId}/dependency-status`);
  return data.data;
}

export async function fetchExecutionStatus(taskId) {
  const { data } = await apiClient.get(`/api/tasks/${taskId}/execution-status`);
  return data.data;
}

export async function completeTask(taskId) {
  const { data } = await apiClient.put(`/api/tasks/${taskId}/complete`);
  return data;
}
