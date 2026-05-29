import { Outlet } from "react-router-dom";
import SkipLink from "./SkipLink.jsx";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import Container from "./Container.jsx";

/** Gabarit global : header sémantique, zone <main> ciblée par le lien d'évitement, footer. */
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <Header />
      <main id="contenu-principal" tabIndex={-1} className="flex-1 py-8">
        <Container>
          <Outlet />
        </Container>
      </main>
      <Footer />
    </div>
  );
}
