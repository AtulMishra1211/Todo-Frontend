import axios from "axios";

// Target your Render backend deployment
export const serverURL = "https://todo-app-9v3w.onrender.com/api/v1";

const api = axios.create({
  baseURL: serverURL,
  withCredentials: true, // Necessary to send and receive HttpOnly cookies
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;