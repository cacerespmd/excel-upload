import API from "./api";

export const login = async (username, password) => {
  try {
    const response = await API.post("/login", {
      username,
      password,
    });

    return {
      error: null,
      data: response.data,
    };
  } catch (error) {
    return {
      error: error.response?.data || error.message,
      data: null,
    };
  }
};

export const logout = async () => {
  try {
    const response = await API.post("/super-admin/logout");

    return {
      error: null,
      data: response.data,
    };
  } catch (error) {
    return {
      error: error.response?.data || error.message,
      data: null,
    };
  }
};