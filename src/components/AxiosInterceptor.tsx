import { useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AxiosInterceptor = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const resInterceptor = axios.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
            localStorage.clear()
          navigate('/login');
        }
        return Promise.reject(error);
      }
    );
    return () => {
      axios.interceptors.response.eject(resInterceptor);
    };
  }, [navigate]);

  return null;
};