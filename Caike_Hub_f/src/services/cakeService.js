import { api } from "./api";

export const cakeService = {
  list: () => api.get("/cakes"),
  details: (cakeId) => api.get(`/cakes/${cakeId}`),
  create: (payload, token) => api.post("/admin/cakes", payload, { token }),
  update: (cakeId, payload, token) => api.patch(`/admin/cakes/${cakeId}`, payload, { token }),
  remove: (cakeId, token) => api.delete(`/admin/cakes/${cakeId}`, { token }),
};
