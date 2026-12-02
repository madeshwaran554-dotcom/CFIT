import axios from 'axios';
export const axiosInstance=axios.create({baseURL:import.meta.env.VITE_API_BASE_URL||'http://localhost:8080/api',headers:{'Content-Type':'application/json'}});
axiosInstance.interceptors.request.use(config=>{const token=localStorage.getItem('cfit_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config});