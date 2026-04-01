import axios from 'axios';

const API_URL = 'http://localhost:3001';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Добавляем accessToken в каждый запрос
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Обработка 401 + refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Если не 401 — просто отдаем ошибку дальше
        if (error.response?.status !== 401) {
            return Promise.reject(error);
        }

        // Чтобы не зациклиться
        if (originalRequest._retry) {
            localStorage.clear();
            window.location.replace('/login');
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
            localStorage.clear();
            window.location.replace('/login');
            return Promise.reject(error);
        }

        try {
            const res = await axios.post(`${API_URL}/api/auth/refresh`, {
                refreshToken,
            });

            const { accessToken, refreshToken: newRefreshToken } = res.data;

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', newRefreshToken);

            // обновляем заголовок и повторяем запрос
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            localStorage.clear();
            window.location.replace('/login');
            return Promise.reject(refreshError);
        }
    }
);

export default api;