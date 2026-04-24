import api from "./client";

export const projectsApi = {
  getAll: async () => (await api.get("/projects")).data,
  getById: async (projectId) => (await api.get(`/projects/${projectId}`)).data,
  create: async (payload) => (await api.post("/projects", payload)).data,
  getMilestones: async (projectId) => (await api.get(`/projects/${projectId}/milestones`)).data,
  updateMilestoneStatus: async (milestoneId, status) =>
    (await api.patch(`/projects/milestones/${milestoneId}/status`, null, { params: { status } })).data,
  getTasks: async (projectId) => (await api.get(`/projects/${projectId}/tasks`)).data,
  createTask: async (projectId, payload) => (await api.post(`/projects/${projectId}/tasks`, payload)).data,
  updateTaskStatus: async (taskId, status) =>
    (await api.patch(`/projects/tasks/${taskId}/status`, null, { params: { status } })).data
};

