import api from "./api";

export const getResults = async (filters = {}) => {
  const response = await api.get("/exam-results/", {
    params: filters,
  });
  return response.data;
};

export const getResult = async (resultId) => {
  const response = await api.get(`/exam-results/${resultId}`);
  return response.data;
};

export const createResult = async (resultData) => {
  const response = await api.post("/exam-results/", resultData);
  return response.data;
};

export const updateResult = async (resultId, resultData) => {
  const response = await api.patch(
    `/exam-results/${resultId}`,
    resultData,
  );
  return response.data;
};

export const deleteResult = async (resultId) => {
  const response = await api.delete(`/exam-results/${resultId}`);
  return response.data;
};
