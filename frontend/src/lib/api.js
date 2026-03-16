import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const client = axios.create({ baseURL: API });

export const fetchProducts = async (filters = {}) => {
  const params = {};
  if (filters.category && filters.category !== "All") params.category = filters.category;
  if (filters.occasion && filters.occasion !== "All") params.occasion = filters.occasion;
  if (filters.featured !== undefined) params.featured = filters.featured;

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
