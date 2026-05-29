import Container from "./Container.jsx";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="flex flex-col gap-1 py-6 text-sm text-muted">
        <p className="font-medium text-foreground">MTL Vélo · GTI525 — Phase 1</p>
        <p>Données ouvertes de la Ville de Montréal. Projet pédagogique, ÉTS.</p>
      </Container>
    </footer>
  );
}
