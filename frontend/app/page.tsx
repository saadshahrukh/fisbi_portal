"use client";

import LoginPage from "@/app/login/page";
import { NotificationProvider } from '@/app/lib/utils/NotificationContext';

export default function Home() {
  return (
    <NotificationProvider>
      <LoginPage />
    </NotificationProvider>
  );
}
