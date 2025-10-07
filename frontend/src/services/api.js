import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const sendOTP = (email, name) => api.post('/auth/send-otp', { email, name });
export const verifyOTP = (email, otp, name) => api.post('/auth/verify-otp', { email, otp, name });

// User APIs
export const getProfile = () => api.get('/users/profile');
export const updateCategories = (categories) => api.put('/users/categories', { categories });
export const uploadEmailList = (name, emails) => api.post('/users/email-lists', { name, emails });
export const getEmailLists = () => api.get('/users/email-lists');

// Content APIs
export const getCategories = () => api.get('/categories');
export const getContentByCategory = (category, limit, skip) => 
  api.get(`/content/category/${category}`, { params: { limit, skip } });
export const triggerScraping = (category) => api.post('/content/scrape', { category });

// Newsletter APIs
export const createNewsletter = (title, selectedPosts) => 
  api.post('/newsletters', { title, selectedPosts });
export const getUserNewsletters = () => api.get('/newsletters');
export const getNewsletter = (id) => api.get(`/newsletters/${id}`);
export const generateSocialPosts = (newsletterId, platforms) => 
  api.post(`/newsletters/${newsletterId}/social-posts`, { platforms });
export const sendNewsletterToList = (newsletterId, emailListId) => 
  api.post('/newsletters/send', { newsletterId, emailListId });

// Email APIs
export const parseEmailCSV = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/emails/parse-csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export default api;
