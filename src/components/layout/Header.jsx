import Container from "./Container.jsx";
import Brand from "./Brand.jsx";
import Nav from "./Nav.jsx";
import AuthActions from "./AuthActions.jsx";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3">
        <Brand />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Nav />
          <AuthActions className="hidden items-center gap-2 sm:flex" />
        </div>
      </Container>
    </header>
  );
}
