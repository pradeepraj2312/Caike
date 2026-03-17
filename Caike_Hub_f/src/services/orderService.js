import { api } from "./api";

export const orderService = {
  checkout: (payload, token) => api.post("/orders/checkout", payload, { token }),
  history: (token) => api.get("/orders/history", { token }),
  listAll: (token) => api.get("/admin/orders", { token }),
  updateStatus: (orderId, status, token) =>
    api.patch(`/admin/orders/${orderId}/status`, { status }, { token }),
};
