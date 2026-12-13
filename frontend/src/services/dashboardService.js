import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");
  return response.data;
};

export const getDashboardTodaySummary = async () => {
  const response = await api.get("/dashboard/today-summary");
  return response.data;
};

export const getDashboardRevenue = async () => {
  const response = await api.get("/dashboard/revenue");
  return response.data;
};
export const getDashboardActivities = async () => {
  const response = await api.get("/dashboard/activities");
  return response.data;
};
