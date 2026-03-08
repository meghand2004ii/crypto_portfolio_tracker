import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || ""
});

const authConfig = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`
  }
});

export const signupUser = async (payload) => {
  const { data } = await apiClient.post("/api/users/signup", payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await apiClient.post("/api/users/login", payload);
  return data;
};

export const getHoldings = async (token) => {
  const { data } = await apiClient.get("/api/holdings", authConfig(token));
  return data;
};

export const createHolding = async (token, payload) => {
  const { data } = await apiClient.post("/api/holdings", payload, authConfig(token));
  return data;
};

export const updateHolding = async (token, id, payload) => {
  const { data } = await apiClient.put(`/api/holdings/${id}`, payload, authConfig(token));
  return data;
};

export const deleteHolding = async (token, id) => {
  const { data } = await apiClient.delete(`/api/holdings/${id}`, authConfig(token));
  return data;
};

export const fetchPrices = async (symbols = [], currency = "usd") => {
  const query = symbols.join(",");
  const { data } = await apiClient.get(
    `/api/prices?symbols=${encodeURIComponent(query)}&currency=${encodeURIComponent(currency)}`
  );
  return data.prices || {};
};

export const getMarketOverview = async (token, currency = "usd") => {
  const { data } = await apiClient.get(
    `/api/market/overview?currency=${encodeURIComponent(currency)}`,
    authConfig(token)
  );
  return data;
};

export const updateUserProfile = async (token, payload) => {
  const { data } = await apiClient.put("/api/users/profile", payload, authConfig(token));
  return data;
};
