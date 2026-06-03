import { useState } from "react";
import Container from "./Container.jsx";
import Brand from "./Brand.jsx";
import Nav from "./Nav.jsx";
import AuthActions from "./AuthActions.jsx";

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-4 py-3">
        <Brand />

        {/* Bureau / tablette large */}
        <div className="hidden items-center gap-4 lg:flex">
          <Nav />
          <AuthActions className="flex items-center gap-2" />
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </Container>

      {open && (
        <div id="menu-mobile" className="border-t border-border bg-surface lg:hidden">
          <Container className="flex flex-col gap-4 py-4">
            <Nav vertical onNavigate={() => setOpen(false)} />
            <AuthActions className="flex gap-2" />
          </Container>
        </div>
      )}
    </header>
  );
}
