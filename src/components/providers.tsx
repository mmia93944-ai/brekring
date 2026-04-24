"use client";

import { Toaster } from "@/components/ui/toaster";

/** Обёртка клиентских провайдеров (тосты и т.д.). */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
