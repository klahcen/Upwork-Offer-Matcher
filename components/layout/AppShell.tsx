"use client";

import { Navbar } from "@/components/layout/Navbar";
import { usePathname } from "next/navigation";

const AUTH_PATHS = ["/login", "/signup"];

interface AppShellProps {
  children: React.ReactNode;
  userName?: string;
}

export function AppShell({ children, userName }: AppShellProps) {
  const pathname = usePathname();
  const isAuthPage = AUTH_PATHS.includes(pathname);

  if (isAuthPage) {
    return <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6">{children}</main>;
  }

  return (
    <>
      <Navbar userName={userName} />
      <main className="mx-auto min-h-[calc(100vh-3.5rem)] max-w-7xl px-4 py-6 sm:px-6">
        {children}
      </main>
    </>
  );
}
