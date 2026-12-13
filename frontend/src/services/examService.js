import api from "./api";

export const getExams = async (filters = {}) => {
  const response = await api.get("/exams/", { params: filters });
  return response.data;
};

export const getExam = async (examId) => {
  const response = await api.get(`/exams/${examId}`);
  return response.data;
};

export const createExam = async (examData) => {
  const response = await api.post("/exams/", examData);
  return response.data;
};

export const updateExam = async (examId, examData) => {
  const response = await api.patch(`/exams/${examId}`, examData);
  return response.data;
};

export const deleteExam = async (examId) => {
  const response = await api.delete(`/exams/${examId}`);
  return response.data;
};
