import CafeDataLoader from "@/components/common/CafeDataLoader";
import { ThemeProvider } from "@/components/theme-provider";
import PWAProvider from "@/components/pwa/PWAProvider";

import MenuProvider from "@/lib/providers/MenuProvider";
import ReduxProvider from "@/lib/providers/ReduxProvider";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "POS Dashboard - Cafe Automation",
  description: "Point of Sale system for cafes and restaurants with offline capabilities",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "POS Dashboard",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "POS Dashboard",
    title: "POS Dashboard - Cafe Automation",
    description: "Point of Sale system for cafes and restaurants with offline capabilities",
  },
  twitter: {
    card: "summary",
    title: "POS Dashboard - Cafe Automation",
    description: "Point of Sale system for cafes and restaurants with offline capabilities",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="application-name" content="POS Dashboard" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="POS Dashboard" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-config" content="/icons/browserconfig.xml" />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="theme-color" content="#000000" />
        
        <link rel="apple-touch-icon" href="/icons/icon-152x152.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16x16.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="mask-icon" href="/icons/safari-pinned-tab.svg" color="#000000" />
        <link rel="shortcut icon" href="/favicon.ico" />
        
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:url" content="https://yourdomain.com" />
        <meta name="twitter:title" content="POS Dashboard - Cafe Automation" />
        <meta name="twitter:description" content="Point of Sale system for cafes and restaurants with offline capabilities" />
        <meta name="twitter:image" content="/icons/icon-192x192.png" />
        <meta name="twitter:creator" content="@yourusername" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="POS Dashboard - Cafe Automation" />
        <meta property="og:description" content="Point of Sale system for cafes and restaurants with offline capabilities" />
        <meta property="og:site_name" content="POS Dashboard" />
        <meta property="og:url" content="https://yourdomain.com" />
        <meta property="og:image" content="/icons/icon-512x512.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ReduxProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <PWAProvider>
                <CafeDataLoader />
                {children}
              </PWAProvider>
            </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
