import { api } from "./api";

export const aiService = {
  generateWithPrompt: (prompt, token) => api.post("/ai/design", { prompt }, { token }),
  generateWithImage: (file, token) => {
    const formData = new FormData();
    formData.append("image", file);
    return api.postForm("/ai/design", formData, { token });
  },
};
