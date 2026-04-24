import api from "./client";

export const approvalsApi = {
  getAll: async () => (await api.get("/approvals")).data,
  getPending: async () => (await api.get("/approvals/pending")).data,
  getByProject: async (projectId) => (await api.get(`/approvals/project/${projectId}`)).data,
  getStats: async () => (await api.get("/approvals/stats")).data,
  create: async (payload) => (await api.post("/approvals", payload)).data,
  approve: async (approvalId) => (await api.post(`/approvals/${approvalId}/approve`)).data,
  reject: async (approvalId, rejectionReason) =>
    (await api.post(`/approvals/${approvalId}/reject`, null, { params: { rejectionReason } })).data
};

