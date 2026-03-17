import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const client = axios.create({ baseURL: API });

export const getSessionId = () => {
  const key = "arcloom-session-id";
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const newId = `sess-${crypto.randomUUID()}`;
  localStorage.setItem(key, newId);
  return newId;
};

export const fetchProducts = async (filters = {}) => {
  const params = {};
  if (filters.category && filters.category !== "All") params.category = filters.category;
  if (filters.occasion && filters.occasion !== "All") params.occasion = filters.occasion;
  if (filters.featured !== undefined) params.featured = filters.featured;
  if (filters.collection_id) params.collection_id = filters.collection_id;

  const response = await client.get("/products", { params });
  return response.data;
};

export const fetchProductById = async (productId) => {
  const response = await client.get(`/products/${productId}`);
  return response.data;
};

export const fetchFilters = async () => {
  const response = await client.get("/filters");
  return response.data;
};

export const fetchCollections = async () => {
  const response = await client.get("/collections");
  return response.data;
};

export const fetchCart = async (cartId) => {
  const response = await client.get(`/cart/${cartId}`);
  return response.data;
};

export const addToCartApi = async (cartId, productId, quantity = 1) => {
  const response = await client.post(`/cart/${cartId}/items`, { product_id: productId, quantity });
  return response.data;
};

export const updateCartItemApi = async (cartId, productId, quantity) => {
  const response = await client.put(`/cart/${cartId}/items/${productId}`, { quantity });
  return response.data;
};

export const removeCartItemApi = async (cartId, productId) => {
  const response = await client.delete(`/cart/${cartId}/items/${productId}`);
  return response.data;
};

export const checkoutApi = async (payload) => {
  const response = await client.post("/checkout", payload);
  return response.data;
};

export const submitInquiryApi = async (payload) => {
  const response = await client.post("/inquiries", payload);
  return response.data;
};

export const subscribeNewsletterApi = async (payload) => {
  const response = await client.post("/newsletter", payload);
  return response.data;
};

export const trackEventApi = async (payload) => {
  const response = await client.post("/analytics/events", payload);
  return response.data;
};

const authHeaders = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const adminLoginApi = async (payload) => {
  const response = await client.post("/admin/login", payload);
  return response.data;
};

export const fetchAdminMetricsApi = async (token) => {
  const response = await client.get("/admin/metrics", authHeaders(token));
  return response.data;
};

export const fetchAdminProductsApi = async (token) => {
  const response = await client.get("/admin/products", authHeaders(token));
  return response.data;
};

export const createAdminProductApi = async (token, payload) => {
  const response = await client.post("/admin/products", payload, authHeaders(token));
  return response.data;
};

export const updateAdminProductApi = async (token, productId, payload) => {
  const response = await client.put(`/admin/products/${productId}`, payload, authHeaders(token));
  return response.data;
};

export const deleteAdminProductApi = async (token, productId) => {
  const response = await client.delete(`/admin/products/${productId}`, authHeaders(token));
  return response.data;
};

export const fetchAdminCollectionsApi = async (token) => {
  const response = await client.get("/admin/collections", authHeaders(token));
  return response.data;
};

export const createAdminCollectionApi = async (token, payload) => {
  const response = await client.post("/admin/collections", payload, authHeaders(token));
  return response.data;
};

export const deleteAdminCollectionApi = async (token, collectionId) => {
  const response = await client.delete(`/admin/collections/${collectionId}`, authHeaders(token));
  return response.data;
};

export const fetchAdminDiscountsApi = async (token) => {
  const response = await client.get("/admin/discounts", authHeaders(token));
  return response.data;
};

export const createAdminDiscountApi = async (token, payload) => {
  const response = await client.post("/admin/discounts", payload, authHeaders(token));
  return response.data;
};

export const fetchAdminUserDataApi = async (token) => {
  const response = await client.get("/admin/user-data", authHeaders(token));
  return response.data;
};

export const fetchAdminOrdersApi = async (token) => {
  const response = await client.get("/admin/orders", authHeaders(token));
  return response.data;
};
