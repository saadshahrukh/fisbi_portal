import type { Metadata } from 'next';
import ReduxProvider from '@/app/reduxProvider';
import '@/app/styles/globals.css';
import NotificationBar from '@/app/shared/components/notification';
import SocketInitializer from '@/app/shared/components/socketInitializer';
import { NotificationProvider } from '@/app/lib/utils/NotificationContext';
import AuthGuardClientWrapper from '@/app/lib/config/AuthGuardClientWrapper';

export const metadata: Metadata = {
  title: 'FSBi Portal',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/fsbi_100x100.png" />
      </head>
      <body className="font-poppins">
        <AuthGuardClientWrapper>
          <NotificationProvider>
            <ReduxProvider>
              <SocketInitializer />
              <NotificationBar />
              {children}
            </ReduxProvider>
          </NotificationProvider>
        </AuthGuardClientWrapper>
      </body>
    </html>
  );
}
