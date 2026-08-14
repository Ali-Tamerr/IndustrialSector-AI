import localFont from "next/font/local";
import "./globals.css";

const nowFont = localFont({
  src: [
    {
      path: "../../assets/fonts/Now-Thin.otf",
      weight: "100",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Now-Light.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Now-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Now-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Now-Bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Now-Black.otf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-now",
});

const jetbrainsMono = {
  variable: "font-mono",
};

export const metadata = {
  title: "Autonomous Industrial Control Tower",
  description: "Real-time AI-Agent Fleet Predictive Maintenance & Sourcing Orchestrator Dashboard",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/isai-logo-white.png", type: "image/png" }
    ],
    shortcut: ["/icon.png"],
    apple: [
      { url: "/icon.png" }
    ]
  }
};

import { Providers } from "./providers";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${nowFont.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.png" type="image/png" sizes="any" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('appTheme');
                  var theme = saved || 'dark';
                  if (theme === 'light') {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased transition-colors duration-300 min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
