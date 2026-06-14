import axios from "axios";
import { CLIENT_ID } from "./clientId";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "X-Client-Id": CLIENT_ID },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject({
      message: error.response?.data?.error || error.message || "Something went wrong",
      status: error.response?.status,
      details: error.response?.data?.details,
    });
  }
);

export default api;
