import api from "./api";

export const getTeacherApplications = async () => {
  const response = await api.get("/auth/teacher-applications");
  return response.data;
};

export const approveTeacherApplication = async (id) => {
  const response = await api.post(`/auth/teacher-applications/${id}/approve`);
  return response.data;
};

export const rejectTeacherApplication = async (id) => {
  const response = await api.post(`/auth/teacher-applications/${id}/reject`);
  return response.data;
};
