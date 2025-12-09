'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';

const TIME_LIMIT = parseInt(process.env.NEXT_PUBLIC_TIME_LIMIT) || 5 * 60 * 1000;
const LOG_INTERVAL = 60 * 1000; // Log remaining time every 60 seconds in production

const isDev = process.env.NODE_ENV === 'development';

export default function AuthGuard({ children }) {
  const router = useRouter();
  const timeoutRef = useRef(null);
  const intervalRef = useRef(null);
  const remainingRef = useRef(TIME_LIMIT / 1000);
  const debounceTimeoutRef = useRef(null);

  const activityEvents = ['mousemove', 'keydown', 'mousedown', 'scroll', 'touchstart'];

  const log = () => {};

  const logout = useCallback(
    (reason = 'Unknown') => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
      localStorage.removeItem('authToken');
      router.push('/login');
    },
    [router]
  );

  const isTokenExpired = useCallback((token) => {
    try {
      const decoded = jwtDecode(token);
      if (!decoded.exp) {
        return true;
      }
      const now = Math.floor(Date.now() / 1000);
      return now >= decoded.exp;
    } catch (error) {
      return true;
    }
  }, []);

  const resetTimer = useCallback(() => {
    if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
    debounceTimeoutRef.current = setTimeout(() => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);

      remainingRef.current = TIME_LIMIT / 1000;

      intervalRef.current = setInterval(() => {
        remainingRef.current--;
      }, 1000);

      timeoutRef.current = setTimeout(() => {
        logout('Inactivity timeout');
      }, TIME_LIMIT);
    }, 300);
  }, [logout]);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      logout('No token found');
      return;
    }

    if (isTokenExpired(token)) {
      logout('Token expired or invalid');
      return;
    }

    resetTimer();

    const handleUserActivity = () => {
      resetTimer();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resetTimer();
      }
    };

    const handleStorageChange = (e) => {
      if (e.key === 'authToken' && !e.newValue) {
        logout('Token removed from another tab');
      }
    };

    activityEvents.forEach((event) => {
      document.addEventListener(event, handleUserActivity, { passive: true });
    });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      activityEvents.forEach((event) => {
        document.removeEventListener(event, handleUserActivity);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorageChange);

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
    };
  }, [isTokenExpired, logout, resetTimer]);

  return <>{children}</>;
}