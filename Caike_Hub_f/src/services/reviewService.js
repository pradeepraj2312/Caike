import { api } from "./api";

export const reviewService = {
  listForCake: (cakeId) => api.get(`/reviews/${cakeId}`),
  submit: (payload, token) => api.post("/reviews", payload, { token }),
};
