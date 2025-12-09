// app/lib/config/AuthGuardClientWrapper.jsx
'use client';

import AuthGuard from '@/app/lib/config/AuthGuard';

export default function AuthGuardClientWrapper({ children }) {
  return <AuthGuard>{children}</AuthGuard>;
}
