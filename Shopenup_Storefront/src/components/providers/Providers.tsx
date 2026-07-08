"use client";

import { AppProvider } from "@/context/AppContext";
import { ReactQueryProvider } from "@/lib/util/react-query";
import { ToastProvider } from "@/components/ui/Toast";
import NavigationCleanup from "@/components/providers/NavigationCleanup";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReactQueryProvider>
      <ToastProvider>
        <AppProvider>
          <NavigationCleanup />
          {children}
        </AppProvider>
      </ToastProvider>
    </ReactQueryProvider>
  );
}
