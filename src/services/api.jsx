// import axios from 'axios';

// const API_URL = 'http://localhost:5000/api';

// // Create axios instance
// const api = axios.create({
//     baseURL: API_URL,
//     headers: {
//         'Content-Type': 'application/json'
//     }
// });

// // Request interceptor to add token
// api.interceptors.request.use(
//     (config) => {
//         const token = localStorage.getItem('token');
//         if (token) {
//             config.headers.Authorization = `Bearer ${token}`;
//         }
//         return config;
//     },
//     (error) => {
//         return Promise.reject(error);
//     }
// );

// // Response interceptor for error handling
// api.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         if (error.response?.status === 401) {
//             localStorage.removeItem('token');
//             localStorage.removeItem('user');
//             window.location.href = '/login';
//         }
//         return Promise.reject(error);
//     }
// );

// // Auth API calls
// export const authAPI = {
//     register: (userData) => api.post('/auth/register', userData),
//     login: (credentials) => api.post('/auth/login', credentials)
// };

// // Tasks API calls
// export const taskAPI = {
//     getTasks: () => api.get('/tasks'),
//     // services/api.jsx
// createTask: (taskData) => {
//   const formData = new FormData();
//   Object.keys(taskData).forEach(key => {
//     if (taskData[key] !== null && taskData[key] !== undefined) {
//       formData.append(key, taskData[key]);
//     }
//   });
//   return api.post('/tasks', formData); // <-- no headers: { 'Content-Type': ... }
// },

//     updateTask: (id, taskData) => {
//         const formData = new FormData();
//         Object.keys(taskData).forEach(key => {
//             if (taskData[key] !== null && taskData[key] !== undefined) {
//                 formData.append(key, taskData[key]);
//             }
//         });
//         return api.put(`/tasks/${id}`, formData, {
//             headers: {
//                 'Content-Type': 'multipart/form-data'
//             }
//         });
//     },
//     deleteTask: (id) => api.delete(`/tasks/${id}`)
// };


// src/services/api.js
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance — do NOT set a global Content-Type header
const api = axios.create({
  baseURL: API_URL,
});

// Request interceptor to add token and handle FormData
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // If we are sending FormData, remove Content-Type so browser/axios sets boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
      delete config.headers['content-type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // optional: redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Named API groups that use the axios instance:
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials)
};

export const taskAPI = {
  getTasks: () => api.get('/tasks'),
  createTask: (formData) => api.post('/tasks', formData),
  updateTask: (id, formData) => api.put(`/tasks/${id}`, formData),
  deleteTask: (id) => api.delete(`/tasks/${id}`)
};

// default export if you need direct access to the axios instance
export default api;
