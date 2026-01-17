// src/context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import safeStorage from '../utils/storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [userInfo, setUserInfo] = useState(null);

    useEffect(() => {
        const storedUser = safeStorage.get('userInfo');
        if (storedUser) {
            try {
                setUserInfo(JSON.parse(storedUser));
            } catch (e) {
                console.error('Error parsing stored userInfo', e);
            }
        }
    }, []);

    const login = (userData) => {
        setUserInfo(userData);
        safeStorage.set('userInfo', JSON.stringify(userData));
    };

    const logout = () => {
        setUserInfo(null);
        safeStorage.remove('userInfo');
    };

    return (
        <AuthContext.Provider value={{ userInfo, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
