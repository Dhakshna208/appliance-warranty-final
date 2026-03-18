import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            if (token && storedUser) {
                setUser(JSON.parse(storedUser));
                // Optional: Verify token execution with backend here
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    const login = async (email, password) => {
        try {
            console.log('Attempting login to:', api.defaults.baseURL + '/auth/login');
            const { data } = await api.post('/auth/login', { email, password });
            console.log('Login response data:', data);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({ email: data.email, _id: data._id }));
            setUser({ email: data.email, _id: data._id });
            toast.success('Logged in successfully', { duration: 5000 });
            return { success: true };
        } catch (error) {
            console.error('Login error detail:', error);
            const message = error.response?.data?.message || error.message || 'Login failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    const register = async (email, password) => {
        try {
            console.log('Attempting register to:', api.defaults.baseURL + '/auth/register');
            const { data } = await api.post('/auth/register', { email, password });
            console.log('Register response data:', data);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({ email: data.email, _id: data._id }));
            setUser({ email: data.email, _id: data._id });
            toast.success('Registration successful', { duration: 5000 });
            return { success: true };
        } catch (error) {
            console.error('Register error detail:', error);
            const message = error.response?.data?.message || error.message || 'Registration failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        toast.success('Logged out');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
