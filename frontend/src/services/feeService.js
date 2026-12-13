import api from "./api";

export const getFees = async (filters = {}) => {
  const response = await api.get("/fees/", { params: filters });
  return response.data;
};

export const getFee = async (feeId) => {
  const response = await api.get(`/fees/${feeId}`);
  return response.data;
};

export const createFee = async (feeData) => {
  const response = await api.post("/fees/", feeData);
  return response.data;
};

export const makeFeePayment = async (feeId, amount) => {
  const response = await api.post(`/fees/${feeId}/payments`, {
    amount,
  });
  return response.data;
};
