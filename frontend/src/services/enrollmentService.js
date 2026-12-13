import api from "./api";

export const getEnrollments = async (filters = {}) => {
  const response = await api.get("/enrollments/", {
    params: filters,
  });
  return response.data;
};

export const getEnrollment = async (enrollmentId) => {
  const response = await api.get(`/enrollments/${enrollmentId}`);
  return response.data;
};

export const createEnrollment = async (enrollmentData) => {
  const response = await api.post("/enrollments/", enrollmentData);
  return response.data;
};

export const updateEnrollment = async (enrollmentId, enrollmentData) => {
  const response = await api.patch(
    `/enrollments/${enrollmentId}`,
    enrollmentData,
  );
  return response.data;
};

export const deleteEnrollment = async (enrollmentId) => {
  const response = await api.delete(`/enrollments/${enrollmentId}`);
  return response.data;
};
