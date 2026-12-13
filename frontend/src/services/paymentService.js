import api from "./api";

export const getPayments = async (filters = {}) => {
  const response = await api.get("/payments/", { params: filters });
  return response.data;
};

export const getPayment = async (paymentId) => {
  const response = await api.get(`/payments/${paymentId}`);
  return response.data;
};

export const createPayment = async (paymentData) => {
  const response = await api.post("/payments/", paymentData);
  return response.data;
};
