import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10000,
});

export const getError = (error) => error.response?.data?.detail || "Something went wrong";
export const productsApi = {
  list: () => api.get("/products"),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/${id}`, data),
  remove: (id) => api.delete(`/products/${id}`),
};
export const customersApi = {
  list: () => api.get("/customers"),
  create: (data) => api.post("/customers", data),
  remove: (id) => api.delete(`/customers/${id}`),
};
export const ordersApi = {
  list: () => api.get("/orders"),
  create: (data) => api.post("/orders", data),
  remove: (id) => api.delete(`/orders/${id}`),
};
export const dashboardApi = { summary: () => api.get("/dashboard/summary") };
