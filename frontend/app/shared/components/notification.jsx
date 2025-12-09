"use client";
// components/NotificationBar.jsx
import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { NotificationPopup } from "./Popups";

const NotificationBar = () => {
  const notifications = useSelector((state) => state.socket.notifications);
  const [visibleNotifications, setVisibleNotifications] = useState([]);

  useEffect(() => {
    if (notifications?.length > 0) {
      setVisibleNotifications(notifications);

      // Auto-remove notifications after 2 seconds
      const timer = setTimeout(() => {
        setVisibleNotifications([]);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [notifications]);

  if (visibleNotifications.length === 0) return null; // Hide when no notifications

  return (
    <div className="fixed bottom-5 right-5 flex flex-col gap-3 z-50">
      {visibleNotifications.map((notification) => (
        <NotificationPopup
          key={notification.id}
          title={notification.type === "error" ? "Error" : "Success"}
          description={notification.message}
          color={
            notification.type === "error"
              ? "border-red-500"
              : "border-green-500"
          }
          iconType={notification.type === "error" ? "danger" : "success"}
        />
      ))}
    </div>
  );
};

export default NotificationBar;
