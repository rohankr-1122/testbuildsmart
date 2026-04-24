import api from "./client";

export const templatesApi = {
  getAll: async () => (await api.get("/templates")).data,
  getById: async (templateId) => (await api.get(`/templates/${templateId}`)).data
};

