
import axios from "axios";

const api = axios.create({
    baseURL: "https://parkwise-backend-live.onrender.com",
    headers: {
        "Content-Type": "application/json"
    },
    withCredentials: true
});

const publicUrls = [
    "/auth/login",
    "/auth/refresh"
];

api.interceptors.request.use(
    (config) => {
        const url = config.url || "";
        const method = (config.method || "get").toLowerCase();

        const isPublicRequest =
            publicUrls.some(path => url.includes(path)) ||
            (url === "/users" && method === "post") ||
            url.startsWith("/api/parking-predictions");

        if (!isPublicRequest) {
            const token = localStorage.getItem("token");

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } else {
            delete config.headers.Authorization;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
