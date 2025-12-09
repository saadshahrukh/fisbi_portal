"use client";

import { createContext, useContext, useState, useCallback } from 'react';
import { NotificationPopup } from '@/app/shared/components/Popups.jsx';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notification, setNotification] = useState(null);

    const showNotificationPopup = useCallback((title, description, color, iconType, duration = 3000) => {
        setNotification({ title, description, color, iconType });
        setTimeout(() => {
            setNotification(null);
        }, duration);
    }, []);

    return (
        <NotificationContext.Provider value={{ showNotificationPopup }}>
            {children}
            {notification && (
                <NotificationPopup
                    title={notification.title}
                    description={notification.description}
                    color={notification.color}
                    iconType={notification.iconType}
                />
            )}
        </NotificationContext.Provider>
    );
};

export const useNotification = () => useContext(NotificationContext);