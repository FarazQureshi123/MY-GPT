import axios from "axios";

// withCredentials makes sure the JWT auth cookie is sent with every request.
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

export const register = (fullName, email, password) =>
  api.post("/auth/register", { fullName, email, password });

export const login = (email, password) =>
  api.post("/auth/login", { email, password });

export const createChat = (title) => api.post("/chat/", { title });

export const getChats = () => api.get("/chat/");

export const getMessages = (chatId) => api.get(`/chat/${chatId}/messages`);

export default api;
