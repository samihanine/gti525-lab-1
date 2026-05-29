import { Outlet } from "react-router-dom";
import Nav from "./Nav.jsx";

export default function Layout() {
  return (
    <>
      <header className="border-b border-primary/20 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-semibold text-primary">MTL Vélo</p>
          <Nav />
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100vh-8rem)] max-w-7xl px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-primary/20 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 text-sm text-text/70">
          <p>GTI525 — Phase 1</p>
        </div>
      </footer>
    </>
  );
}
