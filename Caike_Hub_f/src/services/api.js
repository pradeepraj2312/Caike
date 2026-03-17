const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", token, body, formData } = {}) {
  const headers = {};

  if (!formData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: formData || (body ? JSON.stringify(body) : undefined),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export const api = {
  request,
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, payload, options) =>
    request(path, { ...options, method: "POST", body: payload }),
  patch: (path, payload, options) =>
    request(path, { ...options, method: "PATCH", body: payload }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
  postForm: (path, formData, options) =>
    request(path, { ...options, method: "POST", formData }),
};
