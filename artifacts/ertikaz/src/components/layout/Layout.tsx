import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans text-foreground overflow-x-hidden">
      <Navbar />
      <main className="flex-1 w-full page-enter">
        {children}
      </main>
      <Footer />
    </div>
  );
}
