/** Lien d'évitement : visible uniquement au focus clavier (accessibilité). */
export default function SkipLink() {
  return (
    <a
      href="#contenu-principal"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
    >
      Aller au contenu principal
    </a>
  );
}
