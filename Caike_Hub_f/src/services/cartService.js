import { api } from "./api";

export const cartService = {
  get: (token) => api.get("/cart", { token }),
  add: (payload, token) => api.post("/cart", payload, { token }),
  remove: (cakeId, token) => api.delete(`/cart/${cakeId}`, { token }),
};
