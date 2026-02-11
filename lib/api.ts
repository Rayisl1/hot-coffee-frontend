import axios from "axios";
import type {
  Order,
  MenuItem,
  InventoryItem,
  TotalSalesReport,
  PopularItemsReport,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Orders
export const ordersApi = {
  getAll: () => api.get<Order[]>("/orders").then((r) => r.data),
  getById: (id: string) => api.get<Order>(`/orders/${id}`).then((r) => r.data),
  create: (data: { customer_name: string; items: { product_id: string; quantity: number }[] }) =>
    api.post<Order>("/orders", data).then((r) => r.data),
  update: (id: string, data: Partial<Order>) =>
    api.put<Order>(`/orders/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/orders/${id}`).then((r) => r.data),
  close: (id: string) => api.post(`/orders/${id}/close`).then((r) => r.data),
};

// Menu
export const menuApi = {
  getAll: () => api.get<MenuItem[]>("/menu").then((r) => r.data),
  getById: (id: string) => api.get<MenuItem>(`/menu/${id}`).then((r) => r.data),
  create: (data: Omit<MenuItem, "product_id"> & { product_id?: string }) =>
    api.post<MenuItem>("/menu", data).then((r) => r.data),
  update: (id: string, data: Partial<MenuItem>) =>
    api.put<MenuItem>(`/menu/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/menu/${id}`).then((r) => r.data),
};

// Inventory
export const inventoryApi = {
  getAll: () => api.get<InventoryItem[]>("/inventory").then((r) => r.data),
  getById: (id: string) =>
    api.get<InventoryItem>(`/inventory/${id}`).then((r) => r.data),
  create: (data: InventoryItem) =>
    api.post<InventoryItem>("/inventory", data).then((r) => r.data),
  update: (id: string, data: Partial<InventoryItem>) =>
    api.put<InventoryItem>(`/inventory/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/inventory/${id}`).then((r) => r.data),
};

// Reports
export const reportsApi = {
  getTotalSales: () =>
    api.get<TotalSalesReport>("/reports/total-sales").then((r) => r.data),
  getPopularItems: () =>
    api.get<PopularItemsReport>("/reports/popular-items").then((r) => r.data),
};

export default api;
