import { api } from "./api";

export const adminService = {
  users: (token) => api.get("/admin/users", { token }),
  setRole: (userId, role, token) => api.patch(`/admin/users/${userId}/role`, { role }, { token }),
};
