'use client';

import { useEffect, useState } from 'react';
import InstallPrompt from './InstallPrompt';
import ConnectionStatus from './ConnectionStatus';
import UpdateNotification from './UpdateNotification';

export default function PWAProvider({ children }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    }
  }, []);

  if (!isClient) {
    return children;
  }

  return (
    <>
      {children}
      <InstallPrompt />
      <ConnectionStatus />
      <UpdateNotification />
    </>
  );
}
