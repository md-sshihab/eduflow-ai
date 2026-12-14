import api from "./api";

export const loginUser = async (email, password) => {
  const response = await api.post("/auth/login", { email, password });

  const token = response.data.access_token;

  if (!token) {
    throw new Error("Login token was not returned.");
  }

  localStorage.setItem("access_token", token);

  try {
    const userResponse = await api.get("/auth/me");
    const user = userResponse.data;

    localStorage.setItem("current_user", JSON.stringify(user));

    return { ...response.data, user };
  } catch (error) {
    localStorage.removeItem("access_token");
    localStorage.removeItem("current_user");
    throw error;
  }
};

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  localStorage.setItem("current_user", JSON.stringify(response.data));
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("current_user");
};
