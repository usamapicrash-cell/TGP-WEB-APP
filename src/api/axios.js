// src/api/axios.js
import axios from 'axios';

const api = axios.create({
    baseURL: 'https://backend.theglasspeople.com/api',
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    }
});

// Request Interceptor: Pass Token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor: Handle Auto-Logout (Password Change / Token Expire)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Storage clear karein
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // Redirect to Login Page
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;