"use client";

import { SessionProvider } from "next-auth/react";
import { ToastProvider } from "@/app/_components/ToastContext";
import { ThemeProvider } from "@/app/_components/ThemeContext";

export function Providers({ children }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
