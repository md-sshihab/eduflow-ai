import api from "./api";

export const getAttendance = async (filters = {}) => {
  const response = await api.get("/attendance/", {
    params: filters,
  });
  return response.data;
};

export const getAttendanceById = async (id) => {
  const response = await api.get(`/attendance/${id}`);
  return response.data;
};

export const createAttendance = async (data) => {
  const response = await api.post("/attendance/", data);
  return response.data;
};

export const updateAttendance = async (id, data) => {
  const response = await api.patch(`/attendance/${id}`, data);
  return response.data;
};

export const deleteAttendance = async (id) => {
  const response = await api.delete(`/attendance/${id}`);
  return response.data;
};
